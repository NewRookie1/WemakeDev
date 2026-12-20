"""
Swasthara AI — External NLP Service with Built-in Failsafe
Extracts medical terms/words aligned with matcher_patterns.py data.
Triage calculation is handled by GNN+ANN+Decision Tree in triage_engine.py.
"""

import os
import json
import re
import logging
import asyncio
from typing import List, Dict, Any, Optional, Tuple, Set
from dataclasses import dataclass
from enum import Enum

import httpx

# ─── Configuration ────────────────────────────────────────────────────────────

logger = logging.getLogger(__name__)

class NLPProvider(Enum):
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    AZURE_OPENAI = "azure_openai"
    LOCAL = "local"  # Built-in matcher-based extraction

@dataclass
class NLPConfig:
    provider: NLPProvider = NLPProvider.LOCAL
    api_key: str = ""
    model: str = "gpt-4o-mini"
    base_url: str = "https://api.openai.com/v1"
    timeout: float = 10.0
    max_retries: int = 2
    temperature: float = 0.1
    max_tokens: int = 500

def get_nlp_config() -> NLPConfig:
    """Get NLP configuration from environment variables"""
    provider_str = os.getenv("EXTERNAL_NLP_PROVIDER", "local").lower()
    
    provider_map = {
        "openai": NLPProvider.OPENAI,
        "anthropic": NLPProvider.ANTHROPIC,
        "azure_openai": NLPProvider.AZURE_OPENAI,
        "local": NLPProvider.LOCAL
    }
    
    return NLPConfig(
        provider=provider_map.get(provider_str, NLPProvider.LOCAL),
        api_key=os.getenv("EXTERNAL_NLP_API_KEY", ""),
        model=os.getenv("EXTERNAL_NLP_MODEL", "gpt-4o-mini"),
        base_url=os.getenv("EXTERNAL_NLP_BASE_URL", "https://api.openai.com/v1"),
        timeout=float(os.getenv("EXTERNAL_NLP_TIMEOUT", "10.0")),
        max_retries=int(os.getenv("EXTERNAL_NLP_MAX_RETRIES", "2")),
        temperature=float(os.getenv("EXTERNAL_NLP_TEMPERATURE", "0.1")),
        max_tokens=int(os.getenv("EXTERNAL_NLP_MAX_TOKENS", "500"))
    )


# ─── Built-in Matcher Pattern Loader ──────────────────────────────────────────

class MatcherPatternIndex:
    """
    Loads and indexes matcher_patterns.py for fast term extraction.
    Used by both external API prompt building and local fallback extraction.
    """
    
    def __init__(self):
        self._patterns: Dict[str, Any] = {}
        self._synonym_to_condition: Dict[str, str] = {}
        self._phrase_to_condition: Dict[str, str] = {}
        self._regex_patterns: List[Tuple[re.Pattern, str]] = []
        self._all_terms: Set[str] = set()
        self._loaded = False
    
    def load(self):
        """Load matcher patterns from core/matcher_patterns.py"""
        if self._loaded:
            return
            
        try:
            try:
                from ml.triage_engine import MATCHER_PATTERNS
                self._patterns = MATCHER_PATTERNS
            except Exception:
                from core.matcher_patterns import MATCHER_PATTERNS
                self._patterns = MATCHER_PATTERNS
            
            # Build indexes for fast lookup
            for condition, data in self._patterns.items():
                # Index phrases
                for phrase in data.get("phrases", []):
                    phrase_lower = phrase.lower()
                    self._phrase_to_condition[phrase_lower] = condition
                    self._all_terms.add(phrase_lower)
                
                # Index synonyms
                for syn in data.get("synonyms", []):
                    syn_lower = syn.lower()
                    self._synonym_to_condition[syn_lower] = condition
                    self._all_terms.add(syn_lower)
                
                # Compile regex patterns
                for pattern in data.get("regex", []):
                    try:
                        self._regex_patterns.append((re.compile(pattern, re.IGNORECASE), condition))
                    except re.error:
                        pass
                
                # Also add condition name as searchable term
                self._all_terms.add(condition.lower())
            
            self._loaded = True
            logger.info(f"MatcherPatternIndex loaded: {len(self._patterns)} conditions, "
                       f"{len(self._all_terms)} searchable terms, "
                       f"{len(self._regex_patterns)} regex patterns")
                       
        except Exception as e:
            logger.error(f"Failed to load matcher patterns: {e}")
    
    def extract_matching_terms(self, text: str) -> List[Dict[str, Any]]:
        """
        Extract terms from text that match known patterns.
        Returns list of matched terms with their associated conditions.
        """
        if not self._loaded:
            self.load()
            
        text_lower = text.lower()
        matched = []
        seen_conditions = set()
        
        # Exact phrase matching (longest first for priority)
        sorted_phrases = sorted(self._phrase_to_condition.keys(), key=len, reverse=True)
        for phrase in sorted_phrases:
            if phrase in text_lower:
                condition = self._phrase_to_condition[phrase]
                if condition not in seen_conditions:
                    matched.append({
                        "term": phrase,
                        "type": "phrase",
                        "condition": condition,
                        "confidence": 0.9
                    })
                    seen_conditions.add(condition)
        
        # Synonym matching
        for syn, condition in self._synonym_to_condition.items():
            if syn in text_lower and condition not in seen_conditions:
                matched.append({
                    "term": syn,
                    "type": "synonym",
                    "condition": condition,
                    "confidence": 0.8
                })
                seen_conditions.add(condition)
        
        # Regex pattern matching
        for pattern, condition in self._regex_patterns:
            if pattern.search(text_lower) and condition not in seen_conditions:
                matched.append({
                    "term": pattern.pattern,
                    "type": "regex",
                    "condition": condition,
                    "confidence": 0.7
                })
                seen_conditions.add(condition)
        
        return matched
    
    def get_all_conditions(self) -> List[str]:
        """Get list of all known conditions"""
        if not self._loaded:
            self.load()
        return list(self._patterns.keys())
    
    def get_condition_data(self, condition: str) -> Optional[Dict]:
        """Get full pattern data for a condition"""
        if not self._loaded:
            self.load()
        return self._patterns.get(condition)


# ─── External NLP Client ──────────────────────────────────────────────────────

class ExternalNLPClient:
    """
    Client for external NLP APIs (OpenAI, Anthropic, Azure OpenAI).
    ONLY extracts medical terms aligned with matcher patterns.
    Does NOT perform triage calculation.
    """
    
    def __init__(self, config: NLPConfig, matcher_index: MatcherPatternIndex):
        self.config = config
        self.matcher_index = matcher_index
        self.client = httpx.AsyncClient(
            timeout=config.timeout,
            headers={
                "Authorization": f"Bearer {config.api_key}",
                "Content-Type": "application/json"
            } if config.api_key else {"Content-Type": "application/json"}
        )
        
        # Build condition list for prompting
        self._condition_list = matcher_index.get_all_conditions()
        self._condition_sample = self._condition_list[:100]  # Sample for prompt
    
    async def extract_medical_terms(self, text: str) -> Dict[str, Any]:
        """
        Extract medical terms from text using external AI.
        Returns terms aligned with matcher patterns.
        """
        if self.config.provider == NLPProvider.OPENAI:
            return await self._call_openai(text)
        elif self.config.provider == NLPProvider.ANTHROPIC:
            return await self._call_anthropic(text)
        elif self.config.provider == NLPProvider.AZURE_OPENAI:
            return await self._call_azure_openai(text)
        else:
            raise ValueError(f"Unsupported provider: {self.config.provider}")
    
    def _build_extraction_prompt(self, text: str) -> str:
        """Build prompt for term extraction aligned with matcher patterns"""
        conditions_sample = ", ".join(self._condition_sample)
        
        return f"""
You are a medical NLP term extractor. Your job is to identify medical terms from patient text that match our ICD-10-CM condition database.

Patient text: "{text}"

Known conditions (sample): {conditions_sample}

Extract and return ONLY valid JSON with these fields:
{{
    "extracted_terms": [
        {{"term": "exact phrase from text", "matched_condition": "condition name from database", "term_type": "symptom|condition|medication|vital|demographic", "confidence": 0.0-1.0}}
    ],
    "vitals": {{
        "heart_rate": "bpm if mentioned",
        "blood_pressure": "systolic/diastolic if mentioned", 
        "temperature": "celsius if mentioned",
        "spo2": "percentage if mentioned",
        "respiratory_rate": "breaths/min if mentioned",
        "pain_scale": "1-10 if mentioned"
    }},
    "demographics": {{
        "age": "number if mentioned",
        "gender": "male|female|other if mentioned"
    }},
    "emergency_indicators": [
        "phrases indicating emergency from text"
    ],
    "negations": [
        "symptoms explicitly denied"
    ]
}}

Rules:
1. ONLY extract terms that appear in the patient text
2. Match terms to known conditions when possible
3. term_type: symptom (what patient feels), condition (disease name), medication, vital, demographic
4. confidence: how certain the match is
5. If no condition match, use null for matched_condition
6. Include emergency phrases like "crushing chest pain", "not breathing", "unconscious"
"""
    
    async def _call_openai(self, text: str) -> Dict[str, Any]:
        prompt = self._build_extraction_prompt(text)
        
        payload = {
            "model": self.config.model,
            "messages": [
                {"role": "system", "content": "You are a medical term extractor. Extract terms from patient text and match to ICD-10-CM conditions. Return ONLY valid JSON."},
                {"role": "user", "content": prompt}
            ],
            "temperature": self.config.temperature,
            "max_tokens": self.config.max_tokens,
            "response_format": {"type": "json_object"}
        }
        
        for attempt in range(self.config.max_retries + 1):
            try:
                response = await self.client.post(
                    f"{self.config.base_url}/chat/completions",
                    json=payload
                )
                response.raise_for_status()
                result = response.json()
                content = result["choices"][0]["message"]["content"]
                return json.loads(content)
            except Exception as e:
                logger.warning(f"OpenAI API attempt {attempt + 1} failed: {e}")
                if attempt == self.config.max_retries:
                    raise
                await asyncio.sleep(2 ** attempt)
        
        raise Exception("Max retries exceeded for OpenAI API")
    
    async def _call_anthropic(self, text: str) -> Dict[str, Any]:
        prompt = self._build_extraction_prompt(text)
        
        payload = {
            "model": self.config.model or "claude-3-haiku-20240307",
            "max_tokens": self.config.max_tokens,
            "temperature": self.config.temperature,
            "messages": [
                {"role": "user", "content": f"{prompt}\n\nReturn ONLY valid JSON."}
            ]
        }
        
        headers = {
            "x-api-key": self.config.api_key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json"
        }
        
        for attempt in range(self.config.max_retries + 1):
            try:
                response = await self.client.post(
                    f"{self.config.base_url}/v1/messages",
                    json=payload,
                    headers=headers
                )
                response.raise_for_status()
                result = response.json()
                content = result["content"][0]["text"]
                return json.loads(content)
            except Exception as e:
                logger.warning(f"Anthropic API attempt {attempt + 1} failed: {e}")
                if attempt == self.config.max_retries:
                    raise
                await asyncio.sleep(2 ** attempt)
        
        raise Exception("Max retries exceeded for Anthropic API")
    
    async def _call_azure_openai(self, text: str) -> Dict[str, Any]:
        prompt = self._build_extraction_prompt(text)
        
        deployment = os.getenv("AZURE_OPENAI_DEPLOYMENT", self.config.model)
        api_version = os.getenv("AZURE_OPENAI_API_VERSION", "2024-02-15-preview")
        
        payload = {
            "messages": [
                {"role": "system", "content": "You are a medical term extractor. Extract terms from patient text and match to ICD-10-CM conditions. Return ONLY valid JSON."},
                {"role": "user", "content": prompt}
            ],
            "temperature": self.config.temperature,
            "max_tokens": self.config.max_tokens,
            "response_format": {"type": "json_object"}
        }
        
        url = f"{self.config.base_url}/openai/deployments/{deployment}/chat/completions?api-version={api_version}"
        
        for attempt in range(self.config.max_retries + 1):
            try:
                response = await self.client.post(url, json=payload)
                response.raise_for_status()
                result = response.json()
                content = result["choices"][0]["message"]["content"]
                return json.loads(content)
            except Exception as e:
                logger.warning(f"Azure OpenAI API attempt {attempt + 1} failed: {e}")
                if attempt == self.config.max_retries:
                    raise
                await asyncio.sleep(2 ** attempt)
        
        raise Exception("Max retries exceeded for Azure OpenAI API")
    
    async def close(self):
        await self.client.aclose()


# ─── Failsafe Term Extraction Service ─────────────────────────────────────────

class FailsafeTermExtractionService:
    """
    Term extraction with automatic fallback:
    1. External AI API (OpenAI, Anthropic, Azure) - extracts terms aligned with matcher patterns
    2. Built-in matcher-based extraction (always runs, uses matcher_patterns.py)
    
    TRIAGE CALCULATION is NOT done here - it's handled by GNN+ANN+Decision Tree in triage_engine.py
    """
    
    def __init__(self):
        self.config = get_nlp_config()
        self.matcher_index = MatcherPatternIndex()
        self.matcher_index.load()
        
        self.external_client: Optional[ExternalNLPClient] = None
        
        # Initialize external client if configured
        if self.config.provider != NLPProvider.LOCAL and self.config.api_key:
            self.external_client = ExternalNLPClient(self.config, self.matcher_index)
            logger.info(f"External NLP initialized: {self.config.provider.value} ({self.config.model})")
        else:
            logger.info("External NLP not configured, using built-in matcher-based extraction only")
    
    async def extract_medical_terms(self, text: str) -> Dict[str, Any]:
        """
        Extract medical terms from text with automatic fallback.
        
        Returns:
            - extracted_terms: List of terms matched to conditions
            - vitals: Vital signs from text
            - demographics: Age, gender from text
            - emergency_indicators: Emergency phrases detected
            - negations: Symptoms denied
            - source: "external", "builtin", or "combined"
        """
        external_result = None
        
        # Try external API first if available
        if self.external_client:
            try:
                external_result = await self.external_client.extract_medical_terms(text)
                logger.info("External NLP term extraction successful")
            except Exception as e:
                logger.warning(f"External NLP failed, falling back to built-in: {e}")
                external_result = None
        
        # ALWAYS run built-in matcher-based extraction (failsafe + primary)
        builtin_result = self._run_builtin_extraction(text)
        
        # Combine results (external enhances built-in, built-in is authoritative)
        combined = self._combine_results(external_result, builtin_result)
        
        return combined
    
    def _run_builtin_extraction(self, text: str) -> Dict[str, Any]:
        """
        Built-in term extraction using matcher_patterns.py data.
        This is the FAILSAFE - always works without external dependencies.
        """
        matched = self.matcher_index.extract_matching_terms(text)
        
        # Extract vitals using regex
        vitals = self._extract_vitals(text)
        demographics = self._extract_demographics(text)
        emergency_indicators = self._extract_emergency_indicators(text)
        negations = self._extract_negations(text)
        
        # Convert matched terms to extracted_terms format
        extracted_terms = []
        for m in matched:
            extracted_terms.append({
                "term": m["term"],
                "matched_condition": m["condition"],
                "term_type": "symptom" if m["type"] in ["phrase", "synonym"] else "condition",
                "confidence": m["confidence"]
            })
        
        return {
            "extracted_terms": extracted_terms,
            "vitals": vitals,
            "demographics": demographics,
            "emergency_indicators": emergency_indicators,
            "negations": negations,
            "source": "builtin"
        }
    
    def _extract_vitals(self, text: str) -> Dict[str, Optional[str]]:
        """Extract vital signs from text using regex"""
        vitals = {}
        text_lower = text.lower()
        
        # Heart rate
        hr_match = re.search(r'(?:heart rate|hr|pulse)\s*(?:is|:|=)?\s*(\d{2,3})', text_lower)
        if hr_match:
            vitals["heart_rate"] = hr_match.group(1)
        
        # Blood pressure
        bp_match = re.search(r'(?:bp|blood pressure)\s*(?:is|:|=)?\s*(\d{2,3})\s*[/\-]\s*(\d{2,3})', text_lower)
        if bp_match:
            vitals["blood_pressure"] = f"{bp_match.group(1)}/{bp_match.group(2)}"
        
        # Temperature
        temp_match = re.search(r'(?:temp|temperature|fever)\s*(?:is|:|=)?\s*(\d{2,3}(?:\.\d)?)', text_lower)
        if temp_match:
            vitals["temperature"] = temp_match.group(1)
        
        # SpO2
        spo2_match = re.search(r'(?:spo2|oxygen|saturation|o2)\s*(?:is|:|=)?\s*(\d{2,3})', text_lower)
        if spo2_match:
            vitals["spo2"] = spo2_match.group(1)
        
        # Respiratory rate
        rr_match = re.search(r'(?:respiratory rate|rr|breathing rate)\s*(?:is|:|=)?\s*(\d{1,2})', text_lower)
        if rr_match:
            vitals["respiratory_rate"] = rr_match.group(1)
        
        # Pain scale
        pain_match = re.search(r'(?:pain|pain scale)\s*(?:is|:|=)?\s*(\d{1,2})\s*(?:/10|out of 10)?', text_lower)
        if pain_match:
            vitals["pain_scale"] = pain_match.group(1)
        
        return vitals
    
    def _extract_demographics(self, text: str) -> Dict[str, Optional[str]]:
        """Extract age and gender from text"""
        demographics = {}
        text_lower = text.lower()
        
        # Age
        age_match = re.search(r'(?:age|aged|years old|yr|yo)\s*(?:is|:|=)?\s*(\d{1,3})', text_lower)
        if age_match:
            demographics["age"] = age_match.group(1)
        
        # Gender
        if re.search(r'\b(male|man|he|him|his)\b', text_lower):
            demographics["gender"] = "male"
        elif re.search(r'\b(female|woman|she|her)\b', text_lower):
            demographics["gender"] = "female"
        
        return demographics
    
    def _extract_emergency_indicators(self, text: str) -> List[str]:
        """Extract emergency phrases from text"""
        text_lower = text.lower()
        emergency_phrases = [
            "not breathing", "cardiac arrest", "no pulse", "unconscious", "unresponsive",
            "anaphylaxis", "anaphylactic", "status epilepticus", "massive hemorrhage",
            "crushing chest", "can't breathe", "difficulty breathing", "shortness of breath",
            "worst headache", "slurred speech", "facial droop", "arm weakness",
            "severe bleeding", "hemorrhage", "stroke", "heart attack", "overdose",
            "not responding", "collapsed", "fainting", "cyanosis", "turning blue"
        ]
        
        found = []
        for phrase in emergency_phrases:
            if phrase in text_lower:
                found.append(phrase)
        return found
    
    def _extract_negations(self, text: str) -> List[str]:
        """Extract negated symptoms (symptoms patient denies)"""
        text_lower = text.lower()
        negation_patterns = [
            r'no\s+(\w+)',
            r'not\s+(\w+)',
            r'den(?:y|ies)\s+(\w+)',
            r'without\s+(\w+)',
            r'absence of\s+(\w+)',
        ]
        
        negations = []
        for pattern in negation_patterns:
            matches = re.finditer(pattern, text_lower)
            for match in matches:
                negations.append(match.group(1))
        
        return negations
    
    def _combine_results(self, external: Optional[Dict], builtin: Dict) -> Dict[str, Any]:
        """Combine external and built-in results"""
        if not external:
            return {**builtin, "source": "builtin_only"}
        
        # Merge extracted terms (deduplicate by term)
        all_terms = {}
        
        # Built-in terms are authoritative
        for term in builtin.get("extracted_terms", []):
            key = term.get("term", "").lower()
            all_terms[key] = {**term, "source": "builtin"}
        
        # External terms enhance
        for term in external.get("extracted_terms", []):
            key = term.get("term", "").lower()
            existing = all_terms.get(key)
            if existing:
                # Boost confidence if both sources found it
                term["confidence"] = min(1.0, term.get("confidence", 0.5) + 0.15)
                term["source"] = "combined"
            else:
                term["source"] = "external"
            all_terms[key] = term
        
        # Use external vitals/demographics if available, else builtin
        vitals = external.get("vitals") or builtin.get("vitals", {})
        demographics = external.get("demographics") or builtin.get("demographics", {})
        
        # Combine emergency indicators
        all_emergency = list(set(
            builtin.get("emergency_indicators", []) + 
            external.get("emergency_indicators", [])
        ))
        
        # Combine negations
        all_negations = list(set(
            builtin.get("negations", []) + 
            external.get("negations", [])
        ))
        
        return {
            "extracted_terms": list(all_terms.values()),
            "vitals": vitals,
            "demographics": demographics,
            "emergency_indicators": all_emergency,
            "negations": all_negations,
            "source": "combined" if external else "builtin",
            "external_provider": self.config.provider.value if self.external_client else "none"
        }
    
    async def close(self):
        if self.external_client:
            await self.external_client.close()


# ─── Integration with Triage Engine ──────────────────────────────────────────

class TermExtractionForTriage:
    """
    Converts extracted terms into format expected by MLTriageEngine.predict()
    TRIAGE CALCULATION is done by GNN+ANN+Decision Tree in triage_engine.py
    """
    
    def __init__(self):
        self.extraction_service = FailsafeTermExtractionService()
    
    async def process_patient_text(self, text: str) -> Tuple[List[str], Dict[str, str], Dict[str, Optional[str]], Dict[str, Any]]:
        """
        Process patient text and return format compatible with MLTriageEngine.predict()
        
        Returns:
            - symptoms: List of symptom terms (for triage engine)
            - symptom_severities: Dict mapping symptom -> severity
            - symptom_durations: Dict mapping symptom -> duration
            - metadata: Additional extracted info (vitals, demographics, conditions, etc.)
        """
        result = await self.extraction_service.extract_medical_terms(text)
        
        symptoms = []
        symptom_severities = {}
        symptom_durations = {}
        
        # Convert extracted terms to symptom list
        for term_data in result.get("extracted_terms", []):
            term = term_data.get("term")
            if term:
                symptoms.append(term)
                # Default severity - will be inferred by triage engine from context
                symptom_severities[term] = "moderate"
                symptom_durations[term] = None
        
        metadata = {
            "extracted_terms": result.get("extracted_terms", []),
            "vitals": result.get("vitals", {}),
            "demographics": result.get("demographics", {}),
            "emergency_indicators": result.get("emergency_indicators", []),
            "negations": result.get("negations", []),
            "nlp_source": result.get("source", "unknown"),
            "external_provider": result.get("external_provider", "none")
        }
        
        return symptoms, symptom_severities, symptom_durations, metadata
    
    async def close(self):
        await self.extraction_service.close()


# ─── Singleton Instance ──────────────────────────────────────────────────────

_term_extraction_service: Optional[TermExtractionForTriage] = None

def get_term_extraction_service() -> TermExtractionForTriage:
    global _term_extraction_service
    if _term_extraction_service is None:
        _term_extraction_service = TermExtractionForTriage()
    return _term_extraction_service


# ─── Example Usage ────────────────────────────────────────────────────────────

async def example_usage():
    """Example of how to use the term extraction service"""
    service = get_term_extraction_service()
    
    test_text = "I have been having crushing chest pain for 2 hours, difficulty breathing, and I'm sweating profusely. I'm 55 years old male."
    
    symptoms, severities, durations, metadata = await service.process_patient_text(test_text)
    
    print("Extracted Symptoms:", symptoms)
    print("Severities:", severities)
    print("Durations:", durations)
    print("Extracted Terms:", metadata["extracted_terms"])
    print("Vitals:", metadata["vitals"])
    print("Demographics:", metadata["demographics"])
    print("Emergency Indicators:", metadata["emergency_indicators"])
    print("NLP Source:", metadata["nlp_source"])
    
    await service.close()

if __name__ == "__main__":
    asyncio.run(example_usage())