"""
Swasthara AI — ML Triage Engine v2
Real ICD-10-CM data: matcher_patterns.py + graph_nodes.py + graph_edges.py

Ensemble: GNN (30%) + ANN (35%) + Decision Tree (35%)
"""

import re
import numpy as np
from typing import List, Dict, Any, Optional, Tuple
import os
import json

from models.schemas import TriageLevel, TriageResult

_ml_dir = os.path.dirname(os.path.abspath(__file__))
_core_dir = os.path.join(os.path.dirname(_ml_dir), "core")
_model_dir = os.path.join(_ml_dir, "models")
os.makedirs(_model_dir, exist_ok=True)

# Model file paths
ANN_MODEL_PATH = os.path.join(_model_dir, "triage_ann_weights.npz")
ANN_CONFIG_PATH = os.path.join(_model_dir, "triage_ann_config.json")

# ─────────────────────────────────────────────
# DATA LOADERS
# ─────────────────────────────────────────────

def _load_matcher_patterns():
    try:
        from core.matcher_patterns import MATCHER_PATTERNS, TRIAGE_INDEX
        return MATCHER_PATTERNS, TRIAGE_INDEX
    except Exception:
        fpath = os.path.join(_core_dir, "matcher_patterns.py")
        ns = {}
        try:
            with open(fpath, "r", encoding="utf-8") as f:
                code = f.read()
            exec(compile(code, fpath, "exec"), ns)
            return ns.get("MATCHER_PATTERNS", {}), ns.get("TRIAGE_INDEX", {})
        except Exception as e:
            print(f"[WARN] matcher_patterns load failed: {e}")
            return {}, {}

def _load_graph_data():
    """Parse graph nodes and edges directly via regex (35x faster, no networkx)."""
    edges_path = os.path.join(_core_dir, "graph_edges.py")
    nodes_path = os.path.join(_core_dir, "graph_nodes.py")
    symptom_nodes = set()
    disease_nodes = set()
    symptom_to_disease: Dict[str, List[Tuple[str, float]]] = {}
    disease_to_triage: Dict[str, Tuple[int, float]] = {}

    try:
        edge_pat = re.compile(r'G\.add_edge\("([^"]+)",\s*"([^"]+)",\s*weight=([\d.]+)\)')
        with open(edges_path, "r", encoding="utf-8") as f:
            for m in edge_pat.finditer(f.read()):
                u, v, w = m.group(1), m.group(2), float(m.group(3))
                if v.startswith("level_"):
                    disease_to_triage[u] = (int(v.split("_")[1]), w)
                else:
                    symptom_to_disease.setdefault(u, []).append((v, w))

        node_pat = re.compile(r'G\.add_node\("([^"]+)",\s*type="([^"]+)"\)')
        with open(nodes_path, "r", encoding="utf-8") as f:
            for m in node_pat.finditer(f.read()):
                node, ntype = m.group(1), m.group(2)
                if ntype == "symptom":
                    symptom_nodes.add(node)
                    disease_nodes.discard(node)
                else:
                    disease_nodes.add(node)
                    symptom_nodes.discard(node)

        print(f"[GNN] Loaded graph: {len(symptom_nodes)} symptom nodes, "
              f"{len(disease_to_triage)} disease-to-triage edges")
    except Exception as e:
        print(f"[WARN] Graph parse failed: {e}")

    return symptom_nodes, disease_nodes, symptom_to_disease, disease_to_triage


print("[Swasthara AI] Initialising ML data...")
MATCHER_PATTERNS, TRIAGE_INDEX = _load_matcher_patterns()
SYMPTOM_NODES, DISEASE_NODES, SYMPTOM_TO_DISEASE, DISEASE_TO_TRIAGE = _load_graph_data()
print(f"[Swasthara AI] Ready - {len(MATCHER_PATTERNS)} ICD conditions, "
      f"{len(SYMPTOM_TO_DISEASE)} symptom-to-disease edges, "
      f"{len(DISEASE_TO_TRIAGE)} disease-to-triage edges")

# ─────────────────────────────────────────────
# TRIAGE METADATA
# ─────────────────────────────────────────────

TRIAGE_LEVEL_WEIGHTS = {1: 1.0, 2: 0.85, 3: 0.70, 4: 0.55, 5: 0.40}

TRIAGE_DESCRIPTIONS = {
    1: "IMMEDIATE — Life-threatening, resuscitate now",
    2: "EMERGENT — Potentially life-threatening, attend within 10–15 min",
    3: "URGENT — Serious condition, seen within 30 min",
    4: "SEMI-URGENT — Less serious, within 60 min",
    5: "NON-URGENT — Minor/chronic, can wait hours",
}

TRIAGE_ACTIONS = {
    1: {
        "action": "Call emergency services (108 / 112) IMMEDIATELY",
        "time": "Immediate — seconds to minutes",
        "immediate_actions": [
            "Call 108 or 112 immediately",
            "Do not move patient if trauma suspected",
            "Keep patient conscious and calm",
            "Be ready to perform CPR if trained",
            "Unlock door for ambulance crew",
        ],
        "do_not_do": [
            "Do NOT delay calling ambulance",
            "Do NOT give food or water",
            "Do NOT leave patient alone",
            "Do NOT drive yourself to hospital",
        ]
    },
    2: {
        "action": "Proceed to Emergency Department immediately",
        "time": "Within 10–15 minutes",
        "immediate_actions": [
            "Proceed to Emergency Department now",
            "Call hospital ahead if possible",
            "Keep patient calm and still",
            "Monitor for worsening symptoms",
        ],
        "do_not_do": [
            "Do NOT wait for a scheduled appointment",
            "Do NOT ignore worsening symptoms",
            "Do NOT self-medicate",
        ]
    },
    3: {
        "action": "Visit Emergency or Urgent Care Center within 30 minutes",
        "time": "Within 30 minutes",
        "immediate_actions": [
            "Head to nearest emergency facility",
            "Stay hydrated unless vomiting",
            "Track your symptoms carefully",
            "Take existing prescribed medications",
        ],
        "do_not_do": [
            "Do NOT ignore sudden worsening",
            "Do NOT self-medicate with strong drugs",
        ]
    },
    4: {
        "action": "Visit a clinic or doctor within 1–2 hours",
        "time": "Within 60 minutes",
        "immediate_actions": [
            "Book appointment at nearby clinic",
            "Rest and stay comfortable",
            "Stay well hydrated",
            "Monitor temperature if fever is present",
        ],
        "do_not_do": [
            "Do NOT self-diagnose and treat",
            "Do NOT ignore symptoms that persist",
        ]
    },
    5: {
        "action": "Schedule a routine appointment with your physician",
        "time": "Within today or the next day",
        "immediate_actions": [
            "Book a routine appointment",
            "Rest adequately",
            "Maintain good hydration",
            "Note symptom patterns for the doctor",
        ],
        "do_not_do": [
            "Do NOT skip the appointment",
            "Do NOT use unprescribed medications long-term",
        ]
    }
}

# ─────────────────────────────────────────────
# ICD-10-CM PATTERN MATCHER
# ─────────────────────────────────────────────

def match_symptoms_to_conditions(text: str, top_k: int = 8) -> List[Dict[str, Any]]:
    """Match free text against 4649 ICD-10-CM conditions."""
    text_lower = text.lower()
    results = []

    for disease, data in MATCHER_PATTERNS.items():
        score = 0.0
        matched = []

        for phrase in data.get("phrases", []):
            if phrase and phrase in text_lower:
                score = max(score, 0.88)
                matched.append(phrase)

        for syn in data.get("synonyms", []):
            if syn and syn.lower() in text_lower:
                score = max(score, 0.78)

        if score < 0.5:
            for pattern in data.get("regex", []):
                try:
                    if pattern and re.search(pattern, text_lower):
                        score = max(score, 0.68)
                        break
                except re.error:
                    pass

        if score > 0:
            triage_info = data.get("triage", ("level_5", 0.40))
            lvl = int(triage_info[0].split("_")[1])
            results.append({
                "condition": disease,
                "icd": data.get("icd", ""),
                "triage_level": lvl,
                "triage_weight": triage_info[1],
                "confidence": round(score, 3),
                "matched": matched[:2],
            })

    results.sort(key=lambda x: (x["confidence"], -x["triage_level"]), reverse=True)
    return results[:top_k]


# ─────────────────────────────────────────────
# GNN — Graph Neural Network
# ─────────────────────────────────────────────

class GraphNeuralNetworkScorer:
    """
    2-hop message passing on the ICD knowledge graph:
    input_text → symptom_nodes → disease_nodes → triage_level
    """

    def __init__(self):
        self.s2d = SYMPTOM_TO_DISEASE
        self.d2t = DISEASE_TO_TRIAGE
        # Pre-tokenise symptom node names for fast matching
        self._node_tokens = {
            node: set(node.lower().split())
            for node in SYMPTOM_NODES
        }

    def _match_symptom_nodes(self, text: str) -> List[Tuple[str, float]]:
        text_lower = text.lower()
        text_words = set(text_lower.split())
        matched = []

        for node, node_tokens in self._node_tokens.items():
            node_lower = node.lower()
            # Exact substring
            if len(node_lower) > 4 and node_lower in text_lower:
                matched.append((node, 0.95))
            # Token overlap (≥2 shared words)
            elif len(node_tokens) >= 2:
                overlap = len(node_tokens & text_words)
                if overlap >= 2:
                    score = overlap / len(node_tokens)
                    if score >= 0.5:
                        matched.append((node, min(0.80, score)))

        # Deduplicate keeping best score
        best: Dict[str, float] = {}
        for n, s in matched:
            if s > best.get(n, 0):
                best[n] = s
        return list(best.items())

    def score(self, symptoms: List[str], full_text: str) -> Tuple[float, List[Dict]]:
        combined = " ".join(symptoms) + " " + full_text
        matched_symptoms = self._match_symptom_nodes(combined)

        if not matched_symptoms:
            return 0.25, []

        # Hop 1: symptom → disease
        disease_scores: Dict[str, float] = {}
        for sym_node, node_score in matched_symptoms:
            for disease, edge_w in self.s2d.get(sym_node, []):
                contrib = node_score * edge_w
                if contrib > disease_scores.get(disease, 0):
                    disease_scores[disease] = contrib

        if not disease_scores:
            return 0.25, []

        # Hop 2: disease → triage
        triage_scores = []
        candidates = []
        for disease, dscore in sorted(disease_scores.items(), key=lambda x: -x[1])[:25]:
            if disease in self.d2t:
                lvl, triage_w = self.d2t[disease]
                urgency = (6 - lvl) / 5.0  # level1→1.0, level5→0.2
                combined_score = dscore * urgency * triage_w
                triage_scores.append(combined_score)
                candidates.append({
                    "disease": disease,
                    "triage_level": lvl,
                    "score": round(combined_score, 4),
                })

        if not triage_scores:
            return 0.25, []

        max_s = max(triage_scores)
        mean_s = sum(triage_scores) / len(triage_scores)
        gnn_score = 0.65 * max_s + 0.35 * mean_s
        density_bonus = min(0.08, len(matched_symptoms) * 0.008)
        gnn_score = min(1.0, gnn_score + density_bonus)

        candidates.sort(key=lambda x: -x["score"])
        return round(float(gnn_score), 4), candidates[:5]


# ─────────────────────────────────────────────
# ANN — Artificial Neural Network
# ─────────────────────────────────────────────

class TriageANN:
    """28-feature feedforward network (28 → 64 → 32 → 1)."""

    HIGH_URGENCY = {
        "chest pain": 0.92, "crushing chest": 0.96, "can't breathe": 0.94,
        "difficulty breathing": 0.91, "shortness of breath": 0.88,
        "seizure": 0.96, "convulsion": 0.95, "unconscious": 0.97,
        "not responding": 0.97, "collapsed": 0.94, "fainting": 0.85,
        "severe bleeding": 0.93, "hemorrhage": 0.90, "stroke": 0.95,
        "heart attack": 0.96, "anaphylaxis": 0.97, "overdose": 0.92,
        "worst headache": 0.92, "paralysis": 0.89, "slurred speech": 0.90,
        "facial droop": 0.93, "arm weakness sudden": 0.88,
    }

    LOW_URGENCY = {
        "mild": -0.14, "slight": -0.11, "minor": -0.12,
        "chronic": -0.10, "for months": -0.12, "for weeks": -0.09,
    }

    SYSTEM_MAP = {
        "cardiac": 0, "respiratory": 1, "neurological": 2, "gastrointestinal": 3,
        "trauma": 4, "infection": 5, "dermatological": 6, "musculoskeletal": 7,
        "urological": 8, "psychiatric": 9,
    }

    def __init__(self):
        self._load_or_initialize_weights()

    def _load_or_initialize_weights(self):
        """Load saved weights or initialize with fixed seed for reproducibility"""
        if os.path.exists(ANN_MODEL_PATH) and os.path.exists(ANN_CONFIG_PATH):
            try:
                data = np.load(ANN_MODEL_PATH)
                self.W1 = data['W1']
                self.b1 = data['b1']
                self.W2 = data['W2']
                self.b2 = data['b2']
                self.W3 = data['W3']
                self.b3 = data['b3']
                print(f"[TriageANN] Loaded trained weights from {ANN_MODEL_PATH}")
                return
            except Exception as e:
                print(f"[TriageANN] Failed to load weights: {e}, initializing new weights")
        
        # Initialize with fixed seed for reproducibility
        np.random.seed(42)
        self.W1 = np.random.randn(28, 64) * 0.08
        self.b1 = np.zeros(64)
        self.W2 = np.random.randn(64, 32) * 0.08
        self.b2 = np.zeros(32)
        self.W3 = np.random.randn(32, 1) * 0.08
        self.b3 = np.zeros(1)
        print("[TriageANN] Initialized new weights with fixed seed")

    def save_weights(self):
        """Save the current weights to disk"""
        try:
            np.savez(ANN_MODEL_PATH, 
                     W1=self.W1, b1=self.b1,
                     W2=self.W2, b2=self.b2,
                     W3=self.W3, b3=self.b3)
            config = {
                "input_size": 28,
                "hidden1_size": 64,
                "hidden2_size": 32,
                "output_size": 1,
                "architecture": "28 -> 64 -> 32 -> 1"
            }
            with open(ANN_CONFIG_PATH, 'w') as f:
                json.dump(config, f, indent=2)
            print(f"[TriageANN] Saved weights to {ANN_MODEL_PATH}")
        except Exception as e:
            print(f"[TriageANN] Failed to save weights: {e}")

    def _relu(self, x): return np.maximum(0, x)
    def _sigmoid(self, x): return 1 / (1 + np.exp(-np.clip(x, -500, 500)))

    def extract_features(self, text: str, symptoms: List[str], severities: List[str],
                         matched: List[Dict], age: Optional[int],
                         vitals: Optional[Dict]) -> np.ndarray:
        f = np.zeros(28)
        tl = text.lower()

        for kw, idx in self.SYSTEM_MAP.items():
            if kw in tl: f[idx] = 1.0

        urgency_hits = [s for kw, s in self.HIGH_URGENCY.items() if kw in tl]
        f[10] = max(urgency_hits) if urgency_hits else 0.0

        low_mod = sum(v for kw, v in self.LOW_URGENCY.items() if kw in tl)
        f[11] = max(-1.0, low_mod)

        f[12] = min(1.0, len(symptoms) / 8.0)

        sev_map = {"critical": 0, "severe": 1, "moderate": 2, "mild": 3}
        counts = [0, 0, 0, 0]
        for s in severities:
            if s in sev_map: counts[sev_map[s]] += 1
        n = max(len(severities), 1)
        f[13], f[14], f[15], f[16] = counts[0]/n, counts[1]/n, counts[2]/n, counts[3]/n

        if matched:
            best = matched[0]
            f[17] = TRIAGE_LEVEL_WEIGHTS.get(best.get("triage_level", 5), 0.40)
            f[18] = best.get("confidence", 0.5)
        emerg_matches = sum(1 for c in matched if c.get("triage_level", 5) <= 2)
        f[19] = min(1.0, emerg_matches / 3.0)

        if age:
            f[20] = 0.9 if (age < 2 or age > 75) else (0.7 if (age < 12 or age > 65) else 0.4)
        else:
            f[20] = 0.5

        if vitals:
            hr = vitals.get("heart_rate", 75)
            sbp = vitals.get("systolic_bp", 120)
            temp = vitals.get("temperature", 37.0)
            spo2 = vitals.get("spo2", 98)
            rr = vitals.get("respiratory_rate", 16)
            pain = vitals.get("pain_scale", 5)
            f[21] = 1.0 if (hr > 120 or hr < 50) else hr / 150.0
            f[22] = 1.0 if (sbp > 180 or sbp < 90) else abs(sbp - 120) / 80.0
            f[23] = max(0, (temp - 36.5) / 3.0)
            f[24] = max(0, (100 - spo2) / 10.0)
            f[25] = 1.0 if (rr > 25 or rr < 8) else rr / 30.0
            f[26] = pain / 10.0
        return f

    def predict(self, features: np.ndarray) -> float:
        h1 = self._relu(features @ self.W1 + self.b1)
        h2 = self._relu(h1 @ self.W2 + self.b2)
        raw = float(self._sigmoid(h2 @ self.W3 + self.b3)[0])
        urgency_signal = float(features[10])
        return round(min(1.0, 0.55 * raw + 0.45 * urgency_signal), 4)


# ─────────────────────────────────────────────
# CLINICAL DECISION TREE (ESI-based)
# ─────────────────────────────────────────────

class ClinicalDecisionTree:
    LEVEL_1 = [
        "not breathing", "cardiac arrest", "no pulse", "unconscious", "unresponsive",
        "anaphylaxis", "anaphylactic", "status epilepticus", "massive hemorrhage",
        "aortic dissection", "tension pneumothorax", "subarachnoid hemorrhage",
        "necrotizing fasciitis", "opioid overdose", "heat stroke", "drowning",
        "eclampsia", "cord prolapse", "gas gangrene", "cyanide poisoning",
    ]
    LEVEL_2 = [
        "chest pain", "shortness of breath", "difficulty breathing", "seizure",
        "stroke", "syncope", "fainting", "altered consciousness", "head trauma",
        "severe abdominal", "vomiting blood", "coughing blood", "hemoptysis",
        "sudden severe headache", "worst headache of life", "paralysis sudden",
        "facial droop", "slurred speech", "severe allergic",
    ]

    def predict(self, text: str, symptoms: List[str], severities: List[str],
                matched: List[Dict], age: Optional[int]) -> Tuple[int, float]:
        tl = text.lower()

        if any(kw in tl for kw in self.LEVEL_1):
            return 1, 0.97

        if matched:
            best = matched[0]
            if best["triage_level"] == 1 and best["confidence"] >= 0.75:
                return 1, 0.93
            if best["triage_level"] == 2 and best["confidence"] >= 0.70:
                return 2, 0.88

        l2_hits = sum(1 for kw in self.LEVEL_2 if kw in tl)
        critical_sev = sum(1 for s in severities if s in ["critical", "severe"])
        if l2_hits >= 1 and critical_sev >= 1:
            return 2, 0.87
        if l2_hits >= 2:
            return 2, 0.84
        if critical_sev >= 2:
            return 2, 0.82

        if age and (age < 3 or age > 80) and critical_sev >= 1:
            return 2, 0.80

        if matched:
            avg_lvl = sum(c["triage_level"] for c in matched[:3]) / min(3, len(matched))
            if avg_lvl <= 2.2:
                return 2, 0.80
            if avg_lvl <= 3.2:
                return 3, 0.74
            if avg_lvl <= 4.0:
                return 4, 0.70

        moderate_count = sum(1 for s in severities if s == "moderate")
        if moderate_count >= 2 or critical_sev >= 1:
            return 3, 0.72
        if moderate_count >= 1:
            return 4, 0.68
        return 5, 0.65

    def get_score(self, level: int) -> float:
        return TRIAGE_LEVEL_WEIGHTS.get(level, 0.40)


# ─────────────────────────────────────────────
# ENSEMBLE
# ─────────────────────────────────────────────

class MLTriageEngine:
    GNN_W = 0.30
    ANN_W = 0.35
    DT_W = 0.35

    def __init__(self):
        self.gnn = GraphNeuralNetworkScorer()
        self.ann = TriageANN()
        self.dt = ClinicalDecisionTree()
        # Save initial weights if they were newly initialized (not loaded)
        if not os.path.exists(ANN_MODEL_PATH):
            self.ann.save_weights()

    def _score_to_level(self, score: float) -> int:
        if score >= 0.88: return 1
        if score >= 0.72: return 2
        if score >= 0.55: return 3
        if score >= 0.38: return 4
        return 5

    def train_ann(self, training_data: List[Dict], epochs: int = 100, learning_rate: float = 0.01):
        """
        Train the ANN on labeled triage data.
        
        Args:
            training_data: List of dicts with keys:
                - symptoms: List[str]
                - symptom_severities: Dict[str, str]
                - full_text: str
                - patient_age: Optional[int]
                - vital_signs: Optional[Dict]
                - medical_history: Optional[List[str]]
                - target_level: int (1-5)
            epochs: Number of training epochs
            learning_rate: Learning rate for gradient descent
        """
        print(f"[TriageANN] Starting training on {len(training_data)} samples for {epochs} epochs...")
        
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            
            for sample in training_data:
                # Extract features
                symptoms = sample.get("symptoms", [])
                symptom_severities = sample.get("symptom_severities", {})
                full_text = sample.get("full_text", " ".join(symptoms))
                patient_age = sample.get("patient_age")
                vital_signs = sample.get("vital_signs")
                medical_history = sample.get("medical_history")
                target_level = sample.get("target_level", 3)
                
                sev_list = [symptom_severities.get(s, "moderate") for s in symptoms]
                combined = full_text or " ".join(symptoms)
                matched = match_symptoms_to_conditions(combined, top_k=8)
                
                features = self.ann.extract_features(combined, symptoms, sev_list, matched, patient_age, vital_signs)
                
                # Forward pass
                h1 = self.ann._relu(features @ self.ann.W1 + self.ann.b1)
                h2 = self.ann._relu(h1 @ self.ann.W2 + self.ann.b2)
                raw = self.ann._sigmoid(h2 @ self.ann.W3 + self.ann.b3)[0]
                urgency_signal = float(features[10])
                pred_score = 0.55 * raw + 0.45 * urgency_signal
                pred_level = self._score_to_level(pred_score)
                
                # Target score
                target_score = TRIAGE_LEVEL_WEIGHTS.get(target_level, 0.40)
                
                # Loss (MSE)
                loss = (pred_score - target_score) ** 2
                total_loss += loss
                
                if pred_level == target_level:
                    correct += 1
                
                # Backward pass (simple gradient descent)
                # dL/dW3 = dL/dpred * dpred/draw * draw/dW3
                dL_dpred = 2 * (pred_score - target_score)
                dpred_draw = 0.55 * self.ann._sigmoid(raw) * (1 - self.ann._sigmoid(raw))
                draw_dW3 = h2.T
                
                grad_W3 = dL_dpred * dpred_draw * draw_dW3
                grad_b3 = dL_dpred * dpred_draw * np.ones_like(self.ann.b3)
                
                # Backprop to W2
                dL_dh2 = (dL_dpred * dpred_draw) * (self.ann.W3 @ np.ones((1, 1)))
                dh2_dh1 = (h1 > 0).astype(float)
                dL_dh1 = dL_dh2 @ self.ann.W2.T * dh2_dh1
                
                grad_W2 = h1.T @ dL_dh1
                grad_b2 = np.sum(dL_dh1, axis=0)
                
                # Backprop to W1
                dL_dh1_flat = dL_dh1 @ np.ones((h1.shape[1], 1))
                dh1_dW1 = (features > 0).astype(float).T
                grad_W1 = features.reshape(-1, 1) @ dL_dh1_flat.T
                grad_b1 = np.sum(dL_dh1, axis=0)
                
                # Update weights
                self.ann.W3 -= learning_rate * grad_W3
                self.ann.b3 -= learning_rate * grad_b3
                self.ann.W2 -= learning_rate * grad_W2
                self.ann.b2 -= learning_rate * grad_b2
                self.ann.W1 -= learning_rate * grad_W1
                self.ann.b1 -= learning_rate * grad_b1
            
            avg_loss = total_loss / len(training_data)
            accuracy = correct / len(training_data)
            
            if epoch % 10 == 0:
                print(f"[TriageANN] Epoch {epoch}/{epochs} - Loss: {avg_loss:.4f}, Accuracy: {accuracy:.2%}")
        
        # Save trained weights
        self.ann.save_weights()
        print("[TriageANN] Training complete, weights saved.")

    def predict(
        self,
        symptoms: List[str],
        symptom_severities: Dict[str, str],
        symptom_durations: Dict[str, Optional[str]],
        full_text: str = "",
        patient_age: Optional[int] = None,
        vital_signs: Optional[Dict] = None,
        medical_history: Optional[List[str]] = None,
    ) -> TriageResult:

        sev_list = [symptom_severities.get(s, "moderate") for s in symptoms]
        combined = full_text or " ".join(symptoms)

        matched = match_symptoms_to_conditions(combined, top_k=8)
        gnn_score, gnn_diseases = self.gnn.score(symptoms, combined)

        ann_feat = self.ann.extract_features(combined, symptoms, sev_list, matched, patient_age, vital_signs)
        ann_score = self.ann.predict(ann_feat)

        dt_level, _ = self.dt.predict(combined, symptoms, sev_list, matched, patient_age)
        dt_score = self.dt.get_score(dt_level)

        ensemble = self.GNN_W * gnn_score + self.ANN_W * ann_score + self.DT_W * dt_score

        # Medical history boost
        if medical_history:
            high_risk = ["diabetes", "heart disease", "hypertension", "asthma", "copd",
                         "cancer", "kidney disease", "liver disease", "immunocompromised"]
            hits = sum(1 for h in medical_history if any(r in h.lower() for r in high_risk))
            ensemble = min(1.0, ensemble + hits * 0.04)

        # ICD override for high-confidence level-1/2 matches
        if matched:
            best = matched[0]
            if best["triage_level"] == 1 and best["confidence"] >= 0.80:
                ensemble = max(ensemble, 0.90)
            elif best["triage_level"] == 2 and best["confidence"] >= 0.80:
                ensemble = max(ensemble, 0.73)

        final_level = self._score_to_level(ensemble)

        agree = sum([
            self._score_to_level(gnn_score) == final_level,
            self._score_to_level(ann_score) == final_level,
            dt_level == final_level,
        ])
        confidence = round(0.65 + 0.35 * (agree / 3), 3)

        info = TRIAGE_ACTIONS[final_level]

        suspected = []
        seen = set()
        for c in (matched[:3] + [{"condition": d["disease"], "icd": "", "confidence": d["score"],
                                   "triage_level": d["triage_level"]} for d in gnn_diseases[:2]]):
            name = c.get("condition") or c.get("disease", "")
            if name and name not in seen:
                seen.add(name)
                suspected.append({
                    "name": name,
                    "icd": c.get("icd", ""),
                    "confidence": c.get("confidence", 0),
                    "triage_level": c.get("triage_level", final_level),
                })

        return TriageResult(
            triage_level=TriageLevel(final_level),
            triage_description=TRIAGE_DESCRIPTIONS[final_level],
            confidence_score=confidence,
            recommended_action=info["action"],
            time_to_treatment=info["time"],
            is_emergency=final_level <= 3,
            suspected_conditions=suspected,
            gnn_score=round(gnn_score, 4),
            ann_score=round(ann_score, 4),
            dt_score=round(dt_score, 4),
            ensemble_score=round(ensemble, 4),
            immediate_actions=info["immediate_actions"],
            do_not_do=info["do_not_do"],
        )


triage_engine = MLTriageEngine()
