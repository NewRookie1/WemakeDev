# ============================================================
# ICD-10-CM Knowledge Graph - Edge Definitions
# Generated from comprehensive symptom ontology
# ============================================================
# Two sections:
#   Section 1: Symptom → Disease  (symptom predicts disease)
#   Section 2: Disease → Triage   (disease maps to triage level)
#
# Triage levels:
#   level_1 = IMMEDIATE   (life-threatening, resuscitate now)  weight=1.0
#   level_2 = EMERGENT    (potentially life-threatening, 10-15 min) weight=0.85
#   level_3 = URGENT      (serious condition, 30 min)          weight=0.70
#   level_4 = SEMI-URGENT (less serious, within 60 min)        weight=0.55
#   level_5 = NON-URGENT  (minor/chronic, can wait hours)      weight=0.40
#
# Symptom→Disease edges : 1959
# Disease→Triage edges  : 4025
# Total edges           : 5984
# ============================================================

import networkx as nx
G = nx.DiGraph()  # Directed graph: symptoms→diseases→triage


# ============================================================
# SECTION 1: SYMPTOM → DISEASE EDGES
# Total: 1959 edges
#
# Weight interpretation (how strongly this symptom indicates the disease):
#   0.9  = primary/pathognomonic clinical descriptor (index [1] in ontology)
#   0.75 = secondary synonym / supporting finding   (index [2])
#   0.6  = tertiary lay term / associated phrase    (index [3+])
# ============================================================

# AAION giant cell arteritis optic  [H47.01]
G.add_edge("AAION GCA ischemic optic", "AAION giant cell arteritis optic", weight=0.9)
G.add_edge("arteritic ischemic optic neuropathy GCA", "AAION giant cell arteritis optic", weight=0.75)

# ADHD combined type  [F90.2]
G.add_edge("inattention hyperactivity impulsivity", "ADHD combined type", weight=0.6)

# ADHD predominantly hyperactive-impulsive  [F90.1]
G.add_edge("hyperactivity impulsivity predominant", "ADHD predominantly hyperactive-impulsive", weight=0.75)

# ALPS autoimmune lymphoproliferative  [D89.82]
G.add_edge("lymphocyte apoptosis defect autoimmune", "ALPS autoimmune lymphoproliferative", weight=0.75)

# ALS amyotrophic lateral sclerosis  [G12.21]
G.add_edge("upper lower motor neuron fasciculations weakness", "ALS amyotrophic lateral sclerosis", weight=0.6)

# AML APL M3 ATRA sensitive  [C92.4]
G.add_edge("acute promyelocytic leukemia ATRA DIC", "AML APL M3 ATRA sensitive", weight=0.75)

# AV nodal reentrant tachycardia AVNRT  [I47.19]
G.add_edge("supraventricular tachycardia AVNRT ablation", "AV nodal reentrant tachycardia AVNRT", weight=0.75)

# AVNRT  [I47.1]
G.add_edge("AV nodal reentrant tachycardia", "AVNRT", weight=0.75)
G.add_edge("paroxysmal palpitations vagal maneuver", "AVNRT", weight=0.6)

# Achilles tendinopathy  [M76.6]
G.add_edge("posterior heel pain tendon thickening", "Achilles tendinopathy", weight=0.75)

# Achilles tendon rupture  [S86.0]
G.add_edge("sudden pop calf plantarflexion weakness", "Achilles tendon rupture", weight=0.75)

# African trypanosomiasis  [B56]
G.add_edge("tsetse fly fever drowsiness Africa", "African trypanosomiasis", weight=0.6)

# Alport syndrome  [Q87.81]
G.add_edge("hereditary nephritis hearing loss hematuria", "Alport syndrome", weight=0.75)

# Alzheimer dementia late onset  [F00.10]
G.add_edge("dementia over 65 progressive memory loss", "Alzheimer dementia late onset", weight=0.6)

# Alzheimer dementia with behavioral disturbance  [F00.11]
G.add_edge("dementia behavioral symptoms aggression wandering", "Alzheimer dementia with behavioral disturbance", weight=0.75)

# Andersen-Tawil syndrome  [G72.3]
G.add_edge("Andersen-Tawil syndrome periodic paralysis", "Andersen-Tawil syndrome", weight=0.9)
G.add_edge("KCNJ2 periodic paralysis long QT dysmorphic", "Andersen-Tawil syndrome", weight=0.75)

# Angelman syndrome  [Q93.51]
G.add_edge("happy demeanor seizures absent speech", "Angelman syndrome", weight=0.75)

# Angelman syndrome epilepsy  [Q93.51]
G.add_edge("Angelman syndrome seizures", "Angelman syndrome epilepsy", weight=0.9)
G.add_edge("happy demeanor EEG characteristic seizures", "Angelman syndrome epilepsy", weight=0.75)

# Argentine hemorrhagic fever Junin  [A96.0]
G.add_edge("Junin virus hemorrhagic fever", "Argentine hemorrhagic fever Junin", weight=0.9)

# Arnold-Chiari malformation  [Q07.0]
G.add_edge("tonsillar herniation syrinx headache", "Arnold-Chiari malformation", weight=0.75)

# B12 deficiency anemia other  [D51.9]
G.add_edge("macrocytic anemia B12 low", "B12 deficiency anemia other", weight=0.6)

# BPPV posterior canal  [H81.1]
G.add_edge("benign paroxysmal positional vertigo", "BPPV posterior canal", weight=0.75)
G.add_edge("brief vertigo turning head Dix-Hallpike", "BPPV posterior canal", weight=0.6)

# Bancroft filariasis lymphatic  [B74.0]
G.add_edge("Wuchereria bancrofti lymphedema", "Bancroft filariasis lymphatic", weight=0.9)
G.add_edge("Bancroft lymphatic filariasis elephantiasis", "Bancroft filariasis lymphatic", weight=0.75)

# Bardet-Biedl syndrome nephropathy  [Q61.9]
G.add_edge("Bardet-Biedl cystic kidney", "Bardet-Biedl syndrome nephropathy", weight=0.9)

# Beckwith-Wiedemann BWS  [Q87.3]
G.add_edge("Beckwith-Wiedemann syndrome BWS", "Beckwith-Wiedemann BWS", weight=0.9)

# Behcet disease  [M35.2]
G.add_edge("oral genital ulcers uveitis pathergy", "Behcet disease", weight=0.75)

# Boerhaave syndrome  [K22.3]
G.add_edge("severe vomiting mediastinitis Mackler triad", "Boerhaave syndrome", weight=0.6)

# Bolivian hemorrhagic fever Machupo  [A96.1]
G.add_edge("Machupo virus hemorrhagic", "Bolivian hemorrhagic fever Machupo", weight=0.9)

# Brody disease  [G71.19]
G.add_edge("Brody disease exercise stiffness", "Brody disease", weight=0.9)
G.add_edge("SERCA1 deficiency exercise stiffness", "Brody disease", weight=0.75)

# Brugada syndrome type 1  [I49.8]
G.add_edge("SCN5A right bundle branch fever syncope", "Brugada syndrome type 1", weight=0.75)

# Budd-Chiari hepatic vein acute  [I82.0]
G.add_edge("acute Budd-Chiari hepatic vein", "Budd-Chiari hepatic vein acute", weight=0.9)
G.add_edge("acute hepatic vein thrombosis liver failure", "Budd-Chiari hepatic vein acute", weight=0.75)

# C difficile colitis not recurrent  [A04.72]
G.add_edge("antibiotic associated colitis", "C difficile colitis not recurrent", weight=0.6)
G.add_edge("CDI diarrhea", "C difficile colitis not recurrent", weight=0.6)

# CADASIL cerebral autosomal dominant  [I67.850]
G.add_edge("hereditary stroke migraine dementia NOTCH3", "CADASIL cerebral autosomal dominant", weight=0.75)

# CIDP chronic inflammatory  [G61.81]
G.add_edge("progressive proximal distal weakness relapsing", "CIDP chronic inflammatory", weight=0.6)

# CME cystoid macular edema  [H35.81]
G.add_edge("cystoid macular edema CME", "CME cystoid macular edema", weight=0.9)

# CMML chronic myelomonocytic  [C93.10]
G.add_edge("CMML myelomonocytic leukemia", "CMML chronic myelomonocytic", weight=0.9)
G.add_edge("chronic myelomonocytic leukemia monocytosis", "CMML chronic myelomonocytic", weight=0.75)

# CMV colitis GI immunocompromised  [B25.8]
G.add_edge("cytomegalovirus GI ulceration immunosuppressed", "CMV colitis GI immunocompromised", weight=0.75)

# CMV retinitis  [B25.8]
G.add_edge("vision loss HIV CMV", "CMV retinitis", weight=0.6)

# CMV retinitis sight-threatening  [B25.8]
G.add_edge("CMV retinitis vision loss", "CMV retinitis sight-threatening", weight=0.9)

# COPD exacerbation  [J44.1]
G.add_edge("increased breathlessness sputum purulent", "COPD exacerbation", weight=0.6)

# COPD unspecified  [J44.9]
G.add_edge("dyspnea exertion blue bloater pink puffer FEV1 low", "COPD unspecified", weight=0.6)

# COVID-19  [U07.1]
G.add_edge("loss smell taste fever cough", "COVID-19", weight=0.6)

# Charcot-Marie-Tooth disease  [G60.0]
G.add_edge("distal weakness pes cavus family history", "Charcot-Marie-Tooth disease", weight=0.6)

# Chikungunya fever no joint  [A92.0]
G.add_edge("CHIKV mild fever", "Chikungunya fever no joint", weight=0.75)

# Chikungunya with arthritis  [A92.0]
G.add_edge("CHIKV persistent joint pain", "Chikungunya with arthritis", weight=0.75)

# Cornelia de Lange syndrome NIPBL  [Q87.19]
G.add_edge("characteristic face growth failure limb", "Cornelia de Lange syndrome NIPBL", weight=0.75)

# Coxiella Q fever pneumonia  [A78]
G.add_edge("Q fever pneumonia chest x-ray", "Coxiella Q fever pneumonia", weight=0.9)

# Coxiella burnetii Q fever  [A78]
G.add_edge("Q fever acute chronic", "Coxiella burnetii Q fever", weight=0.9)

# Cri-du-chat 5p deletion  [Q93.4]
G.add_edge("cat cry high pitched weak cry microcephaly", "Cri-du-chat 5p deletion", weight=0.75)

# Crigler-Najjar syndrome  [E80.5]
G.add_edge("kernicterus neonatal severe jaundice", "Crigler-Najjar syndrome", weight=0.6)

# Crimean Congo hemorrhagic fever  [A98.0]
G.add_edge("CCHF Nairovirus tick", "Crimean Congo hemorrhagic fever", weight=0.9)
G.add_edge("Crimean Congo hemorrhagic tick bite", "Crimean Congo hemorrhagic fever", weight=0.75)

# Crimean-Congo hemorrhagic fever  [A98.0]
G.add_edge("Crimean-Congo fever", "Crimean-Congo hemorrhagic fever", weight=0.75)
G.add_edge("tick-borne hemorrhagic fever", "Crimean-Congo hemorrhagic fever", weight=0.6)

# Crohn disease small intestine  [K50.0]
G.add_edge("small bowel Crohn", "Crohn disease small intestine", weight=0.75)

# Crohn disease unspecified  [K50.9]
G.add_edge("abdominal pain diarrhea weight loss fistula", "Crohn disease unspecified", weight=0.6)

# Cronkhite-Canada syndrome  [K90.89]
G.add_edge("GI polyposis hair loss nails malabsorption", "Cronkhite-Canada syndrome", weight=0.75)

# DIC disseminated intravascular coagulation  [D65]
G.add_edge("bleeding and clotting simultaneously", "DIC disseminated intravascular coagulation", weight=0.6)

# DRESS drug reaction eosinophilia  [L27.0]
G.add_edge("drug rash systemic symptoms eosinophilia lymphocytes", "DRESS drug reaction eosinophilia", weight=0.75)

# DRPLA dentatorubral pallidoluysian  [G11.19]
G.add_edge("DRPLA ataxia myoclonus dementia", "DRPLA dentatorubral pallidoluysian", weight=0.9)

# Denys-Drash syndrome WT1  [N04.1]
G.add_edge("WT1 nephrotic Wilms intersex", "Denys-Drash syndrome WT1", weight=0.75)

# Doose syndrome myoclonic astatic  [G40.B19]
G.add_edge("myoclonic astatic epilepsy atonic drop", "Doose syndrome myoclonic astatic", weight=0.75)

# Down syndrome trisomy 21  [Q90.9]
G.add_edge("intellectual disability characteristic facies", "Down syndrome trisomy 21", weight=0.6)

# Dravet syndrome SCN1A  [G40.833]
G.add_edge("Dravet syndrome SCN1A febrile", "Dravet syndrome SCN1A", weight=0.9)

# Duchenne muscular dystrophy  [G71.01]
G.add_edge("X-linked progressive muscle weakness Gowers sign", "Duchenne muscular dystrophy", weight=0.6)

# E coli STEC HUS  [A04.3]
G.add_edge("STEC HUS hemolytic uremic", "E coli STEC HUS", weight=0.9)
G.add_edge("E coli O157:H7 bloody diarrhea HUS child", "E coli STEC HUS", weight=0.75)

# EBV infectious mononucleosis no complication  [B27.01]
G.add_edge("glandular fever uncomplicated", "EBV infectious mononucleosis no complication", weight=0.75)

# EBV mononucleosis with hepatitis  [B27.09]
G.add_edge("glandular fever liver", "EBV mononucleosis with hepatitis", weight=0.75)

# EBV mononucleosis with meningitis  [B27.02]
G.add_edge("glandular fever CNS", "EBV mononucleosis with meningitis", weight=0.75)

# Ebola disease virus  [A98.4]
G.add_edge("Ebola hemorrhagic fever Africa", "Ebola disease virus", weight=0.75)

# Ebola virus disease  [A98.4]
G.add_edge("hemorrhagic fever Ebola", "Ebola virus disease", weight=0.6)

# Ehlers Danlos vascular type IV  [Q79.62]
G.add_edge("COL3A1 aortic rupture organ rupture", "Ehlers Danlos vascular type IV", weight=0.75)

# Ehlers-Danlos syndrome hypermobile  [Q79.61]
G.add_edge("joint hypermobility skin fragility chronic pain", "Ehlers-Danlos syndrome hypermobile", weight=0.6)

# Ehrlichiosis due to Anaplasma  [A79.82]
G.add_edge("Anaplasma phagocytophilum tick", "Ehrlichiosis due to Anaplasma", weight=0.75)

# Eisenmenger syndrome  [Q21.8]
G.add_edge("shunt reversal cyanosis pulmonary hypertension", "Eisenmenger syndrome", weight=0.75)

# FIRES febrile illness refractory  [G40.901]
G.add_edge("FIRES febrile refractory status", "FIRES febrile illness refractory", weight=0.9)
G.add_edge("febrile illness refractory status epilepticus", "FIRES febrile illness refractory", weight=0.75)

# Far Eastern tick encephalitis Russian Spring  [A84.1]
G.add_edge("Far Eastern tick encephalitis", "Far Eastern tick encephalitis Russian Spring", weight=0.75)

# Foster Kennedy syndrome  [H47.102]
G.add_edge("optic atrophy one disc edema other tumor", "Foster Kennedy syndrome", weight=0.75)

# Friedreich ataxia  [G11.11]
G.add_edge("gait ataxia cardiomyopathy pes cavus", "Friedreich ataxia", weight=0.75)

# Fuchs endothelial dystrophy  [H18.51]
G.add_edge("morning blurry vision progressive corneal", "Fuchs endothelial dystrophy", weight=0.6)

# GERD without esophagitis  [K21.9]
G.add_edge("acid reflux heartburn no erosion", "GERD without esophagitis", weight=0.6)

# GIST small intestine  [C49.A3]
G.add_edge("small bowel GIST", "GIST small intestine", weight=0.9)

# Galloway-Mowat syndrome WDR73  [N04.9]
G.add_edge("nephrotic microcephaly brain malformation", "Galloway-Mowat syndrome WDR73", weight=0.75)

# Gaucher disease  [E75.22]
G.add_edge("splenomegaly bone pain Ashkenazi", "Gaucher disease", weight=0.6)

# Gilbert syndrome  [E80.4]
G.add_edge("mild jaundice fasting stress benign", "Gilbert syndrome", weight=0.6)

# Graves orbitopathy thyroid eye disease  [H06.2]
G.add_edge("proptosis lid retraction Graves", "Graves orbitopathy thyroid eye disease", weight=0.75)

# Grover disease transient acantholytic  [L11.1]
G.add_edge("Grover disease acantholytic", "Grover disease transient acantholytic", weight=0.9)
G.add_edge("itchy red papules trunk heat sweat elderly", "Grover disease transient acantholytic", weight=0.75)

# Guillain-Barre syndrome  [G61.0]
G.add_edge("ascending paralysis after infection", "Guillain-Barre syndrome", weight=0.6)
G.add_edge("areflexia ascending weakness", "Guillain-Barre syndrome", weight=0.6)

# HACE  [T70.2]
G.add_edge("high altitude cerebral edema", "HACE", weight=0.75)
G.add_edge("ataxia altered consciousness altitude", "HACE", weight=0.6)

# HAPE  [T70.2]
G.add_edge("high altitude pulmonary edema", "HAPE", weight=0.75)
G.add_edge("breathless cough altitude", "HAPE", weight=0.6)

# HHT hereditary hemorrhagic telangiectasia  [I78.0]
G.add_edge("AVM telangiectasia epistaxis", "HHT hereditary hemorrhagic telangiectasia", weight=0.75)

# HHV6 infection  [B10.01]
G.add_edge("febrile seizure then rash", "HHV6 infection", weight=0.6)

# HIV disease with wasting syndrome  [B20]
G.add_edge("AIDS wasting syndrome cachexia", "HIV disease with wasting syndrome", weight=0.75)

# HIV status positive  [Z21]
G.add_edge("HIV positive asymptomatic", "HIV status positive", weight=0.9)

# HSV encephalitis  [B00.4]
G.add_edge("temporal lobe hemorrhagic encephalitis", "HSV encephalitis", weight=0.75)

# Hantavirus disease Hantaan  [A98.5]
G.add_edge("hemorrhagic fever renal syndrome Hantaan", "Hantavirus disease Hantaan", weight=0.75)

# Hartnup disease  [E72.02]
G.add_edge("pellagra-like rash ataxia aminoaciduria", "Hartnup disease", weight=0.75)

# Henoch-Schonlein purpura  [D69.0]
G.add_edge("purpura buttocks joints abdominal pain IgA", "Henoch-Schonlein purpura", weight=0.6)

# Henoch-Schonlein purpura nephritis IgA  [N08]
G.add_edge("HSP nephritis child hematuria proteinuria", "Henoch-Schonlein purpura nephritis IgA", weight=0.75)

# Hermansky-Pudlak syndrome  [E70.331]
G.add_edge("Hermansky-Pudlak albinism bleeding", "Hermansky-Pudlak syndrome", weight=0.9)

# Hirschsprung disease  [Q43.1]
G.add_edge("delayed meconium passage constipation newborn", "Hirschsprung disease", weight=0.6)

# Hodgkin lymphoma unspecified  [C81.9]
G.add_edge("painless lymph nodes B symptoms", "Hodgkin lymphoma unspecified", weight=0.6)

# Hurthle cell carcinoma thyroid  [C73]
G.add_edge("Hurthle cell carcinoma oncocytic", "Hurthle cell carcinoma thyroid", weight=0.9)

# IDH mutant astrocytoma grade 3  [C71.9]
G.add_edge("anaplastic astrocytoma IDH grade 3", "IDH mutant astrocytoma grade 3", weight=0.9)

# IIH papilledema vision  [G93.2]
G.add_edge("IIH papilledema vision loss", "IIH papilledema vision", weight=0.9)
G.add_edge("pseudotumor cerebri tinnitus vision loss", "IIH papilledema vision", weight=0.75)

# IgA nephropathy  [N02.8]
G.add_edge("recurrent macroscopic hematuria after URTI", "IgA nephropathy", weight=0.6)

# JMML juvenile myelomonocytic  [C93.30]
G.add_edge("juvenile myelomonocytic leukemia child", "JMML juvenile myelomonocytic", weight=0.75)

# Johanson-Blizzard syndrome UBR1  [Q87.89]
G.add_edge("pancreatic exocrine insufficiency ectodermal", "Johanson-Blizzard syndrome UBR1", weight=0.75)

# Kallmann syndrome anosmia  [E23.0]
G.add_edge("hypogonadism anosmia GnRH deficiency", "Kallmann syndrome anosmia", weight=0.75)

# Kartagener syndrome situs inversus bronchiectasis  [J98.09]
G.add_edge("situs inversus bronchiectasis male infertility", "Kartagener syndrome situs inversus bronchiectasis", weight=0.75)

# Korsakoff syndrome  [F10.26]
G.add_edge("confabulation memory loss alcohol", "Korsakoff syndrome", weight=0.75)

# Kyasanur Forest disease  [A98.2]
G.add_edge("Kyasanur Forest hemorrhagic fever", "Kyasanur Forest disease", weight=0.9)
G.add_edge("India tick hemorrhagic", "Kyasanur Forest disease", weight=0.75)

# LCAT deficiency  [E78.89]
G.add_edge("corneal opacification hemolytic anemia proteinuria", "LCAT deficiency", weight=0.75)

# Lambert-Eaton LEMS anti-VGCC  [G73.1]
G.add_edge("VGCC antibody lung cancer proximal weakness", "Lambert-Eaton LEMS anti-VGCC", weight=0.75)

# Lambert-Eaton syndrome  [G73.1]
G.add_edge("proximal weakness improves with activity lung cancer", "Lambert-Eaton syndrome", weight=0.6)

# Langerhans cell histiocytosis skin  [C96.0]
G.add_edge("LCH skin seborrhea-like rash", "Langerhans cell histiocytosis skin", weight=0.9)
G.add_edge("scalp seborrhea purpura LCH infantile", "Langerhans cell histiocytosis skin", weight=0.75)

# Lassa fever  [A96.2]
G.add_edge("hemorrhagic fever West Africa", "Lassa fever", weight=0.6)

# Leber hereditary optic neuropathy  [H47.22]
G.add_edge("LHON mitochondrial optic", "Leber hereditary optic neuropathy", weight=0.9)
G.add_edge("mitochondrial optic neuropathy young male", "Leber hereditary optic neuropathy", weight=0.75)

# Legg-Calve-Perthes disease  [M91.1]
G.add_edge("limp hip pain child avascular necrosis", "Legg-Calve-Perthes disease", weight=0.75)

# Lennox-Gastaut syndrome  [G40.812]
G.add_edge("multiple seizure types intellectual disability", "Lennox-Gastaut syndrome", weight=0.6)

# Levamisole cocaine purpura  [L95.8]
G.add_edge("levamisole cocaine purpura", "Levamisole cocaine purpura", weight=0.9)
G.add_edge("retiform purpura ears nose cocaine contaminated", "Levamisole cocaine purpura", weight=0.75)

# Lewy body dementia  [G31.83]
G.add_edge("visual hallucinations fluctuating cognition Parkinsonism", "Lewy body dementia", weight=0.6)

# Liddle pseudoaldosteronism ENaC  [E26.81]
G.add_edge("gain function ENaC hypertension hypokalemia", "Liddle pseudoaldosteronism ENaC", weight=0.75)

# Liddle syndrome  [E26.81]
G.add_edge("sodium channel gain function hypertension", "Liddle syndrome", weight=0.75)

# Loeys-Dietz syndrome aortic  [I71.9]
G.add_edge("Loeys-Dietz aortic aneurysm", "Loeys-Dietz syndrome aortic", weight=0.9)
G.add_edge("TGFBR mutation aortic aneurysm uvula bifid", "Loeys-Dietz syndrome aortic", weight=0.75)

# Lyme arthritis  [A69.23]
G.add_edge("large joint intermittent arthritis tick bite", "Lyme arthritis", weight=0.75)

# MELAS syndrome  [G71.3]
G.add_edge("mitochondrial encephalopathy lactic acidosis stroke", "MELAS syndrome", weight=0.75)

# MOG antibody disease MOGAD  [G36.0]
G.add_edge("MOG IgG optic neuritis ADEM", "MOG antibody disease MOGAD", weight=0.75)

# MRSA sepsis  [A41.02]
G.add_edge("MRSA septicemia", "MRSA sepsis", weight=0.9)

# MSA cerebellar  [G23.3]
G.add_edge("MSA-C cerebellar ataxia", "MSA cerebellar", weight=0.9)

# Malayan filariasis Brugia malayi  [B74.1]
G.add_edge("Brugia malayi lymphatic filariasis", "Malayan filariasis Brugia malayi", weight=0.9)

# Mallory-Weiss tear  [K22.6]
G.add_edge("hematemesis after repeated vomiting", "Mallory-Weiss tear", weight=0.75)

# Marburg disease virus  [A98.3]
G.add_edge("Marburg hemorrhagic fever Africa", "Marburg disease virus", weight=0.75)

# Marburg virus disease  [A98.3]
G.add_edge("Marburg hemorrhagic fever", "Marburg virus disease", weight=0.75)

# Marfan syndrome  [Q87.40]
G.add_edge("tall arachnodactyly aortic root lens dislocation", "Marfan syndrome", weight=0.75)

# Meckel diverticulum cancer  [C17.3]
G.add_edge("Meckel diverticulum carcinoma", "Meckel diverticulum cancer", weight=0.9)

# Mediterranean spotted fever  [A77.1]
G.add_edge("boutonneuse fever Rickettsia conorii", "Mediterranean spotted fever", weight=0.9)
G.add_edge("tick typhus eschar", "Mediterranean spotted fever", weight=0.75)

# Meniere disease  [H81.0]
G.add_edge("episodic vertigo tinnitus hearing loss fullness", "Meniere disease", weight=0.75)

# Meniere disease bilateral  [H81.03]
G.add_edge("both ears endolymphatic hydrops", "Meniere disease bilateral", weight=0.75)

# Meniere disease definite  [H81.01]
G.add_edge("definite episodes vertigo hearing loss tinnitus", "Meniere disease definite", weight=0.75)

# Miller Fisher syndrome GBS variant  [G61.0]
G.add_edge("ophthalmoplegia ataxia areflexia anti-GQ1b", "Miller Fisher syndrome GBS variant", weight=0.75)

# Mirizzi syndrome extrinsic compression  [K83.1]
G.add_edge("gallstone compressing common hepatic duct", "Mirizzi syndrome extrinsic compression", weight=0.75)

# Morton neuroma  [G57.60]
G.add_edge("pain third fourth toe web space shooting", "Morton neuroma", weight=0.75)

# Mounier-Kuhn syndrome tracheobronchomegaly  [J98.09]
G.add_edge("Mounier-Kuhn tracheobronchomegaly", "Mounier-Kuhn syndrome tracheobronchomegaly", weight=0.9)
G.add_edge("large trachea diverticula recurrent infections", "Mounier-Kuhn syndrome tracheobronchomegaly", weight=0.75)

# NAION non-arteritic anterior  [H47.01]
G.add_edge("non-arteritic ischemic optic neuropathy altitude disc", "NAION non-arteritic anterior", weight=0.75)

# NMO AQP4 positive  [G36.0]
G.add_edge("aquaporin 4 antibody neuromyelitis optica", "NMO AQP4 positive", weight=0.75)

# Niemann-Pick type C  [E75.242]
G.add_edge("vertical gaze palsy foam cells NPC", "Niemann-Pick type C", weight=0.75)

# Norwegian crusted scabies  [B86]
G.add_edge("hyperkeratotic scabies immunocompromised", "Norwegian crusted scabies", weight=0.75)

# O'nyong nyong fever  [A92.1]
G.add_edge("African arbovirus joint fever", "O'nyong nyong fever", weight=0.75)

# OCD  [F42.2]
G.add_edge("obsessive compulsive disorder", "OCD", weight=0.75)
G.add_edge("intrusive thoughts compulsive rituals", "OCD", weight=0.6)

# Omsk hemorrhagic fever  [A98.1]
G.add_edge("Omsk hemorrhagic fever tick", "Omsk hemorrhagic fever", weight=0.9)
G.add_edge("Russian hemorrhagic tick fever", "Omsk hemorrhagic fever", weight=0.75)

# PANS pediatric acute onset neuropsychiatric  [F98.9]
G.add_edge("abrupt OCD tics after infection", "PANS pediatric acute onset neuropsychiatric", weight=0.75)

# PIN prostatic intraepithelial  [D07.5]
G.add_edge("prostatic intraepithelial neoplasia", "PIN prostatic intraepithelial", weight=0.75)

# POEMS syndrome  [C90.0]
G.add_edge("osteosclerotic myeloma", "POEMS syndrome", weight=0.75)

# PRES posterior reversible encephalopathy  [I67.83]
G.add_edge("hypertension eclampsia posterior white matter", "PRES posterior reversible encephalopathy", weight=0.75)

# PSC with IBD ulcerative colitis  [K83.01]
G.add_edge("primary sclerosing cholangitis ulcerative colitis", "PSC with IBD ulcerative colitis", weight=0.75)

# PTSD  [F43.10]
G.add_edge("post-traumatic stress disorder", "PTSD", weight=0.75)

# Panayiotopoulos syndrome  [G40.009]
G.add_edge("autonomic seizures vomiting child benign", "Panayiotopoulos syndrome", weight=0.75)

# Parkinson disease  [G20]
G.add_edge("resting tremor rigidity bradykinesia shuffling gait", "Parkinson disease", weight=0.6)

# Parkinson disease akinetic rigid  [G20]
G.add_edge("akinetic rigid Parkinson", "Parkinson disease akinetic rigid", weight=0.9)

# Parkinson disease nonmotor  [G20]
G.add_edge("constipation REM sleep behavior anosmia early PD", "Parkinson disease nonmotor", weight=0.75)

# Parkinson disease tremor dominant  [G20]
G.add_edge("tremor dominant Parkinson", "Parkinson disease tremor dominant", weight=0.9)
G.add_edge("tremor predominant PD slow progression", "Parkinson disease tremor dominant", weight=0.75)

# Parkinson plus PSP Richardson  [G23.1]
G.add_edge("falls backward vertical gaze palsy PSP", "Parkinson plus PSP Richardson", weight=0.75)

# Peyronie calcium plaque  [N48.6]
G.add_edge("penile fibrosis calcium bend pain", "Peyronie calcium plaque", weight=0.75)

# Peyronie disease  [N48.6]
G.add_edge("penile curvature pain plaque", "Peyronie disease", weight=0.75)

# Pierre Robin sequence  [Q87.0]
G.add_edge("micrognathia cleft palate glossoptosis", "Pierre Robin sequence", weight=0.75)

# Pigmented purpuric dermatosis Schamberg  [L81.7]
G.add_edge("pepper spot cayenne purpura lower leg", "Pigmented purpuric dermatosis Schamberg", weight=0.75)

# Prinzmetal variant angina  [I20.1]
G.add_edge("vasospastic angina", "Prinzmetal variant angina", weight=0.75)
G.add_edge("coronary artery spasm chest pain rest", "Prinzmetal variant angina", weight=0.6)

# Q fever  [A78]
G.add_edge("atypical pneumonia hepatitis Q fever", "Q fever", weight=0.6)
G.add_edge("livestock contact fever pneumonia", "Q fever", weight=0.6)

# Queensland tick typhus  [A77.2]
G.add_edge("Australian tick typhus", "Queensland tick typhus", weight=0.75)

# Ramsay Hunt syndrome  [B02.21]
G.add_edge("herpes zoster oticus", "Ramsay Hunt syndrome", weight=0.75)

# Rasmussen encephalitis chronic  [G04.2]
G.add_edge("focal encephalitis hemispherectomy seizures", "Rasmussen encephalitis chronic", weight=0.75)

# Rett syndrome  [F84.2]
G.add_edge("regression hand wringing girls", "Rett syndrome", weight=0.75)

# Rh sensitization hydrops fetalis  [P56.0]
G.add_edge("hemolytic hydrops fetalis RhD", "Rh sensitization hydrops fetalis", weight=0.9)

# Richter hernia incarcerated  [K46.1]
G.add_edge("partial bowel wall in hernia sac", "Richter hernia incarcerated", weight=0.75)

# Rift Valley fever  [A92.4]
G.add_edge("livestock fever Africa mosquito", "Rift Valley fever", weight=0.6)

# Rocky Mountain spotted fever  [A77.0]
G.add_edge("tick spotted fever palms soles", "Rocky Mountain spotted fever", weight=0.75)

# Rosai-Dorfman disease  [C96.89]
G.add_edge("sinus histiocytosis massive lymphadenopathy", "Rosai-Dorfman disease", weight=0.75)

# SCA1 ataxin 1  [G11.19]
G.add_edge("spinocerebellar ataxia type 1", "SCA1 ataxin 1", weight=0.75)

# SCA2 ataxin 2  [G11.19]
G.add_edge("spinocerebellar ataxia type 2 slow eye", "SCA2 ataxin 2", weight=0.75)

# SCA3 Machado-Joseph  [G11.19]
G.add_edge("spinocerebellar ataxia type 3 lid retraction", "SCA3 Machado-Joseph", weight=0.75)

# SCA6 calcium channel  [G11.19]
G.add_edge("pure cerebellar ataxia late onset", "SCA6 calcium channel", weight=0.75)

# SIBO fermentation bloating methane  [K90.3]
G.add_edge("methane SIBO constipation bloating", "SIBO fermentation bloating methane", weight=0.9)
G.add_edge("methane producing archaea IMO constipation", "SIBO fermentation bloating methane", weight=0.75)

# SMA type 3 Kugelberg-Welander  [G12.1]
G.add_edge("stands walks SMA proximal weakness", "SMA type 3 Kugelberg-Welander", weight=0.75)

# Sanfilippo syndrome MPS III  [E76.22]
G.add_edge("heparan sulfate ADHD regression MPS 3", "Sanfilippo syndrome MPS III", weight=0.75)

# Schatzki ring esophageal  [K22.2]
G.add_edge("lower esophageal ring episodic dysphagia", "Schatzki ring esophageal", weight=0.75)

# Schistosoma haematobium infection  [B65.0]
G.add_edge("blood in urine Africa travel schistosoma", "Schistosoma haematobium infection", weight=0.6)

# Schistosoma mansoni infection  [B65.1]
G.add_edge("portal hypertension schistosoma", "Schistosoma mansoni infection", weight=0.6)

# Shwachman-Diamond syndrome neutropenia  [D61.09]
G.add_edge("exocrine pancreatic insufficiency neutropenia metaphyseal", "Shwachman-Diamond syndrome neutropenia", weight=0.75)

# Sjogren-Larsson syndrome ALDH3A2  [Q80.8]
G.add_edge("ichthyosis spastic diplegia intellectual", "Sjogren-Larsson syndrome ALDH3A2", weight=0.75)

# Streptococcus A carrier  [B95.0]
G.add_edge("GAS colonization asymptomatic", "Streptococcus A carrier", weight=0.75)

# Susac syndrome  [I67.89]
G.add_edge("branch retinal artery occlusion encephalopathy deafness", "Susac syndrome", weight=0.75)

# Sweet syndrome  [L98.2]
G.add_edge("acute febrile neutrophilic dermatosis", "Sweet syndrome", weight=0.75)
G.add_edge("painful red plaques fever neutrophilia", "Sweet syndrome", weight=0.6)

# Sydenham chorea  [G24.8]
G.add_edge("chorea rheumatic fever", "Sydenham chorea", weight=0.6)

# T cell ALL  [C91.02]
G.add_edge("T-ALL T cell acute lymphoblastic", "T cell ALL", weight=0.9)

# T prolymphocytic leukemia  [C91.6]
G.add_edge("T cell prolymphocytic leukemia", "T prolymphocytic leukemia", weight=0.75)

# TMJ disorder  [K07.6]
G.add_edge("jaw pain clicking opening", "TMJ disorder", weight=0.6)

# Tay-Sachs disease  [E75.02]
G.add_edge("cherry red spot regression Ashkenazi", "Tay-Sachs disease", weight=0.6)

# Tourette syndrome  [F95.2]
G.add_edge("Tourette tic disorder", "Tourette syndrome", weight=0.75)
G.add_edge("multiple motor vocal tics", "Tourette syndrome", weight=0.6)

# Treacher Collins syndrome  [Q75.4]
G.add_edge("Treacher Collins syndrome TCOF1", "Treacher Collins syndrome", weight=0.9)

# Turner syndrome  [Q96.9]
G.add_edge("short stature webbed neck primary amenorrhea female", "Turner syndrome", weight=0.6)

# VIPoma WDHA Verner-Morrison  [E16.8]
G.add_edge("VIPoma Verner-Morrison watery diarrhea", "VIPoma WDHA Verner-Morrison", weight=0.9)
G.add_edge("WDHA watery diarrhea hypokalemia achlorhydria", "VIPoma WDHA Verner-Morrison", weight=0.75)

# VT scar related post MI  [I47.2]
G.add_edge("re-entrant scar ventricular tachycardia ICD", "VT scar related post MI", weight=0.75)

# Venezuelan equine encephalitis  [A92.2]
G.add_edge("Venezuelan equine fever", "Venezuelan equine encephalitis", weight=0.75)

# Waardenburg syndrome deafness  [H90.3]
G.add_edge("Waardenburg deafness pigmentation", "Waardenburg syndrome deafness", weight=0.9)

# Waldenstrom macroglobulinemia IgM  [C88.0]
G.add_edge("IgM paraprotein bone marrow lymphoplasmacytic", "Waldenstrom macroglobulinemia IgM", weight=0.75)

# Warthin tumor parotid  [D11.0]
G.add_edge("bilateral parotid cystic benign", "Warthin tumor parotid", weight=0.75)

# Waterhouse-Friderichsen syndrome  [A39.1]
G.add_edge("adrenal hemorrhage meningococcemia", "Waterhouse-Friderichsen syndrome", weight=0.6)

# Wernicke encephalopathy alcohol  [F10.26]
G.add_edge("confusion ataxia eye movement alcohol", "Wernicke encephalopathy alcohol", weight=0.75)

# West Nile fever  [A92.30]
G.add_edge("fever headache lymph nodes mosquito", "West Nile fever", weight=0.6)

# West Nile virus non-neuroinvasive  [A92.39]
G.add_edge("West Nile fever mild", "West Nile virus non-neuroinvasive", weight=0.9)
G.add_edge("WNV fever no CNS", "West Nile virus non-neuroinvasive", weight=0.75)

# Whipple disease  [K90.81]
G.add_edge("arthritis diarrhea weight loss Tropheryma", "Whipple disease", weight=0.75)

# Wilson disease  [E83.01]
G.add_edge("hepatolenticular degeneration", "Wilson disease", weight=0.75)

# Wilson disease neurological  [G23.9]
G.add_edge("tremor dysarthria psychiatric young", "Wilson disease neurological", weight=0.75)

# Wilson disease tremor psychiatric  [G23.9]
G.add_edge("Wilson disease neurological tremor liver", "Wilson disease tremor psychiatric", weight=0.9)
G.add_edge("copper kayser fleischer tremor psychiatric young", "Wilson disease tremor psychiatric", weight=0.75)

# Wilson hepatitis acute fulminant  [E83.01]
G.add_edge("copper hepatitis Coombs negative hemolytic", "Wilson hepatitis acute fulminant", weight=0.75)

# Wolman disease acid lipase  [E75.5]
G.add_edge("LAL deficiency infant hepatomegaly", "Wolman disease acid lipase", weight=0.75)

# Zenker diverticulum pharyngeal pouch  [K22.5]
G.add_edge("Zenker diverticulum regurgitation", "Zenker diverticulum pharyngeal pouch", weight=0.9)
G.add_edge("pharyngeal pouch undigested food regurgitation", "Zenker diverticulum pharyngeal pouch", weight=0.75)

# Zika virus infection  [A92.5]
G.add_edge("mild fever rash mosquito microcephaly risk", "Zika virus infection", weight=0.6)

# Zollinger Ellison gastrinoma  [E16.4]
G.add_edge("hypergastrinemia multiple ulcers", "Zollinger Ellison gastrinoma", weight=0.75)

# Zollinger-Ellison syndrome  [K26.9]
G.add_edge("multiple refractory ulcers high gastrin", "Zollinger-Ellison syndrome", weight=0.6)

# abdominal aortic aneurysm ruptured  [I71.3]
G.add_edge("sudden severe back abdominal pain hypotension", "abdominal aortic aneurysm ruptured", weight=0.75)

# abetalipoproteinemia  [E78.6]
G.add_edge("apoB absent ataxia retinopathy malabsorption", "abetalipoproteinemia", weight=0.75)

# abnormal uterine bleeding  [N93.9]
G.add_edge("irregular heavy bleeding PALM-COEIN", "abnormal uterine bleeding", weight=0.6)

# achalasia  [K22.0]
G.add_edge("dysphagia solids liquids regurgitation", "achalasia", weight=0.6)

# achromatopsia rod monochromatism  [H53.51]
G.add_edge("achromatopsia complete color blindness", "achromatopsia rod monochromatism", weight=0.9)

# acne conglobata  [L70.1]
G.add_edge("severe nodular cystic acne scars", "acne conglobata", weight=0.75)

# acne rosacea  [L71.9]
G.add_edge("facial flushing erythema papules rhinophyma", "acne rosacea", weight=0.75)

# acoustic neuroma  [D33.3]
G.add_edge("unilateral hearing loss tinnitus NF2", "acoustic neuroma", weight=0.6)

# acoustic neuroma bilateral NF2  [D33.3]
G.add_edge("bilateral acoustic neuroma NF2", "acoustic neuroma bilateral NF2", weight=0.9)

# acoustic reflex absent stapedius  [H93.2]
G.add_edge("absent acoustic reflex stapedius", "acoustic reflex absent stapedius", weight=0.9)

# acquired von Willebrand AVWS  [D68.04]
G.add_edge("malignancy aortic stenosis acquired vWD", "acquired von Willebrand AVWS", weight=0.75)

# acrocyanosis functional  [I73.8]
G.add_edge("acrocyanosis", "acrocyanosis functional", weight=0.9)

# acute allergic conjunctivitis  [H10.10]
G.add_edge("hay fever eye", "acute allergic conjunctivitis", weight=0.75)
G.add_edge("itchy watery eyes allergy season", "acute allergic conjunctivitis", weight=0.6)

# acute amebic dysentery  [A06.0]
G.add_edge("Entamoeba histolytica dysentery", "acute amebic dysentery", weight=0.75)
G.add_edge("bloody diarrhea ameba", "acute amebic dysentery", weight=0.6)

# acute appendicitis without peritonitis  [K35.89]
G.add_edge("RIF pain guarding rebound", "acute appendicitis without peritonitis", weight=0.75)

# acute bacterial conjunctivitis  [H10.0]
G.add_edge("purulent eye discharge crusty morning", "acute bacterial conjunctivitis", weight=0.75)

# acute bronchiolitis RSV  [J21.0]
G.add_edge("wheezing breathless infant RSV", "acute bronchiolitis RSV", weight=0.75)

# acute bronchiolitis unspecified  [J21.9]
G.add_edge("infant wheezing tachypnea", "acute bronchiolitis unspecified", weight=0.75)

# acute bronchitis  [J20.9]
G.add_edge("cough productive after URTI", "acute bronchitis", weight=0.75)

# acute cholangitis Charcot Reynolds pentad  [K83.0]
G.add_edge("septic shock altered consciousness acute cholangitis", "acute cholangitis Charcot Reynolds pentad", weight=0.75)

# acute cholecystitis  [K81.0]
G.add_edge("RUQ pain fever Murphy sign", "acute cholecystitis", weight=0.75)

# acute cystitis female  [N30.00]
G.add_edge("dysuria frequency urgency burning", "acute cystitis female", weight=0.75)

# acute cystitis male  [N30.01]
G.add_edge("dysuria frequency urgency male", "acute cystitis male", weight=0.75)

# acute decompensated heart failure  [I50.9]
G.add_edge("flash pulmonary edema acute breathless", "acute decompensated heart failure", weight=0.6)

# acute epiglottitis  [J05.1]
G.add_edge("drooling tripod position cherry red epiglottis", "acute epiglottitis", weight=0.75)

# acute gastritis erosive  [K29.0]
G.add_edge("NSAID stress gastritis bleeding", "acute gastritis erosive", weight=0.75)

# acute hepatitis A without coma  [B15.9]
G.add_edge("jaundice nausea fatigue travel contaminated food", "acute hepatitis A without coma", weight=0.6)

# acute kidney injury unspecified  [N17.9]
G.add_edge("sudden creatinine rise oliguria", "acute kidney injury unspecified", weight=0.6)

# acute laryngitis  [J04.0]
G.add_edge("hoarse voice acute", "acute laryngitis", weight=0.75)

# acute liver failure  [K72.00]
G.add_edge("fulminant hepatic failure", "acute liver failure", weight=0.75)
G.add_edge("jaundice coagulopathy encephalopathy", "acute liver failure", weight=0.6)

# acute lymphoblastic leukemia  [C91.0]
G.add_edge("bone pain pallor lymphadenopathy child", "acute lymphoblastic leukemia", weight=0.6)

# acute meningococcemia  [A39.2]
G.add_edge("purpuric rash fever meningococcal", "acute meningococcemia", weight=0.6)

# acute myeloid dendritic cell  [C94.8]
G.add_edge("blastic plasmacytoid dendritic cell", "acute myeloid dendritic cell", weight=0.9)
G.add_edge("BPDCN dendritic cell leukemia", "acute myeloid dendritic cell", weight=0.75)

# acute myocarditis  [I40.9]
G.add_edge("chest pain heart failure after viral", "acute myocarditis", weight=0.75)

# acute nasopharyngitis common cold  [J00]
G.add_edge("runny nose sneezing sore throat viral", "acute nasopharyngitis common cold", weight=0.6)

# acute nephritic syndrome post-strep  [N00.9]
G.add_edge("hematuria hypertension edema after strep", "acute nephritic syndrome post-strep", weight=0.75)

# acute non-paralytic poliomyelitis  [A80.4]
G.add_edge("non-paralytic poliovirus", "acute non-paralytic poliomyelitis", weight=0.75)

# acute otitis media unspecified  [H66.90]
G.add_edge("ear pain fever child", "acute otitis media unspecified", weight=0.6)

# acute pancreatitis  [K85.9]
G.add_edge("epigastric pain radiation back vomiting lipase", "acute pancreatitis", weight=0.75)

# acute paralytic polio other  [A80.3]
G.add_edge("paralytic polio other", "acute paralytic polio other", weight=0.9)
G.add_edge("polio paralytic non-wild non-VAPP", "acute paralytic polio other", weight=0.75)

# acute paralytic poliomyelitis wild virus  [A80.1]
G.add_edge("poliomyelitis paralytic", "acute paralytic poliomyelitis wild virus", weight=0.75)
G.add_edge("flaccid paralysis polio virus", "acute paralytic poliomyelitis wild virus", weight=0.6)

# acute pericarditis  [I30.9]
G.add_edge("sharp chest pain worse lying forward leaning", "acute pericarditis", weight=0.75)

# acute pharyngitis streptococcal  [J02.0]
G.add_edge("exudative tonsillitis fever sore throat", "acute pharyngitis streptococcal", weight=0.6)

# acute pharyngitis viral  [J02.9]
G.add_edge("sore throat viral coryza", "acute pharyngitis viral", weight=0.75)

# acute polio wild virus type 1  [A80.1]
G.add_edge("poliovirus type 1 paralysis", "acute polio wild virus type 1", weight=0.9)
G.add_edge("wild polio 1 paralytic", "acute polio wild virus type 1", weight=0.75)

# acute polio wild virus type 2  [A80.2]
G.add_edge("poliovirus type 2 paralysis", "acute polio wild virus type 2", weight=0.9)
G.add_edge("wild polio 2 paralytic", "acute polio wild virus type 2", weight=0.75)

# acute polio wild virus type 3  [A80.2]
G.add_edge("poliovirus type 3 paralysis", "acute polio wild virus type 3", weight=0.9)
G.add_edge("wild polio 3 paralytic", "acute polio wild virus type 3", weight=0.75)

# acute respiratory failure  [J96.00]
G.add_edge("sudden breathlessness inability maintain oxygenation", "acute respiratory failure", weight=0.75)

# acute retinal necrosis ARN  [B00.50]
G.add_edge("necrotizing herpetic retinopathy rapid", "acute retinal necrosis ARN", weight=0.75)

# acute rheumatic fever  [I00]
G.add_edge("Streptococcal pharyngitis joint fever carditis", "acute rheumatic fever", weight=0.6)

# acute severe asthma  [J45.901]
G.add_edge("status asthmaticus", "acute severe asthma", weight=0.75)
G.add_edge("wheezing breathless unable speak asthma", "acute severe asthma", weight=0.6)

# acute sinusitis ethmoid  [J01.2]
G.add_edge("between eyes pain ethmoid sinus", "acute sinusitis ethmoid", weight=0.75)

# acute sinusitis frontal  [J01.1]
G.add_edge("forehead pain pressure frontal sinus", "acute sinusitis frontal", weight=0.75)

# acute sinusitis maxillary  [J01.0]
G.add_edge("cheek pain facial pressure maxillary sinus", "acute sinusitis maxillary", weight=0.75)

# acute sinusitis sphenoid  [J01.3]
G.add_edge("vertex occiput pain sphenoid sinus", "acute sinusitis sphenoid", weight=0.75)

# acute tonsillitis streptococcal  [J03.0]
G.add_edge("tonsil exudate fever cervical lymph nodes", "acute tonsillitis streptococcal", weight=0.6)

# adenoid hypertrophy  [J35.2]
G.add_edge("snoring mouth breathing child", "adenoid hypertrophy", weight=0.75)

# adenomyosis  [N80.0]
G.add_edge("heavy painful periods bulky tender uterus", "adenomyosis", weight=0.75)

# adenoviral meningitis  [A87.1]
G.add_edge("adenoviral aseptic meningitis", "adenoviral meningitis", weight=0.75)

# adrenal crisis  [E27.2]
G.add_edge("acute adrenal insufficiency hypotension", "adrenal crisis", weight=0.6)

# adrenal ganglioneuroblastoma  [C74.1]
G.add_edge("intermediate neuroblastic tumor", "adrenal ganglioneuroblastoma", weight=0.75)

# adult Still disease  [M06.1]
G.add_edge("quotidian fever salmon rash arthritis adult", "adult Still disease", weight=0.75)

# age-related macular degeneration dry  [H35.31]
G.add_edge("drusen slow central vision loss elderly", "age-related macular degeneration dry", weight=0.6)

# age-related macular degeneration wet  [H35.32]
G.add_edge("sudden central vision loss metamorphopsia", "age-related macular degeneration wet", weight=0.6)

# alcohol use disorder severe  [F10.20]
G.add_edge("compulsive alcohol use", "alcohol use disorder severe", weight=0.6)

# alcohol withdrawal  [F10.239]
G.add_edge("shaking sweating seizure after stopping alcohol", "alcohol withdrawal", weight=0.6)

# alcoholic hallucinosis  [F10.951]
G.add_edge("alcohol related auditory hallucinations", "alcoholic hallucinosis", weight=0.75)

# alcoholic hepatitis  [K70.1]
G.add_edge("jaundice fever tender hepatomegaly alcohol", "alcoholic hepatitis", weight=0.75)

# allergic rhinitis seasonal  [J30.1]
G.add_edge("hay fever", "allergic rhinitis seasonal", weight=0.9)
G.add_edge("sneezing itchy nose eyes pollen season", "allergic rhinitis seasonal", weight=0.6)

# alopecia areata  [L63.9]
G.add_edge("patchy hair loss exclamation mark hairs", "alopecia areata", weight=0.75)

# alopecia totalis  [L63.0]
G.add_edge("complete scalp hair loss", "alopecia totalis", weight=0.75)

# alopecia universalis  [L63.1]
G.add_edge("complete body hair loss", "alopecia universalis", weight=0.75)

# altitude sickness  [T70.2]
G.add_edge("headache nausea vomiting high altitude", "altitude sickness", weight=0.6)

# amaurosis fugax  [G45.3]
G.add_edge("transient monocular blindness curtain", "amaurosis fugax", weight=0.75)

# amblyopia deprivation  [H53.021]
G.add_edge("cataract ptosis visual deprivation lazy eye", "amblyopia deprivation", weight=0.75)

# amebic liver abscess  [A06.4]
G.add_edge("amebic hepatic abscess", "amebic liver abscess", weight=0.75)
G.add_edge("right upper quadrant pain abscess ameba", "amebic liver abscess", weight=0.6)

# amegakaryocytic thrombocytopenia congenital  [D69.41]
G.add_edge("CAMT congenital amegakaryocytic", "amegakaryocytic thrombocytopenia congenital", weight=0.9)

# amenorrhea primary  [N91.0]
G.add_edge("primary amenorrhea", "amenorrhea primary", weight=0.9)

# amenorrhea secondary  [N91.2]
G.add_edge("secondary amenorrhea", "amenorrhea secondary", weight=0.9)

# amniotic fluid embolism  [O88.12]
G.add_edge("amniotic fluid embolism AFE", "amniotic fluid embolism", weight=0.9)
G.add_edge("AFE cardiovascular collapse DIC childbirth", "amniotic fluid embolism", weight=0.75)

# anal fissure acute  [K60.0]
G.add_edge("painful tearing defecation fresh blood", "anal fissure acute", weight=0.75)

# anal fistula  [K60.3]
G.add_edge("track from anus skin discharge", "anal fistula", weight=0.75)

# anaphylactic shock  [T78.2]
G.add_edge("severe allergic reaction cardiovascular collapse", "anaphylactic shock", weight=0.75)

# anaphylaxis  [T78.2]
G.add_edge("urticaria angioedema hypotension after allergen", "anaphylaxis", weight=0.75)

# anaplastic large cell lymphoma ALK-  [C84.72]
G.add_edge("ALK negative anaplastic large cell", "anaplastic large cell lymphoma ALK-", weight=0.75)

# anaplastic thyroid carcinoma  [C73]
G.add_edge("anaplastic thyroid cancer", "anaplastic thyroid carcinoma", weight=0.9)

# ancylostoma duodenale hookworm  [B76.0]
G.add_edge("Old World hookworm ground itch", "ancylostoma duodenale hookworm", weight=0.75)

# androgenetic alopecia female  [L64.8]
G.add_edge("female pattern hair loss", "androgenetic alopecia female", weight=0.9)

# androgenetic alopecia male  [L64.0]
G.add_edge("androgenetic alopecia male frontal temporal", "androgenetic alopecia male", weight=0.75)

# anemia of chronic disease  [D63.8]
G.add_edge("normocytic anemia chronic illness", "anemia of chronic disease", weight=0.6)

# anemia of chronic kidney disease  [D63.1]
G.add_edge("normocytic anemia CKD", "anemia of chronic kidney disease", weight=0.6)

# angiodysplasia colon  [K55.20]
G.add_edge("painless rectal bleeding elderly right colon", "angiodysplasia colon", weight=0.75)

# angioedema  [T78.3]
G.add_edge("swelling lips tongue face without urticaria", "angioedema", weight=0.75)

# angioimmunoblastic T cell lymphoma  [C84.42]
G.add_edge("AITL angioimmunoblastic", "angioimmunoblastic T cell lymphoma", weight=0.9)

# angiosarcoma liver  [C22.3]
G.add_edge("hepatic angiosarcoma", "angiosarcoma liver", weight=0.9)

# angle closure glaucoma acute  [H40.21]
G.add_edge("sudden painful red eye rainbow halos nausea", "angle closure glaucoma acute", weight=0.75)

# ankylosing spondylitis  [M45.9]
G.add_edge("young male back pain morning stiffness bamboo spine HLA-B27", "ankylosing spondylitis", weight=0.6)

# anorectal abscess  [K61.0]
G.add_edge("painful swelling beside anus", "anorectal abscess", weight=0.75)

# anorexia nervosa binge purge  [F50.02]
G.add_edge("anorexia binge purge", "anorexia nervosa binge purge", weight=0.9)
G.add_edge("purging anorexia", "anorexia nervosa binge purge", weight=0.75)

# anorexia nervosa restricting  [F50.01]
G.add_edge("food restriction fear of weight gain", "anorexia nervosa restricting", weight=0.75)

# anorexia nervosa unspecified  [F50.00]
G.add_edge("anorexia nervosa", "anorexia nervosa unspecified", weight=0.9)

# anosmia hyposmia post-viral  [J34.89]
G.add_edge("post-viral anosmia", "anosmia hyposmia post-viral", weight=0.9)
G.add_edge("smell loss after viral infection", "anosmia hyposmia post-viral", weight=0.75)

# antenatal corticosteroids preterm lung  [Z29.1]
G.add_edge("antenatal corticosteroids given", "antenatal corticosteroids preterm lung", weight=0.9)

# antepartum hemorrhage  [O46.9]
G.add_edge("bleeding after 24 weeks", "antepartum hemorrhage", weight=0.75)

# anterior optic neuritis papillitis  [H46.0]
G.add_edge("papillitis disc edema optic neuritis", "anterior optic neuritis papillitis", weight=0.9)
G.add_edge("disc swelling optic neuritis anterior", "anterior optic neuritis papillitis", weight=0.75)

# anthrax cutaneous  [A22.0]
G.add_edge("black eschar painless anthrax", "anthrax cutaneous", weight=0.6)

# antiphospholipid syndrome  [D68.61]
G.add_edge("lupus anticoagulant", "antiphospholipid syndrome", weight=0.6)

# antiphospholipid syndrome neurological  [G63]
G.add_edge("antiphospholipid antibody TIA stroke migraine", "antiphospholipid syndrome neurological", weight=0.75)

# antithrombin III deficiency  [D68.59]
G.add_edge("natural anticoagulant deficiency heparin resistance", "antithrombin III deficiency", weight=0.75)

# aortic aneurysm abdominal  [I71.4]
G.add_edge("abdominal aortic aneurysm", "aortic aneurysm abdominal", weight=0.9)

# aortic dissection type A  [I71.01]
G.add_edge("ascending aortic dissection", "aortic dissection type A", weight=0.75)
G.add_edge("tearing chest pain radiation back tamponade", "aortic dissection type A", weight=0.6)

# aortic dissection type B  [I71.02]
G.add_edge("descending aortic dissection", "aortic dissection type B", weight=0.75)
G.add_edge("tearing back pain type B", "aortic dissection type B", weight=0.6)

# aortic regurgitation  [I35.1]
G.add_edge("early diastolic murmur water hammer pulse", "aortic regurgitation", weight=0.6)

# aortic regurgitation acute severe  [I06.1]
G.add_edge("acute severe aortic regurgitation", "aortic regurgitation acute severe", weight=0.9)
G.add_edge("acute aortic incompetence endocarditis", "aortic regurgitation acute severe", weight=0.75)

# aortic regurgitation chronic severe  [I35.1]
G.add_edge("chronic severe aortic regurgitation", "aortic regurgitation chronic severe", weight=0.9)
G.add_edge("long standing aortic incompetence", "aortic regurgitation chronic severe", weight=0.75)

# aortic rupture traumatic  [S25.0]
G.add_edge("traumatic aortic rupture", "aortic rupture traumatic", weight=0.9)

# aortic stenosis  [I35.0]
G.add_edge("ejection systolic murmur radiation neck syncope", "aortic stenosis", weight=0.6)

# aortic stenosis rheumatic severe  [I06.0]
G.add_edge("rheumatic aortic stenosis severe", "aortic stenosis rheumatic severe", weight=0.9)
G.add_edge("rheumatic fever valve stenosis aorta", "aortic stenosis rheumatic severe", weight=0.75)

# aortic valve bicuspid stenosis  [Q23.1]
G.add_edge("bicuspid aortic valve stenosis", "aortic valve bicuspid stenosis", weight=0.9)
G.add_edge("congenital bicuspid aortic valve stenosis", "aortic valve bicuspid stenosis", weight=0.75)

# aphthous stomatitis  [K12.0]
G.add_edge("aphthous ulcer", "aphthous stomatitis", weight=0.9)
G.add_edge("painful oral ulcer", "aphthous stomatitis", weight=0.6)

# aplastic anemia  [D61.9]
G.add_edge("infections bleeding fatigue pancytopenia", "aplastic anemia", weight=0.6)

# aplastic anemia constitutional  [D61.09]
G.add_edge("constitutional aplastic", "aplastic anemia constitutional", weight=0.75)
G.add_edge("short stature aplastic anemia child", "aplastic anemia constitutional", weight=0.6)

# aplastic anemia drug induced  [D61.1]
G.add_edge("drug-induced aplastic anemia", "aplastic anemia drug induced", weight=0.9)

# aplastic anemia moderate MAA  [D61.9]
G.add_edge("moderate aplastic anemia MAA", "aplastic anemia moderate MAA", weight=0.9)

# aplastic anemia severe SAA  [D61.3]
G.add_edge("severe aplastic anemia SAA", "aplastic anemia severe SAA", weight=0.9)

# apparent mineralocorticoid excess  [E26.81]
G.add_edge("AME apparent mineralocorticoid excess", "apparent mineralocorticoid excess", weight=0.9)

# aquagenic urticaria  [L56.3]
G.add_edge("aquagenic urticaria water", "aquagenic urticaria", weight=0.9)
G.add_edge("water contact hives histamine release", "aquagenic urticaria", weight=0.75)

# arenavirus hemorrhagic fever unspecified  [A96.9]
G.add_edge("arenavirus hemorrhagic unspecified", "arenavirus hemorrhagic fever unspecified", weight=0.75)

# ascariasis  [B77.9]
G.add_edge("worm in stool abdomen", "ascariasis", weight=0.6)

# asthma unspecified  [J45.909]
G.add_edge("episodic wheeze breathless cough reversible", "asthma unspecified", weight=0.6)

# astigmatism  [H52.2]
G.add_edge("blurred distorted vision at all distances", "astigmatism", weight=0.6)

# astrocytoma  [C71.9]
G.add_edge("brain tumor seizures", "astrocytoma", weight=0.6)

# astrovirus enteritis  [A08.32]
G.add_edge("astrovirus diarrhea", "astrovirus enteritis", weight=0.9)

# ataxia telangiectasia  [G11.3]
G.add_edge("ataxia telangiectasia AT", "ataxia telangiectasia", weight=0.9)

# atherosclerosis lower extremities  [I70.2]
G.add_edge("claudication calf pain walking", "atherosclerosis lower extremities", weight=0.6)

# atopic dermatitis  [L20.9]
G.add_edge("itchy rash flexures child atopy", "atopic dermatitis", weight=0.6)

# atrial septal defect  [Q21.1]
G.add_edge("fixed split S2 systolic murmur", "atrial septal defect", weight=0.6)

# atrial septal defect congenital  [Q21.1]
G.add_edge("fixed split S2 systolic murmur child", "atrial septal defect congenital", weight=0.75)

# atrophic vaginitis  [N95.2]
G.add_edge("vaginal dryness dyspareunia postmenopausal", "atrophic vaginitis", weight=0.6)

# autosomal dominant cerebellar ataxia ADCA  [G11.1]
G.add_edge("spinocerebellar ataxia autosomal dominant", "autosomal dominant cerebellar ataxia ADCA", weight=0.75)

# avascular necrosis femoral head  [M87.05]
G.add_edge("hip pain steroid alcohol AVN", "avascular necrosis femoral head", weight=0.75)

# axial spondyloarthropathy  [M46.1]
G.add_edge("inflammatory back pain HLA-B27 sacroiliac", "axial spondyloarthropathy", weight=0.6)

# babesiosis  [B60.00]
G.add_edge("tick-borne hemolytic anemia", "babesiosis", weight=0.6)
G.add_edge("babesia fever chills hemolysis", "babesiosis", weight=0.6)

# babesiosis microti  [B60.00]
G.add_edge("Babesia microti tick Northeast US", "babesiosis microti", weight=0.75)

# babesiosis unspecified  [B60.00]
G.add_edge("tick Babesia fever hemolysis", "babesiosis unspecified", weight=0.75)

# bacillus cereus food poisoning  [A05.4]
G.add_edge("bacillus cereus vomiting diarrhea", "bacillus cereus food poisoning", weight=0.6)

# back pain  [M54.9]
G.add_edge("nonspecific back pain", "back pain", weight=0.75)

# bacterial intestinal infection unspecified  [A04.9]
G.add_edge("undetermined bacterial diarrhea", "bacterial intestinal infection unspecified", weight=0.75)

# bacterial meningitis complications hearing loss  [G00.9]
G.add_edge("meningitis post hearing loss", "bacterial meningitis complications hearing loss", weight=0.9)
G.add_edge("bacterial meningitis deafness sequelae", "bacterial meningitis complications hearing loss", weight=0.75)

# bacterial meningitis unspecified  [G00.9]
G.add_edge("purulent meningitis stiff neck fever photophobia", "bacterial meningitis unspecified", weight=0.75)

# balantidiasis  [A07.0]
G.add_edge("pig-contact diarrhea protozoa", "balantidiasis", weight=0.6)

# bartonellosis  [A44]
G.add_edge("Oroya fever Verruga peruana", "bartonellosis", weight=0.6)

# bartonellosis acute Oroya fever  [A44.0]
G.add_edge("Oroya fever Bartonella", "bartonellosis acute Oroya fever", weight=0.9)

# basal cell carcinoma  [C44.91]
G.add_edge("rodent ulcer", "basal cell carcinoma", weight=0.6)

# benign prostatic hyperplasia  [N40.0]
G.add_edge("poor stream nocturia hesitancy elderly male", "benign prostatic hyperplasia", weight=0.6)

# benzodiazepine withdrawal  [F13.239]
G.add_edge("seizures anxiety after stopping benzodiazepines", "benzodiazepine withdrawal", weight=0.75)

# biliary atresia  [Q44.2]
G.add_edge("prolonged jaundice acholic stools newborn", "biliary atresia", weight=0.75)

# binge purge anorexia  [F50.02]
G.add_edge("purging anorexia nervosa", "binge purge anorexia", weight=0.9)
G.add_edge("anorexia nervosa binge purge type", "binge purge anorexia", weight=0.75)

# bipolar I current depressed  [F31.3]
G.add_edge("bipolar depression", "bipolar I current depressed", weight=0.9)
G.add_edge("bipolar disorder depressed episode", "bipolar I current depressed", weight=0.75)

# bipolar I mixed features  [F31.60]
G.add_edge("mixed features mania depression simultaneously", "bipolar I mixed features", weight=0.75)

# bipolar I unspecified  [F31.9]
G.add_edge("mania depression cycling", "bipolar I unspecified", weight=0.6)

# bipolar I with psychotic features  [F31.2]
G.add_edge("psychotic mania grandiose delusions", "bipolar I with psychotic features", weight=0.75)

# bipolar II depressed  [F31.81]
G.add_edge("bipolar II depression current", "bipolar II depressed", weight=0.9)
G.add_edge("bipolar II current depressive episode", "bipolar II depressed", weight=0.75)

# bipolar II disorder  [F31.81]
G.add_edge("hypomania depression", "bipolar II disorder", weight=0.75)
G.add_edge("hypomanic episodes depression", "bipolar II disorder", weight=0.6)

# bladder outlet obstruction  [N32.0]
G.add_edge("poor stream hesitancy retention male", "bladder outlet obstruction", weight=0.75)

# bladder pain syndrome BPS  [N30.1]
G.add_edge("pelvic pain bladder filling no infection", "bladder pain syndrome BPS", weight=0.75)

# borderline personality disorder  [F60.3]
G.add_edge("unstable relationships impulsivity self harm", "borderline personality disorder", weight=0.6)

# botulism food poisoning  [A05.1]
G.add_edge("descending paralysis food", "botulism food poisoning", weight=0.6)
G.add_edge("double vision weakness after food", "botulism food poisoning", weight=0.6)

# botulism neonatal  [A48.51]
G.add_edge("honey floppy infant constipation", "botulism neonatal", weight=0.75)

# brachial neuritis  [G54.5]
G.add_edge("sudden severe shoulder pain then weakness", "brachial neuritis", weight=0.6)

# brain abscess  [G06.0]
G.add_edge("ring enhancing lesion brain fever", "brain abscess", weight=0.6)

# branch retinal vein occlusion BRVO  [H34.80]
G.add_edge("sector flame hemorrhages BRVO", "branch retinal vein occlusion BRVO", weight=0.75)

# breast abscess  [N61.1]
G.add_edge("painful fluctuant breast lump fever lactating", "breast abscess", weight=0.75)

# brief psychotic disorder  [F23]
G.add_edge("brief psychotic episode", "brief psychotic disorder", weight=0.9)

# bronchitis recurrent childhood  [J40]
G.add_edge("chronic cough child wheeze", "bronchitis recurrent childhood", weight=0.75)

# brucellosis due to brucella melitensis  [A23.0]
G.add_edge("Malta fever", "brucellosis due to brucella melitensis", weight=0.9)
G.add_edge("undulant fever goat sheep", "brucellosis due to brucella melitensis", weight=0.75)

# brucellosis unspecified  [A23.9]
G.add_edge("undulant fever", "brucellosis unspecified", weight=0.75)
G.add_edge("Malta fever", "brucellosis unspecified", weight=0.6)
G.add_edge("fever animal contact", "brucellosis unspecified", weight=0.6)

# bubonic plague  [A20.0]
G.add_edge("swollen buboes groin armpit", "bubonic plague", weight=0.75)

# bullous keratopathy  [H18.10]
G.add_edge("bullous keratopathy painful", "bullous keratopathy", weight=0.9)
G.add_edge("corneal edema bullae painful", "bullous keratopathy", weight=0.75)

# bundle branch reentrant VT  [I47.2]
G.add_edge("His-Purkinje reentrant wide complex tachycardia", "bundle branch reentrant VT", weight=0.75)

# burn first degree  [T30.0]
G.add_edge("red painful skin burn", "burn first degree", weight=0.6)

# burnout  [Z73.0]
G.add_edge("chronic workplace stress exhaustion", "burnout", weight=0.6)

# bursitis olecranon  [M70.3]
G.add_edge("swelling over elbow tip", "bursitis olecranon", weight=0.75)

# bursitis prepatellar  [M70.4]
G.add_edge("housemaid knee swelling front kneecap", "bursitis prepatellar", weight=0.75)

# bursitis shoulder subacromial  [M75.5]
G.add_edge("shoulder pain overhead movement", "bursitis shoulder subacromial", weight=0.75)

# bursitis trochanteric  [M70.6]
G.add_edge("lateral hip pain lying sleeping", "bursitis trochanteric", weight=0.75)

# calciphylaxis  [E83.59]
G.add_edge("painful skin necrosis CKD calcium", "calciphylaxis", weight=0.75)

# calciphylaxis skin necrosis ESRD  [E83.59]
G.add_edge("small vessel calcification skin ulcer CKD dialysis", "calciphylaxis skin necrosis ESRD", weight=0.75)

# calicivirus enteritis  [A08.31]
G.add_edge("calicivirus diarrhea", "calicivirus enteritis", weight=0.9)

# campylobacter enteritis  [A04.5]
G.add_edge("poultry-related diarrhea", "campylobacter enteritis", weight=0.75)
G.add_edge("Campylobacter jejuni diarrhea", "campylobacter enteritis", weight=0.6)
G.add_edge("bloody diarrhea poultry contact", "campylobacter enteritis", weight=0.6)

# candidiasis skin  [B37.2]
G.add_edge("satellite lesions intertriginous rash", "candidiasis skin", weight=0.6)

# candidiasis vulvovaginal  [B37.3]
G.add_edge("cottage cheese discharge itching", "candidiasis vulvovaginal", weight=0.6)

# cannabis hyperemesis syndrome  [F12.988]
G.add_edge("cannabis hyperemesis", "cannabis hyperemesis syndrome", weight=0.9)
G.add_edge("cyclic vomiting hot showers cannabis", "cannabis hyperemesis syndrome", weight=0.6)

# capillariasis hepatic  [B83.8]
G.add_edge("hepatic capillariasis", "capillariasis hepatic", weight=0.9)
G.add_edge("Capillaria hepatica liver", "capillariasis hepatic", weight=0.75)

# carbon monoxide poisoning  [T58.9]
G.add_edge("headache cherry red skin COHb", "carbon monoxide poisoning", weight=0.6)

# carcinoid intestine uncertain  [D37.4]
G.add_edge("small bowel NET borderline", "carcinoid intestine uncertain", weight=0.75)

# carcinoid syndrome  [E34.0]
G.add_edge("flushing diarrhea bronchospasm carcinoid", "carcinoid syndrome", weight=0.75)

# carcinoid syndrome hepatic metastases  [E34.0]
G.add_edge("flushing diarrhea right heart hepatic mets", "carcinoid syndrome hepatic metastases", weight=0.75)

# carcinoid tumor  [E34.0]
G.add_edge("flushing diarrhea bronchospasm wheezing", "carcinoid tumor", weight=0.75)

# cardiac rhabdomyoma TSC  [D15.1]
G.add_edge("TSC hamartoma regression spontaneous", "cardiac rhabdomyoma TSC", weight=0.75)

# cardiac tamponade  [I31.4]
G.add_edge("Beck triad hypotension JVD muffled heart", "cardiac tamponade", weight=0.75)

# cardiac tamponade acute hemorrhagic  [I31.2]
G.add_edge("acute cardiac tamponade hemorrhagic", "cardiac tamponade acute hemorrhagic", weight=0.9)
G.add_edge("traumatic hemopericardium tamponade", "cardiac tamponade acute hemorrhagic", weight=0.75)

# cardiogenic shock  [I50.9]
G.add_edge("hypotension poor perfusion cardiac output", "cardiogenic shock", weight=0.75)

# cardiovascular congenital syphilis  [A50.54]
G.add_edge("congenital syphilitic cardiovascular", "cardiovascular congenital syphilis", weight=0.9)

# carotid sinus hypersensitivity  [G90.01]
G.add_edge("syncope after head turning tight collar", "carotid sinus hypersensitivity", weight=0.75)

# carpal tunnel syndrome  [G56.00]
G.add_edge("wrist numbness tingling night medial", "carpal tunnel syndrome", weight=0.6)

# castration resistant prostate cancer  [C61]
G.add_edge("CRPC metastatic prostate", "castration resistant prostate cancer", weight=0.9)

# cat scratch disease  [A28.1]
G.add_edge("cat scratch fever", "cat scratch disease", weight=0.9)
G.add_edge("lymph node swelling after cat scratch", "cat scratch disease", weight=0.6)

# cat scratch disease specific  [A28.1]
G.add_edge("regional lymphadenopathy cat scratch", "cat scratch disease specific", weight=0.75)

# cataract age-related cortical  [H25.0]
G.add_edge("cortical cataract", "cataract age-related cortical", weight=0.9)

# cataract diabetic  [H26.2]
G.add_edge("diabetic cataract", "cataract diabetic", weight=0.9)
G.add_edge("early cataract young diabetic", "cataract diabetic", weight=0.6)

# cataract traumatic  [H26.1]
G.add_edge("traumatic cataract", "cataract traumatic", weight=0.9)

# catatonia in mood disorder  [F32.89]
G.add_edge("catatonic depression stupor", "catatonia in mood disorder", weight=0.75)

# caustic esophageal injury  [T54.1]
G.add_edge("caustic esophageal stricture", "caustic esophageal injury", weight=0.9)

# celiac disease  [K90.0]
G.add_edge("gluten sensitivity diarrhea malabsorption", "celiac disease", weight=0.6)

# cellulitis face  [L03.21]
G.add_edge("spreading redness warmth face", "cellulitis face", weight=0.75)

# cellulitis lower limb  [L03.11]
G.add_edge("red hot swollen spreading lower leg", "cellulitis lower limb", weight=0.75)

# central core disease  [G71.2]
G.add_edge("malignant hyperthermia susceptible myopathy", "central core disease", weight=0.75)

# central pontine myelinolysis  [G37.2]
G.add_edge("osmotic demyelination", "central pontine myelinolysis", weight=0.75)

# central retinal artery occlusion  [H34.1]
G.add_edge("sudden painless vision loss cherry red spot", "central retinal artery occlusion", weight=0.6)

# central retinal vein non-ischemic  [H34.80]
G.add_edge("dilated tortuous veins flame hemorrhages", "central retinal vein non-ischemic", weight=0.75)

# central retinal vein occlusion  [H34.8]
G.add_edge("flame hemorrhages disc swelling sudden vision loss", "central retinal vein occlusion", weight=0.6)

# central retinal vein occlusion ischemic  [H34.80]
G.add_edge("sudden vision loss blood thunder disc edema", "central retinal vein occlusion ischemic", weight=0.75)

# central sensitization  [G89.29]
G.add_edge("widespread hypersensitivity pain", "central sensitization", weight=0.75)

# central sleep apnea  [G47.31]
G.add_edge("periodic breathing no obstruction", "central sleep apnea", weight=0.75)

# cerebral amyloid angiopathy CAA  [I68.0]
G.add_edge("lobar hemorrhage elderly cortical superficial siderosis", "cerebral amyloid angiopathy CAA", weight=0.75)

# cerebral palsy dyskinetic  [G80.3]
G.add_edge("dyskinetic cerebral palsy", "cerebral palsy dyskinetic", weight=0.9)

# cerebral palsy spastic bilateral  [G80.0]
G.add_edge("spastic cerebral palsy bilateral", "cerebral palsy spastic bilateral", weight=0.9)
G.add_edge("spastic diplegia birth injury", "cerebral palsy spastic bilateral", weight=0.75)

# cerebral venous sinus thrombosis  [G08]
G.add_edge("headache papilledema seizure focal deficit", "cerebral venous sinus thrombosis", weight=0.6)

# cerebral venous sinus thrombosis CVST  [I67.6]
G.add_edge("headache papilledema OCP dehydration CVST", "cerebral venous sinus thrombosis CVST", weight=0.75)

# cerebral venous thrombosis  [I63.6]
G.add_edge("headache seizure focal deficit CVT", "cerebral venous thrombosis", weight=0.75)

# cervical disc herniation  [M50.1]
G.add_edge("neck pain radiculopathy arm weakness", "cervical disc herniation", weight=0.75)

# cervical dystonia torticollis  [G24.3]
G.add_edge("torticollis", "cervical dystonia torticollis", weight=0.75)

# cervical incompetence  [N88.3]
G.add_edge("painless cervical dilation mid-trimester", "cervical incompetence", weight=0.75)

# cervical radiculopathy C6  [M54.12]
G.add_edge("thumb index finger pain weakness biceps", "cervical radiculopathy C6", weight=0.75)

# cervical radiculopathy C7  [M54.12]
G.add_edge("middle finger triceps weakness pain", "cervical radiculopathy C7", weight=0.75)

# chalazion  [H00.1]
G.add_edge("painless eyelid lump", "chalazion", weight=0.6)

# chancroid  [A57]
G.add_edge("painful genital ulcer soft chancre", "chancroid", weight=0.6)
G.add_edge("soft sore genitals", "chancroid", weight=0.6)

# chikungunya fever  [A92.0]
G.add_edge("joint pain fever mosquito", "chikungunya fever", weight=0.6)
G.add_edge("stooped posture joint pain fever", "chikungunya fever", weight=0.6)

# childhood disintegrative disorder  [F84.3]
G.add_edge("normal development then regression", "childhood disintegrative disorder", weight=0.75)

# childhood onset fluency disorder  [F80.81]
G.add_edge("stuttering", "childhood onset fluency disorder", weight=0.9)
G.add_edge("repetition blocks stuttering", "childhood onset fluency disorder", weight=0.6)

# chlamydia psittaci infection  [A70]
G.add_edge("parrot fever", "chlamydia psittaci infection", weight=0.6)

# cholangiocarcinoma distal extrahepatic  [C24.0]
G.add_edge("distal extrahepatic cholangiocarcinoma", "cholangiocarcinoma distal extrahepatic", weight=0.9)

# cholangiocarcinoma intrahepatic  [C22.1]
G.add_edge("intrahepatic bile duct cancer", "cholangiocarcinoma intrahepatic", weight=0.9)

# cholangitis ascending  [K83.0]
G.add_edge("RUQ pain fever jaundice Charcot", "cholangitis ascending", weight=0.6)

# choledocholithiasis  [K80.50]
G.add_edge("common bile duct stone obstructive jaundice", "choledocholithiasis", weight=0.75)

# cholera unspecified  [A00.9]
G.add_edge("profuse watery diarrhea dehydration", "cholera unspecified", weight=0.75)
G.add_edge("rice water stool", "cholera unspecified", weight=0.6)
G.add_edge("rapid dehydration vomiting diarrhea", "cholera unspecified", weight=0.6)

# cholera vibrio classical biovar  [A00.0]
G.add_edge("severe rice water diarrhea cholera", "cholera vibrio classical biovar", weight=0.6)

# cholesteatoma middle ear  [H71.9]
G.add_edge("foul smelling discharge hearing loss", "cholesteatoma middle ear", weight=0.6)

# cholesteryl ester storage disease CESD  [E75.5]
G.add_edge("cholesterol ester storage hepatomegaly", "cholesteryl ester storage disease CESD", weight=0.75)

# choriocarcinoma  [C58]
G.add_edge("gestational trophoblastic disease", "choriocarcinoma", weight=0.75)

# chronic appendicitis  [K36]
G.add_edge("recurrent RIF pain", "chronic appendicitis", weight=0.75)

# chronic bronchitis unspecified  [J42]
G.add_edge("productive cough 3 months 2 years", "chronic bronchitis unspecified", weight=0.75)

# chronic cholecystitis  [K81.1]
G.add_edge("recurrent RUQ pain fatty food", "chronic cholecystitis", weight=0.75)

# chronic cluster headache  [G44.029]
G.add_edge("daily cluster headache no remission", "chronic cluster headache", weight=0.75)

# chronic fatigue syndrome  [G93.32]
G.add_edge("myalgic encephalomyelitis chronic fatigue", "chronic fatigue syndrome", weight=0.6)

# chronic insomnia disorder  [F51.01]
G.add_edge("chronic insomnia disorder 3 months", "chronic insomnia disorder", weight=0.9)

# chronic mastoiditis  [H70.1]
G.add_edge("recurrent ear discharge mastoid", "chronic mastoiditis", weight=0.75)

# chronic meningococcemia  [A39.3]
G.add_edge("intermittent rash fever meningococcal", "chronic meningococcemia", weight=0.75)

# chronic mesenteric ischemia angina  [K55.1]
G.add_edge("postprandial pain weight loss celiac SMA", "chronic mesenteric ischemia angina", weight=0.75)

# chronic migraine  [G43.709]
G.add_edge("headache 15 days month migraine", "chronic migraine", weight=0.75)

# chronic motor tic disorder  [F95.1]
G.add_edge("chronic tic disorder", "chronic motor tic disorder", weight=0.9)
G.add_edge("persistent motor or vocal tics", "chronic motor tic disorder", weight=0.75)

# chronic pain  [G89.29]
G.add_edge("long-standing pain", "chronic pain", weight=0.75)

# chronic pain syndrome  [G89.29]
G.add_edge("persistent pain", "chronic pain syndrome", weight=0.75)
G.add_edge("long-term pain without clear cause", "chronic pain syndrome", weight=0.6)

# chronic pancreatitis  [K86.1]
G.add_edge("recurrent abdominal pain steatorrhea calcification", "chronic pancreatitis", weight=0.75)

# chronic pelvic pain syndrome male  [N41.3]
G.add_edge("chronic pelvic pain male no infection", "chronic pelvic pain syndrome male", weight=0.6)

# chronic rhinitis  [J31.0]
G.add_edge("persistent nasal congestion discharge", "chronic rhinitis", weight=0.75)

# chronic sinusitis maxillary  [J32.0]
G.add_edge("persistent nasal discharge facial pain", "chronic sinusitis maxillary", weight=0.75)

# chronic sinusitis with nasal polyps  [J33.0]
G.add_edge("bilateral nasal polyps anosmia obstruction", "chronic sinusitis with nasal polyps", weight=0.75)

# chronic suppurative otitis media with perforation  [H66.10]
G.add_edge("persistent ear discharge perforation", "chronic suppurative otitis media with perforation", weight=0.6)

# chronic thromboembolic pulmonary hypertension  [I27.24]
G.add_edge("chronic PE pulmonary hypertension", "chronic thromboembolic pulmonary hypertension", weight=0.75)

# chronic urticaria  [L50.1]
G.add_edge("daily hives more than 6 weeks", "chronic urticaria", weight=0.6)

# chronic urticaria autoimmune  [L50.0]
G.add_edge("autoimmune chronic urticaria CU", "chronic urticaria autoimmune", weight=0.9)
G.add_edge("IgE receptor antibody chronic urticaria", "chronic urticaria autoimmune", weight=0.75)

# chronic venous insufficiency  [I87.2]
G.add_edge("leg edema skin changes venous stasis", "chronic venous insufficiency", weight=0.6)

# clavicle fracture  [S42.0]
G.add_edge("shoulder pain after fall outstretched arm", "clavicle fracture", weight=0.75)

# cluster headache episodic  [G44.019]
G.add_edge("episodic cluster headache", "cluster headache episodic", weight=0.9)
G.add_edge("severe one-sided eye pain cluster periods", "cluster headache episodic", weight=0.75)

# coarctation of aorta  [Q25.1]
G.add_edge("upper limb hypertension radio-femoral delay", "coarctation of aorta", weight=0.75)

# cocaine intoxication  [F14.129]
G.add_edge("chest pain hypertension after cocaine", "cocaine intoxication", weight=0.75)

# coccidioidomycosis acute pulmonary  [B38.0]
G.add_edge("Valley fever acute Coccidioides", "coccidioidomycosis acute pulmonary", weight=0.75)

# coccidioidomycosis pulmonary  [B38.2]
G.add_edge("Valley fever", "coccidioidomycosis pulmonary", weight=0.75)
G.add_edge("San Joaquin Valley fever", "coccidioidomycosis pulmonary", weight=0.6)

# coccidioidomycosis unspecified  [B38.9]
G.add_edge("Valley fever unspecified", "coccidioidomycosis unspecified", weight=0.75)

# coccydynia  [M53.3]
G.add_edge("tailbone pain", "coccydynia", weight=0.75)
G.add_edge("pain sitting coccyx", "coccydynia", weight=0.6)

# cochlear otosclerosis  [H80.09]
G.add_edge("sensorineural hearing loss cochlear otosclerosis", "cochlear otosclerosis", weight=0.75)

# colonic hyperplastic polyp  [D12.0]
G.add_edge("hyperplastic colon polyp", "colonic hyperplastic polyp", weight=0.9)
G.add_edge("non-neoplastic colon polyp", "colonic hyperplastic polyp", weight=0.75)

# color blindness red green  [H53.51]
G.add_edge("red-green color blindness deuteranopia", "color blindness red green", weight=0.9)

# common bile duct cancer  [C24.0]
G.add_edge("CBD cancer extrahepatic", "common bile duct cancer", weight=0.75)

# complete heart block  [I44.2]
G.add_edge("AV dissociation bradycardia", "complete heart block", weight=0.6)

# complex regional pain syndrome  [G90.50]
G.add_edge("burning pain allodynia autonomic changes", "complex regional pain syndrome", weight=0.6)

# complex regional pain syndrome type I  [G90.50]
G.add_edge("reflex sympathetic dystrophy", "complex regional pain syndrome type I", weight=0.6)
G.add_edge("burning allodynia swelling after injury no nerve", "complex regional pain syndrome type I", weight=0.6)

# complex regional pain syndrome type II  [G90.52]
G.add_edge("burning pain after nerve injury", "complex regional pain syndrome type II", weight=0.6)

# concussion  [S09.90]
G.add_edge("mild traumatic brain injury headache confusion", "concussion", weight=0.6)

# conduct disorder  [F91.9]
G.add_edge("rule violation aggression child", "conduct disorder", weight=0.75)

# congenital adrenal hyperplasia 11-hydroxylase  [E25.0]
G.add_edge("11-OHD virilization hypertension", "congenital adrenal hyperplasia 11-hydroxylase", weight=0.75)

# congenital myasthenic syndrome  [G70.09]
G.add_edge("genetic NMJ defect not autoimmune", "congenital myasthenic syndrome", weight=0.75)

# congenital nephrotic syndrome Finnish  [N04.0]
G.add_edge("congenital nephrotic syndrome NPHS1", "congenital nephrotic syndrome Finnish", weight=0.9)
G.add_edge("Finnish nephrin gene nephrotic at birth", "congenital nephrotic syndrome Finnish", weight=0.75)

# congenital rubella deafness  [P35.0]
G.add_edge("congenital rubella deafness CRS", "congenital rubella deafness", weight=0.9)

# congenital rubella syndrome  [P35.0]
G.add_edge("cataracts heart defect deafness rubella baby", "congenital rubella syndrome", weight=0.6)

# congenital rubella syndrome CRS  [P35.0]
G.add_edge("cataracts heart deafness rubella first trimester", "congenital rubella syndrome CRS", weight=0.75)

# congenital syphilis periostitis  [A50.02]
G.add_edge("bone pain periostitis newborn syphilis", "congenital syphilis periostitis", weight=0.75)

# congenital syphilitic hepatomegaly  [A50.08]
G.add_edge("hepatomegaly congenital syphilis", "congenital syphilitic hepatomegaly", weight=0.75)

# constipation  [K59.0]
G.add_edge("infrequent hard stools straining", "constipation", weight=0.75)

# corneal dystrophy lattice  [H18.59]
G.add_edge("lattice corneal dystrophy", "corneal dystrophy lattice", weight=0.9)

# corneal edema  [H18.2]
G.add_edge("cloudy swollen cornea", "corneal edema", weight=0.75)

# corneal ulcer bacterial  [H16.0]
G.add_edge("bacterial corneal ulcer", "corneal ulcer bacterial", weight=0.9)
G.add_edge("contact lens corneal ulcer pain", "corneal ulcer bacterial", weight=0.6)

# corneal ulcer fungal  [H16.00]
G.add_edge("fungal keratitis corneal ulcer", "corneal ulcer fungal", weight=0.9)

# coronary artery atherosclerosis native  [I25.10]
G.add_edge("atherosclerotic coronary disease", "coronary artery atherosclerosis native", weight=0.75)

# corticobasal degeneration  [G23.9]
G.add_edge("alien hand asymmetric parkinsonism cortical signs", "corticobasal degeneration", weight=0.6)

# corticobasal syndrome CBS  [G31.09]
G.add_edge("alien hand cortical signs asymmetric", "corticobasal syndrome CBS", weight=0.75)

# critical illness neuropathy  [G62.81]
G.add_edge("critical illness polyneuropathy CIP", "critical illness neuropathy", weight=0.9)
G.add_edge("ICU neuropathy respiratory failure weakness", "critical illness neuropathy", weight=0.75)

# critical limb ischemia  [I70.22]
G.add_edge("rest pain foot ulcer gangrene arterial", "critical limb ischemia", weight=0.6)

# croup bacterial tracheitis  [J05.0]
G.add_edge("bacterial tracheitis croup", "croup bacterial tracheitis", weight=0.9)
G.add_edge("staphylococcal tracheitis toxic croup", "croup bacterial tracheitis", weight=0.75)

# croup laryngotracheobronchitis  [J05.0]
G.add_edge("laryngotracheobronchitis", "croup laryngotracheobronchitis", weight=0.75)
G.add_edge("barking cough stridor child night", "croup laryngotracheobronchitis", weight=0.6)

# cryptosporidiosis  [A07.2]
G.add_edge("watery diarrhea immunocompromised", "cryptosporidiosis", weight=0.75)
G.add_edge("self-limiting diarrhea immunocompetent", "cryptosporidiosis", weight=0.6)

# cryptosporidiosis intestinal  [A07.2]
G.add_edge("Cryptosporidium parvum diarrhea", "cryptosporidiosis intestinal", weight=0.9)
G.add_edge("cryptosporidiosis watery diarrhea AIDS", "cryptosporidiosis intestinal", weight=0.75)

# cubital tunnel syndrome  [G56.20]
G.add_edge("ring little finger numbness", "cubital tunnel syndrome", weight=0.6)

# cutaneous amebiasis  [A06.7]
G.add_edge("amebic skin ulcer", "cutaneous amebiasis", weight=0.75)

# cutaneous lupus DLE  [L93.0]
G.add_edge("scarring erythematous plaques face DLE", "cutaneous lupus DLE", weight=0.75)

# cyanide poisoning  [T65.0]
G.add_edge("smell bitter almonds rapid collapse", "cyanide poisoning", weight=0.75)

# cyclosporiasis  [A07.4]
G.add_edge("produce-associated diarrhea cyclospora", "cyclosporiasis", weight=0.75)
G.add_edge("prolonged watery diarrhea cyclospora", "cyclosporiasis", weight=0.6)

# cyclothymia  [F34.0]
G.add_edge("mild mood swings hypomania depression", "cyclothymia", weight=0.6)

# cystic hygroma lymphatic malformation  [D18.1]
G.add_edge("lymphatic malformation cystic hygroma", "cystic hygroma lymphatic malformation", weight=0.9)
G.add_edge("neck cyst transluminates lymphatic malformation", "cystic hygroma lymphatic malformation", weight=0.75)

# cysticercosis  [B69]
G.add_edge("neurocysticercosis seizures calcification brain", "cysticercosis", weight=0.6)

# cysticercosis brain neurocysticercosis  [B69.0]
G.add_edge("neurocysticercosis brain cyst", "cysticercosis brain neurocysticercosis", weight=0.9)
G.add_edge("Taenia solium brain calcification seizures", "cysticercosis brain neurocysticercosis", weight=0.75)

# cysticercosis eye  [B69.1]
G.add_edge("ocular cysticercosis", "cysticercosis eye", weight=0.9)

# cysticercosis other tissues  [B69.89]
G.add_edge("cysticercosis muscle skin other", "cysticercosis other tissues", weight=0.9)

# cysticercosis unspecified  [B69.9]
G.add_edge("cysticercosis NOS", "cysticercosis unspecified", weight=0.9)

# cystitis interstitial hunner ulcer  [N30.1]
G.add_edge("hunner ulcer interstitial cystitis", "cystitis interstitial hunner ulcer", weight=0.9)

# dacryoadenitis  [H04.00]
G.add_edge("swelling outer upper eyelid", "dacryoadenitis", weight=0.6)

# dacryocystitis  [H04.3]
G.add_edge("swelling medial canthus tearing", "dacryocystitis", weight=0.6)

# de Quervain tenosynovitis  [M65.4]
G.add_edge("radial wrist pain thumb tendons Finkelstein", "de Quervain tenosynovitis", weight=0.75)

# decompression sickness  [T70.3]
G.add_edge("joint pain skin mottling diver ascent", "decompression sickness", weight=0.6)

# deep vein thrombosis femoral  [I82.4]
G.add_edge("swollen leg femoral DVT", "deep vein thrombosis femoral", weight=0.6)

# deep vein thrombosis pregnancy  [O22.2]
G.add_edge("leg swelling pregnancy DVT", "deep vein thrombosis pregnancy", weight=0.75)

# deep vein thrombosis unspecified  [I82.409]
G.add_edge("leg swollen hot tender calf flight", "deep vein thrombosis unspecified", weight=0.6)

# delirium  [F05]
G.add_edge("acute confusion fluctuating", "delirium", weight=0.75)

# delirium not alcohol drugs  [F05]
G.add_edge("acute confusional state", "delirium not alcohol drugs", weight=0.75)
G.add_edge("fluctuating consciousness acute confusion elderly", "delirium not alcohol drugs", weight=0.6)

# delirium tremens alcohol withdrawal  [F10.231]
G.add_edge("DTs delirium tremens", "delirium tremens alcohol withdrawal", weight=0.9)
G.add_edge("severe alcohol withdrawal seizures hallucinations", "delirium tremens alcohol withdrawal", weight=0.75)

# delusional disorder  [F22]
G.add_edge("fixed false beliefs no hallucinations", "delusional disorder", weight=0.6)

# dementia with Lewy bodies fluctuating  [G31.83]
G.add_edge("DLB fluctuating cognition hallucinations", "dementia with Lewy bodies fluctuating", weight=0.9)

# dengue fever  [A90]
G.add_edge("breakbone fever", "dengue fever", weight=0.75)
G.add_edge("fever rash joint pain mosquito", "dengue fever", weight=0.6)

# dengue fever with thrombocytopenia  [A91]
G.add_edge("dengue low platelets hemorrhagic", "dengue fever with thrombocytopenia", weight=0.75)

# dengue fever without hemorrhagic manifestation  [A90]
G.add_edge("classic dengue fever", "dengue fever without hemorrhagic manifestation", weight=0.9)
G.add_edge("dengue fever no hemorrhage", "dengue fever without hemorrhagic manifestation", weight=0.75)

# dengue hemorrhagic fever  [A91]
G.add_edge("hemorrhagic dengue", "dengue hemorrhagic fever", weight=0.6)

# dental caries  [K02.9]
G.add_edge("cavity tooth pain", "dental caries", weight=0.6)

# depersonalization derealization  [F48.1]
G.add_edge("depersonalization disorder", "depersonalization derealization", weight=0.9)

# depression with somatic symptoms  [F32.9]
G.add_edge("depression somatic bodily", "depression with somatic symptoms", weight=0.9)
G.add_edge("depression with physical symptoms", "depression with somatic symptoms", weight=0.75)

# dermatitis herpetiformis  [L13.0]
G.add_edge("intensely itchy blisters elbows knees gluten", "dermatitis herpetiformis", weight=0.6)

# dermatographism symptomatic  [L50.3]
G.add_edge("symptomatic dermographism", "dermatographism symptomatic", weight=0.9)

# dermatomyositis  [M33.10]
G.add_edge("heliotrope rash Gottron papules muscle weakness", "dermatomyositis", weight=0.6)

# diabetes cystic fibrosis related  [E13.9]
G.add_edge("CFRD cystic fibrosis diabetes", "diabetes cystic fibrosis related", weight=0.9)
G.add_edge("cystic fibrosis related diabetes", "diabetes cystic fibrosis related", weight=0.75)

# diabetes insipidus  [E23.2]
G.add_edge("excessive dilute urine thirst", "diabetes insipidus", weight=0.6)
G.add_edge("polydipsia polyuria dilute urine", "diabetes insipidus", weight=0.6)

# diabetic macular edema  [H36]
G.add_edge("central vision loss diabetes macular", "diabetic macular edema", weight=0.6)

# diabetic macular edema focal  [H36.09]
G.add_edge("focal diabetic macular edema", "diabetic macular edema focal", weight=0.9)

# diabetic nodular glomerulosclerosis Kimmelstiel-Wilson  [N08]
G.add_edge("nodular glomerulosclerosis diabetic nephropathy", "diabetic nodular glomerulosclerosis Kimmelstiel-Wilson", weight=0.75)

# diabetic peripheral neuropathy  [E11.40]
G.add_edge("stocking glove numbness burning feet diabetes", "diabetic peripheral neuropathy", weight=0.75)

# diaphragm paralysis  [J98.6]
G.add_edge("elevated hemidiaphragm breathlessness supine", "diaphragm paralysis", weight=0.75)

# diaphragmatic eventuation  [J98.6]
G.add_edge("diaphragmatic eventration", "diaphragmatic eventuation", weight=0.9)

# diaphragmatic hernia congenital  [Q79.0]
G.add_edge("congenital diaphragmatic hernia", "diaphragmatic hernia congenital", weight=0.9)
G.add_edge("bowel in chest lung hypoplasia newborn", "diaphragmatic hernia congenital", weight=0.6)

# dilated cardiomyopathy familial  [I42.0]
G.add_edge("familial DCM genetic", "dilated cardiomyopathy familial", weight=0.9)

# diphtheria nervous system  [A36.89]
G.add_edge("diphtheritic polyneuritis", "diphtheria nervous system", weight=0.75)

# diplopia binocular  [H53.2]
G.add_edge("diplopia", "diplopia binocular", weight=0.9)
G.add_edge("double vision binocular", "diplopia binocular", weight=0.75)

# dissociative amnesia  [F44.0]
G.add_edge("psychogenic memory loss stress", "dissociative amnesia", weight=0.75)

# diverticular disease  [K57.30]
G.add_edge("diverticulosis", "diverticular disease", weight=0.9)
G.add_edge("diverticula colon asymptomatic", "diverticular disease", weight=0.75)

# diverticulitis acute without abscess  [K57.32]
G.add_edge("acute diverticulitis", "diverticulitis acute without abscess", weight=0.9)
G.add_edge("LIF pain fever tenderness", "diverticulitis acute without abscess", weight=0.75)

# diverticulitis with abscess  [K57.20]
G.add_edge("diverticulitis abscess", "diverticulitis with abscess", weight=0.9)
G.add_edge("pericolic abscess diverticulitis", "diverticulitis with abscess", weight=0.75)

# dominant optic atrophy OPA1  [H47.22]
G.add_edge("autosomal dominant optic atrophy bilateral", "dominant optic atrophy OPA1", weight=0.75)

# dracunculiasis guinea worm leg  [B72]
G.add_edge("Dracunculus medinensis leg ulcer", "dracunculiasis guinea worm leg", weight=0.75)

# drug induced parkinsonism antipsychotic  [G21.11]
G.add_edge("antipsychotic parkinsonism DALA", "drug induced parkinsonism antipsychotic", weight=0.9)

# dumping syndrome early  [K91.1]
G.add_edge("hypotension nausea after eating post-gastrectomy", "dumping syndrome early", weight=0.75)

# dural arteriovenous fistula DAVF  [I67.1]
G.add_edge("venous hypertension pulsatile tinnitus DAVF", "dural arteriovenous fistula DAVF", weight=0.75)

# dysmenorrhea primary  [N94.4]
G.add_edge("primary dysmenorrhea", "dysmenorrhea primary", weight=0.9)
G.add_edge("painful periods without pathology", "dysmenorrhea primary", weight=0.75)

# dysmenorrhea secondary  [N94.5]
G.add_edge("secondary dysmenorrhea", "dysmenorrhea secondary", weight=0.9)
G.add_edge("painful periods due to pathology", "dysmenorrhea secondary", weight=0.75)

# dyspareunia  [N94.1]
G.add_edge("painful intercourse female", "dyspareunia", weight=0.75)

# dystonia focal task-specific  [G24.9]
G.add_edge("musician cramp typist dystonia", "dystonia focal task-specific", weight=0.75)

# early congenital syphilis osteochondropathy  [A50.02]
G.add_edge("syphilitic osteochondritis infant", "early congenital syphilis osteochondropathy", weight=0.75)

# early congenital syphilis skin mucous  [A50.06]
G.add_edge("infant syphilis rash", "early congenital syphilis skin mucous", weight=0.75)

# eclampsia  [O15.0]
G.add_edge("seizures in preeclampsia", "eclampsia", weight=0.75)

# ectoparasitic infestation unspecified  [B88.9]
G.add_edge("ectoparasitic infestation NOS", "ectoparasitic infestation unspecified", weight=0.9)

# ectopic pregnancy ruptured  [O00.11]
G.add_edge("severe abdominal pain hypotension ectopic", "ectopic pregnancy ruptured", weight=0.75)

# ectopic pregnancy tubal  [O00.10]
G.add_edge("unilateral pain amenorrhea positive hCG", "ectopic pregnancy tubal", weight=0.75)

# emphysema  [J43.9]
G.add_edge("barrel chest pursed lip breathing pink puffer", "emphysema", weight=0.75)

# emphysematous pyelonephritis  [N10]
G.add_edge("gas kidney parenchyma diabetic emergency", "emphysematous pyelonephritis", weight=0.75)

# encephalitis autoimmune GABA B  [G04.81]
G.add_edge("limbic encephalitis GABA-B status epilepticus", "encephalitis autoimmune GABA B", weight=0.75)

# encopresis  [F98.1]
G.add_edge("fecal incontinence child", "encopresis", weight=0.6)

# endometrial polyp  [D28.1]
G.add_edge("abnormal uterine bleeding polyp", "endometrial polyp", weight=0.6)

# endometriosis unspecified  [N80.9]
G.add_edge("painful periods dyspareunia infertility", "endometriosis unspecified", weight=0.75)

# enterobiasis pinworm  [B80]
G.add_edge("itchy anus night child", "enterobiasis pinworm", weight=0.6)

# enterobiasis pinworm eggs  [B80]
G.add_edge("pinworm perianal itch child", "enterobiasis pinworm eggs", weight=0.9)

# enterohemorrhagic E coli infection  [A04.3]
G.add_edge("bloody diarrhea E coli", "enterohemorrhagic E coli infection", weight=0.6)
G.add_edge("hemorrhagic colitis E coli", "enterohemorrhagic E coli infection", weight=0.6)

# enteroinvasive E coli infection  [A04.2]
G.add_edge("invasive E coli diarrhea", "enteroinvasive E coli infection", weight=0.75)

# enteropathic arthritis IBD  [M07.6]
G.add_edge("joint pain IBD Crohn UC", "enteropathic arthritis IBD", weight=0.75)

# enteropathogenic E coli infection  [A04.0]
G.add_edge("infant diarrhea E coli", "enteropathogenic E coli infection", weight=0.6)

# enterotoxigenic E coli infection  [A04.1]
G.add_edge("traveler's diarrhea E coli", "enterotoxigenic E coli infection", weight=0.75)
G.add_edge("tourist diarrhea E coli", "enterotoxigenic E coli infection", weight=0.6)

# enteroviral acute hemorrhagic conjunctivitis  [A85.3]
G.add_edge("acute hemorrhagic conjunctivitis", "enteroviral acute hemorrhagic conjunctivitis", weight=0.9)
G.add_edge("EV-70 Coxsackie A24 eye hemorrhage", "enteroviral acute hemorrhagic conjunctivitis", weight=0.75)

# enteroviral meningitis  [A87.0]
G.add_edge("aseptic meningitis enterovirus", "enteroviral meningitis", weight=0.6)

# enteroviral meningitis Coxsackie  [A87.0]
G.add_edge("enteroviral aseptic meningitis", "enteroviral meningitis Coxsackie", weight=0.75)

# enteroviral vesicular pharyngitis herpangina  [B08.5]
G.add_edge("pharyngeal vesicles fever child", "enteroviral vesicular pharyngitis herpangina", weight=0.75)

# enuresis  [F98.0]
G.add_edge("nocturnal enuresis child", "enuresis", weight=0.6)

# eosinophilia  [D72.1]
G.add_edge("parasitic allergy eosinophilia", "eosinophilia", weight=0.6)

# epidemic typhus louse-borne  [A75.0]
G.add_edge("epidemic typhus fever", "epidemic typhus louse-borne", weight=0.6)

# epidermolysis bullosa  [Q81]
G.add_edge("fragile skin blisters from trauma genetic", "epidermolysis bullosa", weight=0.75)

# epidermolytic ichthyosis  [Q80.3]
G.add_edge("epidermolytic ichthyosis KRT1 KRT10", "epidermolytic ichthyosis", weight=0.9)

# epididymitis  [N45.1]
G.add_edge("scrotal pain swelling posterior testicle", "epididymitis", weight=0.75)

# epidural abscess spinal  [G06.1]
G.add_edge("back pain fever neurological deficit", "epidural abscess spinal", weight=0.75)

# epiglottis cancer  [C10.1]
G.add_edge("epiglottic carcinoma", "epiglottis cancer", weight=0.9)

# epilepsy ESES CSWS  [G40.009]
G.add_edge("electrical status epilepticus sleep child", "epilepsy ESES CSWS", weight=0.75)

# episcleritis  [H15.1]
G.add_edge("sectoral redness sclera self-limiting", "episcleritis", weight=0.75)

# episodic ataxia EA1 EA2  [G11.19]
G.add_edge("paroxysmal ataxia potassium channel", "episodic ataxia EA1 EA2", weight=0.75)

# epistaxis  [J34.0]
G.add_edge("nosebleed", "epistaxis", weight=0.9)
G.add_edge("nasal bleeding", "epistaxis", weight=0.6)

# epithelioid trophoblastic tumor  [C58]
G.add_edge("ETT trophoblastic", "epithelioid trophoblastic tumor", weight=0.9)

# erectile dysfunction  [N52.9]
G.add_edge("impotence", "erectile dysfunction", weight=0.6)

# erythema elevatum diutinum  [L95.1]
G.add_edge("erythema elevatum diutinum EED", "erythema elevatum diutinum", weight=0.9)

# erythema infectiosum fifth disease  [B08.3]
G.add_edge("erythema infectiosum", "erythema infectiosum fifth disease", weight=0.6)
G.add_edge("parvovirus B19 rash child", "erythema infectiosum fifth disease", weight=0.6)

# erythema infectiosum fifth disease B19  [B08.3]
G.add_edge("slapped cheek erythema infectiosum", "erythema infectiosum fifth disease B19", weight=0.75)

# erythema nodosum  [L52]
G.add_edge("tender nodules anterior shins", "erythema nodosum", weight=0.75)

# erythroderma drug induced  [L27.0]
G.add_edge("generalized erythema drug induced", "erythroderma drug induced", weight=0.75)

# esophageal spasm diffuse  [K22.4]
G.add_edge("intermittent dysphagia chest pain", "esophageal spasm diffuse", weight=0.75)

# esophageal stricture  [K22.2]
G.add_edge("progressive dysphagia benign stricture", "esophageal stricture", weight=0.75)

# esophageal varices  [I85.00]
G.add_edge("portal hypertension dilated veins hematemesis", "esophageal varices", weight=0.75)

# esophageal web Plummer-Vinson  [K22.2]
G.add_edge("post-cricoid web iron deficiency dysphagia", "esophageal web Plummer-Vinson", weight=0.75)

# esophagitis reflux  [K21.0]
G.add_edge("heartburn acid regurgitation", "esophagitis reflux", weight=0.6)

# essential primary hypertension  [I10]
G.add_edge("hypertension", "essential primary hypertension", weight=0.9)
G.add_edge("high blood pressure", "essential primary hypertension", weight=0.75)
G.add_edge("essential hypertension stage 1 stage 2", "essential primary hypertension", weight=0.6)

# essential tremor  [G25.0]
G.add_edge("action tremor hands head improved alcohol", "essential tremor", weight=0.75)

# essential tremor hands head predominant  [G25.0]
G.add_edge("essential tremor hand head voice", "essential tremor hands head predominant", weight=0.9)
G.add_edge("bilateral postural action tremor alcohol responsive", "essential tremor hands head predominant", weight=0.75)

# exercise induced bronchoconstriction  [J45.909]
G.add_edge("post-exercise wheezing airways", "exercise induced bronchoconstriction", weight=0.75)

# external ear chondrodermatitis  [H61.89]
G.add_edge("painful ear cartilage nodule pressure", "external ear chondrodermatitis", weight=0.75)

# facioscapulohumeral dystrophy  [G71.02]
G.add_edge("face shoulder arm weakness winging", "facioscapulohumeral dystrophy", weight=0.6)

# fascicular tachycardia left posterior  [I47.19]
G.add_edge("fascicular tachycardia posterior", "fascicular tachycardia left posterior", weight=0.9)
G.add_edge("verapamil sensitive fascicular VT young", "fascicular tachycardia left posterior", weight=0.75)

# fatal familial insomnia  [A81.83]
G.add_edge("progressive insomnia thalamus prion", "fatal familial insomnia", weight=0.6)

# febrile neutropenia  [D70.9]
G.add_edge("fever low neutrophils oncology emergency", "febrile neutropenia", weight=0.75)

# female infertility ovulatory  [N97.0]
G.add_edge("ovulatory infertility", "female infertility ovulatory", weight=0.9)
G.add_edge("anovulation infertility", "female infertility ovulatory", weight=0.75)

# female infertility tubal  [N97.1]
G.add_edge("tubal infertility", "female infertility tubal", weight=0.9)
G.add_edge("blocked fallopian tubes infertility", "female infertility tubal", weight=0.75)

# fetal bradycardia intrapartum  [O76]
G.add_edge("non-reassuring CTG bradycardia labour", "fetal bradycardia intrapartum", weight=0.75)

# fibrocystic breast disease  [N60.1]
G.add_edge("fibrocystic breast", "fibrocystic breast disease", weight=0.9)
G.add_edge("cyclical breast pain lumpy", "fibrocystic breast disease", weight=0.75)

# fibromyalgia  [M79.7]
G.add_edge("widespread pain fatigue tender points", "fibromyalgia", weight=0.6)

# first episode psychosis FEP  [F23]
G.add_edge("initial psychotic episode treatment naive", "first episode psychosis FEP", weight=0.75)

# fixed drug eruption  [L27.1]
G.add_edge("recurring rash same site drug challenge", "fixed drug eruption", weight=0.75)

# flail chest  [S22.5]
G.add_edge("paradoxical breathing multiple rib fractures", "flail chest", weight=0.75)

# floaters  [H53.1]
G.add_edge("vitreous floaters", "floaters", weight=0.9)
G.add_edge("floaters vision", "floaters", weight=0.75)
G.add_edge("spots strings floaters visual", "floaters", weight=0.6)

# floppy eyelid syndrome  [H02.89]
G.add_edge("loose elastic eyelid obstructive sleep apnea", "floppy eyelid syndrome", weight=0.75)

# fluid overload  [E87.70]
G.add_edge("edema fluid excess", "fluid overload", weight=0.6)

# focal seizure with impaired awareness  [G40.109]
G.add_edge("complex partial seizure", "focal seizure with impaired awareness", weight=0.9)

# focal seizure without impaired awareness  [G40.009]
G.add_edge("simple partial seizure", "focal seizure without impaired awareness", weight=0.9)
G.add_edge("focal aware seizure", "focal seizure without impaired awareness", weight=0.75)

# folate deficiency anemia  [D52]
G.add_edge("megaloblastic anemia folate low", "folate deficiency anemia", weight=0.6)

# follicular dendritic cell sarcoma  [C96.4]
G.add_edge("FDCS dendritic cell", "follicular dendritic cell sarcoma", weight=0.9)
G.add_edge("follicular dendritic sarcoma", "follicular dendritic cell sarcoma", weight=0.75)

# foodborne staphylococcal intoxication  [A05.0]
G.add_edge("vomiting after picnic food", "foodborne staphylococcal intoxication", weight=0.6)
G.add_edge("rapid onset vomiting food", "foodborne staphylococcal intoxication", weight=0.6)

# fourth nerve palsy  [H49.1]
G.add_edge("vertical diplopia head tilt fourth nerve", "fourth nerve palsy", weight=0.75)

# frontotemporal dementia behavioral variant  [G31.09]
G.add_edge("frontal lobe dementia disinhibition", "frontotemporal dementia behavioral variant", weight=0.75)

# frozen shoulder adhesive capsulitis  [M75.0]
G.add_edge("progressively stiff shoulder all movements", "frozen shoulder adhesive capsulitis", weight=0.6)

# functional constipation  [K59.00]
G.add_edge("infrequent hard stools straining", "functional constipation", weight=0.75)

# functional diarrhea  [K59.1]
G.add_edge("frequent loose stools no organic cause", "functional diarrhea", weight=0.75)

# functional neurological symptom  [F44.4]
G.add_edge("non-epileptic seizure functional neurological", "functional neurological symptom", weight=0.75)

# galactorrhea  [N64.3]
G.add_edge("nipple discharge milky non-puerperal", "galactorrhea", weight=0.75)

# galactosemia  [E74.2]
G.add_edge("neonatal jaundice liver failure milk", "galactosemia", weight=0.75)

# galactosemia neonatal  [E74.2]
G.add_edge("jaundice liver failure after milk feeding", "galactosemia neonatal", weight=0.75)

# gallstones cholelithiasis  [K80.20]
G.add_edge("RUQ pain fatty food nausea", "gallstones cholelithiasis", weight=0.6)

# gamma hydroxybutyrate GHB withdrawal  [F13.239]
G.add_edge("GHB sedative hypnotic withdrawal", "gamma hydroxybutyrate GHB withdrawal", weight=0.75)

# gastric linitis plastica  [C16.8]
G.add_edge("linitis plastica", "gastric linitis plastica", weight=0.9)

# gastric lymphoma MALT  [C83.0]
G.add_edge("H pylori eradication MALT regression", "gastric lymphoma MALT", weight=0.75)

# gastrinoma Zollinger-Ellison malignant  [C25.4]
G.add_edge("ZES malignant pancreatic G cell", "gastrinoma Zollinger-Ellison malignant", weight=0.75)

# gastrointestinal bleeding lower  [K92.1]
G.add_edge("lower GI bleed", "gastrointestinal bleeding lower", weight=0.9)
G.add_edge("hematochezia fresh rectal bleeding", "gastrointestinal bleeding lower", weight=0.75)

# gastrointestinal bleeding upper  [K92.1]
G.add_edge("upper GI bleed", "gastrointestinal bleeding upper", weight=0.9)
G.add_edge("hematemesis melena upper GI", "gastrointestinal bleeding upper", weight=0.75)

# gastroparesis  [K31.84]
G.add_edge("delayed gastric emptying nausea vomiting early satiety", "gastroparesis", weight=0.75)

# gastroschisis  [Q79.3]
G.add_edge("exposed bowel right umbilicus no sac", "gastroschisis", weight=0.75)

# generalized tonic-clonic seizure  [G40.309]
G.add_edge("grand mal seizure", "generalized tonic-clonic seizure", weight=0.9)
G.add_edge("full body convulsion loss consciousness", "generalized tonic-clonic seizure", weight=0.6)

# gestational choriocarcinoma  [C58]
G.add_edge("trophoblastic choriocarcinoma", "gestational choriocarcinoma", weight=0.75)

# gestational hypertension  [O13.9]
G.add_edge("high blood pressure after 20 weeks no proteinuria", "gestational hypertension", weight=0.75)

# gestational trophoblastic neoplasia GTN  [O01.9]
G.add_edge("gestational trophoblastic neoplasia", "gestational trophoblastic neoplasia GTN", weight=0.9)
G.add_edge("post molar hCG persistent trophoblastic", "gestational trophoblastic neoplasia GTN", weight=0.75)

# giardiasis  [A07.1]
G.add_edge("fatty floating stools camping", "giardiasis", weight=0.6)
G.add_edge("greasy diarrhea travel", "giardiasis", weight=0.6)
G.add_edge("beaver fever", "giardiasis", weight=0.6)

# gingivitis  [K05.0]
G.add_edge("bleeding gums brushing gum inflammation", "gingivitis", weight=0.75)

# glioblastoma multiforme  [C71.9]
G.add_edge("aggressive brain tumor headache seizure", "glioblastoma multiforme", weight=0.6)

# glomus tumor  [D18.09]
G.add_edge("pulsatile tinnitus ear mass", "glomus tumor", weight=0.6)

# glossopharyngeal neuralgia  [G52.1]
G.add_edge("throat ear pain swallowing trigger", "glossopharyngeal neuralgia", weight=0.75)

# glottis laryngeal cancer  [C32.0]
G.add_edge("glottic carcinoma larynx", "glottis laryngeal cancer", weight=0.9)

# glucagonoma  [E16.3]
G.add_edge("necrolytic migratory erythema diabetes", "glucagonoma", weight=0.75)

# glucagonoma malignant  [C25.4]
G.add_edge("pancreatic A cell cancer", "glucagonoma malignant", weight=0.75)

# glucagonoma syndrome  [E16.3]
G.add_edge("necrolytic migratory erythema glucagonoma", "glucagonoma syndrome", weight=0.75)

# glycogen storage disease type 3 Cori  [E74.03]
G.add_edge("hepatomegaly hypoglycemia myopathy debranching enzyme", "glycogen storage disease type 3 Cori", weight=0.75)

# glycogen storage disease type 6 Hers  [E74.09]
G.add_edge("hepatomegaly mild hypoglycemia liver GSD", "glycogen storage disease type 6 Hers", weight=0.75)

# glycogen storage disease type I  [E74.01]
G.add_edge("hypoglycemia hepatomegaly child", "glycogen storage disease type I", weight=0.6)

# glycogen storage disease type V McArdle  [E74.04]
G.add_edge("exercise intolerance cramps myoglobinuria", "glycogen storage disease type V McArdle", weight=0.6)

# gonococcal arthritis  [A54.42]
G.add_edge("septic arthritis gonorrhea", "gonococcal arthritis", weight=0.75)

# gonococcal cervicitis  [A54.03]
G.add_edge("purulent cervical discharge gonorrhea", "gonococcal cervicitis", weight=0.6)

# gonococcal infection lower genitourinary  [A54.0]
G.add_edge("gonococcal urethritis discharge", "gonococcal infection lower genitourinary", weight=0.75)
G.add_edge("penile discharge gonorrhea", "gonococcal infection lower genitourinary", weight=0.6)

# gonococcal orchitis epididymitis  [A54.23]
G.add_edge("gonorrhea testicular infection", "gonococcal orchitis epididymitis", weight=0.75)

# goodpasture syndrome pulmonary renal  [M31.0]
G.add_edge("anti-GBM pulmonary hemorrhage glomerulonephritis", "goodpasture syndrome pulmonary renal", weight=0.75)

# gout acute  [M10.9]
G.add_edge("sudden severe first MTP joint pain red", "gout acute", weight=0.6)

# gout first MTP joint  [M10.07]
G.add_edge("first MTP joint red hot swollen", "gout first MTP joint", weight=0.6)

# graft versus host disease  [D89.810]
G.add_edge("rash diarrhea liver after transplant", "graft versus host disease", weight=0.6)

# granuloma inguinale  [A58]
G.add_edge("beefy red genital ulcer", "granuloma inguinale", weight=0.6)

# groove pancreatitis  [K86.1]
G.add_edge("duodenal groove pancreas cystic change", "groove pancreatitis", weight=0.75)

# hairy cell leukemia  [C91.4]
G.add_edge("splenomegaly pancytopenia TRAP stain", "hairy cell leukemia", weight=0.6)

# health anxiety DSM5  [F45.21]
G.add_edge("illness anxiety disorder health anxiety", "health anxiety DSM5", weight=0.9)
G.add_edge("hypochondriasis DSM-5 somatic", "health anxiety DSM5", weight=0.75)

# hearing loss conductive bilateral  [H90.0]
G.add_edge("bilateral conductive hearing loss", "hearing loss conductive bilateral", weight=0.9)

# hearing loss mixed  [H90.6]
G.add_edge("mixed hearing loss", "hearing loss mixed", weight=0.9)

# heat exhaustion  [T67.3]
G.add_edge("sweating weakness dehydration heat", "heat exhaustion", weight=0.75)

# heat stroke  [T67.0]
G.add_edge("hot dry skin confusion hyperthermia", "heat stroke", weight=0.75)

# helminthiasis unspecified  [B83.9]
G.add_edge("parasitic worm infection unspecified", "helminthiasis unspecified", weight=0.75)

# hemangioblastoma cerebellum  [D33.1]
G.add_edge("cystic hemangioblastoma posterior fossa", "hemangioblastoma cerebellum", weight=0.75)

# hemicrania continua  [G44.51]
G.add_edge("unilateral continuous headache indomethacin responsive", "hemicrania continua", weight=0.75)

# hemifacial spasm  [G51.3]
G.add_edge("involuntary one-sided face twitching", "hemifacial spasm", weight=0.75)

# hemiplegia  [G81.90]
G.add_edge("one-sided paralysis arm leg", "hemiplegia", weight=0.75)

# hemolytic anemia microangiopathic  [D59.3]
G.add_edge("MAHA microangiopathic hemolytic", "hemolytic anemia microangiopathic", weight=0.9)

# hemolytic disease newborn  [P55.9]
G.add_edge("Rh ABO incompatibility newborn jaundice", "hemolytic disease newborn", weight=0.6)

# hemolytic uremic syndrome  [D59.3]
G.add_edge("microangiopathic hemolytic anemia thrombocytopenia renal failure", "hemolytic uremic syndrome", weight=0.6)

# hemophilia A  [D66]
G.add_edge("joint bleeds male prolonged bleeding", "hemophilia A", weight=0.6)

# hemorrhagic fever unspecified  [A99]
G.add_edge("viral hemorrhagic fever unspecified", "hemorrhagic fever unspecified", weight=0.75)

# hemorrhoids external thrombosed  [K64.2]
G.add_edge("painful lump anus external", "hemorrhoids external thrombosed", weight=0.75)

# hemorrhoids internal grade 1  [K64.0]
G.add_edge("painless rectal bleeding sitting", "hemorrhoids internal grade 1", weight=0.75)

# hemorrhoids unspecified  [K64.9]
G.add_edge("rectal bleeding itching piles", "hemorrhoids unspecified", weight=0.6)

# hepatic adenoma benign  [D13.4]
G.add_edge("hepatic adenoma OCP", "hepatic adenoma benign", weight=0.9)

# hepatic encephalopathy  [K72.90]
G.add_edge("confusion flapping tremor liver failure", "hepatic encephalopathy", weight=0.75)

# hepatic flexure cancer  [C18.3]
G.add_edge("hepatic flexure carcinoma", "hepatic flexure cancer", weight=0.9)

# hepatic granuloma sarcoid  [D86.89]
G.add_edge("hepatic granuloma sarcoidosis", "hepatic granuloma sarcoid", weight=0.9)

# hepatic lipase deficiency  [E78.89]
G.add_edge("hepatic lipase deficiency HL", "hepatic lipase deficiency", weight=0.9)
G.add_edge("HDL elevation hepatic lipase", "hepatic lipase deficiency", weight=0.75)

# hepatic pseudocyst biloma  [K76.89]
G.add_edge("biloma hepatic biliary cyst", "hepatic pseudocyst biloma", weight=0.9)

# hepatic veno-occlusive disease  [K76.5]
G.add_edge("hepatic vein thrombosis ascites", "hepatic veno-occlusive disease", weight=0.75)

# hepatic veno-occlusive disease VOD SOS  [K76.5]
G.add_edge("VOD/SOS bone marrow transplant hepatic", "hepatic veno-occlusive disease VOD SOS", weight=0.75)

# hepatitis A with coma  [B15.0]
G.add_edge("HAV hepatic coma", "hepatitis A with coma", weight=0.75)

# hereditary angioedema  [D84.1]
G.add_edge("C1 esterase inhibitor deficiency edema", "hereditary angioedema", weight=0.6)

# hereditary angioedema C1 inhibitor  [D84.1]
G.add_edge("C1 esterase inhibitor hereditary edema", "hereditary angioedema C1 inhibitor", weight=0.75)

# hereditary elliptocytosis  [D58.1]
G.add_edge("elliptical RBC mild hemolysis spectrin", "hereditary elliptocytosis", weight=0.75)

# hereditary pancreatitis PRSS1  [K86.1]
G.add_edge("recurrent pancreatitis young genetic", "hereditary pancreatitis PRSS1", weight=0.75)

# hereditary sensorineural hearing loss GJB2  [H90.3]
G.add_edge("GJB2 connexin 26 deafness", "hereditary sensorineural hearing loss GJB2", weight=0.9)

# hereditary spastic paraplegia complicated  [G11.4]
G.add_edge("spastic paraplegia plus other features", "hereditary spastic paraplegia complicated", weight=0.75)

# hereditary spastic paraplegia pure  [G11.4]
G.add_edge("pure HSP hereditary spastic", "hereditary spastic paraplegia pure", weight=0.9)
G.add_edge("progressive spastic gait family history", "hereditary spastic paraplegia pure", weight=0.75)

# hereditary spherocytosis  [D58.0]
G.add_edge("spherocytes splenomegaly jaundice anemia", "hereditary spherocytosis", weight=0.6)

# hereditary spherocytosis ankyrin  [D58.0]
G.add_edge("spherocytes splenomegaly hemolysis ankyrin", "hereditary spherocytosis ankyrin", weight=0.75)

# herpes genitalis male  [A60.02]
G.add_edge("herpetic penile lesion", "herpes genitalis male", weight=0.75)

# herpes genitalis unspecified  [A60.9]
G.add_edge("herpetic genitourinary NOS", "herpes genitalis unspecified", weight=0.75)

# herpes simplex cervicitis  [A60.03]
G.add_edge("herpetic cervicitis", "herpes simplex cervicitis", weight=0.75)

# herpes simplex conjunctivitis  [B00.53]
G.add_edge("herpetic conjunctivitis", "herpes simplex conjunctivitis", weight=0.9)

# herpes simplex esophagitis  [B00.81]
G.add_edge("herpetic esophagitis", "herpes simplex esophagitis", weight=0.9)
G.add_edge("HSV esophagus ulcers", "herpes simplex esophagitis", weight=0.75)

# herpes simplex genital  [A60.0]
G.add_edge("painful recurring genital blisters sores", "herpes simplex genital", weight=0.6)

# herpes simplex gingivostomatitis  [B00.2]
G.add_edge("multiple mouth ulcers fever child herpes", "herpes simplex gingivostomatitis", weight=0.6)

# herpes simplex hepatitis  [B00.81]
G.add_edge("herpetic hepatitis", "herpes simplex hepatitis", weight=0.9)

# herpes simplex keratitis  [B00.52]
G.add_edge("herpetic keratitis", "herpes simplex keratitis", weight=0.9)
G.add_edge("dendritic ulcer herpes eye", "herpes simplex keratitis", weight=0.6)

# herpes simplex keratitis dendritic  [B00.52]
G.add_edge("dendritic corneal ulcer", "herpes simplex keratitis dendritic", weight=0.9)
G.add_edge("herpetic keratitis", "herpes simplex keratitis dendritic", weight=0.75)
G.add_edge("branching ulcer fluorescein cornea", "herpes simplex keratitis dendritic", weight=0.6)

# herpes simplex keratitis iridocyclitis  [B00.52]
G.add_edge("herpetic keratoiritis", "herpes simplex keratitis iridocyclitis", weight=0.9)

# herpes simplex meningitis  [B00.3]
G.add_edge("benign recurrent lymphocytic meningitis herpes", "herpes simplex meningitis", weight=0.6)

# herpes simplex oral labial cold sore  [B00.1]
G.add_edge("cold sore lip HSV-1", "herpes simplex oral labial cold sore", weight=0.75)

# herpes simplex proctitis  [A60.1]
G.add_edge("herpetic proctitis anal", "herpes simplex proctitis", weight=0.75)

# herpes simplex ulceration genitalia  [A60.01]
G.add_edge("HSV genital ulcer", "herpes simplex ulceration genitalia", weight=0.9)
G.add_edge("herpetic genital ulcer", "herpes simplex ulceration genitalia", weight=0.75)

# herpes simplex whitlow  [B00.89]
G.add_edge("herpetic whitlow", "herpes simplex whitlow", weight=0.9)
G.add_edge("painful fingertip blisters herpes", "herpes simplex whitlow", weight=0.6)

# herpetic gingivostomatitis  [B00.2]
G.add_edge("multiple ulcers fever child herpes", "herpetic gingivostomatitis", weight=0.75)

# herpetic septicemia  [B00.7]
G.add_edge("herpetic sepsis", "herpetic septicemia", weight=0.9)

# histoplasmosis pulmonary  [B39.2]
G.add_edge("Ohio River Valley fever", "histoplasmosis pulmonary", weight=0.6)

# hookworm ancylostoma  [B76.0]
G.add_edge("ground itch hookworm larvae", "hookworm ancylostoma", weight=0.6)

# hordeolum stye  [H00.0]
G.add_edge("red painful eyelid lump", "hordeolum stye", weight=0.6)

# human immunodeficiency virus disease  [B20]
G.add_edge("opportunistic infection HIV", "human immunodeficiency virus disease", weight=0.6)

# hydatidiform mole complete  [O01.0]
G.add_edge("hyperemesis hypertension high hCG snowstorm", "hydatidiform mole complete", weight=0.75)

# hydrocele  [N43.3]
G.add_edge("scrotal swelling transilluminates", "hydrocele", weight=0.75)

# hyperacusis  [H93.23]
G.add_edge("painful hypersensitivity to noise", "hyperacusis", weight=0.6)

# hyperacusis noise sensitivity  [H93.23]
G.add_edge("sound sensitivity painful loud noise", "hyperacusis noise sensitivity", weight=0.75)

# hyperemesis gravidarum  [O21.0]
G.add_edge("severe vomiting pregnancy weight loss ketonuria", "hyperemesis gravidarum", weight=0.75)

# hyperhidrosis  [L74.51]
G.add_edge("excessive sweating", "hyperhidrosis", weight=0.75)
G.add_edge("focal sweating palms axillae", "hyperhidrosis", weight=0.6)

# hyperlipoproteinemia type I  [E78.3]
G.add_edge("eruptive xanthomas abdominal pain", "hyperlipoproteinemia type I", weight=0.75)

# hypermagnesemia  [E83.41]
G.add_edge("lethargy areflexia high Mg", "hypermagnesemia", weight=0.6)

# hypernatremia  [E87.0]
G.add_edge("dehydration confusion hypernatremia", "hypernatremia", weight=0.6)

# hyperprolactinemia  [E22.1]
G.add_edge("galactorrhea amenorrhea infertility", "hyperprolactinemia", weight=0.6)

# hypertensive chronic kidney disease stage 5  [I12.0]
G.add_edge("end stage renal disease hypertension", "hypertensive chronic kidney disease stage 5", weight=0.75)

# hypertensive crisis  [I16.0]
G.add_edge("hypertensive urgency", "hypertensive crisis", weight=0.9)

# hypertensive heart disease with heart failure  [I11.0]
G.add_edge("heart failure due to hypertension", "hypertensive heart disease with heart failure", weight=0.75)

# hypertensive intracerebral hemorrhage  [I61.9]
G.add_edge("putaminal hemorrhage hypertension", "hypertensive intracerebral hemorrhage", weight=0.75)

# hypertensive retinopathy  [H35.0]
G.add_edge("AV nicking flame hemorrhages cotton wool spots", "hypertensive retinopathy", weight=0.75)

# hypertensive retinopathy grade 3-4  [H35.03]
G.add_edge("papilledema hypertension grade 4", "hypertensive retinopathy grade 3-4", weight=0.75)

# hypertensive urgency no organ damage  [I16.0]
G.add_edge("hypertensive urgency", "hypertensive urgency no organ damage", weight=0.9)
G.add_edge("severe hypertension no organ damage", "hypertensive urgency no organ damage", weight=0.75)

# hyperthyroidism with diffuse goiter  [E05.0]
G.add_edge("exophthalmos goiter hyperthyroid autoimmune", "hyperthyroidism with diffuse goiter", weight=0.6)

# hypertrophic cardiomyopathy  [I42.1]
G.add_edge("asymmetric septal hypertrophy syncope sudden death", "hypertrophic cardiomyopathy", weight=0.6)

# hypnic headache  [G44.81]
G.add_edge("hypnic headache alarm clock", "hypnic headache", weight=0.9)
G.add_edge("awakening from sleep headache elderly", "hypnic headache", weight=0.75)

# hypoglycemia non-diabetic other  [E16.0]
G.add_edge("non-diabetic hypoglycemia other", "hypoglycemia non-diabetic other", weight=0.9)

# hypokalemia  [E87.6]
G.add_edge("weakness cramps arrhythmia low K", "hypokalemia", weight=0.6)

# hypomagnesemia  [E83.40]
G.add_edge("muscle cramps arrhythmia low Mg", "hypomagnesemia", weight=0.6)

# hyponatremia  [E87.1]
G.add_edge("confusion seizure low Na", "hyponatremia", weight=0.6)

# hypoparathyroidism  [E20.0]
G.add_edge("low calcium tetany numbness post-thyroid", "hypoparathyroidism", weight=0.75)

# hypophosphatemia  [E83.30]
G.add_edge("low phosphate muscle weakness", "hypophosphatemia", weight=0.75)

# hypoplastic left heart  [Q23.4]
G.add_edge("hypoplastic left heart syndrome", "hypoplastic left heart", weight=0.9)

# hypospermatogenesis maturation arrest  [N46.11]
G.add_edge("incomplete sperm development testicular biopsy", "hypospermatogenesis maturation arrest", weight=0.75)

# hypothyroidism unspecified  [E03.9]
G.add_edge("weight gain fatigue cold intolerance constipation", "hypothyroidism unspecified", weight=0.6)

# idiopathic pulmonary fibrosis  [J84.112]
G.add_edge("bibasal crackles finger clubbing fibrosis", "idiopathic pulmonary fibrosis", weight=0.6)

# idiopathic pulmonary hemosiderosis  [J84.2]
G.add_edge("recurrent pulmonary hemorrhage child iron", "idiopathic pulmonary hemosiderosis", weight=0.75)

# idiopathic thrombocytopenic purpura  [D69.3]
G.add_edge("low platelets autoimmune petechiae", "idiopathic thrombocytopenic purpura", weight=0.6)

# ileum cancer  [C17.2]
G.add_edge("ileum small bowel cancer", "ileum cancer", weight=0.75)

# illness anxiety disorder  [F45.21]
G.add_edge("illness anxiety", "illness anxiety disorder", weight=0.9)

# impacted cerumen  [H61.2]
G.add_edge("hearing loss from ear wax", "impacted cerumen", weight=0.6)

# inclusion body myositis  [G72.41]
G.add_edge("distal and proximal weakness elderly", "inclusion body myositis", weight=0.6)

# inevitable abortion  [O03.1]
G.add_edge("bleeding open cervix miscarriage", "inevitable abortion", weight=0.75)

# infectious gastroenteritis and colitis unspecified  [A09]
G.add_edge("infectious diarrhea NOS", "infectious gastroenteritis and colitis unspecified", weight=0.9)

# infectious mononucleosis EBV  [B27.00]
G.add_edge("glandular fever", "infectious mononucleosis EBV", weight=0.9)
G.add_edge("sore throat lymph nodes fatigue splenomegaly", "infectious mononucleosis EBV", weight=0.6)

# infective endocarditis  [I33.0]
G.add_edge("fever new murmur Osler nodes Janeway", "infective endocarditis", weight=0.6)

# infective endocarditis native valve Staph  [I33.0]
G.add_edge("staph aureus IE fever vegetation IVDU", "infective endocarditis native valve Staph", weight=0.75)

# infective endocarditis prosthetic early  [T82.6]
G.add_edge("early PVE prosthetic valve", "infective endocarditis prosthetic early", weight=0.9)
G.add_edge("prosthetic valve endocarditis less 60 days", "infective endocarditis prosthetic early", weight=0.75)

# infective endocarditis prosthetic late  [T82.6]
G.add_edge("late PVE prosthetic valve", "infective endocarditis prosthetic late", weight=0.9)
G.add_edge("prosthetic valve endocarditis late", "infective endocarditis prosthetic late", weight=0.75)

# inflammatory carcinoma breast  [C50.9]
G.add_edge("red swollen breast rapid onset", "inflammatory carcinoma breast", weight=0.6)

# influenza A unspecified  [J09.X9]
G.add_edge("flu type A fever myalgia", "influenza A unspecified", weight=0.75)

# influenza unspecified without pneumonia  [J11.1]
G.add_edge("fever myalgia headache sudden onset", "influenza unspecified without pneumonia", weight=0.6)

# inguinal hernia strangulated  [K40.30]
G.add_edge("irreducible painful inguinal hernia", "inguinal hernia strangulated", weight=0.75)

# insomnia primary  [F51.01]
G.add_edge("primary insomnia", "insomnia primary", weight=0.9)

# insulinoma  [E16.1]
G.add_edge("pancreatic insulin tumor", "insulinoma", weight=0.75)

# insulinoma malignant  [C25.4]
G.add_edge("pancreatic B cell malignant", "insulinoma malignant", weight=0.75)

# intercostal neuralgia  [G58.0]
G.add_edge("rib chest wall burning pain", "intercostal neuralgia", weight=0.75)

# interdigitating dendritic cell sarcoma  [C96.4]
G.add_edge("interdigitating dendritic cell tumor", "interdigitating dendritic cell sarcoma", weight=0.75)

# intermediate uveitis  [H30.2]
G.add_edge("floaters vitreous snowballs", "intermediate uveitis", weight=0.6)

# internal hernia small bowel  [K56.59]
G.add_edge("internal hernia bowel obstruction", "internal hernia small bowel", weight=0.9)
G.add_edge("small bowel obstruction internal hernia", "internal hernia small bowel", weight=0.75)

# internet gaming disorder  [F63.9]
G.add_edge("compulsive video game use withdrawal", "internet gaming disorder", weight=0.75)

# interstitial cystitis  [N30.1]
G.add_edge("bladder pain frequency urgency sterile urine", "interstitial cystitis", weight=0.75)

# intestinal obstruction adhesion  [K56.50]
G.add_edge("small bowel obstruction adhesions", "intestinal obstruction adhesion", weight=0.9)
G.add_edge("colicky pain distension previous surgery", "intestinal obstruction adhesion", weight=0.75)

# intestinal pseudo-obstruction  [K59.89]
G.add_edge("massive colonic distension no obstruction", "intestinal pseudo-obstruction", weight=0.75)

# intracerebral hemorrhage  [I61.9]
G.add_edge("brain bleed stroke", "intracerebral hemorrhage", weight=0.6)

# intracranial hypertension idiopathic  [G93.2]
G.add_edge("idiopathic intracranial hypertension", "intracranial hypertension idiopathic", weight=0.9)
G.add_edge("pseudotumor cerebri papilledema young obese female", "intracranial hypertension idiopathic", weight=0.6)

# intraocular pressure elevated asymptomatic  [H40.00]
G.add_edge("ocular hypertension asymptomatic", "intraocular pressure elevated asymptomatic", weight=0.9)

# intraventricular hemorrhage grade III  [P52.2]
G.add_edge("intraventricular hemorrhage premature", "intraventricular hemorrhage grade III", weight=0.75)

# intussusception  [K56.1]
G.add_edge("currant jelly stool colicky pain child", "intussusception", weight=0.75)

# iritis  [H20.0]
G.add_edge("photophobia pain red eye ciliary flush", "iritis", weight=0.6)

# iron deficiency anemia malabsorption  [D50.1]
G.add_edge("sideropenic dysphagia", "iron deficiency anemia malabsorption", weight=0.9)

# iron deficiency anemia unspecified  [D50.9]
G.add_edge("microcytic hypochromic anemia", "iron deficiency anemia unspecified", weight=0.6)
G.add_edge("pale fatigue breathless exercise", "iron deficiency anemia unspecified", weight=0.6)

# irritable bowel syndrome mixed  [K58.2]
G.add_edge("alternating bowel habit IBS", "irritable bowel syndrome mixed", weight=0.6)

# irritable bowel syndrome unspecified  [K58.9]
G.add_edge("irritable bowel syndrome", "irritable bowel syndrome unspecified", weight=0.75)
G.add_edge("abdominal pain altered bowel no red flags", "irritable bowel syndrome unspecified", weight=0.6)

# irritable bowel syndrome with constipation  [K58.1]
G.add_edge("irritable bowel constipation", "irritable bowel syndrome with constipation", weight=0.75)
G.add_edge("abdominal pain relieved defecation constipation", "irritable bowel syndrome with constipation", weight=0.6)

# irritable bowel syndrome with diarrhea  [K58.0]
G.add_edge("irritable bowel diarrhea", "irritable bowel syndrome with diarrhea", weight=0.75)
G.add_edge("abdominal pain loose stools urgency", "irritable bowel syndrome with diarrhea", weight=0.6)

# ischemic colitis  [K55.0]
G.add_edge("sudden abdominal pain rectal bleeding splenic flexure", "ischemic colitis", weight=0.75)

# ischemic optic neuropathy anterior  [H47.01]
G.add_edge("arteritic AION", "ischemic optic neuropathy anterior", weight=0.75)
G.add_edge("sudden painless vision loss swollen disc", "ischemic optic neuropathy anterior", weight=0.6)

# ischemic stroke ACA  [I63.5]
G.add_edge("leg weakness contralateral", "ischemic stroke ACA", weight=0.6)

# isolated systolic hypertension elderly  [I10]
G.add_edge("isolated systolic hypertension ISH", "isolated systolic hypertension elderly", weight=0.9)

# isosporiasis  [A07.3]
G.add_edge("diarrhea AIDS isospora", "isosporiasis", weight=0.6)

# jejunum cancer  [C17.1]
G.add_edge("jejunum small bowel cancer", "jejunum cancer", weight=0.75)

# joint pain  [M25.50]
G.add_edge("arthralgia", "joint pain", weight=0.9)
G.add_edge("pain in joint", "joint pain", weight=0.6)

# junctional rhythm accelerated  [I49.89]
G.add_edge("junctional tachycardia nodal rhythm", "junctional rhythm accelerated", weight=0.75)

# juvenile idiopathic arthritis oligoarticular  [M08.4]
G.add_edge("oligoarticular JIA", "juvenile idiopathic arthritis oligoarticular", weight=0.9)

# juvenile idiopathic arthritis polyarticular  [M08.0]
G.add_edge("polyarticular JIA", "juvenile idiopathic arthritis polyarticular", weight=0.9)

# juvenile idiopathic arthritis systemic  [M08.2]
G.add_edge("quotidian fever salmon rash child arthritis", "juvenile idiopathic arthritis systemic", weight=0.6)

# juvenile pilocytic astrocytoma JPA  [D33.0]
G.add_edge("JPA juvenile pilocytic", "juvenile pilocytic astrocytoma JPA", weight=0.9)
G.add_edge("cerebellar astrocytoma child cystic benign", "juvenile pilocytic astrocytoma JPA", weight=0.75)

# juvenile polyposis JPS SMAD4  [D12.9]
G.add_edge("hamartomatous GI polyps hereditary hemorrhagic", "juvenile polyposis JPS SMAD4", weight=0.75)

# kidney contusion  [S37.0]
G.add_edge("flank trauma hematuria", "kidney contusion", weight=0.75)

# kidney stone ureteric colic  [N20.1]
G.add_edge("severe flank pain radiation groin hematuria", "kidney stone ureteric colic", weight=0.6)

# kleptomania  [F63.2]
G.add_edge("impulsive stealing not for value", "kleptomania", weight=0.75)

# kwashiorkor  [E40]
G.add_edge("edema potbelly hair change protein deficiency child", "kwashiorkor", weight=0.6)

# labyrinthitis  [H83.0]
G.add_edge("vertigo hearing loss viral labyrinthitis", "labyrinthitis", weight=0.6)

# labyrinthitis acute  [H83.01]
G.add_edge("vertigo hearing loss tinnitus viral", "labyrinthitis acute", weight=0.75)

# lactase deficiency  [E73.0]
G.add_edge("diarrhea bloating after milk products", "lactase deficiency", weight=0.6)

# lactic acidosis  [E87.2]
G.add_edge("type A B lactic acidosis", "lactic acidosis", weight=0.75)

# large for gestational age  [P08.1]
G.add_edge("macrosomia newborn diabetic mother", "large for gestational age", weight=0.6)

# laryngeal diphtheria  [A36.2]
G.add_edge("stridor diphtheria", "laryngeal diphtheria", weight=0.6)

# laryngeal dystonia spasmodic  [G24.4]
G.add_edge("spasmodic dysphonia laryngeal dystonia", "laryngeal dystonia spasmodic", weight=0.9)

# laryngomalacia  [Q31.5]
G.add_edge("inspiratory stridor infant infolding supraglottis", "laryngomalacia", weight=0.75)

# lateral epicondylitis  [M77.1]
G.add_edge("outer elbow pain gripping extending wrist", "lateral epicondylitis", weight=0.6)

# lattice degeneration retina  [H35.41]
G.add_edge("lattice degeneration peripheral", "lattice degeneration retina", weight=0.9)

# left atrial appendage thrombus  [I49.89]
G.add_edge("left atrial appendage clot AF anticoagulation", "left atrial appendage thrombus", weight=0.75)

# legionnaires disease  [A48.1]
G.add_edge("Pontiac fever pneumonia legionella", "legionnaires disease", weight=0.6)

# leishmaniasis cutaneous  [B55.1]
G.add_edge("painless skin ulcer sandfly bite", "leishmaniasis cutaneous", weight=0.6)

# leishmaniasis visceral kala azar  [B55.0]
G.add_edge("fever splenomegaly pancytopenia sandfly", "leishmaniasis visceral kala azar", weight=0.6)

# leptospirosis Weil disease  [A27.0]
G.add_edge("icterohaemorrhagic leptospirosis", "leptospirosis Weil disease", weight=0.75)

# leptospirosis icterohaemorrhagica  [A27.0]
G.add_edge("leptospirosis jaundice", "leptospirosis icterohaemorrhagica", weight=0.75)
G.add_edge("jaundice kidney failure leptospira", "leptospirosis icterohaemorrhagica", weight=0.6)
G.add_edge("icterohemorrhagic leptospirosis", "leptospirosis icterohaemorrhagica", weight=0.6)

# leptospirosis leptospira  [A27]
G.add_edge("leptospirosis fever", "leptospirosis leptospira", weight=0.9)

# leptospirosis unspecified  [A27.9]
G.add_edge("rat urine exposure fever", "leptospirosis unspecified", weight=0.75)
G.add_edge("flood water fever leptospira", "leptospirosis unspecified", weight=0.6)
G.add_edge("fever muscle pain conjunctival injection", "leptospirosis unspecified", weight=0.6)

# leptospirosis with meningitis  [A27.81]
G.add_edge("Leptospira aseptic meningitis", "leptospirosis with meningitis", weight=0.75)

# leukocytoclastic vasculitis skin  [L95.0]
G.add_edge("leukocytoclastic vasculitis LCV", "leukocytoclastic vasculitis skin", weight=0.9)
G.add_edge("palpable purpura lower legs vasculitis", "leukocytoclastic vasculitis skin", weight=0.75)

# libman sacks endocarditis lupus  [I33.0]
G.add_edge("non-bacterial thrombotic endocarditis SLE", "libman sacks endocarditis lupus", weight=0.75)

# lichen planus  [L43.9]
G.add_edge("4 Ps purple pruritic planar polygonal", "lichen planus", weight=0.75)

# limb girdle muscular dystrophy  [G71.09]
G.add_edge("proximal weakness shoulder hip girdle", "limb girdle muscular dystrophy", weight=0.6)

# limbic encephalitis autoimmune  [G04.81]
G.add_edge("memory loss seizures behavioral change", "limbic encephalitis autoimmune", weight=0.75)

# lipoma  [D17]
G.add_edge("soft mobile painless lump under skin", "lipoma", weight=0.6)

# listeriosis  [A32]
G.add_edge("food contamination fever pregnancy", "listeriosis", weight=0.6)

# liver cirrhosis unspecified  [K74.60]
G.add_edge("portal hypertension varices ascites jaundice", "liver cirrhosis unspecified", weight=0.6)

# liver hemangioma giant bleeding risk  [D18.09]
G.add_edge("giant hepatic hemangioma", "liver hemangioma giant bleeding risk", weight=0.9)

# lobar pneumonia unspecified  [J18.1]
G.add_edge("lobar consolidation fever productive cough", "lobar pneumonia unspecified", weight=0.75)

# long QT syndrome  [I45.81]
G.add_edge("prolonged QT torsades syncope", "long QT syndrome", weight=0.6)

# long QT syndrome type 1 KCNQ1  [I45.81]
G.add_edge("LQT1 KCNQ1 exercise syncope", "long QT syndrome type 1 KCNQ1", weight=0.9)

# long QT syndrome type 2 KCNH2  [I45.81]
G.add_edge("LQT2 KCNH2 arousal noise syncope", "long QT syndrome type 2 KCNH2", weight=0.9)

# long QT syndrome type 3 SCN5A  [I45.81]
G.add_edge("LQT3 SCN5A sleep syncope", "long QT syndrome type 3 SCN5A", weight=0.9)

# louse borne epidemic typhus  [A75.0]
G.add_edge("lice typhus fever", "louse borne epidemic typhus", weight=0.75)

# low back pain nonspecific  [M54.5]
G.add_edge("low back pain", "low back pain nonspecific", weight=0.9)
G.add_edge("back pain no red flags", "low back pain nonspecific", weight=0.6)

# low pressure headache  [G97.1]
G.add_edge("CSF leak headache", "low pressure headache", weight=0.9)
G.add_edge("postural headache worse standing better lying", "low pressure headache", weight=0.6)

# lumbar disc herniation  [M51.1]
G.add_edge("sciatica leg pain nerve root", "lumbar disc herniation", weight=0.6)

# lumbar spinal stenosis  [M48.0]
G.add_edge("neurogenic claudication better bending forward", "lumbar spinal stenosis", weight=0.75)

# lumbar spondylolisthesis  [M43.1]
G.add_edge("vertebra slips forward back pain", "lumbar spondylolisthesis", weight=0.75)

# lupus nephritis  [M32.14]
G.add_edge("proteinuria hematuria lupus kidney", "lupus nephritis", weight=0.75)

# lyme disease  [A69.20]
G.add_edge("bulls eye rash tick bite", "lyme disease", weight=0.6)
G.add_edge("erythema migrans", "lyme disease", weight=0.6)

# lyme disease with arthritis  [A69.23]
G.add_edge("joint pain Lyme disease", "lyme disease with arthritis", weight=0.75)

# lymph node metastasis  [C77.9]
G.add_edge("lymph node secondary cancer", "lymph node metastasis", weight=0.75)

# lymphangioma  [D18.1]
G.add_edge("cystic hygroma", "lymphangioma", weight=0.75)

# lymphatic filariasis  [B74.0]
G.add_edge("Wuchereria bancrofti lymphedema", "lymphatic filariasis", weight=0.6)

# lymphatic malformation microcystic skin  [D18.1]
G.add_edge("microcystic lymphatic malformation", "lymphatic malformation microcystic skin", weight=0.9)
G.add_edge("small cyst lymphatic malformation vesicle", "lymphatic malformation microcystic skin", weight=0.75)

# lymphedema  [I89.0]
G.add_edge("lymphatic swelling", "lymphedema", weight=0.75)
G.add_edge("non-pitting limb swelling lymph", "lymphedema", weight=0.6)

# lymphocytic choriomeningitis  [A87.2]
G.add_edge("lymphocytic choriomeningitis LCMV", "lymphocytic choriomeningitis", weight=0.75)

# lymphocytic hypophysitis  [E23.6]
G.add_edge("pituitary lymphocytic inflammation", "lymphocytic hypophysitis", weight=0.75)

# lymphoma histiocytic sarcoma  [C96.A]
G.add_edge("histiocytic sarcoma", "lymphoma histiocytic sarcoma", weight=0.9)

# lymphoplasmacytic lymphoma  [C88.0]
G.add_edge("lymphoplasmacytic lymphoma LPL", "lymphoplasmacytic lymphoma", weight=0.9)

# macular hole  [H35.34]
G.add_edge("central scotoma vision loss hole fovea", "macular hole", weight=0.75)

# major depressive disorder recurrent moderate  [F33.1]
G.add_edge("recurrent depression moderate", "major depressive disorder recurrent moderate", weight=0.9)
G.add_edge("major depression recurrent", "major depressive disorder recurrent moderate", weight=0.75)

# major depressive disorder single episode severe  [F32.2]
G.add_edge("severe depression single episode", "major depressive disorder single episode severe", weight=0.9)
G.add_edge("major depression severe psychomotor", "major depressive disorder single episode severe", weight=0.75)

# major depressive disorder unspecified  [F32.9]
G.add_edge("depression", "major depressive disorder unspecified", weight=0.9)
G.add_edge("major depressive disorder", "major depressive disorder unspecified", weight=0.6)
G.add_edge("persistent sadness loss interest fatigue", "major depressive disorder unspecified", weight=0.6)

# malariae malaria nephrotic  [B52.0]
G.add_edge("quartan malaria nephrotic", "malariae malaria nephrotic", weight=0.9)

# male infertility  [N46.9]
G.add_edge("azoospermia oligospermia infertility", "male infertility", weight=0.75)

# malignant ACTH secreting pituitary  [C75.1]
G.add_edge("malignant corticotroph tumor", "malignant ACTH secreting pituitary", weight=0.75)

# malignant ascites secondary  [C78.6]
G.add_edge("malignant ascites secondary peritoneal", "malignant ascites secondary", weight=0.9)
G.add_edge("carcinomatous ascites", "malignant ascites secondary", weight=0.75)

# malignant carcinoid tumor small intestine  [C7A.01]
G.add_edge("carcinoid small bowel", "malignant carcinoid tumor small intestine", weight=0.9)
G.add_edge("serotonin tumor flushing diarrhea", "malignant carcinoid tumor small intestine", weight=0.6)

# malignant necrotizing otitis externa  [H60.2]
G.add_edge("skull base osteomyelitis diabetic Pseudomonas", "malignant necrotizing otitis externa", weight=0.75)

# malignant neoplasm adrenal gland  [C74]
G.add_edge("adrenocortical carcinoma", "malignant neoplasm adrenal gland", weight=0.75)

# malignant neoplasm bladder  [C67]
G.add_edge("painless hematuria smoker", "malignant neoplasm bladder", weight=0.6)

# malignant neoplasm bone long bones  [C40]
G.add_edge("bone pain swelling teenager", "malignant neoplasm bone long bones", weight=0.6)

# malignant neoplasm cervix uteri  [C53]
G.add_edge("post-coital bleeding abnormal smear", "malignant neoplasm cervix uteri", weight=0.6)

# malignant neoplasm colon  [C18]
G.add_edge("rectal bleeding change bowel habit", "malignant neoplasm colon", weight=0.6)

# malignant neoplasm corpus uteri  [C54]
G.add_edge("postmenopausal bleeding", "malignant neoplasm corpus uteri", weight=0.6)

# malignant neoplasm esophagus  [C15]
G.add_edge("progressive dysphagia weight loss", "malignant neoplasm esophagus", weight=0.6)

# malignant neoplasm gum  [C03]
G.add_edge("gum mass bleeding", "malignant neoplasm gum", weight=0.6)

# malignant neoplasm intrahepatic bile duct  [C22.1]
G.add_edge("intrahepatic bile duct cancer", "malignant neoplasm intrahepatic bile duct", weight=0.75)

# malignant neoplasm kidney renal cell  [C64]
G.add_edge("hematuria flank pain mass triad", "malignant neoplasm kidney renal cell", weight=0.6)

# malignant neoplasm larynx  [C32]
G.add_edge("hoarseness smoker", "malignant neoplasm larynx", weight=0.6)

# malignant neoplasm lung unspecified  [C34.90]
G.add_edge("persistent cough hemoptysis weight loss", "malignant neoplasm lung unspecified", weight=0.6)

# malignant neoplasm ovary  [C56]
G.add_edge("abdominal bloating weight loss ovary", "malignant neoplasm ovary", weight=0.6)

# malignant neoplasm pancreas body tail  [C25.1]
G.add_edge("pancreatic body tail cancer", "malignant neoplasm pancreas body tail", weight=0.75)
G.add_edge("back pain weight loss pancreas", "malignant neoplasm pancreas body tail", weight=0.6)

# malignant neoplasm pancreas head  [C25.0]
G.add_edge("pancreatic head cancer", "malignant neoplasm pancreas head", weight=0.9)
G.add_edge("painless obstructive jaundice pancreas", "malignant neoplasm pancreas head", weight=0.75)

# malignant neoplasm pancreas unspecified  [C25.9]
G.add_edge("pancreatic cancer", "malignant neoplasm pancreas unspecified", weight=0.9)
G.add_edge("pancreatic carcinoma", "malignant neoplasm pancreas unspecified", weight=0.75)
G.add_edge("weight loss jaundice back pain", "malignant neoplasm pancreas unspecified", weight=0.6)

# malignant neoplasm placenta  [C58]
G.add_edge("gestational trophoblastic cancer", "malignant neoplasm placenta", weight=0.75)

# malignant neoplasm prostate  [C61]
G.add_edge("prostatic carcinoma", "malignant neoplasm prostate", weight=0.75)

# malignant neoplasm rectum  [C19]
G.add_edge("rectal bleeding tenesmus", "malignant neoplasm rectum", weight=0.6)

# malignant neoplasm small intestine  [C17]
G.add_edge("small bowel cancer", "malignant neoplasm small intestine", weight=0.9)

# malignant neoplasm stomach  [C16]
G.add_edge("early satiety weight loss", "malignant neoplasm stomach", weight=0.6)

# malignant neoplasm testis  [C62]
G.add_edge("testicular cancer", "malignant neoplasm testis", weight=0.9)
G.add_edge("testicular carcinoma", "malignant neoplasm testis", weight=0.75)
G.add_edge("painless testicular lump young man", "malignant neoplasm testis", weight=0.6)

# malignant neoplasm tongue  [C01]
G.add_edge("non-healing tongue ulcer", "malignant neoplasm tongue", weight=0.6)

# malignant neoplasm trachea  [C33]
G.add_edge("tracheal cancer", "malignant neoplasm trachea", weight=0.9)
G.add_edge("trachea carcinoma", "malignant neoplasm trachea", weight=0.75)

# malignant neoplasm vagina  [C52]
G.add_edge("vaginal bleeding post menopausal", "malignant neoplasm vagina", weight=0.6)

# malignant pleural effusion secondary  [C78.2]
G.add_edge("malignant pleural effusion metastatic", "malignant pleural effusion secondary", weight=0.9)

# marantic endocarditis cancer  [I33.0]
G.add_edge("marantic endocarditis NBTE", "marantic endocarditis cancer", weight=0.9)
G.add_edge("non-bacterial thrombotic endocarditis malignancy", "marantic endocarditis cancer", weight=0.75)

# marasmus  [E41]
G.add_edge("wasting cachexia child severe malnutrition", "marasmus", weight=0.6)

# mast cell activation syndrome MCAS  [D47.09]
G.add_edge("flushing urticaria GI anaphylaxis mediator", "mast cell activation syndrome MCAS", weight=0.75)

# mastalgia  [N64.4]
G.add_edge("breast pain", "mastalgia", weight=0.75)
G.add_edge("breast pain cyclical non-cyclical", "mastalgia", weight=0.6)

# mastitis puerperal  [O91.2]
G.add_edge("red breast fever lactation", "mastitis puerperal", weight=0.75)

# mastocytosis  [D47.02]
G.add_edge("urticaria pigmentosa Darier sign", "mastocytosis", weight=0.6)

# mastoiditis acute  [H70.00]
G.add_edge("post-auricular swelling pain fever ear", "mastoiditis acute", weight=0.75)

# measles with intestinal complications  [B05.4]
G.add_edge("measles diarrhea", "measles with intestinal complications", weight=0.9)

# mechanical complication MI MR  [I23.5]
G.add_edge("post MI mitral regurgitation", "mechanical complication MI MR", weight=0.9)

# medial epicondylitis  [M77.0]
G.add_edge("inner elbow pain flexing wrist", "medial epicondylitis", weight=0.6)

# mediastinitis  [J98.51]
G.add_edge("fever chest pain post-cardiac surgery", "mediastinitis", weight=0.75)

# medulloblastoma  [C71.6]
G.add_edge("cerebellar tumor child morning headache", "medulloblastoma", weight=0.6)

# melena  [K92.1]
G.add_edge("tarry stools", "melena", weight=0.75)
G.add_edge("black tarry offensive stool", "melena", weight=0.6)

# meningococcal meningitis  [A39.0]
G.add_edge("non-blanching rash stiff neck", "meningococcal meningitis", weight=0.6)

# meniscus tear medial  [S83.2]
G.add_edge("medial joint line pain locking clicking", "meniscus tear medial", weight=0.75)

# menopausal syndrome  [N95.1]
G.add_edge("hot flushes night sweats mood changes", "menopausal syndrome", weight=0.75)

# menorrhagia  [N92.0]
G.add_edge("excessive menstrual bleeding", "menorrhagia", weight=0.6)

# meralgia paresthetica  [G57.10]
G.add_edge("outer thigh numbness tingling burning", "meralgia paresthetica", weight=0.6)

# mesenteric artery stenosis  [I77.1]
G.add_edge("abdominal angina weight loss postprandial", "mesenteric artery stenosis", weight=0.75)

# mesenteric ischemia acute  [K55.0]
G.add_edge("severe abdominal pain atrial fibrillation", "mesenteric ischemia acute", weight=0.75)

# mesenteric lymphadenitis  [I88.0]
G.add_edge("RIF pain lymph nodes child", "mesenteric lymphadenitis", weight=0.75)

# metabolic alkalosis  [E87.3]
G.add_edge("high pH bicarbonate vomiting", "metabolic alkalosis", weight=0.75)

# microscopic colitis collagenous  [K52.831]
G.add_edge("watery diarrhea normal colonoscopy elderly", "microscopic colitis collagenous", weight=0.75)

# microscopic colitis lymphocytic  [K52.832]
G.add_edge("lymphocytic colitis", "microscopic colitis lymphocytic", weight=0.9)
G.add_edge("watery diarrhea normal colonoscopy", "microscopic colitis lymphocytic", weight=0.75)

# microscopic polyangiitis  [M31.7]
G.add_edge("pANCA glomerulonephritis pulmonary hemorrhage", "microscopic polyangiitis", weight=0.6)

# microsporidiosis  [B60.8]
G.add_edge("microsporidian diarrhea HIV", "microsporidiosis", weight=0.75)

# migraine basilar type  [G43.4]
G.add_edge("basilar migraine type posterior", "migraine basilar type", weight=0.9)
G.add_edge("migraine with brainstem aura MBA", "migraine basilar type", weight=0.75)

# migraine hemiplegic familial  [G43.4]
G.add_edge("familial hemiplegic migraine FHM", "migraine hemiplegic familial", weight=0.9)
G.add_edge("CACNA1A SCN1A ATP1A2 hemiplegic migraine", "migraine hemiplegic familial", weight=0.75)

# migraine with aura  [G43.109]
G.add_edge("classic migraine visual aura", "migraine with aura", weight=0.75)

# migraine without aura  [G43.009]
G.add_edge("common migraine unilateral pulsating", "migraine without aura", weight=0.75)

# migrainous infarct  [G43.4]
G.add_edge("migrainous infarction", "migrainous infarct", weight=0.9)
G.add_edge("ischemic stroke during migraine aura", "migrainous infarct", weight=0.75)

# miliaria prickly heat  [L74.3]
G.add_edge("heat rash blocked sweat ducts", "miliaria prickly heat", weight=0.6)

# mitral regurgitation  [I34.0]
G.add_edge("pansystolic murmur apex radiation axilla", "mitral regurgitation", weight=0.6)

# mitral regurgitation acute papillary  [I34.0]
G.add_edge("acute mitral regurgitation", "mitral regurgitation acute papillary", weight=0.9)

# mitral stenosis  [I05.0]
G.add_edge("mid-diastolic murmur opening snap", "mitral stenosis", weight=0.6)

# mitral stenosis non-rheumatic  [I34.2]
G.add_edge("non-rheumatic mitral stenosis", "mitral stenosis non-rheumatic", weight=0.9)

# mitral stenosis rheumatic severe  [I05.0]
G.add_edge("rheumatic mitral stenosis severe", "mitral stenosis rheumatic severe", weight=0.9)
G.add_edge("mitral stenosis atrial fibrillation rheumatic", "mitral stenosis rheumatic severe", weight=0.75)

# mitral valve prolapse  [I34.1]
G.add_edge("mid-systolic click murmur", "mitral valve prolapse", weight=0.6)

# mitral valve prolapse MVP Barlow  [I34.1]
G.add_edge("mitral leaflet prolapse click murmur", "mitral valve prolapse MVP Barlow", weight=0.75)

# mixed anxiety depressive disorder  [F41.8]
G.add_edge("mixed anxiety depression", "mixed anxiety depressive disorder", weight=0.9)
G.add_edge("anxiety and depression together", "mixed anxiety depressive disorder", weight=0.75)

# mixed incontinence  [N39.46]
G.add_edge("mixed urinary incontinence", "mixed incontinence", weight=0.9)
G.add_edge("stress and urge incontinence combined", "mixed incontinence", weight=0.75)

# monkeypox  [B04]
G.add_edge("pox-like rash lymph nodes fever", "monkeypox", weight=0.6)

# monkeypox mpox  [B04]
G.add_edge("mpox rash lymphadenopathy fever", "monkeypox mpox", weight=0.75)

# morbilliform drug eruption  [L27.0]
G.add_edge("measles-like drug rash truncal spread", "morbilliform drug eruption", weight=0.75)

# mosquito borne fever unspecified  [A92.9]
G.add_edge("mosquito fever NOS", "mosquito borne fever unspecified", weight=0.9)
G.add_edge("arboviral fever unspecified", "mosquito borne fever unspecified", weight=0.75)

# motor vehicle accident occupant  [V49.9]
G.add_edge("car crash occupant injury", "motor vehicle accident occupant", weight=0.75)

# motorcycle accident  [V29.9]
G.add_edge("motorbike crash injury", "motorcycle accident", weight=0.75)

# moyamoya disease  [I67.5]
G.add_edge("collateral vessels ischemic hemorrhagic stroke", "moyamoya disease", weight=0.75)

# mucormycosis  [B46]
G.add_edge("diabetic black nose fungus", "mucormycosis", weight=0.6)

# multifocal atrial tachycardia MAT  [I47.19]
G.add_edge("multifocal atrial tachycardia", "multifocal atrial tachycardia MAT", weight=0.9)

# multifocal motor neuropathy  [G61.82]
G.add_edge("asymmetric motor weakness anti-GM1 antibodies", "multifocal motor neuropathy", weight=0.6)

# multiple myeloma  [C90.0]
G.add_edge("bone pain anemia hypercalcemia elderly", "multiple myeloma", weight=0.6)

# multiple myeloma hyperviscosity  [C90.00]
G.add_edge("IgG IgA hyperviscosity bleeding retinal", "multiple myeloma hyperviscosity", weight=0.75)

# mumps orchitis  [B26.0]
G.add_edge("testicular swelling mumps", "mumps orchitis", weight=0.75)
G.add_edge("orchitis mumps infertility risk", "mumps orchitis", weight=0.6)

# mumps orchitis epididymitis  [B26.0]
G.add_edge("mumps testicle epididymis", "mumps orchitis epididymitis", weight=0.9)

# mumps without complication  [B26.9]
G.add_edge("swollen parotid glands fever", "mumps without complication", weight=0.6)

# muscle dysmorphia  [F45.22]
G.add_edge("reverse anorexia too small muscles", "muscle dysmorphia", weight=0.75)

# muscle weakness  [M62.81]
G.add_edge("generalized weakness", "muscle weakness", weight=0.75)

# myasthenia gravis generalized  [G70.01]
G.add_edge("fatigable weakness ptosis diplopia", "myasthenia gravis generalized", weight=0.6)

# myasthenia gravis ocular only  [G70.01]
G.add_edge("ptosis diplopia fatigue eye muscles", "myasthenia gravis ocular only", weight=0.75)

# myeloid sarcoma  [C92.30]
G.add_edge("granulocytic sarcoma chloroma", "myeloid sarcoma", weight=0.75)

# myoclonus cortical  [G25.3]
G.add_edge("cortical reflex myoclonus", "myoclonus cortical", weight=0.9)
G.add_edge("cortical myoclonus stimulus sensitive", "myoclonus cortical", weight=0.75)

# myxedema coma  [E03.5]
G.add_edge("hypothermia bradycardia coma thyroid", "myxedema coma", weight=0.6)

# nail disorder psoriasis  [L60.3]
G.add_edge("psoriatic nail", "nail disorder psoriasis", weight=0.9)

# narcissistic personality disorder  [F60.81]
G.add_edge("narcissistic personality", "narcissistic personality disorder", weight=0.75)

# narcolepsy with cataplexy  [G47.411]
G.add_edge("sudden sleep cataplexy hypnagogic hallucinations", "narcolepsy with cataplexy", weight=0.75)

# nasal polyp unspecified  [J33.9]
G.add_edge("bilateral nasal obstruction anosmia", "nasal polyp unspecified", weight=0.75)

# neck pain  [M54.2]
G.add_edge("cervical pain without radiculopathy", "neck pain", weight=0.6)

# necrotizing enterocolitis  [P77.9]
G.add_edge("premature abdominal distension blood stools", "necrotizing enterocolitis", weight=0.6)

# negative symptoms schizophrenia  [F20.5]
G.add_edge("flat affect alogia avolition anhedonia", "negative symptoms schizophrenia", weight=0.75)

# neonatal hyperbilirubinemia exchange transfusion  [P59.9]
G.add_edge("jaundice requiring exchange transfusion", "neonatal hyperbilirubinemia exchange transfusion", weight=0.9)
G.add_edge("severe neonatal jaundice exchange transfusion", "neonatal hyperbilirubinemia exchange transfusion", weight=0.75)

# neonatal jaundice breast milk  [P59.3]
G.add_edge("breast milk jaundice", "neonatal jaundice breast milk", weight=0.9)
G.add_edge("prolonged jaundice breastfed newborn", "neonatal jaundice breast milk", weight=0.75)

# neonatal jaundice physiological  [P59.0]
G.add_edge("physiological jaundice", "neonatal jaundice physiological", weight=0.9)
G.add_edge("jaundice day 2-3 normal newborn", "neonatal jaundice physiological", weight=0.75)

# neonatal lupus  [P37.2]
G.add_edge("SSA antibodies congenital heart block rash", "neonatal lupus", weight=0.75)

# neonatal sepsis  [P36.9]
G.add_edge("fever temperature instability newborn infection", "neonatal sepsis", weight=0.75)

# neovascular glaucoma  [H40.5]
G.add_edge("rubeotic glaucoma", "neovascular glaucoma", weight=0.75)

# neovascular glaucoma rubeotic  [H40.50]
G.add_edge("rubeotic neovascular glaucoma", "neovascular glaucoma rubeotic", weight=0.9)

# nephronophthisis NPHP  [N11.9]
G.add_edge("juvenile nephronophthisis cystic tubulointerstitial", "nephronophthisis NPHP", weight=0.75)

# nephrotic syndrome FSGS  [N04.1]
G.add_edge("nephrotic syndrome steroid resistant", "nephrotic syndrome FSGS", weight=0.6)

# nephrotic syndrome membranous  [N04.2]
G.add_edge("nephrotic syndrome adult PLA2R antibody", "nephrotic syndrome membranous", weight=0.75)

# nephrotic syndrome minimal change  [N04.0]
G.add_edge("massive proteinuria edema child nephrotic", "nephrotic syndrome minimal change", weight=0.6)

# nephrotic syndrome unspecified  [N04.9]
G.add_edge("nephrotic syndrome", "nephrotic syndrome unspecified", weight=0.9)
G.add_edge("heavy proteinuria edema hypoalbuminemia", "nephrotic syndrome unspecified", weight=0.75)

# neurogenic bladder MS  [N31.9]
G.add_edge("MS bladder dysfunction urgency", "neurogenic bladder MS", weight=0.75)

# neuromyelitis optica  [G36.0]
G.add_edge("optic neuritis transverse myelitis AQP4", "neuromyelitis optica", weight=0.6)

# neurosyphilis asymptomatic  [A52.2]
G.add_edge("asymptomatic neurosyphilis", "neurosyphilis asymptomatic", weight=0.9)

# neurosyphilis unspecified  [A52.3]
G.add_edge("general paresis syphilis", "neurosyphilis unspecified", weight=0.6)

# new daily persistent headache  [G44.52]
G.add_edge("abrupt onset daily headache", "new daily persistent headache", weight=0.6)

# new onset refractory status epilepticus NORSE  [G41.1]
G.add_edge("refractory status epilepticus unknown cause", "new onset refractory status epilepticus NORSE", weight=0.75)

# noise-induced hearing loss  [H83.3]
G.add_edge("high frequency hearing loss noise exposure", "noise-induced hearing loss", weight=0.6)

# non-24 hour sleep wake disorder  [G47.24]
G.add_edge("non-24 sleep disorder blind", "non-24 hour sleep wake disorder", weight=0.9)

# non-proliferative diabetic retinopathy  [H36]
G.add_edge("microaneurysms dot blot hemorrhages diabetes", "non-proliferative diabetic retinopathy", weight=0.6)

# non-seminoma testis  [C62.9]
G.add_edge("mixed germ cell testicular cancer", "non-seminoma testis", weight=0.6)

# normal pressure hydrocephalus parkinsonism  [G91.2]
G.add_edge("NPH gait parkinsonism magnetic", "normal pressure hydrocephalus parkinsonism", weight=0.9)
G.add_edge("magnetic gait NPH parkinsonism", "normal pressure hydrocephalus parkinsonism", weight=0.75)

# norovirus gastroenteritis  [A08.11]
G.add_edge("winter vomiting disease", "norovirus gastroenteritis", weight=0.6)
G.add_edge("cruise ship illness vomiting", "norovirus gastroenteritis", weight=0.6)

# nummular eczema  [L30.0]
G.add_edge("coin-shaped itchy eczema patches", "nummular eczema", weight=0.75)

# obsessive compulsive personality disorder  [F60.5]
G.add_edge("obsessive compulsive personality", "obsessive compulsive personality disorder", weight=0.75)
G.add_edge("perfectionism rigidity control", "obsessive compulsive personality disorder", weight=0.6)

# obstetric cholestasis  [O26.61]
G.add_edge("intrahepatic cholestasis pregnancy", "obstetric cholestasis", weight=0.9)
G.add_edge("pruritus third trimester raised bile acids", "obstetric cholestasis", weight=0.6)

# obstructive sleep apnea adult  [G47.33]
G.add_edge("obstructive sleep apnea", "obstructive sleep apnea adult", weight=0.9)

# obturator hernia elderly woman  [K46.9]
G.add_edge("Howship-Romberg femoral medial pain", "obturator hernia elderly woman", weight=0.75)

# occupational asthma  [J45.909]
G.add_edge("work-related wheeze improves weekend", "occupational asthma", weight=0.75)

# oligodendroglioma  [C71.9]
G.add_edge("frontal lobe seizures", "oligodendroglioma", weight=0.75)

# oligohydramnios  [O41.0]
G.add_edge("reduced amniotic fluid", "oligohydramnios", weight=0.75)

# onchocerciasis  [B73]
G.add_edge("river blindness", "onchocerciasis", weight=0.75)
G.add_edge("itchy skin nodules blindness", "onchocerciasis", weight=0.6)

# onchocerciasis eye  [B73.01]
G.add_edge("river blindness eye", "onchocerciasis eye", weight=0.9)

# onchocerciasis skin  [B73.09]
G.add_edge("Onchocerca skin itch", "onchocerciasis skin", weight=0.75)

# opiate induced constipation  [K59.09]
G.add_edge("opioid induced constipation OIC", "opiate induced constipation", weight=0.9)
G.add_edge("narcotic bowel constipation", "opiate induced constipation", weight=0.75)

# opioid overdose  [F11.120]
G.add_edge("pinpoint pupils unresponsive respiratory depression", "opioid overdose", weight=0.6)

# opioid use disorder  [F11.20]
G.add_edge("opioid use disorder narcotic dependence", "opioid use disorder", weight=0.6)

# opioid withdrawal  [F11.23]
G.add_edge("sweating yawning cramps after stopping opioids", "opioid withdrawal", weight=0.75)

# optic atrophy  [H47.2]
G.add_edge("pale optic disc", "optic atrophy", weight=0.75)
G.add_edge("optic nerve damage vision loss pale disc", "optic atrophy", weight=0.6)

# optic disc drusen  [H47.33]
G.add_edge("buried drusen pseudopapilledema", "optic disc drusen", weight=0.75)

# optic disc pit  [H47.09]
G.add_edge("congenital optic pit serous detachment", "optic disc pit", weight=0.75)

# optic neuritis  [H46]
G.add_edge("demyelinating optic nerve", "optic neuritis", weight=0.75)
G.add_edge("painful vision loss one eye MS", "optic neuritis", weight=0.6)

# optic neuritis retrobulbar  [H46.1]
G.add_edge("retrobulbar optic neuritis", "optic neuritis retrobulbar", weight=0.9)
G.add_edge("pain eye movement loss red desaturation MS", "optic neuritis retrobulbar", weight=0.75)

# orchitis  [N45.2]
G.add_edge("tender swollen testicle", "orchitis", weight=0.75)

# orthostatic hypotension  [I95.1]
G.add_edge("postural hypotension", "orthostatic hypotension", weight=0.75)
G.add_edge("dizzy standing up BP drop", "orthostatic hypotension", weight=0.6)

# orthostatic hypotension neurogenic  [I95.1]
G.add_edge("neurogenic orthostatic hypotension", "orthostatic hypotension neurogenic", weight=0.9)

# orthostatic hypotension volume depletion  [I95.1]
G.add_edge("volume depletion orthostatic hypotension", "orthostatic hypotension volume depletion", weight=0.9)

# orthostatic tremor  [G25.0]
G.add_edge("orthostatic tremor legs standing", "orthostatic tremor", weight=0.9)
G.add_edge("16Hz tremor legs standing instability", "orthostatic tremor", weight=0.75)

# osteoarthritis hip unilateral  [M16.1]
G.add_edge("groin pain walking antalgic gait", "osteoarthritis hip unilateral", weight=0.75)

# osteoarthritis knee bilateral  [M17.0]
G.add_edge("knee pain crepitus bony enlargement", "osteoarthritis knee bilateral", weight=0.75)

# osteoarthritis knee unilateral  [M17.1]
G.add_edge("knee pain worse activity medial lateral", "osteoarthritis knee unilateral", weight=0.75)

# osteoarthritis spine  [M47.8]
G.add_edge("neck back pain degenerative spine OA", "osteoarthritis spine", weight=0.6)

# osteoarthritis thumb base  [M18.1]
G.add_edge("pinch grip pain thumb base", "osteoarthritis thumb base", weight=0.6)

# osteoarthritis unspecified  [M19.9]
G.add_edge("joint pain worse activity better rest", "osteoarthritis unspecified", weight=0.6)

# osteochondrosis Osgood-Schlatter  [M92.5]
G.add_edge("knee pain active adolescent tibial tuberosity", "osteochondrosis Osgood-Schlatter", weight=0.6)

# osteogenesis imperfecta  [Q78.0]
G.add_edge("recurrent fractures blue sclera hearing loss", "osteogenesis imperfecta", weight=0.6)

# osteomalacia adult  [E55.9]
G.add_edge("bone pain proximal myopathy vitamin D", "osteomalacia adult", weight=0.6)

# osteosarcoma  [C41.9]
G.add_edge("metaphysis long bone pain", "osteosarcoma", weight=0.6)

# other liver cancers  [C22.8]
G.add_edge("unusual hepatic malignancy", "other liver cancers", weight=0.75)

# other mononucleosis toxoplasma  [B27.80]
G.add_edge("toxoplasma lymphadenopathy mono-like", "other mononucleosis toxoplasma", weight=0.75)

# other pancreatic cancer  [C25.8]
G.add_edge("other pancreatic malignancy", "other pancreatic cancer", weight=0.9)
G.add_edge("unusual pancreatic cancer type", "other pancreatic cancer", weight=0.75)

# other specified bacterial intestinal infection  [A04.8]
G.add_edge("unusual bacterial bowel infection", "other specified bacterial intestinal infection", weight=0.9)

# other specified hemorrhagic fevers  [A98.8]
G.add_edge("other viral hemorrhagic fever", "other specified hemorrhagic fevers", weight=0.9)

# other specified mosquito borne fevers  [A92.8]
G.add_edge("other arboviral fevers mosquito", "other specified mosquito borne fevers", weight=0.9)
G.add_edge("unusual Aedes Culex fever", "other specified mosquito borne fevers", weight=0.75)

# other specified viral enteritis  [A08.39]
G.add_edge("unusual viral bowel infection", "other specified viral enteritis", weight=0.75)

# other specified viral skin  [B08.8]
G.add_edge("atypical viral rash", "other specified viral skin", weight=0.75)

# other specified zoonotic bacterial  [A28.8]
G.add_edge("atypical zoonotic bacterial", "other specified zoonotic bacterial", weight=0.75)

# other spotted fever Rickettsia  [A77.8]
G.add_edge("other Rickettsia spotted fever", "other spotted fever Rickettsia", weight=0.9)

# other streptococcal sepsis  [A40.8]
G.add_edge("atypical Streptococcus septicemia", "other streptococcal sepsis", weight=0.75)

# other tick borne encephalitis  [A84.8]
G.add_edge("unusual tick encephalitis", "other tick borne encephalitis", weight=0.75)

# otitis externa acute hemorrhagic  [H60.20]
G.add_edge("hemorrhagic otitis externa bullous", "otitis externa acute hemorrhagic", weight=0.9)
G.add_edge("bullous myringitis hemorrhagic vesicles", "otitis externa acute hemorrhagic", weight=0.75)

# otitis externa diffuse  [H60.33]
G.add_edge("ear canal infection pain discharge", "otitis externa diffuse", weight=0.6)

# otitis externa fungal  [H62.40]
G.add_edge("itch discharge ear Aspergillus Candida", "otitis externa fungal", weight=0.6)

# otitis externa necrotizing  [H60.2]
G.add_edge("diabetic elderly severe ear pain osteomyelitis", "otitis externa necrotizing", weight=0.6)

# otitis media with effusion  [H65.2]
G.add_edge("fluid middle ear hearing loss no pain", "otitis media with effusion", weight=0.6)

# otosclerosis  [H80.9]
G.add_edge("progressive conductive hearing loss young adult", "otosclerosis", weight=0.75)

# otosclerosis stapedial  [H80.09]
G.add_edge("stapes fixation conductive hearing loss fenestral", "otosclerosis stapedial", weight=0.75)

# ototoxicity hearing loss  [H91.0]
G.add_edge("ototoxic hearing loss", "ototoxicity hearing loss", weight=0.9)
G.add_edge("aminoglycoside cisplatin hearing loss", "ototoxicity hearing loss", weight=0.6)

# ovarian cyst  [N83.2]
G.add_edge("pelvic pain ovarian cyst ultrasound", "ovarian cyst", weight=0.75)

# ovarian cyst torsion  [N83.5]
G.add_edge("sudden severe pelvic pain vomiting", "ovarian cyst torsion", weight=0.75)

# overactive bladder  [N32.81]
G.add_edge("urgency frequency nocturia urge incontinence", "overactive bladder", weight=0.6)

# ovotesticular disorder DSD  [Q99.0]
G.add_edge("ovotesticular DSD true hermaphrodite", "ovotesticular disorder DSD", weight=0.9)
G.add_edge("both ovarian testicular tissue DSD", "ovotesticular disorder DSD", weight=0.75)

# palmoplantar keratoderma hereditary  [Q82.8]
G.add_edge("thickened palms soles genetic", "palmoplantar keratoderma hereditary", weight=0.75)

# pancreatic NET non-functional  [C25.4]
G.add_edge("pancreatic neuroendocrine tumor non-secreting", "pancreatic NET non-functional", weight=0.75)

# pancreatic body carcinoma  [C25.1]
G.add_edge("pancreatic body cancer", "pancreatic body carcinoma", weight=0.9)

# pancreatic head carcinoma  [C25.0]
G.add_edge("pancreatic head adenocarcinoma", "pancreatic head carcinoma", weight=0.9)
G.add_edge("head pancreas obstructive jaundice", "pancreatic head carcinoma", weight=0.75)

# pancreatic insufficiency  [K86.81]
G.add_edge("exocrine pancreatic insufficiency", "pancreatic insufficiency", weight=0.9)
G.add_edge("malabsorption steatorrhea weight loss", "pancreatic insufficiency", weight=0.6)

# pancreatic intraepithelial neoplasia  [D01.7]
G.add_edge("pancreatic in situ carcinoma", "pancreatic intraepithelial neoplasia", weight=0.75)

# pancreatic mucinous cystic malignant  [C25.9]
G.add_edge("mucinous cystic pancreatic carcinoma", "pancreatic mucinous cystic malignant", weight=0.9)

# pancreatic tail carcinoma  [C25.2]
G.add_edge("pancreatic tail cancer", "pancreatic tail carcinoma", weight=0.9)

# papillary thyroid carcinoma  [C73]
G.add_edge("most common thyroid cancer lymph nodes", "papillary thyroid carcinoma", weight=0.6)

# papilledema  [H47.1]
G.add_edge("disc swelling raised ICP", "papilledema", weight=0.75)
G.add_edge("bilateral disc swelling headache", "papilledema", weight=0.6)

# papilledema grade 3 4  [H47.102]
G.add_edge("severe papilledema", "papilledema grade 3 4", weight=0.9)
G.add_edge("high ICP optic disc swelling grade 3 4", "papilledema grade 3 4", weight=0.75)

# paralytic ileus  [K56.0]
G.add_edge("absent bowel sounds distension post-op", "paralytic ileus", weight=0.6)

# paratyphoid fever A  [A01.1]
G.add_edge("paratyphoid fever type A", "paratyphoid fever A", weight=0.6)

# paratyphoid fever B  [A01.2]
G.add_edge("paratyphoid fever type B", "paratyphoid fever B", weight=0.6)

# paratyphoid fever C  [A01.3]
G.add_edge("paratyphoid fever type C", "paratyphoid fever C", weight=0.6)

# paratyphoid fever unspecified  [A01.4]
G.add_edge("paratyphoid fever", "paratyphoid fever unspecified", weight=0.9)

# parotitis viral  [B26.9]
G.add_edge("bilateral parotid swelling fever", "parotitis viral", weight=0.6)

# patent ductus arteriosus  [Q25.0]
G.add_edge("continuous machinery murmur premature", "patent ductus arteriosus", weight=0.6)

# patent ductus arteriosus symptomatic preterm  [P29.3]
G.add_edge("symptomatic PDA preterm", "patent ductus arteriosus symptomatic preterm", weight=0.9)

# pathological gambling disorder gambling  [F63.0]
G.add_edge("compulsive gambling impulsive", "pathological gambling disorder gambling", weight=0.75)

# pediculosis capitis head lice  [B85.0]
G.add_edge("itchy scalp lice", "pediculosis capitis head lice", weight=0.6)

# pediculosis capitis head lice only  [B85.0]
G.add_edge("head lice nits scalp itching", "pediculosis capitis head lice only", weight=0.75)

# pediculosis corporis body lice  [B85.1]
G.add_edge("itchy body lice", "pediculosis corporis body lice", weight=0.6)

# pediculosis pubis  [B85.3]
G.add_edge("pubic hair lice itching", "pediculosis pubis", weight=0.6)

# pellagra  [E52]
G.add_edge("dermatitis diarrhea dementia sun rash", "pellagra", weight=0.6)

# pelvic inflammatory disease  [N73.9]
G.add_edge("bilateral pelvic pain cervical excitation fever", "pelvic inflammatory disease", weight=0.6)

# peptic ulcer bleeding  [K27.0]
G.add_edge("hematemesis melena ulcer", "peptic ulcer bleeding", weight=0.75)

# peptic ulcer disease duodenal  [K26.9]
G.add_edge("duodenal ulcer", "peptic ulcer disease duodenal", weight=0.9)
G.add_edge("epigastric pain relieved eating hunger pain", "peptic ulcer disease duodenal", weight=0.75)

# peptic ulcer disease gastric  [K25.9]
G.add_edge("gastric ulcer", "peptic ulcer disease gastric", weight=0.9)
G.add_edge("stomach ulcer", "peptic ulcer disease gastric", weight=0.75)
G.add_edge("epigastric pain worse eating", "peptic ulcer disease gastric", weight=0.6)

# peptic ulcer perforated  [K27.1]
G.add_edge("perforated peptic ulcer", "peptic ulcer perforated", weight=0.9)
G.add_edge("sudden severe epigastric pain peritonitis", "peptic ulcer perforated", weight=0.75)

# periapical abscess  [K04.7]
G.add_edge("swelling face abscess tooth", "periapical abscess", weight=0.6)

# pericarditis bacterial purulent  [I30.1]
G.add_edge("pus pericardium septicemia", "pericarditis bacterial purulent", weight=0.75)

# perichondritis ear  [H61.0]
G.add_edge("red hot swollen pinna", "perichondritis ear", weight=0.6)

# perilymph fistula  [H83.09]
G.add_edge("pressure straining hearing loss vertigo", "perilymph fistula", weight=0.75)

# periodic paralysis hyperkalemic  [G72.3]
G.add_edge("hyperkalemic periodic paralysis HyperPP", "periodic paralysis hyperkalemic", weight=0.9)
G.add_edge("attacks weakness high potassium SCN4A", "periodic paralysis hyperkalemic", weight=0.75)

# periodic paralysis hypokalemic  [G72.3]
G.add_edge("hypokalemic periodic paralysis HypoPP", "periodic paralysis hypokalemic", weight=0.9)
G.add_edge("attacks weakness low potassium HypoPP", "periodic paralysis hypokalemic", weight=0.75)

# peritonitis bacterial  [K65.0]
G.add_edge("abdominal rigidity board-like tenderness", "peritonitis bacterial", weight=0.75)

# persistent depressive disorder dysthymia  [F34.1]
G.add_edge("persistent depressive disorder", "persistent depressive disorder dysthymia", weight=0.75)
G.add_edge("low grade chronic depression 2 years", "persistent depressive disorder dysthymia", weight=0.6)

# persistent pain disorder somatoform  [F45.41]
G.add_edge("persistent pain somatoform", "persistent pain disorder somatoform", weight=0.9)
G.add_edge("chronic pain psychological factors primary", "persistent pain disorder somatoform", weight=0.75)

# pertussis bordetella pertussis pneumonia  [A37.01]
G.add_edge("whooping cough with pneumonia", "pertussis bordetella pertussis pneumonia", weight=0.9)

# pertussis due to bordetella parapertussis  [A37.1]
G.add_edge("mild whooping cough", "pertussis due to bordetella parapertussis", weight=0.75)

# pertussis due to bordetella pertussis  [A37.0]
G.add_edge("whooping cough", "pertussis due to bordetella pertussis", weight=0.9)
G.add_edge("paroxysmal cough whoop", "pertussis due to bordetella pertussis", weight=0.6)
G.add_edge("cough vomiting child", "pertussis due to bordetella pertussis", weight=0.6)
G.add_edge("100-day cough", "pertussis due to bordetella pertussis", weight=0.6)

# pertussis other specified no pneumonia  [A37.80]
G.add_edge("atypical whooping cough", "pertussis other specified no pneumonia", weight=0.9)

# pertussis other specified pneumonia  [A37.81]
G.add_edge("atypical whooping cough pneumonia", "pertussis other specified pneumonia", weight=0.9)

# pertussis unspecified no pneumonia  [A37.90]
G.add_edge("whooping cough unspecified", "pertussis unspecified no pneumonia", weight=0.9)

# pertussis unspecified with pneumonia  [A37.91]
G.add_edge("whooping cough pneumonia NOS", "pertussis unspecified with pneumonia", weight=0.9)

# pertussis-like syndrome adenoviral  [J20.9]
G.add_edge("adenoviral pertussis-like cough", "pertussis-like syndrome adenoviral", weight=0.9)
G.add_edge("prolonged cough adenovirus bordetella-like", "pertussis-like syndrome adenoviral", weight=0.75)

# phantom limb syndrome  [G54.7]
G.add_edge("phantom pain", "phantom limb syndrome", weight=0.75)
G.add_edge("pain sensation in amputated limb", "phantom limb syndrome", weight=0.6)

# pharyngeal-cervical-brachial GBS  [G61.0]
G.add_edge("GBS dysphagia facial weakness", "pharyngeal-cervical-brachial GBS", weight=0.75)

# pheochromocytoma  [D35.0]
G.add_edge("episodic hypertension headache palpitations sweating", "pheochromocytoma", weight=0.6)

# phlebitis superficial vein  [I80.0]
G.add_edge("tender cord superficial vein", "phlebitis superficial vein", weight=0.75)

# phobia blood injection injury  [F40.23]
G.add_edge("vasovagal syncope blood phobia", "phobia blood injection injury", weight=0.75)

# photopsia  [H53.1]
G.add_edge("flashes of light", "photopsia", weight=0.75)
G.add_edge("seeing flashes retinal", "photopsia", weight=0.6)

# piriformis syndrome  [G57.0]
G.add_edge("buttock pain sciatic-like piriformis", "piriformis syndrome", weight=0.75)

# pituitary adenoma ACTH secreting  [D35.2]
G.add_edge("ACTH pituitary adenoma corticotroph", "pituitary adenoma ACTH secreting", weight=0.9)

# pituitary apoplexy  [E23.6]
G.add_edge("pituitary apoplexy hemorrhage", "pituitary apoplexy", weight=0.9)
G.add_edge("pituitary tumor bleed infarction headache", "pituitary apoplexy", weight=0.75)

# placenta previa  [O44.0]
G.add_edge("painless antepartum hemorrhage", "placenta previa", weight=0.75)

# placental abruption  [O45.9]
G.add_edge("painful antepartum hemorrhage board-like uterus", "placental abruption", weight=0.75)

# placental site trophoblastic tumor  [C58]
G.add_edge("PSTT trophoblastic tumor", "placental site trophoblastic tumor", weight=0.9)

# plague glandular  [A20.0]
G.add_edge("plague lymph node swelling", "plague glandular", weight=0.75)

# plantar fasciitis  [M72.2]
G.add_edge("heel pain first steps morning", "plantar fasciitis", weight=0.75)

# plasmodium malariae malaria  [B52]
G.add_edge("4-day fever cycle malaria", "plasmodium malariae malaria", weight=0.6)

# pleural mesothelioma sarcomatoid  [C45.0]
G.add_edge("pleural sarcomatoid desmoplastic aggressive", "pleural mesothelioma sarcomatoid", weight=0.75)

# pneumonia aspiration  [J69.0]
G.add_edge("right lower lobe pneumonia swallowing", "pneumonia aspiration", weight=0.75)

# pneumonia unspecified  [J18.9]
G.add_edge("chest infection breathless fever cough", "pneumonia unspecified", weight=0.75)

# pneumothorax traumatic  [S27.0]
G.add_edge("traumatic pneumothorax", "pneumothorax traumatic", weight=0.9)
G.add_edge("collapsed lung after chest trauma", "pneumothorax traumatic", weight=0.75)

# poisoning aspirin  [T39.0]
G.add_edge("tinnitus tachypnea hyperventilation", "poisoning aspirin", weight=0.6)

# poisoning opioids  [T40.2]
G.add_edge("respiratory depression pinpoint pupils", "poisoning opioids", weight=0.75)

# poisoning organophosphate  [T60.0]
G.add_edge("SLUDGE miotics salivation lacrimation", "poisoning organophosphate", weight=0.75)

# poisoning tricyclic antidepressants  [T43.0]
G.add_edge("cardiac arrhythmia seizures wide QRS", "poisoning tricyclic antidepressants", weight=0.75)

# polycystic kidney disease autosomal dominant  [Q61.2]
G.add_edge("adult polycystic kidney", "polycystic kidney disease autosomal dominant", weight=0.75)
G.add_edge("bilateral kidney cysts hypertension berry aneurysm", "polycystic kidney disease autosomal dominant", weight=0.6)

# polycystic kidney disease autosomal recessive  [Q61.1]
G.add_edge("infantile polycystic kidney", "polycystic kidney disease autosomal recessive", weight=0.75)
G.add_edge("enlarged kidneys hypertension child", "polycystic kidney disease autosomal recessive", weight=0.6)

# polycystic ovarian syndrome  [E28.2]
G.add_edge("irregular periods hirsutism infertility", "polycystic ovarian syndrome", weight=0.6)

# polycythemia vera  [D45]
G.add_edge("high red cells itching shower JAK2 positive", "polycythemia vera", weight=0.6)

# polyhydramnios  [O40.9]
G.add_edge("excess amniotic fluid", "polyhydramnios", weight=0.75)

# polymorphous light eruption  [L56.4]
G.add_edge("itchy rash after sun exposure spring", "polymorphous light eruption", weight=0.6)

# polymyalgia rheumatica  [M35.3]
G.add_edge("bilateral shoulder hip girdle pain elderly ESR", "polymyalgia rheumatica", weight=0.6)

# polymyositis  [M33.20]
G.add_edge("proximal muscle weakness elevated CK", "polymyositis", weight=0.6)

# porphyria acute intermittent  [E80.21]
G.add_edge("abdominal pain neuropathy psychiatric", "porphyria acute intermittent", weight=0.6)

# portal hypertension  [K76.6]
G.add_edge("ascites varices splenomegaly", "portal hypertension", weight=0.75)

# portal vein thrombosis  [I81]
G.add_edge("portal hypertension varices thrombosis", "portal vein thrombosis", weight=0.75)

# portal vein thrombosis PVT  [I81]
G.add_edge("PVT mesenteric splenomegaly cirrhosis", "portal vein thrombosis PVT", weight=0.75)

# post MI pericarditis Dressler  [I24.1]
G.add_edge("post MI autoimmune pericarditis fever", "post MI pericarditis Dressler", weight=0.75)

# post-LP headache low pressure  [G97.1]
G.add_edge("post-lumbar puncture headache", "post-LP headache low pressure", weight=0.9)
G.add_edge("positional headache after LP CSF leak", "post-LP headache low pressure", weight=0.75)

# post-traumatic headache  [G44.309]
G.add_edge("headache after head injury", "post-traumatic headache", weight=0.75)

# posterior uveitis choroiditis  [H30.9]
G.add_edge("vision loss posterior uveitis", "posterior uveitis choroiditis", weight=0.6)

# postherpetic neuralgia  [B02.29]
G.add_edge("persistent pain after shingles", "postherpetic neuralgia", weight=0.6)
G.add_edge("shingles nerve pain persists", "postherpetic neuralgia", weight=0.6)

# postoperative cognitive dysfunction POCD  [F05]
G.add_edge("cognitive decline after anesthesia surgery", "postoperative cognitive dysfunction POCD", weight=0.75)

# postpartum depression  [F53.0]
G.add_edge("postnatal depression", "postpartum depression", weight=0.75)
G.add_edge("depression after childbirth", "postpartum depression", weight=0.6)

# postpartum hemorrhage secondary  [O72.2]
G.add_edge("bleeding 24 hours to 12 weeks after birth", "postpartum hemorrhage secondary", weight=0.75)

# postpartum psychosis puerperal  [F53.1]
G.add_edge("postnatal psychosis hallucinations confusion", "postpartum psychosis puerperal", weight=0.75)

# preeclampsia mild  [O14.00]
G.add_edge("hypertension proteinuria after 20 weeks", "preeclampsia mild", weight=0.75)

# preeclampsia severe  [O14.10]
G.add_edge("severe hypertension proteinuria symptoms", "preeclampsia severe", weight=0.75)

# premature ovarian insufficiency  [E28.31]
G.add_edge("amenorrhea menopause before 40", "premature ovarian insufficiency", weight=0.6)

# presbycusis  [H91.1]
G.add_edge("age-related hearing loss", "presbycusis", weight=0.75)
G.add_edge("bilateral sensorineural high frequency elderly", "presbycusis", weight=0.6)

# presbycusis age related  [H91.10]
G.add_edge("high frequency hearing loss elderly bilateral", "presbycusis age related", weight=0.75)

# presbyopia  [H52.4]
G.add_edge("age-related near vision loss", "presbyopia", weight=0.75)

# pressure urticaria delayed  [L50.8]
G.add_edge("delayed pressure urticaria DPU", "pressure urticaria delayed", weight=0.9)
G.add_edge("deep urticaria 4-6h after sustained pressure", "pressure urticaria delayed", weight=0.75)

# priapism low flow ischemic  [N48.32]
G.add_edge("corpora cavernosa ischemia painful erection", "priapism low flow ischemic", weight=0.75)

# primary adrenal insufficiency Addison  [E27.1]
G.add_edge("bronze skin hyperpigmentation salt craving fatigue", "primary adrenal insufficiency Addison", weight=0.6)

# primary angle-closure glaucoma acute  [H40.211]
G.add_edge("sudden severe eye pain rainbow halos vomiting", "primary angle-closure glaucoma acute", weight=0.75)

# primary biliary cholangitis  [K74.3]
G.add_edge("itching alkaline phosphatase AMA positive", "primary biliary cholangitis", weight=0.6)

# primary ciliary dyskinesia PCD  [J98.09]
G.add_edge("situs inversus bronchiectasis infertility Kartagener", "primary ciliary dyskinesia PCD", weight=0.75)

# primary hyperaldosteronism  [E26.0]
G.add_edge("hypertension hypokalemia aldosterone", "primary hyperaldosteronism", weight=0.6)

# primary myelofibrosis  [C94.4]
G.add_edge("splenomegaly teardrops blood film leukoerythroblastic", "primary myelofibrosis", weight=0.6)

# primary myelofibrosis prefibrotic  [D47.1]
G.add_edge("prefibrotic myelofibrosis", "primary myelofibrosis prefibrotic", weight=0.9)

# primary syphilis genital  [A51.0]
G.add_edge("syphilitic chancre", "primary syphilis genital", weight=0.75)
G.add_edge("painless genital ulcer syphilis", "primary syphilis genital", weight=0.6)

# progressive supranuclear palsy  [G23.1]
G.add_edge("vertical gaze palsy falls backward parkinsonism", "progressive supranuclear palsy", weight=0.6)

# prolactinoma  [D35.2]
G.add_edge("galactorrhea amenorrhea infertility", "prolactinoma", weight=0.6)

# proliferative diabetic retinopathy  [H36]
G.add_edge("new vessel formation vitreous hemorrhage diabetes", "proliferative diabetic retinopathy", weight=0.6)

# prostate cancer hormone sensitive mCSPC  [C61]
G.add_edge("mCSPC metastatic castration sensitive", "prostate cancer hormone sensitive mCSPC", weight=0.9)

# prostate cancer oligo-metastatic  [C61]
G.add_edge("oligometastatic prostate cancer", "prostate cancer oligo-metastatic", weight=0.9)

# prostatitis acute bacterial  [N41.0]
G.add_edge("fever dysuria perineal pain tender prostate", "prostatitis acute bacterial", weight=0.75)

# prostatitis chronic  [N41.1]
G.add_edge("pelvic pain ejaculation discomfort male", "prostatitis chronic", weight=0.75)

# prosthetic valve dysfunction  [T82.09]
G.add_edge("prosthetic valve thrombosis paravalvular leak", "prosthetic valve dysfunction", weight=0.75)

# protein losing enteropathy lymphangiectasia  [I89.0]
G.add_edge("dilated lacteals protein losing edema lymphocytopenia", "protein losing enteropathy lymphangiectasia", weight=0.75)

# protozoal intestinal disease unspecified  [A07.9]
G.add_edge("undifferentiated protozoal diarrhea", "protozoal intestinal disease unspecified", weight=0.75)

# prurigo nodularis  [L28.1]
G.add_edge("intensely itchy nodules scratching", "prurigo nodularis", weight=0.75)

# pruritus generalized  [L29.9]
G.add_edge("generalized itching", "pruritus generalized", weight=0.9)
G.add_edge("widespread itch no rash", "pruritus generalized", weight=0.75)

# psoriasis arthritis mutilans  [L40.52]
G.add_edge("psoriatic arthritis mutilans", "psoriasis arthritis mutilans", weight=0.9)

# psoriasis nail isolated  [L40.52]
G.add_edge("isolated psoriatic nail", "psoriasis nail isolated", weight=0.9)

# psoriasis pustular generalized  [L40.1]
G.add_edge("sterile pustules systemic fever", "psoriasis pustular generalized", weight=0.75)

# psoriasis vulgaris  [L40.0]
G.add_edge("thick silvery scale erythematous plaques", "psoriasis vulgaris", weight=0.75)

# psoriatic arthritis  [M07.3]
G.add_edge("joint pain psoriasis skin", "psoriatic arthritis", weight=0.75)

# psychotic depression major  [F32.3]
G.add_edge("psychotic depression", "psychotic depression major", weight=0.9)
G.add_edge("major depression with delusions hallucinations", "psychotic depression major", weight=0.75)

# ptosis eyelid  [H02.4]
G.add_edge("ptosis", "ptosis eyelid", weight=0.9)

# ptosis mechanical  [H02.41]
G.add_edge("mechanical ptosis heavy lid", "ptosis mechanical", weight=0.9)

# ptosis myogenic  [H02.41]
G.add_edge("myogenic ptosis myopathy", "ptosis myogenic", weight=0.9)
G.add_edge("muscle disease ptosis", "ptosis myogenic", weight=0.75)

# puerperal sepsis  [O85]
G.add_edge("postpartum fever pelvic infection", "puerperal sepsis", weight=0.75)

# pulmonary arterial hypertension  [I27.0]
G.add_edge("right heart failure young woman exertional breathlessness", "pulmonary arterial hypertension", weight=0.6)

# pulmonary arterial hypertension idiopathic  [I27.0]
G.add_edge("BMPR2 progressive dyspnea young female", "pulmonary arterial hypertension idiopathic", weight=0.75)

# pulmonary atresia  [Q22.0]
G.add_edge("no right ventricular outflow cyanosis", "pulmonary atresia", weight=0.75)

# pulmonary capillaritis  [J84.89]
G.add_edge("pulmonary capillaritis hemorrhage", "pulmonary capillaritis", weight=0.9)
G.add_edge("diffuse alveolar hemorrhage capillaritis ANCA", "pulmonary capillaritis", weight=0.75)

# pulmonary edema  [J81.0]
G.add_edge("flash pulmonary edema frothy pink sputum", "pulmonary edema", weight=0.75)

# pulmonary embolism acute  [I26.09]
G.add_edge("blood clot lung breathless tachycardia", "pulmonary embolism acute", weight=0.6)

# pulmonary embolism pregnancy  [O88.2]
G.add_edge("breathlessness pregnancy PE", "pulmonary embolism pregnancy", weight=0.75)

# pulmonary regurgitation  [I37.1]
G.add_edge("Graham Steell murmur", "pulmonary regurgitation", weight=0.75)

# pulmonary regurgitation post-repair TOF  [I37.1]
G.add_edge("post-TOF pulmonary regurgitation", "pulmonary regurgitation post-repair TOF", weight=0.9)
G.add_edge("pulmonary regurgitation after tetralogy repair", "pulmonary regurgitation post-repair TOF", weight=0.75)

# pulmonary stenosis  [I37.0]
G.add_edge("ejection systolic murmur pulmonary area", "pulmonary stenosis", weight=0.6)

# pulmonary veno-occlusive disease  [I28.8]
G.add_edge("pulmonary hypertension venous obstruction edema", "pulmonary veno-occlusive disease", weight=0.75)

# pulpitis  [K04.0]
G.add_edge("severe toothache hot cold", "pulpitis", weight=0.6)

# pyloric stenosis congenital  [Q40.0]
G.add_edge("projectile vomiting male infant 4-6 weeks", "pyloric stenosis congenital", weight=0.75)

# pyloric stenosis hypertrophic  [K31.1]
G.add_edge("projectile vomiting male infant olive mass", "pyloric stenosis hypertrophic", weight=0.75)

# pyoderma gangrenosum  [L88]
G.add_edge("rapidly enlarging painful ulcer IBD", "pyoderma gangrenosum", weight=0.6)

# pyridoxine deficiency  [E53.1]
G.add_edge("peripheral neuropathy seizures B6", "pyridoxine deficiency", weight=0.6)

# pyromania fire-setting  [F63.1]
G.add_edge("compulsive fire setting", "pyromania fire-setting", weight=0.75)

# pyruvate kinase deficiency PK  [D55.2]
G.add_edge("neonatal jaundice hemolysis PK enzyme", "pyruvate kinase deficiency PK", weight=0.75)

# rabies  [A82]
G.add_edge("animal bite fever encephalitis death", "rabies", weight=0.6)

# rabies urban  [A82.0]
G.add_edge("domestic animal rabies", "rabies urban", weight=0.75)

# rapidly progressive glomerulonephritis  [N01.9]
G.add_edge("crescentic glomerulonephritis", "rapidly progressive glomerulonephritis", weight=0.75)
G.add_edge("rapid renal failure with hematuria", "rapidly progressive glomerulonephritis", weight=0.6)

# rat bite fever spirillary  [A25.1]
G.add_edge("Haverhill fever rat bite", "rat bite fever spirillary", weight=0.9)

# rat bite fever streptobacillary  [A25.0]
G.add_edge("Sodoku rat bite fever", "rat bite fever streptobacillary", weight=0.9)

# rat bite fever unspecified  [A25.9]
G.add_edge("rat bite fever NOS", "rat bite fever unspecified", weight=0.9)
G.add_edge("rodent bite fever unspecified", "rat bite fever unspecified", weight=0.75)

# rat-bite fever due to spirillum  [A25.0]
G.add_edge("Spirillum minus rat bite fever", "rat-bite fever due to spirillum", weight=0.75)

# rat-bite fever due to streptobacillus  [A25.1]
G.add_edge("Haverhill fever", "rat-bite fever due to streptobacillus", weight=0.9)
G.add_edge("rat bite fever streptobacillus", "rat-bite fever due to streptobacillus", weight=0.75)

# reactive attachment disorder  [F94.1]
G.add_edge("inhibited disinhibited attachment disorder", "reactive attachment disorder", weight=0.6)

# reactive hypoglycemia  [E16.0]
G.add_edge("sugar crash after meal", "reactive hypoglycemia", weight=0.6)

# rectal bleeding  [K92.1]
G.add_edge("hematochezia", "rectal bleeding", weight=0.75)

# rectocele  [N81.6]
G.add_edge("bowel prolapse through vagina", "rectocele", weight=0.6)

# recurrent priapism stuttering  [N48.39]
G.add_edge("stuttering priapism recurrent", "recurrent priapism stuttering", weight=0.9)

# reflux nephropathy focal scar  [N11.0]
G.add_edge("VUR scar cortical dimple childhood", "reflux nephropathy focal scar", weight=0.75)

# reinke edema larynx  [J38.4]
G.add_edge("Reinke edema polypoid", "reinke edema larynx", weight=0.9)
G.add_edge("smoker voice low pitch vocal cord edema", "reinke edema larynx", weight=0.75)

# relapsing fever louse-borne  [A68.0]
G.add_edge("louse-borne relapsing fever", "relapsing fever louse-borne", weight=0.9)
G.add_edge("epidemic relapsing fever", "relapsing fever louse-borne", weight=0.6)

# relapsing fever tick-borne  [A68.1]
G.add_edge("tick-borne relapsing fever", "relapsing fever tick-borne", weight=0.9)
G.add_edge("endemic relapsing fever", "relapsing fever tick-borne", weight=0.75)

# relapsing polychondritis  [M94.1]
G.add_edge("saddle nose ear cartilage inflammation trachea", "relapsing polychondritis", weight=0.75)

# renal artery stenosis  [I70.1]
G.add_edge("renovascular hypertension flash pulmonary edema", "renal artery stenosis", weight=0.75)

# renal artery stenosis ARAS  [I70.1]
G.add_edge("atherosclerotic renal artery stenosis", "renal artery stenosis ARAS", weight=0.9)
G.add_edge("hypertension flash edema atherosclerotic renal", "renal artery stenosis ARAS", weight=0.75)

# renal artery stenosis FMD  [I77.3]
G.add_edge("young woman hypertension string of beads FMD", "renal artery stenosis FMD", weight=0.75)

# renovascular hypertension  [I15.0]
G.add_edge("renal artery stenosis hypertension", "renovascular hypertension", weight=0.75)

# resistant hypertension on 3 drugs  [I10]
G.add_edge("resistant hypertension", "resistant hypertension on 3 drugs", weight=0.9)

# respiratory tuberculosis  [A15]
G.add_edge("chronic cough blood sputum", "respiratory tuberculosis", weight=0.6)
G.add_edge("night sweats weight loss cough", "respiratory tuberculosis", weight=0.6)

# restrictive cardiomyopathy  [I42.5]
G.add_edge("stiff heart diastolic failure", "restrictive cardiomyopathy", weight=0.75)

# retinal detachment rhegmatogenous  [H33.0]
G.add_edge("flashes floaters curtain vision", "retinal detachment rhegmatogenous", weight=0.75)

# retinal migraine  [G43.819]
G.add_edge("monocular visual loss migraine", "retinal migraine", weight=0.75)

# retinitis pigmentosa  [H35.52]
G.add_edge("night blindness tunnel vision bone spicules", "retinitis pigmentosa", weight=0.6)

# retropharyngeal abscess  [J39.0]
G.add_edge("neck stiffness drooling posterior pharyngeal bulge", "retropharyngeal abscess", weight=0.75)

# reversible cerebral vasoconstriction RCVS  [I67.841]
G.add_edge("thunderclap headache vasospasm recurrent", "reversible cerebral vasoconstriction RCVS", weight=0.75)

# rhabdomyolysis  [M62.82]
G.add_edge("CK very high muscle pain cola urine", "rhabdomyolysis", weight=0.6)

# rheumatic aortic regurgitation  [I06.1]
G.add_edge("early diastolic murmur aortic incompetence", "rheumatic aortic regurgitation", weight=0.75)

# rheumatic aortic stenosis  [I06.0]
G.add_edge("ejection systolic murmur aortic", "rheumatic aortic stenosis", weight=0.75)

# rheumatic fever with carditis  [I01.1]
G.add_edge("rheumatic carditis", "rheumatic fever with carditis", weight=0.9)
G.add_edge("heart involvement rheumatic fever", "rheumatic fever with carditis", weight=0.75)

# rheumatic mitral regurgitation  [I05.1]
G.add_edge("pansystolic murmur apex MR", "rheumatic mitral regurgitation", weight=0.75)

# rheumatic mitral stenosis  [I05.0]
G.add_edge("mid-diastolic murmur opening snap MS", "rheumatic mitral stenosis", weight=0.75)

# rheumatoid arthritis seropositive  [M05.9]
G.add_edge("symmetric small joint morning stiffness RF CCP", "rheumatoid arthritis seropositive", weight=0.6)

# rhinocerebral mucormycosis  [B46.1]
G.add_edge("Mucor nose brain diabetic", "rhinocerebral mucormycosis", weight=0.75)

# rib fracture  [S22.3]
G.add_edge("chest pain breathing after trauma", "rib fracture", weight=0.75)

# rickettsialpox  [A79.1]
G.add_edge("vesicular rash eschar mite", "rickettsialpox", weight=0.6)

# roseola infantum  [B08.20]
G.add_edge("HHV-6 fever then rash baby", "roseola infantum", weight=0.6)
G.add_edge("high fever 3 days then rash infant", "roseola infantum", weight=0.6)

# rotator cuff syndrome  [M75.1]
G.add_edge("shoulder pain arc impingement", "rotator cuff syndrome", weight=0.75)

# rotator cuff tear  [M75.10]
G.add_edge("shoulder weakness cannot abduct", "rotator cuff tear", weight=0.75)

# rotator cuff tear traumatic  [S46.0]
G.add_edge("traumatic rotator cuff tear", "rotator cuff tear traumatic", weight=0.9)
G.add_edge("shoulder weakness after acute injury", "rotator cuff tear traumatic", weight=0.75)

# rotaviral enteritis  [A08.0]
G.add_edge("rotavirus diarrhea infant", "rotaviral enteritis", weight=0.75)
G.add_edge("watery diarrhea young child rotavirus", "rotaviral enteritis", weight=0.6)

# rubella with thrombocytopenic purpura  [B06.89]
G.add_edge("German measles bleeding", "rubella with thrombocytopenic purpura", weight=0.75)

# rubella without complication  [B06.9]
G.add_edge("fine pink rash lymph nodes postauricular", "rubella without complication", weight=0.6)

# rubeola measles  [B05.9]
G.add_edge("Koplik spots rash fever cough coryza", "rubeola measles", weight=0.6)

# rumination disorder  [F98.21]
G.add_edge("regurgitation re-chewing food", "rumination disorder", weight=0.75)

# sacroiliac joint dysfunction  [M53.3]
G.add_edge("posterior pelvis pain SI joint", "sacroiliac joint dysfunction", weight=0.75)

# salmonella arthritis  [A02.23]
G.add_edge("salmonella joint pain", "salmonella arthritis", weight=0.75)

# salmonella enteritis  [A02.0]
G.add_edge("salmonella diarrhea", "salmonella enteritis", weight=0.75)
G.add_edge("Salmonella enteritidis diarrhea", "salmonella enteritis", weight=0.6)

# sarcoid lung  [D86.0]
G.add_edge("bilateral hilar lymphadenopathy interstitial", "sarcoid lung", weight=0.75)

# sarcoidosis  [D86.9]
G.add_edge("bilateral hilar lymphadenopathy uveitis sarcoid", "sarcoidosis", weight=0.6)
G.add_edge("erythema nodosum sarcoid", "sarcoidosis", weight=0.6)

# sarcoidosis lymph nodes  [D86.1]
G.add_edge("lymph node sarcoidosis", "sarcoidosis lymph nodes", weight=0.9)
G.add_edge("mediastinal lymph nodes sarcoid", "sarcoidosis lymph nodes", weight=0.75)

# scabies  [B86]
G.add_edge("intensely itchy skin worse night burrows", "scabies", weight=0.6)
G.add_edge("interdigital itching worse at night", "scabies", weight=0.6)

# scaphoid fracture  [S62.0]
G.add_edge("anatomical snuffbox tenderness after fall", "scaphoid fracture", weight=0.75)

# scarlet fever  [A38]
G.add_edge("sandpaper rash strep throat", "scarlet fever", weight=0.6)

# scarlet fever uncomplicated  [A38.9]
G.add_edge("scarlet fever no complication", "scarlet fever uncomplicated", weight=0.9)

# scarlet fever with myocarditis  [A38.1]
G.add_edge("scarlet fever heart", "scarlet fever with myocarditis", weight=0.9)

# scarlet fever with other complications  [A38.8]
G.add_edge("scarlet fever complication", "scarlet fever with other complications", weight=0.9)

# scarlet fever with otitis media  [A38.0]
G.add_edge("scarlet fever ear infection", "scarlet fever with otitis media", weight=0.9)

# schistosomiasis cercarial dermatitis  [B65.3]
G.add_edge("swimmer itch cercarial", "schistosomiasis cercarial dermatitis", weight=0.9)

# schistosomiasis haematobium urinary  [B65.0]
G.add_edge("urinary schistosomiasis hematuria", "schistosomiasis haematobium urinary", weight=0.9)

# schistosomiasis mansoni intestinal  [B65.1]
G.add_edge("Schistosoma mansoni hepatic", "schistosomiasis mansoni intestinal", weight=0.75)

# schizoaffective disorder depressive  [F25.1]
G.add_edge("schizoaffective depressive", "schizoaffective disorder depressive", weight=0.9)

# schizophrenia catatonic  [F20.2]
G.add_edge("motor immobility mutism catatonia", "schizophrenia catatonic", weight=0.6)

# schizophrenia paranoid type  [F20.0]
G.add_edge("auditory hallucinations paranoid delusions", "schizophrenia paranoid type", weight=0.75)

# schizophrenia unspecified  [F20.9]
G.add_edge("hearing voices delusions paranoia", "schizophrenia unspecified", weight=0.6)

# schwannoma benign acoustic  [D33.3]
G.add_edge("acoustic neuroma schwannoma", "schwannoma benign acoustic", weight=0.9)

# sciatica  [M54.4]
G.add_edge("sciatic nerve pain", "sciatica", weight=0.75)
G.add_edge("buttock leg pain below knee L4 L5 S1", "sciatica", weight=0.6)

# scleredema diabeticorum  [L90.5]
G.add_edge("scleredema diabeticorum Buschke", "scleredema diabeticorum", weight=0.9)

# scleritis  [H15.0]
G.add_edge("severe eye pain red sclera rheumatoid", "scleritis", weight=0.75)

# scrub typhus  [A75.3]
G.add_edge("tsutsugamushi fever", "scrub typhus", weight=0.75)
G.add_edge("mite bite eschar fever Asia", "scrub typhus", weight=0.6)

# scrub typhus tsutsugamushi  [A75.3]
G.add_edge("tsutsugamushi fever scrub typhus", "scrub typhus tsutsugamushi", weight=0.9)

# scurvy  [E54]
G.add_edge("bleeding gums corkscrew hairs perifollicular", "scurvy", weight=0.6)

# seasonal affective disorder  [F33.9]
G.add_edge("seasonal depression", "seasonal affective disorder", weight=0.9)
G.add_edge("winter depression light therapy", "seasonal affective disorder", weight=0.6)

# seasonal bipolar pattern  [F31.81]
G.add_edge("winter depression summer hypomania bipolar", "seasonal bipolar pattern", weight=0.75)

# seasonal major depression SAD  [F33.9]
G.add_edge("winter depression light therapy melatonin", "seasonal major depression SAD", weight=0.75)

# secondary hypertension  [I15.9]
G.add_edge("hypertension cause identified", "secondary hypertension", weight=0.75)

# secondary liver metastasis  [C78.7]
G.add_edge("hepatic metastases liver secondary", "secondary liver metastasis", weight=0.9)

# secondary lymphedema  [I97.2]
G.add_edge("post-mastectomy arm swelling lymphedema", "secondary lymphedema", weight=0.75)

# secondary parkinsonism drug induced  [G21.11]
G.add_edge("antipsychotic extrapyramidal", "secondary parkinsonism drug induced", weight=0.75)

# secondary syphilis bone  [A51.46]
G.add_edge("syphilitic periostitis secondary", "secondary syphilis bone", weight=0.9)

# secondary syphilis encephalitis  [A51.41]
G.add_edge("early syphilitic encephalitis", "secondary syphilis encephalitis", weight=0.9)

# secondary syphilis lymphadenopathy  [A51.49]
G.add_edge("syphilis lymph nodes secondary", "secondary syphilis lymphadenopathy", weight=0.9)
G.add_edge("widespread lymphadenopathy syphilis", "secondary syphilis lymphadenopathy", weight=0.75)

# secondary syphilis meningitis  [A51.41]
G.add_edge("secondary syphilitic meningitis", "secondary syphilis meningitis", weight=0.9)

# secondary syphilis of skin  [A51.31]
G.add_edge("secondary syphilitic skin", "secondary syphilis of skin", weight=0.9)
G.add_edge("syphilitic rash secondary", "secondary syphilis of skin", weight=0.75)

# secondary syphilis skin mucous membranes  [A51.31]
G.add_edge("secondary syphilis rash", "secondary syphilis skin mucous membranes", weight=0.9)
G.add_edge("palm sole rash syphilis", "secondary syphilis skin mucous membranes", weight=0.75)

# sedative hypnotic withdrawal  [F13.239]
G.add_edge("hypnotic benzodiazepine withdrawal seizure", "sedative hypnotic withdrawal", weight=0.75)

# seizure non-epileptic PNES  [F44.5]
G.add_edge("PNES psychogenic non-epileptic", "seizure non-epileptic PNES", weight=0.9)
G.add_edge("functional seizures psychogenic episodes", "seizure non-epileptic PNES", weight=0.75)

# selective mutism anxiety based  [F94.0]
G.add_edge("selective mutism anxiety", "selective mutism anxiety based", weight=0.9)
G.add_edge("situational mutism not speaking school", "selective mutism anxiety based", weight=0.75)

# semantic dementia primary progressive aphasia  [G31.09]
G.add_edge("semantic dementia svPPA", "semantic dementia primary progressive aphasia", weight=0.9)

# seminoma testis  [C62.9]
G.add_edge("testicular germ cell tumor", "seminoma testis", weight=0.75)
G.add_edge("painless hard testis", "seminoma testis", weight=0.6)

# sensorineural hearing loss noise induced  [H83.3]
G.add_edge("acoustic trauma chronic noise exposure", "sensorineural hearing loss noise induced", weight=0.75)

# sensorineural hearing loss sudden  [H91.2]
G.add_edge("sudden hearing loss idiopathic steroids", "sensorineural hearing loss sudden", weight=0.75)

# separation anxiety adult  [F40.00]
G.add_edge("adult separation anxiety disorder", "separation anxiety adult", weight=0.9)

# separation anxiety disorder  [F93.0]
G.add_edge("separation anxiety", "separation anxiety disorder", weight=0.9)

# sepsis Anaerobes  [A41.4]
G.add_edge("Clostridium Bacteroides septicemia", "sepsis Anaerobes", weight=0.75)

# sepsis E coli  [A41.51]
G.add_edge("E coli septicemia", "sepsis E coli", weight=0.9)

# sepsis Pseudomonas  [A41.52]
G.add_edge("Pseudomonas septicemia", "sepsis Pseudomonas", weight=0.9)

# sepsis unspecified organism  [A41.9]
G.add_edge("septicemia", "sepsis unspecified organism", weight=0.6)

# sepsis unspecified organism other  [A41.89]
G.add_edge("atypical organism septicemia", "sepsis unspecified organism other", weight=0.75)

# septic arthritis  [M00.9]
G.add_edge("hot swollen joint fever elevated WBC", "septic arthritis", weight=0.6)

# septic arthritis staphylococcal  [M00.0]
G.add_edge("staph septic arthritis", "septic arthritis staphylococcal", weight=0.9)

# septicemic plague  [A20.7]
G.add_edge("plague septicemia", "septicemic plague", weight=0.9)

# sequelae of other parasitic diseases  [B94.8]
G.add_edge("post parasitic sequelae", "sequelae of other parasitic diseases", weight=0.9)
G.add_edge("parasitic disease late effects", "sequelae of other parasitic diseases", weight=0.75)

# sequelae of poliomyelitis  [B91]
G.add_edge("late weakness after polio", "sequelae of poliomyelitis", weight=0.6)

# serrated polyposis syndrome  [D12.9]
G.add_edge("serrated polyposis hyperplastic polyps", "serrated polyposis syndrome", weight=0.9)

# serum sickness drug reaction  [T78.1]
G.add_edge("urticaria arthritis fever drug exposure", "serum sickness drug reaction", weight=0.75)

# shigellosis due to shigella dysenteriae  [A03.0]
G.add_edge("bloody diarrhea shiga", "shigellosis due to shigella dysenteriae", weight=0.6)

# shigellosis unspecified  [A03.9]
G.add_edge("bloody diarrhea mucus shigella", "shigellosis unspecified", weight=0.6)

# short bowel syndrome  [K91.2]
G.add_edge("malabsorption after bowel resection", "short bowel syndrome", weight=0.75)

# short bowel syndrome type 1 no colon  [K91.2]
G.add_edge("end jejunostomy short bowel parenteral", "short bowel syndrome type 1 no colon", weight=0.75)

# shoulder dislocation posterior  [S43.0]
G.add_edge("seizure or electric shock shoulder dislocation", "shoulder dislocation posterior", weight=0.75)

# shoulder impingement syndrome  [M75.1]
G.add_edge("painful arc elevation shoulder rotator cuff", "shoulder impingement syndrome", weight=0.75)

# sialadenitis  [K11.2]
G.add_edge("painful swollen salivary gland", "sialadenitis", weight=0.6)

# sialolithiasis  [K11.5]
G.add_edge("pain swelling eating salivary gland", "sialolithiasis", weight=0.6)

# sick sinus syndrome  [I49.5]
G.add_edge("bradycardia-tachycardia syncope", "sick sinus syndrome", weight=0.75)

# silent MI past history  [I25.2]
G.add_edge("previous unrecognized MI asymptomatic", "silent MI past history", weight=0.75)

# sinoatrial node dysfunction  [I49.5]
G.add_edge("sinus node dysfunction bradycardia tachycardia", "sinoatrial node dysfunction", weight=0.6)

# sinus node dysfunction sick sinus  [I49.5]
G.add_edge("sinus bradycardia arrest tachycardia-bradycardia", "sinus node dysfunction sick sinus", weight=0.75)

# sixth nerve palsy  [H49.2]
G.add_edge("horizontal diplopia cannot abduct eye", "sixth nerve palsy", weight=0.75)

# sleep apnea obstructive tonsils adenoids  [J35.3]
G.add_edge("tonsillar adenoid hypertrophy sleep apnea", "sleep apnea obstructive tonsils adenoids", weight=0.9)
G.add_edge("obstructed breathing sleep child tonsils", "sleep apnea obstructive tonsils adenoids", weight=0.75)

# small bowel neuroendocrine tumor NET  [C7A.019]
G.add_edge("small bowel carcinoid NET", "small bowel neuroendocrine tumor NET", weight=0.9)
G.add_edge("ileal carcinoid serotonin flushing diarrhea", "small bowel neuroendocrine tumor NET", weight=0.75)

# small intestinal bacterial overgrowth  [K90.3]
G.add_edge("bloating diarrhea hydrogen breath test", "small intestinal bacterial overgrowth", weight=0.6)

# small lymphocytic lymphoma SLL  [C91.1]
G.add_edge("SLL small lymphocytic", "small lymphocytic lymphoma SLL", weight=0.9)

# smallpox  [B03]
G.add_edge("synchronous vesicular rash fever eradicated", "smallpox", weight=0.6)

# smoldering multiple myeloma  [D47.Z9]
G.add_edge("SMM asymptomatic myeloma no CRAB", "smoldering multiple myeloma", weight=0.75)

# social anxiety disorder  [F40.10]
G.add_edge("social anxiety", "social anxiety disorder", weight=0.75)

# social pragmatic communication disorder  [F80.89]
G.add_edge("pragmatic language difficulty no ASD", "social pragmatic communication disorder", weight=0.75)

# solar urticaria  [L56.3]
G.add_edge("solar urticaria UV induced hives", "solar urticaria", weight=0.9)
G.add_edge("sun light triggered urticaria immediate", "solar urticaria", weight=0.75)

# somatostatinoma  [C25.4]
G.add_edge("pancreatic D cell tumor", "somatostatinoma", weight=0.75)

# spasmodic dysphonia  [J38.3]
G.add_edge("spasmodic dysphonia laryngeal", "spasmodic dysphonia", weight=0.9)
G.add_edge("strained strangled voice adductor dysphonia", "spasmodic dysphonia", weight=0.75)

# specific learning disorder dyscalculia  [F81.2]
G.add_edge("difficulty with numbers calculation", "specific learning disorder dyscalculia", weight=0.6)

# speech sound disorder  [F80.0]
G.add_edge("articulation disorder phonological", "speech sound disorder", weight=0.75)

# spinal cord AVM  [Q28.8]
G.add_edge("spinal vascular malformation hemorrhage", "spinal cord AVM", weight=0.75)

# spinal epidural abscess  [G06.1]
G.add_edge("back pain fever neurological deficit", "spinal epidural abscess", weight=0.75)

# spinal muscular atrophy  [G12.9]
G.add_edge("proximal muscle weakness hypotonia child", "spinal muscular atrophy", weight=0.6)

# spinocerebellar ataxia  [G11.1]
G.add_edge("hereditary ataxia cerebellar", "spinocerebellar ataxia", weight=0.6)

# spontaneous bacterial peritonitis  [K65.2]
G.add_edge("fever encephalopathy cirrhosis ascites", "spontaneous bacterial peritonitis", weight=0.6)

# spontaneous intracranial hypotension SIH  [G97.1]
G.add_edge("spontaneous intracranial hypotension", "spontaneous intracranial hypotension SIH", weight=0.9)
G.add_edge("CSF leak orthostatic headache brain sag", "spontaneous intracranial hypotension SIH", weight=0.75)

# spontaneous pneumothorax  [J93.1]
G.add_edge("sudden pleuritic chest pain tall thin male", "spontaneous pneumothorax", weight=0.75)

# sporadic hyperparathyroidism asymptomatic  [E21.0]
G.add_edge("asymptomatic hyperparathyroidism", "sporadic hyperparathyroidism asymptomatic", weight=0.9)

# spotted fever Rocky Mountain  [A77.0]
G.add_edge("Rickettsia rickettsii tick bite rash", "spotted fever Rocky Mountain", weight=0.6)
G.add_edge("palms soles rash fever tick", "spotted fever Rocky Mountain", weight=0.6)

# spotted fever unspecified  [A77.9]
G.add_edge("spotted fever NOS", "spotted fever unspecified", weight=0.9)
G.add_edge("Rickettsia spotted fever unspecified", "spotted fever unspecified", weight=0.75)

# stable angina pectoris  [I20.9]
G.add_edge("exertional chest pain", "stable angina pectoris", weight=0.75)
G.add_edge("chest pain exercise relieved rest", "stable angina pectoris", weight=0.6)

# status epilepticus convulsive  [G41.0]
G.add_edge("status epilepticus", "status epilepticus convulsive", weight=0.9)
G.add_edge("prolonged seizure", "status epilepticus convulsive", weight=0.75)
G.add_edge("seizure not stopping 5 minutes", "status epilepticus convulsive", weight=0.6)

# status migrainosus  [G43.601]
G.add_edge("migraine lasting more than 72 hours", "status migrainosus", weight=0.75)

# stiff person syndrome SPS  [G25.82]
G.add_edge("stiff person syndrome anti-GAD", "stiff person syndrome SPS", weight=0.9)
G.add_edge("muscle rigidity lumbar lordosis anti-GAD65", "stiff person syndrome SPS", weight=0.75)

# storage pool disease delta granule  [D69.1]
G.add_edge("absent dense granules platelet bleeding", "storage pool disease delta granule", weight=0.75)

# streptococcal sepsis group A  [A40.0]
G.add_edge("Group A streptococcal septicemia", "streptococcal sepsis group A", weight=0.75)

# streptococcal sepsis group B  [A40.1]
G.add_edge("GBS septicemia", "streptococcal sepsis group B", weight=0.75)

# streptococcal sepsis unspecified  [A40.9]
G.add_edge("strep septicemia unspecified", "streptococcal sepsis unspecified", weight=0.75)

# stress urinary incontinence  [N39.3]
G.add_edge("stress incontinence", "stress urinary incontinence", weight=0.9)
G.add_edge("leakage cough sneeze exercise", "stress urinary incontinence", weight=0.75)

# subacute thyroiditis tender  [E06.1]
G.add_edge("viral thyroiditis neck pain ESR", "subacute thyroiditis tender", weight=0.75)

# subarachnoid hemorrhage  [I60.9]
G.add_edge("thunderclap headache worst of life", "subarachnoid hemorrhage", weight=0.6)

# subarachnoid hemorrhage traumatic  [S06.6]
G.add_edge("traumatic SAH", "subarachnoid hemorrhage traumatic", weight=0.9)

# subconjunctival hemorrhage  [H11.3]
G.add_edge("red eye painless bright red patch", "subconjunctival hemorrhage", weight=0.75)

# subcutaneous panniculitis T cell  [C84.9]
G.add_edge("hemophagocytic syndrome SPTCL", "subcutaneous panniculitis T cell", weight=0.75)

# subdural hematoma chronic  [S06.5]
G.add_edge("elderly progressive headache confusion weeks", "subdural hematoma chronic", weight=0.75)

# subglottic stenosis congenital  [Q31.1]
G.add_edge("congenital subglottic stenosis", "subglottic stenosis congenital", weight=0.9)
G.add_edge("stridor neonate narrowed subglottis", "subglottic stenosis congenital", weight=0.75)

# subglottis cancer  [C32.2]
G.add_edge("subglottic carcinoma", "subglottis cancer", weight=0.9)

# substance-induced psychosis  [F19.959]
G.add_edge("substance induced psychotic disorder", "substance-induced psychosis", weight=0.75)

# sudden hearing loss with vertigo Lermoyez  [H91.2]
G.add_edge("tinnitus pressure then vertigo hearing improves", "sudden hearing loss with vertigo Lermoyez", weight=0.75)

# sudden sensorineural hearing loss  [H91.2]
G.add_edge("sudden deafness", "sudden sensorineural hearing loss", weight=0.75)
G.add_edge("unilateral sudden hearing loss", "sudden sensorineural hearing loss", weight=0.6)

# sunburn first degree  [L55.0]
G.add_edge("solar erythema", "sunburn first degree", weight=0.75)
G.add_edge("red painful skin after UV", "sunburn first degree", weight=0.6)

# superior canal dehiscence Lucas-Critchley  [H83.09]
G.add_edge("Tullio phenomenon sound induced vertigo", "superior canal dehiscence Lucas-Critchley", weight=0.75)

# superior sulcus Pancoast tumor  [C34.10]
G.add_edge("apical lung cancer Horner syndrome arm pain", "superior sulcus Pancoast tumor", weight=0.75)

# superior vena cava syndrome  [I87.1]
G.add_edge("facial neck arm swelling mediastinal obstruction", "superior vena cava syndrome", weight=0.75)

# supraglottis cancer  [C32.1]
G.add_edge("supraglottic carcinoma", "supraglottis cancer", weight=0.9)
G.add_edge("epiglottis aryepiglottic fold cancer", "supraglottis cancer", weight=0.75)

# sylvatic rabies  [A82.1]
G.add_edge("sylvatic rabies wildlife", "sylvatic rabies", weight=0.6)

# sylvatic rabies wild  [A82.1]
G.add_edge("sylvatic bat wildlife rabies", "sylvatic rabies wild", weight=0.9)

# sympathetic ophthalmia  [H44.131]
G.add_edge("sympathetic uveitis bilateral", "sympathetic ophthalmia", weight=0.9)

# symphysis pubis diastasis  [O26.71]
G.add_edge("pelvic girdle pain separation pubic symphysis", "symphysis pubis diastasis", weight=0.75)

# synthetic cannabinoid psychosis  [F12.959]
G.add_edge("K2 spice synthetic marijuana psychosis", "synthetic cannabinoid psychosis", weight=0.75)

# syphilitic aortic aneurysm  [A52.01]
G.add_edge("syphilitic aneurysm aorta", "syphilitic aortic aneurysm", weight=0.9)
G.add_edge("Treponema aortic aneurysm", "syphilitic aortic aneurysm", weight=0.75)

# syphilitic aortic insufficiency  [A52.03]
G.add_edge("syphilitic aortic regurgitation", "syphilitic aortic insufficiency", weight=0.9)
G.add_edge("Treponema aortic incompetence", "syphilitic aortic insufficiency", weight=0.75)

# syphilitic bursitis  [A52.78]
G.add_edge("syphilitic bursa joint", "syphilitic bursitis", weight=0.9)

# syphilitic chorioretinitis  [A52.71]
G.add_edge("syphilitic retina", "syphilitic chorioretinitis", weight=0.9)

# syphilitic dementia  [A52.17]
G.add_edge("general paresis of insane", "syphilitic dementia", weight=0.9)

# syphilitic endocarditis  [A52.03]
G.add_edge("syphilitic heart valve", "syphilitic endocarditis", weight=0.9)

# syphilitic episcleritis  [A52.71]
G.add_edge("syphilitic episclera", "syphilitic episcleritis", weight=0.9)

# syphilitic hepatitis  [A52.74]
G.add_edge("hepatic syphilis", "syphilitic hepatitis", weight=0.9)

# syphilitic meningitis  [A52.13]
G.add_edge("syphilitic meningitis late", "syphilitic meningitis", weight=0.9)

# syphilitic optic atrophy  [A52.15]
G.add_edge("Treponema optic nerve", "syphilitic optic atrophy", weight=0.75)

# syphilitic parkinsonism  [A52.17]
G.add_edge("syphilitic movement disorder", "syphilitic parkinsonism", weight=0.75)

# syphilitic peritonitis  [A52.74]
G.add_edge("syphilitic peritoneum", "syphilitic peritonitis", weight=0.9)

# syphilitic uveitis  [A52.71]
G.add_edge("interstitial keratitis syphilitic", "syphilitic uveitis", weight=0.9)

# systemic lupus erythematosus  [M32.9]
G.add_edge("butterfly rash joints kidney ANA", "systemic lupus erythematosus", weight=0.6)

# tabes dorsalis  [A52.11]
G.add_edge("locomotor ataxia syphilis", "tabes dorsalis", weight=0.75)
G.add_edge("lightning pains Argyll Robertson pupil", "tabes dorsalis", weight=0.6)

# tabes dorsalis locomotor ataxia  [A52.11]
G.add_edge("locomotor ataxia syphilis", "tabes dorsalis locomotor ataxia", weight=0.9)
G.add_edge("dorsal column syphilis lightning pain", "tabes dorsalis locomotor ataxia", weight=0.75)

# tachy-brady syndrome  [I49.5]
G.add_edge("alternating tachycardia bradycardia SSS", "tachy-brady syndrome", weight=0.75)

# tachycardia induced cardiomyopathy  [I42.9]
G.add_edge("tachycardia induced cardiomyopathy TIC", "tachycardia induced cardiomyopathy", weight=0.9)

# taeniasis  [B68]
G.add_edge("segments in stool beef pork tapeworm", "taeniasis", weight=0.6)

# tardive dyskinesia  [G24.01]
G.add_edge("lip smacking choreoathetoid antipsychotic", "tardive dyskinesia", weight=0.6)

# tension pneumothorax  [J93.0]
G.add_edge("tracheal deviation hypotension absent breath sounds", "tension pneumothorax", weight=0.75)

# tension-type headache chronic  [G44.229]
G.add_edge("chronic tension headache", "tension-type headache chronic", weight=0.9)
G.add_edge("daily tension headache bilateral", "tension-type headache chronic", weight=0.75)

# tension-type headache episodic  [G44.209]
G.add_edge("tension headache episodic", "tension-type headache episodic", weight=0.9)

# tertiary syphilis cardiovascular  [A52.0]
G.add_edge("aortic syphilis", "tertiary syphilis cardiovascular", weight=0.75)
G.add_edge("syphilitic aortitis aneurysm", "tertiary syphilis cardiovascular", weight=0.6)

# testicular choriocarcinoma  [C62.90]
G.add_edge("testicular germ cell choriocarcinoma", "testicular choriocarcinoma", weight=0.75)

# testicular embryonal carcinoma  [C62.90]
G.add_edge("aggressive testicular germ cell", "testicular embryonal carcinoma", weight=0.75)

# testicular intraepithelial neoplasia GCNIS  [D07.69]
G.add_edge("testicular pre-invasive germ cell", "testicular intraepithelial neoplasia GCNIS", weight=0.75)

# testicular pure seminoma  [C62.90]
G.add_edge("testicular seminoma AFP normal", "testicular pure seminoma", weight=0.9)

# testicular teratoma mature  [C62.90]
G.add_edge("testicular teratoma", "testicular teratoma mature", weight=0.75)

# tetanus unspecified  [A35]
G.add_edge("trismus muscle rigidity after wound", "tetanus unspecified", weight=0.6)

# tetrasomy 18p  [Q92.8]
G.add_edge("intellectual disability seizures 18p isochromosome", "tetrasomy 18p", weight=0.75)

# thalassemia minor  [D56.3]
G.add_edge("mild microcytic anemia Mediterranean", "thalassemia minor", weight=0.6)

# thiamine deficiency Wernicke  [E51.2]
G.add_edge("confusion ataxia ophthalmoplegia alcohol", "thiamine deficiency Wernicke", weight=0.6)

# thin basement membrane disease  [N02.8]
G.add_edge("benign familial hematuria", "thin basement membrane disease", weight=0.75)

# third nerve palsy complete  [H49.0]
G.add_edge("ptosis dilated pupil down and out", "third nerve palsy complete", weight=0.75)

# thoracic aortic aneurysm  [I71.2]
G.add_edge("mediastinal widening aortic", "thoracic aortic aneurysm", weight=0.6)

# thoracic outlet syndrome  [G54.0]
G.add_edge("arm pain numbness neck rib compression", "thoracic outlet syndrome", weight=0.6)

# threatened abortion  [O20.0]
G.add_edge("bleeding closed cervix viable pregnancy", "threatened abortion", weight=0.75)

# thrombotic thrombocytopenic purpura  [M31.1]
G.add_edge("pentad fever neuro renal microangiopathic", "thrombotic thrombocytopenic purpura", weight=0.6)

# thyroglossal duct cyst  [Q89.2]
G.add_edge("midline neck cyst moves swallowing tongue", "thyroglossal duct cyst", weight=0.75)

# thyroid Hurthle cell adenoma  [D34]
G.add_edge("oncocytic thyroid adenoma", "thyroid Hurthle cell adenoma", weight=0.75)

# thyroiditis silent  [E06.3]
G.add_edge("lymphocytic thyroiditis", "thyroiditis silent", weight=0.75)

# thyroiditis subacute  [E06.1]
G.add_edge("painful thyroid after viral", "thyroiditis subacute", weight=0.6)

# thyrotoxic crisis  [E05.5]
G.add_edge("high fever rapid pulse hyperthyroid", "thyrotoxic crisis", weight=0.6)

# tick borne encephalitis Central European  [A84.0]
G.add_edge("Flavivirus tick encephalitis", "tick borne encephalitis Central European", weight=0.75)

# tick borne encephalitis unspecified  [A84.9]
G.add_edge("tick encephalitis unspecified", "tick borne encephalitis unspecified", weight=0.75)

# tick borne hemorrhagic fever other  [A93.8]
G.add_edge("other tick hemorrhagic fever", "tick borne hemorrhagic fever other", weight=0.9)
G.add_edge("unusual tick VHF", "tick borne hemorrhagic fever other", weight=0.75)

# tick-borne viral encephalitis  [A84]
G.add_edge("tick-borne encephalitis", "tick-borne viral encephalitis", weight=0.9)
G.add_edge("European tick-borne encephalitis", "tick-borne viral encephalitis", weight=0.6)

# tilted disc syndrome  [H47.09]
G.add_edge("oblique optic disc myopic inferior coloboma", "tilted disc syndrome", weight=0.75)

# tinea capitis  [B35.0]
G.add_edge("fungal scalp infection hair loss patches", "tinea capitis", weight=0.6)

# tinea capitis scalp  [B35.0]
G.add_edge("dermatophyte scalp hair loss", "tinea capitis scalp", weight=0.75)

# tinea cruris  [B35.6]
G.add_edge("jock itch", "tinea cruris", weight=0.9)
G.add_edge("itchy rash groin fungal", "tinea cruris", weight=0.6)

# tinea cruris groin  [B35.6]
G.add_edge("jock itch groin tinea", "tinea cruris groin", weight=0.9)

# tinea pedis athletes foot  [B35.3]
G.add_edge("itchy scaling skin between toes", "tinea pedis athletes foot", weight=0.6)

# tinnitus  [H93.1]
G.add_edge("ringing ears", "tinnitus", weight=0.75)

# torsion of testis  [N44.0]
G.add_edge("testicular torsion", "torsion of testis", weight=0.9)
G.add_edge("sudden severe scrotal pain absent cremasteric", "torsion of testis", weight=0.75)

# toxic megacolon  [K59.31]
G.add_edge("dilated colon fever IBD", "toxic megacolon", weight=0.75)

# toxic shock syndrome  [A48.3]
G.add_edge("tampon fever rash organ failure", "toxic shock syndrome", weight=0.6)
G.add_edge("rapid onset fever rash hypotension", "toxic shock syndrome", weight=0.6)

# tracheal stenosis post-intubation  [J95.5]
G.add_edge("post-intubation tracheal stenosis", "tracheal stenosis post-intubation", weight=0.9)
G.add_edge("subglottic stenosis after prolonged intubation", "tracheal stenosis post-intubation", weight=0.75)

# tracheobronchial TB airway  [A15.5]
G.add_edge("tracheobronchial tuberculosis", "tracheobronchial TB airway", weight=0.9)

# tracheobronchitis acute  [J06.9]
G.add_edge("acute tracheobronchitis", "tracheobronchitis acute", weight=0.9)
G.add_edge("cough both trachea bronchi", "tracheobronchitis acute", weight=0.75)

# tracheobronchomalacia acquired  [J98.09]
G.add_edge("acquired tracheobronchomalacia", "tracheobronchomalacia acquired", weight=0.9)
G.add_edge("dynamic tracheal collapse adults COPD", "tracheobronchomalacia acquired", weight=0.75)

# tracheomalacia  [Q32.0]
G.add_edge("dynamic tracheal collapse expiration", "tracheomalacia", weight=0.75)

# trachoma  [A71]
G.add_edge("blindness trachoma Africa", "trachoma", weight=0.6)

# traction alopecia  [L66.3]
G.add_edge("hair loss from tight hairstyles", "traction alopecia", weight=0.75)

# transcobalamin II deficiency  [D51.9]
G.add_edge("megaloblastic anemia immunodeficiency B12 transport", "transcobalamin II deficiency", weight=0.75)

# transient global amnesia  [G45.4]
G.add_edge("sudden memory loss hours resolves", "transient global amnesia", weight=0.6)

# transient neonatal pustulosis  [L08.0]
G.add_edge("neonatal skin rash self-limiting benign", "transient neonatal pustulosis", weight=0.75)

# transposition of great arteries  [Q20.3]
G.add_edge("cyanosis birth egg on side boot shaped heart", "transposition of great arteries", weight=0.6)

# transverse myelitis  [G37.3]
G.add_edge("bilateral limb weakness bladder spinal", "transverse myelitis", weight=0.75)

# traumatic encephalopathy CTE  [S09.90]
G.add_edge("CTE chronic traumatic encephalopathy", "traumatic encephalopathy CTE", weight=0.9)

# treatment resistant depression TRD  [F32.9]
G.add_edge("TRD treatment resistant depression", "treatment resistant depression TRD", weight=0.9)
G.add_edge("refractory depression multiple antidepressant fail", "treatment resistant depression TRD", weight=0.75)

# trichinosis  [B75]
G.add_edge("undercooked pork muscle pain periorbital edema", "trichinosis", weight=0.6)

# trichinosis muscle periorbital  [B75]
G.add_edge("trichinosis myositis periorbital edema", "trichinosis muscle periorbital", weight=0.9)

# trichotillomania  [F63.3]
G.add_edge("compulsive hair pulling alopecia", "trichotillomania", weight=0.6)

# trichotillomania hair pulling OCD  [F63.3]
G.add_edge("trichotillomania compulsive hair pulling", "trichotillomania hair pulling OCD", weight=0.9)

# trichuriasis whipworm  [B79]
G.add_edge("large bowel infection whipworm diarrhea", "trichuriasis whipworm", weight=0.6)

# tricuspid regurgitation  [I36.1]
G.add_edge("pansystolic murmur tricuspid area JVP", "tricuspid regurgitation", weight=0.6)

# tricuspid stenosis  [I36.0]
G.add_edge("diastolic murmur tricuspid area", "tricuspid stenosis", weight=0.75)

# trigeminal neuralgia  [G50.0]
G.add_edge("tic douloureux", "trigeminal neuralgia", weight=0.75)
G.add_edge("electric shock face pain trigger", "trigeminal neuralgia", weight=0.6)

# tuberculosis of digestive organs  [A18.84]
G.add_edge("hepatic TB", "tuberculosis of digestive organs", weight=0.9)

# tuberculosis of intrathoracic lymph nodes  [A15.4]
G.add_edge("hilar lymph node TB", "tuberculosis of intrathoracic lymph nodes", weight=0.9)
G.add_edge("TB lymph nodes chest", "tuberculosis of intrathoracic lymph nodes", weight=0.6)

# tuberculosis of larynx trachea bronchus  [A15.5]
G.add_edge("hoarse voice TB", "tuberculosis of larynx trachea bronchus", weight=0.6)

# tuberculosis of peripheral lymph nodes  [A18.2]
G.add_edge("neck lymph node TB", "tuberculosis of peripheral lymph nodes", weight=0.6)

# tuberculosis other digestive organs  [A18.39]
G.add_edge("hepatic splenic tuberculosis", "tuberculosis other digestive organs", weight=0.75)

# tuberous sclerosis epilepsy  [Q85.1]
G.add_edge("cortical tubers mTOR epilepsy", "tuberous sclerosis epilepsy", weight=0.75)

# tularemia  [A21]
G.add_edge("rabbit fever", "tularemia", weight=0.9)
G.add_edge("ulcer lymph node rabbit contact", "tularemia", weight=0.6)

# tularemia unspecified  [A21.9]
G.add_edge("rabbit fever unspecified", "tularemia unspecified", weight=0.75)

# tumid lupus  [L93.2]
G.add_edge("urticarial induration no scarring lupus", "tumid lupus", weight=0.75)

# tympanic membrane perforation  [H72.9]
G.add_edge("hearing loss after ear infection", "tympanic membrane perforation", weight=0.6)

# type 1 diabetes Charcot joint  [E10.610]
G.add_edge("diabetic Charcot arthropathy type 1", "type 1 diabetes Charcot joint", weight=0.9)

# type 1 diabetes foot ulcer neuropathic  [E10.621]
G.add_edge("T1DM neuropathic foot ulcer", "type 1 diabetes foot ulcer neuropathic", weight=0.9)
G.add_edge("diabetic neuropathic ulcer type 1", "type 1 diabetes foot ulcer neuropathic", weight=0.75)

# type 1 diabetes hyperosmolar  [E10.01]
G.add_edge("type 1 diabetic hyperosmolar state", "type 1 diabetes hyperosmolar", weight=0.75)

# type 1 diabetes proliferative retinopathy  [E10.351]
G.add_edge("proliferative diabetic retinopathy type 1", "type 1 diabetes proliferative retinopathy", weight=0.75)

# type 1 diabetes skin ulcer  [E10.622]
G.add_edge("T1DM skin ulcer lower limb", "type 1 diabetes skin ulcer", weight=0.9)
G.add_edge("type 1 diabetes lower limb ulcer", "type 1 diabetes skin ulcer", weight=0.75)

# type 1 diabetes with ketoacidosis  [E10.1]
G.add_edge("diabetic ketoacidosis type 1", "type 1 diabetes with ketoacidosis", weight=0.75)
G.add_edge("fruity breath rapid breathing type 1 diabetes", "type 1 diabetes with ketoacidosis", weight=0.6)

# type 1 diabetes with nephropathy  [E10.21]
G.add_edge("diabetic nephropathy type 1", "type 1 diabetes with nephropathy", weight=0.9)

# type 1 diabetes with neuropathy  [E10.40]
G.add_edge("diabetic neuropathy type 1", "type 1 diabetes with neuropathy", weight=0.9)

# type 1 diabetes with retinopathy  [E10.31]
G.add_edge("diabetic retinopathy type 1", "type 1 diabetes with retinopathy", weight=0.9)

# type 2 diabetes CKD stage 2  [E11.22]
G.add_edge("diabetic nephropathy stage 2", "type 2 diabetes CKD stage 2", weight=0.75)

# type 2 diabetes CKD stage 3a  [E11.2231]
G.add_edge("diabetic nephropathy 3a", "type 2 diabetes CKD stage 3a", weight=0.75)

# type 2 diabetes CKD stage 3b  [E11.2232]
G.add_edge("diabetic nephropathy 3b", "type 2 diabetes CKD stage 3b", weight=0.75)

# type 2 diabetes CKD stage 4  [E11.2241]
G.add_edge("diabetic nephropathy stage 4", "type 2 diabetes CKD stage 4", weight=0.75)

# type 2 diabetes CKD stage 5  [E11.2251]
G.add_edge("end stage diabetic nephropathy", "type 2 diabetes CKD stage 5", weight=0.75)

# type 2 diabetes DKA without coma  [E11.10]
G.add_edge("diabetic ketoacidosis type 2 without coma", "type 2 diabetes DKA without coma", weight=0.75)

# type 2 diabetes amputation foot  [E11.621]
G.add_edge("diabetic foot amputation wound", "type 2 diabetes amputation foot", weight=0.75)

# type 2 diabetes chronic limb ischemia  [E11.52]
G.add_edge("diabetic peripheral artery disease", "type 2 diabetes chronic limb ischemia", weight=0.75)

# type 2 diabetes gastroparesis  [E11.43]
G.add_edge("diabetic gastroparesis T2DM", "type 2 diabetes gastroparesis", weight=0.9)

# type 2 diabetes macular edema bilateral  [E11.311]
G.add_edge("bilateral diabetic macular edema", "type 2 diabetes macular edema bilateral", weight=0.75)

# type 2 diabetes mononeuropathy  [E11.41]
G.add_edge("diabetic single nerve compression", "type 2 diabetes mononeuropathy", weight=0.75)

# type 2 diabetes polyneuropathy  [E11.40]
G.add_edge("diabetic sensory neuropathy", "type 2 diabetes polyneuropathy", weight=0.75)

# type 2 diabetes radiculopathy  [E11.43]
G.add_edge("diabetic lumbar radiculopathy", "type 2 diabetes radiculopathy", weight=0.75)

# type 2 diabetes traction retinal detachment  [E11.354]
G.add_edge("diabetic traction retinal detachment", "type 2 diabetes traction retinal detachment", weight=0.75)

# type 2 diabetes vitreous hemorrhage  [E11.311]
G.add_edge("T2DM vitreous hemorrhage", "type 2 diabetes vitreous hemorrhage", weight=0.9)
G.add_edge("diabetic vitreous bleed", "type 2 diabetes vitreous hemorrhage", weight=0.75)

# type 2 diabetes with CKD stage 3  [E11.22]
G.add_edge("diabetic nephropathy stage 3", "type 2 diabetes with CKD stage 3", weight=0.9)

# type 2 diabetes with autonomic neuropathy  [E11.43]
G.add_edge("diabetic autonomic neuropathy", "type 2 diabetes with autonomic neuropathy", weight=0.9)
G.add_edge("gastroparesis orthostatic hypotension diabetes", "type 2 diabetes with autonomic neuropathy", weight=0.75)

# type 2 diabetes with diabetic foot  [E11.621]
G.add_edge("diabetic foot ulcer", "type 2 diabetes with diabetic foot", weight=0.9)
G.add_edge("non-healing foot ulcer diabetes", "type 2 diabetes with diabetic foot", weight=0.75)

# type 2 diabetes with ketoacidosis  [E11.1]
G.add_edge("diabetic ketoacidosis type 2", "type 2 diabetes with ketoacidosis", weight=0.75)

# type 2 diabetes with macular edema  [E11.311]
G.add_edge("diabetic macular edema T2DM", "type 2 diabetes with macular edema", weight=0.9)
G.add_edge("vision loss macular edema diabetes", "type 2 diabetes with macular edema", weight=0.75)

# typhoid arthritis  [A01.04]
G.add_edge("joint pain typhoid", "typhoid arthritis", weight=0.9)
G.add_edge("enteric fever joint complication", "typhoid arthritis", weight=0.6)

# typhoid cardiac complications  [A01.02]
G.add_edge("heart typhoid enteric fever", "typhoid cardiac complications", weight=0.75)

# typhoid fever unspecified  [A01.00]
G.add_edge("typhoid fever", "typhoid fever unspecified", weight=0.9)
G.add_edge("enteric fever", "typhoid fever unspecified", weight=0.75)
G.add_edge("step ladder fever", "typhoid fever unspecified", weight=0.6)

# typhoid osteomyelitis  [A01.05]
G.add_edge("enteric fever bone complication", "typhoid osteomyelitis", weight=0.6)

# typhoid pneumonia  [A01.03]
G.add_edge("enteric fever pneumonia", "typhoid pneumonia", weight=0.6)

# typhus unspecified  [A75.9]
G.add_edge("unspecified typhus fever", "typhus unspecified", weight=0.75)

# typical HUS STEC child  [D59.3]
G.add_edge("typical HUS STEC post-diarrheal", "typical HUS STEC child", weight=0.9)

# ulcerative colitis left sided  [K51.5]
G.add_edge("ulcerative colitis to splenic flexure", "ulcerative colitis left sided", weight=0.75)

# ulcerative colitis pancolitis  [K51.0]
G.add_edge("extensive ulcerative colitis whole colon", "ulcerative colitis pancolitis", weight=0.75)

# ulcerative colitis proctitis  [K51.2]
G.add_edge("ulcerative proctitis", "ulcerative colitis proctitis", weight=0.9)
G.add_edge("rectal bleeding limited UC", "ulcerative colitis proctitis", weight=0.75)

# ulcerative colitis unspecified  [K51.9]
G.add_edge("ulcerative colitis", "ulcerative colitis unspecified", weight=0.9)
G.add_edge("bloody diarrhea mucus urgency colitis", "ulcerative colitis unspecified", weight=0.6)

# ulceroglandular tularemia  [A21.0]
G.add_edge("tularemia skin ulcer lymph node", "ulceroglandular tularemia", weight=0.9)
G.add_edge("Francisella skin ulcer", "ulceroglandular tularemia", weight=0.75)

# unstable angina  [I20.0]
G.add_edge("rest pain crescendo angina", "unstable angina", weight=0.6)

# urethral stricture male traumatic  [N35.0]
G.add_edge("traumatic urethral stricture", "urethral stricture male traumatic", weight=0.9)

# urethritis gonococcal  [A54.01]
G.add_edge("urethral discharge gonorrhea", "urethritis gonococcal", weight=0.75)

# urethritis non-gonococcal  [N34.1]
G.add_edge("urethral discharge chlamydia ureaplasma", "urethritis non-gonococcal", weight=0.6)

# urge urinary incontinence  [N39.41]
G.add_edge("urge incontinence", "urge urinary incontinence", weight=0.9)

# urogenital schistosomiasis hematuria  [B65.0]
G.add_edge("Schistosoma haematobium terminal hematuria bladder", "urogenital schistosomiasis hematuria", weight=0.75)

# urticaria  [L50.9]
G.add_edge("hives", "urticaria", weight=0.9)
G.add_edge("itchy wheals", "urticaria", weight=0.6)

# urticaria acute  [L50.0]
G.add_edge("acute urticaria", "urticaria acute", weight=0.9)
G.add_edge("transient hives wheals itching", "urticaria acute", weight=0.75)

# urticaria vasculitis hypocomplementemic  [L95.0]
G.add_edge("urticarial vasculitis hypocomplementemic", "urticaria vasculitis hypocomplementemic", weight=0.9)
G.add_edge("HUV low complement systemic urticarial vasculitis", "urticaria vasculitis hypocomplementemic", weight=0.75)

# usher syndrome retinitis deafness  [H90.3]
G.add_edge("Usher syndrome deafness retinitis", "usher syndrome retinitis deafness", weight=0.9)

# uterine endometrial polyp benign  [D26.0]
G.add_edge("uterine polyp abnormal bleeding", "uterine endometrial polyp benign", weight=0.75)

# vaginismus  [F52.5]
G.add_edge("involuntary vaginal muscle spasm intercourse", "vaginismus", weight=0.75)

# vaginitis bacterial  [N76.0]
G.add_edge("fishy odor discharge grey pH raised", "vaginitis bacterial", weight=0.6)

# vaginitis trichomonal  [A59.01]
G.add_edge("frothy green discharge strawberry cervix", "vaginitis trichomonal", weight=0.75)

# varicella encephalitis  [B01.11]
G.add_edge("cerebellar ataxia chickenpox", "varicella encephalitis", weight=0.6)

# varicella without complication  [B01.9]
G.add_edge("itchy blisters all over fever", "varicella without complication", weight=0.6)

# varicocele  [I86.1]
G.add_edge("bag of worms left scrotum infertility", "varicocele", weight=0.75)

# varicose vein with ulcer  [I83.0]
G.add_edge("varicose ulcer", "varicose vein with ulcer", weight=0.9)
G.add_edge("venous leg ulcer", "varicose vein with ulcer", weight=0.75)
G.add_edge("gaiter area shallow ulcer varicose", "varicose vein with ulcer", weight=0.6)

# varicose veins lower limbs  [I83.9]
G.add_edge("dilated tortuous leg veins aching", "varicose veins lower limbs", weight=0.6)

# vascular dementia  [F01.9]
G.add_edge("stepwise cognitive decline strokes", "vascular dementia", weight=0.6)

# vascular dementia multi-infarct  [F01.51]
G.add_edge("multiple strokes cognitive decline", "vascular dementia multi-infarct", weight=0.75)

# vascular dementia subcortical  [F01.51]
G.add_edge("Binswanger disease subcortical", "vascular dementia subcortical", weight=0.9)

# vascular ring trachea  [Q25.8]
G.add_edge("vascular ring trachea compression", "vascular ring trachea", weight=0.9)
G.add_edge("double aortic arch stridor feeding difficulties", "vascular ring trachea", weight=0.75)

# vasculitis giant cell arteritis  [M31.6]
G.add_edge("temporal headache jaw claudication ESR", "vasculitis giant cell arteritis", weight=0.6)

# venous stasis leg ulcer  [I83.009]
G.add_edge("venous stasis ulcer leg", "venous stasis leg ulcer", weight=0.9)
G.add_edge("medial malleolus venous hypertension ulcer", "venous stasis leg ulcer", weight=0.75)

# ventricular fibrillation  [I49.01]
G.add_edge("chaotic rhythm cardiac arrest", "ventricular fibrillation", weight=0.6)

# ventricular septal defect  [I23.2]
G.add_edge("pansystolic murmur lower sternal border", "ventricular septal defect", weight=0.6)

# ventricular septal defect congenital  [Q21.0]
G.add_edge("pansystolic murmur lower sternal border infant", "ventricular septal defect congenital", weight=0.75)

# ventricular tachycardia  [I47.2]
G.add_edge("broad complex tachycardia", "ventricular tachycardia", weight=0.6)

# vernal keratoconjunctivitis  [H10.1]
G.add_edge("seasonal bilateral itching cobblestone papillae", "vernal keratoconjunctivitis", weight=0.6)

# vertebral osteomyelitis  [M46.2]
G.add_edge("back pain fever elevated CRP spine infection", "vertebral osteomyelitis", weight=0.75)

# vestibular migraine  [G43.A19]
G.add_edge("migraine associated vertigo dizziness", "vestibular migraine", weight=0.75)

# vestibular neuritis  [H81.2]
G.add_edge("prolonged vertigo no hearing loss no tinnitus", "vestibular neuritis", weight=0.6)

# vestibular neuritis acute  [H81.21]
G.add_edge("viral sudden vertigo no hearing loss", "vestibular neuritis acute", weight=0.75)

# vibrio parahaemolyticus food poisoning  [A05.3]
G.add_edge("vibrio parahaemolyticus", "vibrio parahaemolyticus food poisoning", weight=0.9)

# vincent angina  [A69.1]
G.add_edge("necrotizing ulcerative gingivitis", "vincent angina", weight=0.6)
G.add_edge("painful gums dead tissue", "vincent angina", weight=0.6)

# viral arthritis  [M02.9]
G.add_edge("post-viral joint pain", "viral arthritis", weight=0.75)

# viral infection with skin rash unspecified  [B09]
G.add_edge("unspecified virus skin rash", "viral infection with skin rash unspecified", weight=0.75)

# viral meningitis enterovirus  [G02]
G.add_edge("aseptic meningitis", "viral meningitis enterovirus", weight=0.75)
G.add_edge("headache neck stiffness enterovirus", "viral meningitis enterovirus", weight=0.6)

# viral meningitis unspecified  [A87.9]
G.add_edge("aseptic meningitis unspecified", "viral meningitis unspecified", weight=0.75)

# viral pericarditis  [I30.1]
G.add_edge("post-viral chest pain friction rub", "viral pericarditis", weight=0.75)

# vitamin A deficiency with night blindness  [E50.5]
G.add_edge("night blindness", "vitamin A deficiency with night blindness", weight=0.75)

# vitamin B12 deficiency anemia pernicious  [D51.0]
G.add_edge("megaloblastic anemia B12 intrinsic factor", "vitamin B12 deficiency anemia pernicious", weight=0.6)

# vitamin K deficiency  [E56.1]
G.add_edge("bleeding infant vitamin K newborn", "vitamin K deficiency", weight=0.75)

# vitreous hemorrhage  [H43.1]
G.add_edge("sudden floaters vision loss blood vitreous", "vitreous hemorrhage", weight=0.75)

# vitreous hemorrhage spontaneous  [H43.10]
G.add_edge("spontaneous vitreous hemorrhage", "vitreous hemorrhage spontaneous", weight=0.9)
G.add_edge("vitreous bleed floaters sudden loss vision", "vitreous hemorrhage spontaneous", weight=0.75)

# vocal cord dysfunction  [J38.3]
G.add_edge("paradoxical vocal fold motion inspiratory wheeze", "vocal cord dysfunction", weight=0.75)

# vocal cord paralysis bilateral  [J38.02]
G.add_edge("bilateral vocal cord paralysis", "vocal cord paralysis bilateral", weight=0.9)
G.add_edge("both cords paralyzed stridor airway compromise", "vocal cord paralysis bilateral", weight=0.75)

# volvulus cecal  [K56.59]
G.add_edge("right-sided distension volvulus", "volvulus cecal", weight=0.75)

# volvulus sigmoid  [K56.51]
G.add_edge("massive distension sigmoid elderly", "volvulus sigmoid", weight=0.75)

# von Willebrand disease  [D68.0]
G.add_edge("mucocutaneous bleeding vWF deficiency", "von Willebrand disease", weight=0.6)

# von Willebrand disease type 3 severe  [D68.0]
G.add_edge("vWF completely absent severe bleeding", "von Willebrand disease type 3 severe", weight=0.75)

# vulvodynia  [N94.819]
G.add_edge("chronic unexplained vulval pain", "vulvodynia", weight=0.75)

# vulvovaginitis candidal  [B37.3]
G.add_edge("itching cottage cheese discharge", "vulvovaginitis candidal", weight=0.75)

# whiplash injury  [S13.4]
G.add_edge("neck pain after rear-end collision", "whiplash injury", weight=0.75)

# yellow fever  [A95]
G.add_edge("Flavivirus yellow fever", "yellow fever", weight=0.75)
G.add_edge("sylvatic yellow fever urban yellow fever", "yellow fever", weight=0.6)
G.add_edge("jaundice hemorrhage yellow fever", "yellow fever", weight=0.6)

# yellow fever sylvatic  [A95.0]
G.add_edge("jungle yellow fever", "yellow fever sylvatic", weight=0.9)
G.add_edge("sylvatic yellow fever", "yellow fever sylvatic", weight=0.75)

# yellow fever urban  [A95.1]
G.add_edge("urban yellow fever", "yellow fever urban", weight=0.9)
G.add_edge("epidemic yellow fever", "yellow fever urban", weight=0.75)

# yellow nail syndrome lymphedema  [J39.8]
G.add_edge("yellow nails lymphedema bronchiectasis", "yellow nail syndrome lymphedema", weight=0.75)

# yersinia enterocolitica enteritis  [A04.6]
G.add_edge("Yersinia enterocolitica diarrhea", "yersinia enterocolitica enteritis", weight=0.75)

# zinc deficiency acrodermatitis  [E60]
G.add_edge("perioral perianal rash zinc low", "zinc deficiency acrodermatitis", weight=0.75)

# zoonotic bacterial disease unspecified  [A28.9]
G.add_edge("zoonotic infection unspecified", "zoonotic bacterial disease unspecified", weight=0.75)

# zoster keratitis  [B02.33]
G.add_edge("herpetic zoster keratitis", "zoster keratitis", weight=0.75)

# zoster opthalmicus  [B02.30]
G.add_edge("forehead rash eye pain shingles", "zoster opthalmicus", weight=0.6)

# zoster without complication  [B02.9]
G.add_edge("dermatomal rash pain one side", "zoster without complication", weight=0.6)


# ============================================================
# SECTION 2: DISEASE → TRIAGE EDGES
# Total: 4025 edges
#
# Triage distribution:
#   level_1 (IMMEDIATE   ):   65 diseases  (1.6%)
#   level_2 (EMERGENT    ):  807 diseases  (20.1%)
#   level_3 (URGENT      ): 1865 diseases  (46.3%)
#   level_4 (SEMI-URGENT ): 1196 diseases  (29.7%)
#   level_5 (NON-URGENT  ):   92 diseases  (2.3%)
# ============================================================

# --- level_1: IMMEDIATE (weight=1.0) ---

G.add_edge("ARDS acute respiratory distress syndrome", "level_1", weight=1.0)  # J80
G.add_edge("Achilles tendon rupture", "level_3", weight=0.7)  # S86.0
G.add_edge("Ebola disease virus", "level_1", weight=1.0)  # A98.4
G.add_edge("Ebola virus disease", "level_1", weight=1.0)  # A98.4
G.add_edge("HACE", "level_1", weight=1.0)  # T70.2
G.add_edge("HACEK endocarditis", "level_2", weight=0.85)  # I33.0
G.add_edge("HAPE", "level_1", weight=1.0)  # T70.2
G.add_edge("HELLP syndrome", "level_1", weight=1.0)  # O14.2
G.add_edge("Lassa fever", "level_1", weight=1.0)  # A96.2
G.add_edge("Marburg disease virus", "level_1", weight=1.0)  # A98.3
G.add_edge("Marburg virus disease", "level_1", weight=1.0)  # A98.3
G.add_edge("STEMI anterior wall", "level_1", weight=1.0)  # I21.09
G.add_edge("STEMI inferior wall", "level_1", weight=1.0)  # I21.19
G.add_edge("STEMI lateral wall", "level_1", weight=1.0)  # I21.29
G.add_edge("Stevens-Johnson syndrome", "level_1", weight=1.0)  # L51.1
G.add_edge("Waterhouse-Friderichsen syndrome", "level_1", weight=1.0)  # A39.1
G.add_edge("acute fulminant melioidosis", "level_1", weight=1.0)  # A24.2
G.add_edge("acute liver failure", "level_1", weight=1.0)  # K72.00
G.add_edge("acute mesenteric ischemia SMA embolus", "level_1", weight=1.0)  # K55.0
G.add_edge("acute respiratory failure", "level_1", weight=1.0)  # J96.00
G.add_edge("acute severe asthma", "level_1", weight=1.0)  # J45.901
G.add_edge("adrenal crisis", "level_1", weight=1.0)  # E27.2
G.add_edge("adrenal crisis acute", "level_1", weight=1.0)  # E27.2
G.add_edge("amniotic fluid embolism", "level_1", weight=1.0)  # O88.12
G.add_edge("anaphylactic shock", "level_1", weight=1.0)  # T78.2
G.add_edge("anaphylaxis", "level_1", weight=1.0)  # T78.2
G.add_edge("antenatal corticosteroids preterm lung", "level_3", weight=0.7)  # Z29.1
G.add_edge("aortic dissection type A", "level_1", weight=1.0)  # I71.01
G.add_edge("birth asphyxia", "level_1", weight=1.0)  # P21.9
G.add_edge("carbon monoxide poisoning", "level_1", weight=1.0)  # T58.9
G.add_edge("cardiac arrest asystole", "level_1", weight=1.0)  # I46.9
G.add_edge("cardiac arrest ventricular fibrillation", "level_1", weight=1.0)  # I46.01
G.add_edge("central retinal artery occlusion", "level_1", weight=1.0)  # H34.1
G.add_edge("cord prolapse", "level_1", weight=1.0)  # O69.0
G.add_edge("cyanide poisoning", "level_1", weight=1.0)  # T65.0
G.add_edge("drowning accidental", "level_1", weight=1.0)  # W74
G.add_edge("drowning near-drowning", "level_1", weight=1.0)  # T75.1
G.add_edge("eclampsia", "level_1", weight=1.0)  # O15.0
G.add_edge("extradural epidural hematoma", "level_1", weight=1.0)  # S06.4
G.add_edge("flail chest", "level_1", weight=1.0)  # S22.5
G.add_edge("gas gangrene", "level_1", weight=1.0)  # A48.0
G.add_edge("heat stroke", "level_1", weight=1.0)  # T67.0
G.add_edge("hypertensive chronic kidney disease stage 5", "level_2", weight=0.85)  # I12.0
G.add_edge("hypertensive crisis", "level_1", weight=1.0)  # I16.0
G.add_edge("hypertensive crisis emergency", "level_1", weight=1.0)  # I16.1
G.add_edge("hypertensive emergency", "level_1", weight=1.0)  # I16.1
G.add_edge("hypertensive heart disease with heart failure", "level_2", weight=0.85)  # I11.0
G.add_edge("hypertensive intracerebral hemorrhage", "level_1", weight=1.0)  # I61.9
G.add_edge("intracerebral hemorrhage", "level_1", weight=1.0)  # I61.9
G.add_edge("malrotation intestinal volvulus neonatal", "level_1", weight=1.0)  # Q43.3
G.add_edge("mesenteric ischemia acute", "level_1", weight=1.0)  # K55.0
G.add_edge("myxedema coma", "level_1", weight=1.0)  # E03.5
G.add_edge("necrotizing fasciitis", "level_1", weight=1.0)  # M72.6
G.add_edge("neonatal sepsis", "level_1", weight=1.0)  # P36.9
G.add_edge("new onset refractory status epilepticus NORSE", "level_1", weight=1.0)  # G41.1
G.add_edge("opioid overdose", "level_1", weight=1.0)  # F11.120
G.add_edge("patent ductus arteriosus symptomatic preterm", "level_2", weight=0.85)  # P29.3
G.add_edge("porphyria acute intermittent", "level_2", weight=0.85)  # E80.21
G.add_edge("preeclampsia severe", "level_1", weight=1.0)  # O14.10
G.add_edge("staphylococcal scalded skin syndrome", "level_1", weight=1.0)  # L00
G.add_edge("status epilepticus convulsive", "level_1", weight=1.0)  # G41.0
G.add_edge("subarachnoid hemorrhage", "level_1", weight=1.0)  # I60.9
G.add_edge("subarachnoid hemorrhage traumatic", "level_1", weight=1.0)  # S06.6
G.add_edge("subdural hematoma acute", "level_1", weight=1.0)  # S06.4
G.add_edge("tension pneumothorax", "level_1", weight=1.0)  # J93.0
G.add_edge("toxic epidermal necrolysis", "level_1", weight=1.0)  # L51.2
G.add_edge("tumor lysis syndrome", "level_1", weight=1.0)  # E88.3
G.add_edge("type 2 diabetes DKA without coma", "level_2", weight=0.85)  # E11.10
G.add_edge("type 2 diabetes hyperosmolar coma", "level_1", weight=1.0)  # E11.01
G.add_edge("uterine rupture complete", "level_1", weight=1.0)  # O71.1
G.add_edge("ventricular fibrillation", "level_1", weight=1.0)  # I49.01
G.add_edge("vertebral artery stenosis", "level_3", weight=0.7)  # I65.0
G.add_edge("volvulus cecal", "level_1", weight=1.0)  # K56.59
G.add_edge("volvulus sigmoid", "level_1", weight=1.0)  # K56.51

# --- level_2: EMERGENT (weight=0.85) ---

G.add_edge("ADEM acute disseminated encephalomyelitis", "level_2", weight=0.85)  # G04.01
G.add_edge("ADEM post-vaccine", "level_2", weight=0.85)  # G04.02
G.add_edge("AML APL M3 ATRA sensitive", "level_2", weight=0.85)  # C92.4
G.add_edge("AML secondary therapy related", "level_2", weight=0.85)  # C92.20
G.add_edge("AML with FLT3 ITD", "level_2", weight=0.85)  # C92.0
G.add_edge("AML with inv16", "level_2", weight=0.85)  # C92.5
G.add_edge("AML with t8;21", "level_2", weight=0.85)  # C92.0
G.add_edge("AV nodal reentrant tachycardia AVNRT", "level_2", weight=0.85)  # I47.19
G.add_edge("AV reentrant tachycardia AVRT", "level_2", weight=0.85)  # I47.11
G.add_edge("AVNRT", "level_2", weight=0.85)  # I47.1
G.add_edge("B cell ALL BCR-ABL1", "level_2", weight=0.85)  # C91.00
G.add_edge("Brugada syndrome", "level_2", weight=0.85)  # I45.81
G.add_edge("Budd-Chiari hepatic vein acute", "level_2", weight=0.85)  # I82.0
G.add_edge("Buerger disease", "level_2", weight=0.85)  # I73.1
G.add_edge("Burkitt lymphoma", "level_2", weight=0.85)  # C83.7
G.add_edge("CADASIL cerebral autosomal dominant", "level_2", weight=0.85)  # I67.850
G.add_edge("CLL with 11q deletion", "level_2", weight=0.85)  # C91.10
G.add_edge("CLL with 17p deletion", "level_2", weight=0.85)  # C91.10
G.add_edge("CML blast phase", "level_2", weight=0.85)  # C92.11
G.add_edge("CMML chronic myelomonocytic", "level_2", weight=0.85)  # C93.10
G.add_edge("CMV retinitis sight-threatening", "level_2", weight=0.85)  # B25.8
G.add_edge("CNS germinoma", "level_2", weight=0.85)  # C71.9
G.add_edge("CNS vasculitis primary PACNS", "level_2", weight=0.85)  # I68.2
G.add_edge("California encephalitis LaCrosse", "level_2", weight=0.85)  # A83.5
G.add_edge("DIPG diffuse intrinsic pontine glioma", "level_2", weight=0.85)  # C71.7
G.add_edge("DLBCL GCB type", "level_2", weight=0.85)  # C83.30
G.add_edge("DLBCL non-GCB activated", "level_2", weight=0.85)  # C83.30
G.add_edge("Eastern equine encephalitis", "level_2", weight=0.85)  # A83.2
G.add_edge("Erdheim-Chester disease", "level_2", weight=0.85)  # C96.89
G.add_edge("Ewing sarcoma", "level_2", weight=0.85)  # C41.9
G.add_edge("Ewing sarcoma pelvis", "level_2", weight=0.85)  # C41.4
G.add_edge("Ewing sarcoma rib", "level_2", weight=0.85)  # C41.3
G.add_edge("Far Eastern tick encephalitis Russian Spring", "level_2", weight=0.85)  # A84.1
G.add_edge("GI bezoar", "level_2", weight=0.85)  # T71.1
G.add_edge("GIST gastric KIT exon 11", "level_2", weight=0.85)  # C49.A1
G.add_edge("GIST small intestine", "level_2", weight=0.85)  # C49.A3
G.add_edge("GIST stomach", "level_2", weight=0.85)  # C49.A1
G.add_edge("HER2 positive breast cancer", "level_2", weight=0.85)  # C50.919
G.add_edge("HHT hereditary hemorrhagic telangiectasia", "level_2", weight=0.85)  # I78.0
G.add_edge("HSV encephalitis", "level_2", weight=0.85)  # B00.4
G.add_edge("Hodgkin lymphoma lymphocyte depletion", "level_2", weight=0.85)  # C81.3
G.add_edge("Hodgkin lymphoma lymphocyte rich", "level_2", weight=0.85)  # C81.4
G.add_edge("Hodgkin lymphoma mixed cellularity", "level_2", weight=0.85)  # C81.2
G.add_edge("Hodgkin lymphoma nodular lymphocyte predominant", "level_2", weight=0.85)  # C81.0
G.add_edge("Hodgkin lymphoma unspecified", "level_2", weight=0.85)  # C81.9
G.add_edge("Hurthle cell carcinoma thyroid", "level_2", weight=0.85)  # C73
G.add_edge("IDH mutant astrocytoma grade 2", "level_2", weight=0.85)  # C71.9
G.add_edge("IDH mutant astrocytoma grade 3", "level_2", weight=0.85)  # C71.9
G.add_edge("IDH mutant glioma grade 4", "level_2", weight=0.85)  # C71.9
G.add_edge("IPMN malignant", "level_2", weight=0.85)  # C25.9
G.add_edge("JMML juvenile myelomonocytic", "level_2", weight=0.85)  # C93.30
G.add_edge("Japanese encephalitis", "level_2", weight=0.85)  # A83.0
G.add_edge("Klatskin tumor hilar", "level_2", weight=0.85)  # C24.0
G.add_edge("Langerhans cell histiocytosis LCH", "level_2", weight=0.85)  # C96.0
G.add_edge("Langerhans cell histiocytosis skin", "level_2", weight=0.85)  # C96.0
G.add_edge("Loeys-Dietz syndrome aortic", "level_2", weight=0.85)  # I71.9
G.add_edge("MALT lung", "level_2", weight=0.85)  # C83.0
G.add_edge("MALT lymphoma gastric", "level_2", weight=0.85)  # C83.0
G.add_edge("MALT lymphoma non-gastric", "level_2", weight=0.85)  # C83.0
G.add_edge("May-Thurner syndrome", "level_2", weight=0.85)  # I82.401
G.add_edge("Meckel diverticulum cancer", "level_2", weight=0.85)  # C17.3
G.add_edge("Merkel cell carcinoma", "level_2", weight=0.85)  # C44.9
G.add_edge("NEC neuroendocrine carcinoma", "level_2", weight=0.85)  # C7A.8
G.add_edge("NK T cell lymphoma nasal", "level_2", weight=0.85)  # C84.9
G.add_edge("NSTEMI", "level_2", weight=0.85)  # I21.4
G.add_edge("NSTEMI with positive troponin", "level_2", weight=0.85)  # I21.4
G.add_edge("PCALCL primary cutaneous ALCL", "level_2", weight=0.85)  # C84.71
G.add_edge("POEMS syndrome", "level_2", weight=0.85)  # C90.0
G.add_edge("PRES posterior reversible encephalopathy", "level_2", weight=0.85)  # I67.83
G.add_edge("PSC cholangiocarcinoma complication", "level_2", weight=0.85)  # C24.0
G.add_edge("Paget disease breast invasive", "level_2", weight=0.85)  # C50.019
G.add_edge("Paget disease breast with DCIS", "level_2", weight=0.85)  # C50.019
G.add_edge("Paget-Schroetter effort thrombosis", "level_2", weight=0.85)  # I82.61
G.add_edge("Prinzmetal variant angina", "level_2", weight=0.85)  # I20.1
G.add_edge("Rasmussen encephalitis chronic", "level_2", weight=0.85)  # G04.2
G.add_edge("Raynaud phenomenon primary", "level_2", weight=0.85)  # I73.0
G.add_edge("Raynaud phenomenon secondary", "level_2", weight=0.85)  # I73.0
G.add_edge("Raynaud skin changes", "level_2", weight=0.85)  # I73.0
G.add_edge("Rh sensitization hydrops fetalis", "level_2", weight=0.85)  # P56.0
G.add_edge("Rosai-Dorfman disease", "level_2", weight=0.85)  # C96.89
G.add_edge("STEMI unspecified", "level_2", weight=0.85)  # I21.3
G.add_edge("Sezary syndrome", "level_2", weight=0.85)  # C84.1
G.add_edge("Sezary syndrome leukemic CTCL", "level_2", weight=0.85)  # C84.11
G.add_edge("Sneddon syndrome livedo cerebral", "level_2", weight=0.85)  # I67.89
G.add_edge("St Louis encephalitis", "level_2", weight=0.85)  # A83.3
G.add_edge("Susac syndrome", "level_2", weight=0.85)  # I67.89
G.add_edge("T cell ALL", "level_2", weight=0.85)  # C91.02
G.add_edge("T cell rich B cell lymphoma", "level_2", weight=0.85)  # C83.30
G.add_edge("T prolymphocytic leukemia", "level_2", weight=0.85)  # C91.6
G.add_edge("T-cell lymphoma peripheral", "level_2", weight=0.85)  # C84.4
G.add_edge("TORCH infections newborn", "level_2", weight=0.85)  # P35.9
G.add_edge("Takotsubo cardiomyopathy stress", "level_2", weight=0.85)  # I51.81
G.add_edge("VGCC antibody encephalopathy", "level_2", weight=0.85)  # G04.81
G.add_edge("VIPoma malignant", "level_2", weight=0.85)  # C25.4
G.add_edge("VT electrical storm", "level_2", weight=0.85)  # I47.2
G.add_edge("VT scar related post MI", "level_2", weight=0.85)  # I47.2
G.add_edge("Venezuelan equine encephalitis", "level_2", weight=0.85)  # A92.2
G.add_edge("WPW preexcitation Wolf Parkinson", "level_2", weight=0.85)  # I45.6
G.add_edge("Waldenstrom macroglobulinemia", "level_2", weight=0.85)  # C88.0
G.add_edge("Waldenstrom macroglobulinemia IgM", "level_2", weight=0.85)  # C88.0
G.add_edge("West Nile encephalitis", "level_2", weight=0.85)  # A83.2
G.add_edge("Western equine encephalitis", "level_2", weight=0.85)  # A83.1
G.add_edge("Wilms tumor nephroblastoma", "level_2", weight=0.85)  # C64.9
G.add_edge("Wolff-Parkinson-White syndrome", "level_2", weight=0.85)  # I45.6
G.add_edge("aCML atypical CML", "level_2", weight=0.85)  # C92.29
G.add_edge("abdominal aortic aneurysm ruptured", "level_2", weight=0.85)  # I71.3
G.add_edge("acrocyanosis functional", "level_2", weight=0.85)  # I73.8
G.add_edge("acute appendicitis with peritonitis", "level_2", weight=0.85)  # K35.2
G.add_edge("acute appendicitis without peritonitis", "level_2", weight=0.85)  # K35.89
G.add_edge("acute cholangitis Charcot Reynolds pentad", "level_2", weight=0.85)  # K83.0
G.add_edge("acute epiglottitis", "level_2", weight=0.85)  # J05.1
G.add_edge("acute infective endocarditis", "level_2", weight=0.85)  # I33.0
G.add_edge("acute kidney injury stage 3", "level_2", weight=0.85)  # N17.9
G.add_edge("acute lymphoblastic leukemia", "level_2", weight=0.85)  # C91.0
G.add_edge("acute meningococcemia", "level_2", weight=0.85)  # A39.2
G.add_edge("acute myeloblastic leukemia", "level_2", weight=0.85)  # C92.0
G.add_edge("acute myeloid dendritic cell", "level_2", weight=0.85)  # C94.8
G.add_edge("acute myocarditis", "level_2", weight=0.85)  # I40.9
G.add_edge("acute on chronic liver failure ACLF", "level_2", weight=0.85)  # K72.10
G.add_edge("acute pancreatitis alcoholic", "level_2", weight=0.85)  # K85.2
G.add_edge("acute pancreatitis gallstone", "level_2", weight=0.85)  # K85.1
G.add_edge("acute pericarditis", "level_2", weight=0.85)  # I30.9
G.add_edge("acute promyelocytic leukemia", "level_2", weight=0.85)  # C92.4
G.add_edge("acute rheumatic fever", "level_2", weight=0.85)  # I00
G.add_edge("adenocarcinoma esophagus", "level_2", weight=0.85)  # C15.5
G.add_edge("adenoviral encephalitis", "level_2", weight=0.85)  # A85.1
G.add_edge("adenoviral meningitis", "level_2", weight=0.85)  # A87.1
G.add_edge("adrenal ganglioneuroblastoma", "level_2", weight=0.85)  # C74.1
G.add_edge("adrenal metastasis", "level_2", weight=0.85)  # C79.71
G.add_edge("adrenocortical carcinoma ACC", "level_2", weight=0.85)  # C74.0
G.add_edge("adult T cell leukemia lymphoma", "level_2", weight=0.85)  # C91.5
G.add_edge("altitude sickness", "level_2", weight=0.85)  # T70.2
G.add_edge("alveolar soft part sarcoma", "level_2", weight=0.85)  # C49.9
G.add_edge("ampulla of Vater cancer", "level_2", weight=0.85)  # C24.1
G.add_edge("anal canal squamous", "level_2", weight=0.85)  # C21.1
G.add_edge("anal margin cancer", "level_2", weight=0.85)  # C21.2
G.add_edge("anaplastic large cell lymphoma ALK+", "level_2", weight=0.85)  # C84.71
G.add_edge("anaplastic large cell lymphoma ALK-", "level_2", weight=0.85)  # C84.72
G.add_edge("anaplastic thyroid carcinoma", "level_2", weight=0.85)  # C73
G.add_edge("angioedema", "level_2", weight=0.85)  # T78.3
G.add_edge("angioimmunoblastic T cell lymphoma", "level_2", weight=0.85)  # C84.42
G.add_edge("angiosarcoma liver", "level_2", weight=0.85)  # C22.3
G.add_edge("antepartum hemorrhage", "level_2", weight=0.85)  # O46.9
G.add_edge("anterior two-thirds tongue", "level_2", weight=0.85)  # C02.3
G.add_edge("aortic aneurysm abdominal", "level_2", weight=0.85)  # I71.4
G.add_edge("aortic dissection type B", "level_2", weight=0.85)  # I71.02
G.add_edge("aortic pseudoaneurysm traumatic", "level_2", weight=0.85)  # I71.00
G.add_edge("aortic regurgitation acute severe", "level_2", weight=0.85)  # I06.1
G.add_edge("aortic stenosis rheumatic severe", "level_2", weight=0.85)  # I06.0
G.add_edge("aplastic anemia severe SAA", "level_2", weight=0.85)  # D61.3
G.add_edge("appendix cancer adenocarcinoma", "level_2", weight=0.85)  # C18.1
G.add_edge("arrhythmogenic cardiomyopathy ARVC", "level_2", weight=0.85)  # I42.8
G.add_edge("arrhythmogenic right ventricular cardiomyopathy", "level_2", weight=0.85)  # I42.8
G.add_edge("ascending colon cancer", "level_2", weight=0.85)  # C18.2
G.add_edge("astrocytoma", "level_2", weight=0.85)  # C71.9
G.add_edge("atherosclerosis lower extremities", "level_2", weight=0.85)  # I70.2
G.add_edge("bacterial meningitis Haemophilus", "level_2", weight=0.85)  # G00.0
G.add_edge("bacterial meningitis Listeria", "level_2", weight=0.85)  # G00.2
G.add_edge("bacterial meningitis Neisseria meningitidis", "level_2", weight=0.85)  # G00.0
G.add_edge("bacterial meningitis Streptococcus pneumoniae", "level_2", weight=0.85)  # G00.1
G.add_edge("bacterial meningitis complications hearing loss", "level_2", weight=0.85)  # G00.9
G.add_edge("bacterial meningitis gram negative", "level_2", weight=0.85)  # G00.3
G.add_edge("bacterial meningitis unspecified", "level_2", weight=0.85)  # G00.9
G.add_edge("basal cell carcinoma", "level_2", weight=0.85)  # C44.91
G.add_edge("basilar artery occlusion", "level_2", weight=0.85)  # I63.2
G.add_edge("biphenotypic acute leukemia MPAL", "level_2", weight=0.85)  # C95.0
G.add_edge("bladder adenocarcinoma", "level_2", weight=0.85)  # C67.9
G.add_edge("bladder cancer superficial Ta T1", "level_2", weight=0.85)  # C67.9
G.add_edge("bladder squamous cell carcinoma", "level_2", weight=0.85)  # C67.9
G.add_edge("bone metastasis skeletal", "level_2", weight=0.85)  # C79.51
G.add_edge("brain metastasis", "level_2", weight=0.85)  # C79.31
G.add_edge("branch retinal vein occlusion BRVO", "level_2", weight=0.85)  # H34.80
G.add_edge("breast cancer axillary tail", "level_2", weight=0.85)  # C50.611
G.add_edge("breast cancer lower inner quadrant", "level_2", weight=0.85)  # C50.311
G.add_edge("breast cancer lower outer quadrant", "level_2", weight=0.85)  # C50.511
G.add_edge("breast cancer upper inner quadrant", "level_2", weight=0.85)  # C50.211
G.add_edge("breast cancer upper outer quadrant", "level_2", weight=0.85)  # C50.411
G.add_edge("bronchoalveolar carcinoma", "level_2", weight=0.85)  # C34.30
G.add_edge("bronchopulmonary dysplasia", "level_2", weight=0.85)  # P27.1
G.add_edge("bundle branch reentrant VT", "level_2", weight=0.85)  # I47.2
G.add_edge("burn first degree", "level_2", weight=0.85)  # T30.0
G.add_edge("burn third degree full thickness", "level_2", weight=0.85)  # T30.0
G.add_edge("carcinoid colon", "level_2", weight=0.85)  # C7A.024
G.add_edge("carcinoid duodenum", "level_2", weight=0.85)  # C7A.010
G.add_edge("carcinoid rectum", "level_2", weight=0.85)  # C7A.026
G.add_edge("carcinoid stomach", "level_2", weight=0.85)  # C7A.092
G.add_edge("carcinoma gallbladder advanced", "level_2", weight=0.85)  # C23
G.add_edge("cardiac sarcoidosis", "level_2", weight=0.85)  # I42.8
G.add_edge("cardiac tamponade", "level_2", weight=0.85)  # I31.4
G.add_edge("cardiac tamponade acute hemorrhagic", "level_2", weight=0.85)  # I31.2
G.add_edge("cardiac tamponade slow accumulation", "level_2", weight=0.85)  # I31.2
G.add_edge("carotid stenosis symptomatic", "level_2", weight=0.85)  # I65.2
G.add_edge("castration resistant prostate cancer", "level_2", weight=0.85)  # C61
G.add_edge("caustic esophageal injury", "level_2", weight=0.85)  # T54.1
G.add_edge("cecum cancer", "level_2", weight=0.85)  # C18.0
G.add_edge("central retinal vein occlusion", "level_2", weight=0.85)  # H34.8
G.add_edge("central retinal vein occlusion ischemic", "level_2", weight=0.85)  # H34.80
G.add_edge("cerebral amyloid angiopathy CAA", "level_2", weight=0.85)  # I68.0
G.add_edge("cerebral venous sinus thrombosis CVST", "level_2", weight=0.85)  # I67.6
G.add_edge("cerebral venous thrombosis", "level_2", weight=0.85)  # I63.6
G.add_edge("cervical cancer radiation therapy", "level_2", weight=0.85)  # C53.9
G.add_edge("cervical cancer stage 2B", "level_2", weight=0.85)  # C53.9
G.add_edge("cervix adenocarcinoma", "level_2", weight=0.85)  # C53.0
G.add_edge("cervix squamous cell carcinoma", "level_2", weight=0.85)  # C53.9
G.add_edge("cheek mucosa cancer", "level_2", weight=0.85)  # C06.0
G.add_edge("chemical burn", "level_2", weight=0.85)  # T26.0
G.add_edge("cholangiocarcinoma distal extrahepatic", "level_2", weight=0.85)  # C24.0
G.add_edge("cholangiocarcinoma intrahepatic", "level_2", weight=0.85)  # C22.1
G.add_edge("chondrosarcoma", "level_2", weight=0.85)  # C41.9
G.add_edge("chondrosarcoma pelvis", "level_2", weight=0.85)  # C41.4
G.add_edge("choriocarcinoma", "level_2", weight=0.85)  # C58
G.add_edge("chromophobe renal carcinoma", "level_2", weight=0.85)  # C64.9
G.add_edge("chronic lymphocytic leukemia", "level_2", weight=0.85)  # C91.1
G.add_edge("chronic myeloid leukemia", "level_2", weight=0.85)  # C92.1
G.add_edge("chronic venous insufficiency", "level_2", weight=0.85)  # I87.2
G.add_edge("classical Hodgkin lymphoma nodular sclerosis", "level_2", weight=0.85)  # C81.1
G.add_edge("clear cell sarcoma", "level_2", weight=0.85)  # C49.9
G.add_edge("cloacogenic carcinoma", "level_2", weight=0.85)  # C21.2
G.add_edge("common bile duct cancer", "level_2", weight=0.85)  # C24.0
G.add_edge("complete heart block", "level_2", weight=0.85)  # I44.2
G.add_edge("congenital CMV cytomegalovirus", "level_2", weight=0.85)  # P35.1
G.add_edge("congenital rubella deafness", "level_2", weight=0.85)  # P35.0
G.add_edge("congenital rubella syndrome", "level_2", weight=0.85)  # P35.0
G.add_edge("congenital rubella syndrome CRS", "level_2", weight=0.85)  # P35.0
G.add_edge("congenital toxoplasmosis", "level_2", weight=0.85)  # P37.1
G.add_edge("congenital varicella syndrome", "level_2", weight=0.85)  # P35.8
G.add_edge("conjunctival melanoma", "level_2", weight=0.85)  # C69.01
G.add_edge("constrictive pericarditis", "level_2", weight=0.85)  # I31.1
G.add_edge("constrictive pericarditis calcified", "level_2", weight=0.85)  # I31.1
G.add_edge("contrast dye allergy", "level_2", weight=0.85)  # T65.8
G.add_edge("cor pulmonale acute", "level_2", weight=0.85)  # I26.09
G.add_edge("cord accident knot nuchal", "level_2", weight=0.85)  # O69.1
G.add_edge("cricoid cancer", "level_2", weight=0.85)  # C32.8
G.add_edge("critical limb ischemia", "level_2", weight=0.85)  # I70.22
G.add_edge("cryptorchid testis malignancy", "level_2", weight=0.85)  # C62.1
G.add_edge("cytomegaloviral encephalitis", "level_2", weight=0.85)  # B25.8
G.add_edge("decompression sickness", "level_2", weight=0.85)  # T70.3
G.add_edge("delirium tremens alcohol withdrawal", "level_2", weight=0.85)  # F10.231
G.add_edge("dermatofibrosarcoma protuberans", "level_2", weight=0.85)  # C49.9
G.add_edge("descending colon cancer", "level_2", weight=0.85)  # C18.6
G.add_edge("diffuse gastric cancer hereditary HDGC", "level_2", weight=0.85)  # C16.9
G.add_edge("diffuse large B-cell lymphoma", "level_2", weight=0.85)  # C83.3
G.add_edge("dilated cardiomyopathy", "level_2", weight=0.85)  # I42.0
G.add_edge("dilated cardiomyopathy alcohol", "level_2", weight=0.85)  # I42.6
G.add_edge("dilated cardiomyopathy familial", "level_2", weight=0.85)  # I42.0
G.add_edge("dilated cardiomyopathy peripartum", "level_2", weight=0.85)  # O90.3
G.add_edge("drug allergy", "level_2", weight=0.85)  # T88.7
G.add_edge("duodenum cancer", "level_2", weight=0.85)  # C17.0
G.add_edge("dural arteriovenous fistula DAVF", "level_2", weight=0.85)  # I67.1
G.add_edge("ectopic pregnancy ruptured", "level_2", weight=0.85)  # O00.11
G.add_edge("ectopic pregnancy tubal", "level_2", weight=0.85)  # O00.10
G.add_edge("electrical burn", "level_2", weight=0.85)  # T29.0
G.add_edge("encephalitis autoimmune CASPR2", "level_2", weight=0.85)  # G04.81
G.add_edge("encephalitis autoimmune GABA B", "level_2", weight=0.85)  # G04.81
G.add_edge("encephalitis autoimmune LGI1", "level_2", weight=0.85)  # G04.81
G.add_edge("encephalitis autoimmune NMDA receptor", "level_2", weight=0.85)  # G04.81
G.add_edge("endometrial carcinoma type 1", "level_2", weight=0.85)  # C54.1
G.add_edge("endometrial carcinoma type 2", "level_2", weight=0.85)  # C54.1
G.add_edge("endometrial stromal sarcoma", "level_2", weight=0.85)  # C54.1
G.add_edge("enteropathy associated T cell EATL", "level_2", weight=0.85)  # C84.4
G.add_edge("enteroviral encephalitis", "level_2", weight=0.85)  # A85.0
G.add_edge("enteroviral meningitis", "level_2", weight=0.85)  # A87.0
G.add_edge("enteroviral meningitis Coxsackie", "level_2", weight=0.85)  # A87.0
G.add_edge("ependymoma posterior fossa", "level_2", weight=0.85)  # C71.6
G.add_edge("ependymoma spinal", "level_2", weight=0.85)  # C72.0
G.add_edge("epidural abscess spinal", "level_2", weight=0.85)  # G06.1
G.add_edge("epiglottis cancer", "level_2", weight=0.85)  # C10.1
G.add_edge("epithelioid sarcoma", "level_2", weight=0.85)  # C49.9
G.add_edge("epithelioid trophoblastic tumor", "level_2", weight=0.85)  # C58
G.add_edge("erythromelalgia primary", "level_2", weight=0.85)  # I73.8
G.add_edge("erythromelalgia secondary", "level_2", weight=0.85)  # I73.8
G.add_edge("esophageal varices", "level_2", weight=0.85)  # I85.00
G.add_edge("esophagus cancer abdominal", "level_2", weight=0.85)  # C15.2
G.add_edge("esophagus cancer cervical", "level_2", weight=0.85)  # C15.0
G.add_edge("esophagus cancer lower third", "level_2", weight=0.85)  # C15.5
G.add_edge("esophagus cancer middle third", "level_2", weight=0.85)  # C15.4
G.add_edge("esophagus cancer thoracic", "level_2", weight=0.85)  # C15.1
G.add_edge("esophagus cancer upper third", "level_2", weight=0.85)  # C15.3
G.add_edge("ethmoid sinus cancer", "level_2", weight=0.85)  # C31.1
G.add_edge("extramammary Paget disease", "level_2", weight=0.85)  # C44.9
G.add_edge("fallopian tube cancer BRCA", "level_2", weight=0.85)  # C57.00
G.add_edge("fallopian tube cancer primary", "level_2", weight=0.85)  # C57.00
G.add_edge("fascicular tachycardia left posterior", "level_2", weight=0.85)  # I47.19
G.add_edge("febrile neutropenia", "level_2", weight=0.85)  # D70.9
G.add_edge("femoral neck fracture", "level_2", weight=0.85)  # S72.0
G.add_edge("femoral shaft fracture", "level_2", weight=0.85)  # S72.3
G.add_edge("fetal bradycardia intrapartum", "level_2", weight=0.85)  # O76
G.add_edge("fetal growth restriction", "level_2", weight=0.85)  # P05.9
G.add_edge("first degree heart block", "level_2", weight=0.85)  # I44.0
G.add_edge("floor of mouth anterior", "level_2", weight=0.85)  # C04.0
G.add_edge("floor of mouth lateral", "level_2", weight=0.85)  # C04.1
G.add_edge("focal atrial tachycardia", "level_2", weight=0.85)  # I47.19
G.add_edge("follicular dendritic cell sarcoma", "level_2", weight=0.85)  # C96.4
G.add_edge("follicular lymphoma grade 1", "level_2", weight=0.85)  # C82.00
G.add_edge("follicular lymphoma grade 1-2", "level_2", weight=0.85)  # C82.10
G.add_edge("follicular lymphoma grade 3", "level_2", weight=0.85)  # C82.20
G.add_edge("follicular lymphoma unspecified", "level_2", weight=0.85)  # C82.90
G.add_edge("follicular thyroid cancer minimally invasive", "level_2", weight=0.85)  # C73
G.add_edge("follicular thyroid cancer widely invasive", "level_2", weight=0.85)  # C73
G.add_edge("follicular thyroid carcinoma", "level_2", weight=0.85)  # C73
G.add_edge("food allergy", "level_2", weight=0.85)  # T78.1
G.add_edge("foreign body aspiration", "level_2", weight=0.85)  # T17.9
G.add_edge("foreign body ear", "level_2", weight=0.85)  # T16
G.add_edge("foreign body ingested", "level_2", weight=0.85)  # T18.9
G.add_edge("frontal sinus cancer", "level_2", weight=0.85)  # C31.2
G.add_edge("frostbite superficial", "level_2", weight=0.85)  # T33.9
G.add_edge("gallbladder adenocarcinoma", "level_2", weight=0.85)  # C23
G.add_edge("gastric carcinoid NET", "level_2", weight=0.85)  # C7A.092
G.add_edge("gastric linitis plastica", "level_2", weight=0.85)  # C16.8
G.add_edge("gastric lymphoma MALT", "level_2", weight=0.85)  # C83.0
G.add_edge("gastrinoma Zollinger-Ellison malignant", "level_2", weight=0.85)  # C25.4
G.add_edge("gastrointestinal stromal tumor", "level_2", weight=0.85)  # C49.A
G.add_edge("gestational choriocarcinoma", "level_2", weight=0.85)  # C58
G.add_edge("gestational diabetes", "level_2", weight=0.85)  # O24.41
G.add_edge("gestational diabetes mellitus", "level_2", weight=0.85)  # O24.419
G.add_edge("gestational trophoblastic neoplasia GTN", "level_2", weight=0.85)  # O01.9
G.add_edge("giant cell myocarditis", "level_2", weight=0.85)  # I41
G.add_edge("giant cell tumor bone malignant", "level_2", weight=0.85)  # C40.90
G.add_edge("glioblastoma IDH wildtype", "level_2", weight=0.85)  # C71.9
G.add_edge("glioblastoma multiforme", "level_2", weight=0.85)  # C71.9
G.add_edge("glottis laryngeal cancer", "level_2", weight=0.85)  # C32.0
G.add_edge("glucagonoma malignant", "level_2", weight=0.85)  # C25.4
G.add_edge("gum lower", "level_2", weight=0.85)  # C03.1
G.add_edge("gum upper", "level_2", weight=0.85)  # C03.0
G.add_edge("hairy cell leukemia", "level_2", weight=0.85)  # C91.4
G.add_edge("hard palate cancer", "level_2", weight=0.85)  # C05.0
G.add_edge("heart malignant", "level_2", weight=0.85)  # C38.0
G.add_edge("heavy chain disease gamma", "level_2", weight=0.85)  # C88.2
G.add_edge("hemolytic disease newborn", "level_2", weight=0.85)  # P55.9
G.add_edge("heparin induced thrombocytopenia HIT skin", "level_2", weight=0.85)  # T45.515
G.add_edge("heparin platelet factor 4 antibody", "level_2", weight=0.85)  # T45.515
G.add_edge("hepatic encephalopathy", "level_2", weight=0.85)  # K72.90
G.add_edge("hepatic flexure cancer", "level_2", weight=0.85)  # C18.3
G.add_edge("hepatoblastoma", "level_2", weight=0.85)  # C22.2
G.add_edge("hepatocellular carcinoma", "level_2", weight=0.85)  # C22.0
G.add_edge("hereditary hemorrhagic telangiectasia lung", "level_2", weight=0.85)  # I78.0
G.add_edge("herpes simplex encephalitis", "level_2", weight=0.85)  # B00.4
G.add_edge("heterotopic pregnancy", "level_2", weight=0.85)  # O00.80
G.add_edge("hydatidiform mole complete", "level_2", weight=0.85)  # O01.0
G.add_edge("hydrops fetalis non-immune", "level_2", weight=0.85)  # P83.2
G.add_edge("hypertensive retinopathy grade 3-4", "level_2", weight=0.85)  # H35.03
G.add_edge("hypertensive urgency no organ damage", "level_2", weight=0.85)  # I16.0
G.add_edge("hypertrophic cardiomyopathy", "level_2", weight=0.85)  # I42.1
G.add_edge("hypertrophic cardiomyopathy LVOTO", "level_2", weight=0.85)  # I42.1
G.add_edge("hypertrophic cardiomyopathy non-obstructive", "level_2", weight=0.85)  # I42.2
G.add_edge("hypopharynx posterior wall", "level_2", weight=0.85)  # C13.2
G.add_edge("hypopharynx unspecified", "level_2", weight=0.85)  # C13.9
G.add_edge("hypoxic ischemic encephalopathy", "level_2", weight=0.85)  # P91.60
G.add_edge("ileum cancer", "level_2", weight=0.85)  # C17.2
G.add_edge("indomethacin PDA closure preterm", "level_2", weight=0.85)  # P29.3
G.add_edge("inevitable abortion", "level_2", weight=0.85)  # O03.1
G.add_edge("infective endocarditis", "level_2", weight=0.85)  # I33.0
G.add_edge("infective endocarditis native valve Staph", "level_2", weight=0.85)  # I33.0
G.add_edge("infective endocarditis native valve Strep", "level_2", weight=0.85)  # I33.0
G.add_edge("infective endocarditis prosthetic early", "level_2", weight=0.85)  # T82.6
G.add_edge("infective endocarditis prosthetic late", "level_2", weight=0.85)  # T82.6
G.add_edge("inferior vena cava thrombus", "level_2", weight=0.85)  # I82.220
G.add_edge("inflammatory carcinoma breast", "level_2", weight=0.85)  # C50.9
G.add_edge("insect sting", "level_2", weight=0.85)  # T63.4
G.add_edge("insulinoma malignant", "level_2", weight=0.85)  # C25.4
G.add_edge("interdigitating dendritic cell sarcoma", "level_2", weight=0.85)  # C96.4
G.add_edge("intertrochanteric femur fracture", "level_2", weight=0.85)  # S72.1
G.add_edge("intestinal obstruction adhesion", "level_2", weight=0.85)  # K56.50
G.add_edge("intrauterine death IUD stillbirth late", "level_2", weight=0.85)  # O36.4
G.add_edge("intraventricular hemorrhage grade III", "level_2", weight=0.85)  # P52.2
G.add_edge("ischemic stroke ACA", "level_2", weight=0.85)  # I63.5
G.add_edge("ischemic stroke MCA", "level_2", weight=0.85)  # I63.5
G.add_edge("ischemic stroke PCA", "level_2", weight=0.85)  # I63.5
G.add_edge("jejunum cancer", "level_2", weight=0.85)  # C17.1
G.add_edge("juvenile idiopathic arthritis systemic", "level_2", weight=0.85)  # M08.2
G.add_edge("kaposi sarcoma GI", "level_2", weight=0.85)  # C46.4
G.add_edge("kaposi sarcoma lung", "level_2", weight=0.85)  # C46.50
G.add_edge("kaposi sarcoma skin", "level_2", weight=0.85)  # C46.0
G.add_edge("lacrimal gland cancer", "level_2", weight=0.85)  # C69.5
G.add_edge("lacunar infarct", "level_2", weight=0.85)  # I63.0
G.add_edge("large cell lung cancer", "level_2", weight=0.85)  # C34.90
G.add_edge("large cell neuroendocrine carcinoma lung", "level_2", weight=0.85)  # C34.90
G.add_edge("large for gestational age", "level_2", weight=0.85)  # P08.1
G.add_edge("large granular lymphocyte leukemia", "level_2", weight=0.85)  # C91.8
G.add_edge("left bundle branch block", "level_2", weight=0.85)  # I44.7
G.add_edge("left ventricular noncompaction LVNC", "level_2", weight=0.85)  # I42.8
G.add_edge("leiomyosarcoma", "level_2", weight=0.85)  # C49.9
G.add_edge("libman sacks endocarditis lupus", "level_2", weight=0.85)  # I33.0
G.add_edge("limbic encephalitis autoimmune", "level_2", weight=0.85)  # G04.81
G.add_edge("lip cancer external lower", "level_2", weight=0.85)  # C00.1
G.add_edge("lip cancer external unspecified", "level_2", weight=0.85)  # C00.2
G.add_edge("lip cancer external upper", "level_2", weight=0.85)  # C00.0
G.add_edge("lip cancer inner lower", "level_2", weight=0.85)  # C00.4
G.add_edge("lip cancer inner upper", "level_2", weight=0.85)  # C00.3
G.add_edge("lip commissure cancer", "level_2", weight=0.85)  # C00.6
G.add_edge("liposarcoma", "level_2", weight=0.85)  # C49.9
G.add_edge("liposarcoma retroperitoneal", "level_2", weight=0.85)  # C49.4
G.add_edge("liposarcoma thigh", "level_2", weight=0.85)  # C49.21
G.add_edge("listerial meningitis meningoencephalitis", "level_2", weight=0.85)  # A32.11
G.add_edge("listerial meningoencephalitis", "level_2", weight=0.85)  # A32.12
G.add_edge("liver disease coagulopathy", "level_2", weight=0.85)  # K72.90
G.add_edge("liver transplant rejection acute", "level_2", weight=0.85)  # T86.41
G.add_edge("lobular carcinoma invasive", "level_2", weight=0.85)  # C50.119
G.add_edge("long QT syndrome", "level_2", weight=0.85)  # I45.81
G.add_edge("long QT syndrome type 1 KCNQ1", "level_2", weight=0.85)  # I45.81
G.add_edge("long QT syndrome type 2 KCNH2", "level_2", weight=0.85)  # I45.81
G.add_edge("long QT syndrome type 3 SCN5A", "level_2", weight=0.85)  # I45.81
G.add_edge("longRP tachycardia PJRT", "level_2", weight=0.85)  # I47.11
G.add_edge("lung adenocarcinoma peripheral", "level_2", weight=0.85)  # C34.30
G.add_edge("lymph node metastasis", "level_2", weight=0.85)  # C77.9
G.add_edge("lymphedema", "level_2", weight=0.85)  # I89.0
G.add_edge("lymphoma histiocytic sarcoma", "level_2", weight=0.85)  # C96.A
G.add_edge("lymphomatoid papulosis", "level_2", weight=0.85)  # C86.6
G.add_edge("lymphoplasmacytic lymphoma", "level_2", weight=0.85)  # C88.0
G.add_edge("malignant ACTH secreting pituitary", "level_2", weight=0.85)  # C75.1
G.add_edge("malignant ascites secondary", "level_2", weight=0.85)  # C78.6
G.add_edge("malignant carcinoid appendix", "level_2", weight=0.85)  # C7A.020
G.add_edge("malignant carcinoid bronchus", "level_2", weight=0.85)  # C7A.090
G.add_edge("malignant carcinoid tumor small intestine", "level_2", weight=0.85)  # C7A.01
G.add_edge("malignant fibrous histiocytoma", "level_2", weight=0.85)  # C49.9
G.add_edge("malignant melanoma skin", "level_2", weight=0.85)  # C43
G.add_edge("malignant neoplasm adrenal gland", "level_2", weight=0.85)  # C74
G.add_edge("malignant neoplasm anus anal canal", "level_2", weight=0.85)  # C21
G.add_edge("malignant neoplasm bladder", "level_2", weight=0.85)  # C67
G.add_edge("malignant neoplasm bone long bones", "level_2", weight=0.85)  # C40
G.add_edge("malignant neoplasm bone other sites", "level_2", weight=0.85)  # C41
G.add_edge("malignant neoplasm brain", "level_2", weight=0.85)  # C71
G.add_edge("malignant neoplasm breast female unspecified", "level_2", weight=0.85)  # C50.919
G.add_edge("malignant neoplasm breast male", "level_2", weight=0.85)  # C50.92
G.add_edge("malignant neoplasm central breast", "level_2", weight=0.85)  # C50.11
G.add_edge("malignant neoplasm cervix uteri", "level_2", weight=0.85)  # C53
G.add_edge("malignant neoplasm colon", "level_2", weight=0.85)  # C18
G.add_edge("malignant neoplasm corpus uteri", "level_2", weight=0.85)  # C54
G.add_edge("malignant neoplasm esophagus", "level_2", weight=0.85)  # C15
G.add_edge("malignant neoplasm extrahepatic bile ducts", "level_2", weight=0.85)  # C24
G.add_edge("malignant neoplasm eye", "level_2", weight=0.85)  # C69
G.add_edge("malignant neoplasm fallopian tube", "level_2", weight=0.85)  # C57.0
G.add_edge("malignant neoplasm floor of mouth", "level_2", weight=0.85)  # C04
G.add_edge("malignant neoplasm gallbladder", "level_2", weight=0.85)  # C23
G.add_edge("malignant neoplasm gum", "level_2", weight=0.85)  # C03
G.add_edge("malignant neoplasm hypopharynx", "level_2", weight=0.85)  # C12
G.add_edge("malignant neoplasm intrahepatic bile duct", "level_2", weight=0.85)  # C22.1
G.add_edge("malignant neoplasm kidney renal cell", "level_2", weight=0.85)  # C64
G.add_edge("malignant neoplasm larynx", "level_2", weight=0.85)  # C32
G.add_edge("malignant neoplasm lip", "level_2", weight=0.85)  # C00
G.add_edge("malignant neoplasm liver", "level_2", weight=0.85)  # C22.0
G.add_edge("malignant neoplasm lower lobe lung", "level_2", weight=0.85)  # C34.31
G.add_edge("malignant neoplasm lung unspecified", "level_2", weight=0.85)  # C34.90
G.add_edge("malignant neoplasm main bronchus", "level_2", weight=0.85)  # C34.00
G.add_edge("malignant neoplasm major salivary gland", "level_2", weight=0.85)  # C07
G.add_edge("malignant neoplasm maxillary sinus", "level_2", weight=0.85)  # C31.0
G.add_edge("malignant neoplasm middle ear", "level_2", weight=0.85)  # C30.1
G.add_edge("malignant neoplasm nasal cavity", "level_2", weight=0.85)  # C30.0
G.add_edge("malignant neoplasm nasopharynx", "level_2", weight=0.85)  # C11
G.add_edge("malignant neoplasm nipple areola", "level_2", weight=0.85)  # C50.01
G.add_edge("malignant neoplasm oropharynx", "level_2", weight=0.85)  # C10
G.add_edge("malignant neoplasm other lip oral pharynx", "level_2", weight=0.85)  # C14
G.add_edge("malignant neoplasm ovary", "level_2", weight=0.85)  # C56
G.add_edge("malignant neoplasm palate", "level_2", weight=0.85)  # C05
G.add_edge("malignant neoplasm pancreas body tail", "level_2", weight=0.85)  # C25.1
G.add_edge("malignant neoplasm pancreas head", "level_2", weight=0.85)  # C25.0
G.add_edge("malignant neoplasm pancreas unspecified", "level_2", weight=0.85)  # C25.9
G.add_edge("malignant neoplasm parathyroid", "level_2", weight=0.85)  # C75.0
G.add_edge("malignant neoplasm penis", "level_2", weight=0.85)  # C60
G.add_edge("malignant neoplasm pineal gland", "level_2", weight=0.85)  # C75.3
G.add_edge("malignant neoplasm pituitary", "level_2", weight=0.85)  # C75.1
G.add_edge("malignant neoplasm placenta", "level_2", weight=0.85)  # C58
G.add_edge("malignant neoplasm pleura", "level_2", weight=0.85)  # C38.4
G.add_edge("malignant neoplasm prostate", "level_2", weight=0.85)  # C61
G.add_edge("malignant neoplasm rectum", "level_2", weight=0.85)  # C19
G.add_edge("malignant neoplasm renal pelvis", "level_2", weight=0.85)  # C65
G.add_edge("malignant neoplasm scrotum", "level_2", weight=0.85)  # C63.2
G.add_edge("malignant neoplasm small intestine", "level_2", weight=0.85)  # C17
G.add_edge("malignant neoplasm spinal cord", "level_2", weight=0.85)  # C72.0
G.add_edge("malignant neoplasm stomach", "level_2", weight=0.85)  # C16
G.add_edge("malignant neoplasm testis", "level_2", weight=0.85)  # C62
G.add_edge("malignant neoplasm thymus", "level_2", weight=0.85)  # C37
G.add_edge("malignant neoplasm thyroid gland", "level_2", weight=0.85)  # C73
G.add_edge("malignant neoplasm tongue", "level_2", weight=0.85)  # C01
G.add_edge("malignant neoplasm tonsil", "level_2", weight=0.85)  # C09
G.add_edge("malignant neoplasm trachea", "level_2", weight=0.85)  # C33
G.add_edge("malignant neoplasm upper lobe lung", "level_2", weight=0.85)  # C34.11
G.add_edge("malignant neoplasm ureter", "level_2", weight=0.85)  # C66
G.add_edge("malignant neoplasm urethra", "level_2", weight=0.85)  # C68.0
G.add_edge("malignant neoplasm vagina", "level_2", weight=0.85)  # C52
G.add_edge("malignant neoplasm vulva", "level_2", weight=0.85)  # C51
G.add_edge("malignant pleural effusion secondary", "level_2", weight=0.85)  # C78.2
G.add_edge("malignant pleural effusion tumor", "level_2", weight=0.85)  # C38.4
G.add_edge("mantle cell lymphoma", "level_2", weight=0.85)  # C83.1
G.add_edge("mantle cell lymphoma blastoid", "level_2", weight=0.85)  # C83.10
G.add_edge("marantic endocarditis cancer", "level_2", weight=0.85)  # I33.0
G.add_edge("marginal zone lymphoma", "level_2", weight=0.85)  # C83.0
G.add_edge("mast cell leukemia", "level_2", weight=0.85)  # C94.30
G.add_edge("mastitis puerperal", "level_2", weight=0.85)  # O91.2
G.add_edge("mastocytosis indolent systemic", "level_2", weight=0.85)  # D47.02
G.add_edge("measles complicated by encephalitis", "level_2", weight=0.85)  # B05.0
G.add_edge("mechanical complication MI MR", "level_2", weight=0.85)  # I23.5
G.add_edge("mechanical complication MI VSD", "level_2", weight=0.85)  # I23.2
G.add_edge("mechanical complication MI free wall", "level_2", weight=0.85)  # I23.0
G.add_edge("meconium aspiration syndrome", "level_2", weight=0.85)  # P24.01
G.add_edge("mediastinal germ cell tumor", "level_2", weight=0.85)  # C38.3
G.add_edge("mediastinal lymphoma primary", "level_2", weight=0.85)  # C83.30
G.add_edge("mediastinum cancer", "level_2", weight=0.85)  # C38.3
G.add_edge("medullary thyroid carcinoma", "level_2", weight=0.85)  # C73
G.add_edge("medulloblastoma", "level_2", weight=0.85)  # C71.6
G.add_edge("melanoma face", "level_2", weight=0.85)  # C43.31
G.add_edge("melanoma trunk", "level_2", weight=0.85)  # C43.51
G.add_edge("meningioma malignant", "level_2", weight=0.85)  # C70
G.add_edge("meningitis Haemophilus influenzae type b", "level_2", weight=0.85)  # G00.0
G.add_edge("meningococcal arthritis", "level_2", weight=0.85)  # A39.83
G.add_edge("meningococcal carditis", "level_2", weight=0.85)  # A39.5
G.add_edge("meningococcal conjunctivitis", "level_2", weight=0.85)  # A39.89
G.add_edge("meningococcal encephalitis", "level_2", weight=0.85)  # A39.81
G.add_edge("meningococcal meningitis", "level_2", weight=0.85)  # A39.0
G.add_edge("meningococcal other specified", "level_2", weight=0.85)  # A39.89
G.add_edge("meningococcemia unspecified", "level_2", weight=0.85)  # A39.9
G.add_edge("merkel cell carcinoma skin", "level_2", weight=0.85)  # C44.9
G.add_edge("mesenteric lymphadenitis", "level_2", weight=0.85)  # I88.0
G.add_edge("mesothelioma pericardial", "level_2", weight=0.85)  # C45.2
G.add_edge("mesothelioma peritoneum", "level_2", weight=0.85)  # C45.1
G.add_edge("mesothelioma pleura", "level_2", weight=0.85)  # C45.0
G.add_edge("missed abortion", "level_2", weight=0.85)  # O02.1
G.add_edge("mitral regurgitation", "level_2", weight=0.85)  # I34.0
G.add_edge("mitral regurgitation acute papillary", "level_2", weight=0.85)  # I34.0
G.add_edge("mitral stenosis rheumatic severe", "level_2", weight=0.85)  # I05.0
G.add_edge("mitral valve prolapse", "level_2", weight=0.85)  # I34.1
G.add_edge("mitral valve prolapse MVP Barlow", "level_2", weight=0.85)  # I34.1
G.add_edge("mixed germ cell testis", "level_2", weight=0.85)  # C62.90
G.add_edge("mosquito borne encephalitis unspecified", "level_2", weight=0.85)  # A83.9
G.add_edge("mosquito-borne viral encephalitis", "level_2", weight=0.85)  # A83
G.add_edge("moyamoya disease", "level_2", weight=0.85)  # I67.5
G.add_edge("mu heavy chain disease", "level_2", weight=0.85)  # C88.2
G.add_edge("mucinous carcinoma breast", "level_2", weight=0.85)  # C50.919
G.add_edge("multifocal atrial tachycardia MAT", "level_2", weight=0.85)  # I47.19
G.add_edge("multiple myeloma", "level_2", weight=0.85)  # C90.0
G.add_edge("multiple myeloma hyperviscosity", "level_2", weight=0.85)  # C90.00
G.add_edge("mumps encephalitis", "level_2", weight=0.85)  # B26.2
G.add_edge("muscle invasive bladder cancer T2-T4", "level_2", weight=0.85)  # C67.9
G.add_edge("mycosis fungoides", "level_2", weight=0.85)  # C84.0
G.add_edge("mycosis fungoides CTCL patch plaque", "level_2", weight=0.85)  # C84.01
G.add_edge("mycosis fungoides tumor stage", "level_2", weight=0.85)  # C84.01
G.add_edge("myelodysplastic syndrome", "level_2", weight=0.85)  # C94.0
G.add_edge("myeloid sarcoma", "level_2", weight=0.85)  # C92.30
G.add_edge("nasal septum cancer", "level_2", weight=0.85)  # C30.0
G.add_edge("nasopharynx lateral wall", "level_2", weight=0.85)  # C11.2
G.add_edge("nasopharynx posterior wall", "level_2", weight=0.85)  # C11.1
G.add_edge("nasopharynx superior wall", "level_2", weight=0.85)  # C11.0
G.add_edge("neonatal E coli meningitis", "level_2", weight=0.85)  # G00.3
G.add_edge("neonatal abstinence syndrome NAS", "level_2", weight=0.85)  # P96.1
G.add_edge("neonatal alloimmune thrombocytopenia NAIT", "level_2", weight=0.85)  # P61.0
G.add_edge("neonatal bacterial meningitis group B strep", "level_2", weight=0.85)  # G00.2
G.add_edge("neonatal herpes disseminated", "level_2", weight=0.85)  # P35.2
G.add_edge("neonatal hypoglycemia", "level_2", weight=0.85)  # P70.4
G.add_edge("neonatal lupus", "level_2", weight=0.85)  # P37.2
G.add_edge("nephrogenic systemic fibrosis NSF", "level_2", weight=0.85)  # L90.8
G.add_edge("neuroblastoma adrenal", "level_2", weight=0.85)  # C74.1
G.add_edge("nodal marginal zone lymphoma", "level_2", weight=0.85)  # C83.0
G.add_edge("non-seminoma testis", "level_2", weight=0.85)  # C62.9
G.add_edge("obstetric antiphospholipid syndrome", "level_2", weight=0.85)  # O99.1
G.add_edge("obstetric cholestasis", "level_2", weight=0.85)  # O26.61
G.add_edge("obstructed labour shoulder impaction", "level_2", weight=0.85)  # O64.4
G.add_edge("oligodendroglioma", "level_2", weight=0.85)  # C71.9
G.add_edge("oligodendroglioma IDH 1p19q", "level_2", weight=0.85)  # C71.9
G.add_edge("oligohydramnios", "level_2", weight=0.85)  # O41.0
G.add_edge("orbit cancer", "level_2", weight=0.85)  # C69.60
G.add_edge("oropharynx lateral wall", "level_2", weight=0.85)  # C10.1
G.add_edge("oropharynx posterior wall", "level_2", weight=0.85)  # C10.2
G.add_edge("osteosarcoma", "level_2", weight=0.85)  # C41.9
G.add_edge("osteosarcoma distal femur", "level_2", weight=0.85)  # C40.20
G.add_edge("osteosarcoma proximal humerus", "level_2", weight=0.85)  # C40.00
G.add_edge("osteosarcoma proximal tibia", "level_2", weight=0.85)  # C40.20
G.add_edge("other liver cancers", "level_2", weight=0.85)  # C22.8
G.add_edge("other mosquito borne encephalitis", "level_2", weight=0.85)  # A83.8
G.add_edge("other pancreatic cancer", "level_2", weight=0.85)  # C25.8
G.add_edge("other pharynx cancer", "level_2", weight=0.85)  # C14.2
G.add_edge("other specified viral encephalitis", "level_2", weight=0.85)  # A85.8
G.add_edge("other tick borne encephalitis", "level_2", weight=0.85)  # A84.8
G.add_edge("other viral meningitis", "level_2", weight=0.85)  # A87.8
G.add_edge("ovarian cancer BRCA hereditary", "level_2", weight=0.85)  # C56.9
G.add_edge("ovarian cancer platinum resistant", "level_2", weight=0.85)  # C56.9
G.add_edge("ovarian clear cell carcinoma", "level_2", weight=0.85)  # C56.9
G.add_edge("ovarian germ cell dysgerminoma", "level_2", weight=0.85)  # C56.9
G.add_edge("ovarian granulosa cell tumor", "level_2", weight=0.85)  # C56.9
G.add_edge("ovarian mucinous carcinoma", "level_2", weight=0.85)  # C56.9
G.add_edge("ovarian serous carcinoma high grade", "level_2", weight=0.85)  # C56.9
G.add_edge("overlapping lip cancer", "level_2", weight=0.85)  # C00.8
G.add_edge("pancreatic NET non-functional", "level_2", weight=0.85)  # C25.4
G.add_edge("pancreatic body carcinoma", "level_2", weight=0.85)  # C25.1
G.add_edge("pancreatic head carcinoma", "level_2", weight=0.85)  # C25.0
G.add_edge("pancreatic mucinous cystic malignant", "level_2", weight=0.85)  # C25.9
G.add_edge("pancreatic tail carcinoma", "level_2", weight=0.85)  # C25.2
G.add_edge("papillary renal carcinoma type 1", "level_2", weight=0.85)  # C64.9
G.add_edge("papillary thyroid cancer classical variant", "level_2", weight=0.85)  # C73
G.add_edge("papillary thyroid cancer follicular variant", "level_2", weight=0.85)  # C73
G.add_edge("papillary thyroid cancer tall cell", "level_2", weight=0.85)  # C73
G.add_edge("papillary thyroid carcinoma", "level_2", weight=0.85)  # C73
G.add_edge("paraganglioma malignant", "level_2", weight=0.85)  # C75.5
G.add_edge("parathyroid carcinoma", "level_2", weight=0.85)  # C75.0
G.add_edge("parosteal osteosarcoma", "level_2", weight=0.85)  # C40.20
G.add_edge("parotid gland cancer", "level_2", weight=0.85)  # C07
G.add_edge("patent foramen ovale cryptogenic stroke", "level_2", weight=0.85)  # Q21.1
G.add_edge("penile squamous cell carcinoma", "level_2", weight=0.85)  # C60.9
G.add_edge("pericardial effusion", "level_2", weight=0.85)  # I31.3
G.add_edge("pericarditis bacterial purulent", "level_2", weight=0.85)  # I30.1
G.add_edge("peritoneal carcinomatosis", "level_2", weight=0.85)  # C78.6
G.add_edge("peritoneal primary serous carcinoma", "level_2", weight=0.85)  # C48.2
G.add_edge("peritoneal serous carcinoma primary", "level_2", weight=0.85)  # C48.2
G.add_edge("pheochromocytoma malignant", "level_2", weight=0.85)  # C74.1
G.add_edge("phlebitis superficial vein", "level_2", weight=0.85)  # I80.0
G.add_edge("phyllodes tumor malignant", "level_2", weight=0.85)  # C50.919
G.add_edge("pineoblastoma", "level_2", weight=0.85)  # C75.3
G.add_edge("placenta previa", "level_2", weight=0.85)  # O44.0
G.add_edge("placental abruption", "level_2", weight=0.85)  # O45.9
G.add_edge("placental site trophoblastic tumor", "level_2", weight=0.85)  # C58
G.add_edge("plasma cell leukemia", "level_2", weight=0.85)  # C90.1
G.add_edge("plasmacytoma bone solitary", "level_2", weight=0.85)  # C90.3
G.add_edge("plasmacytoma solitary", "level_2", weight=0.85)  # C90.3
G.add_edge("pleural mesothelioma epithelioid", "level_2", weight=0.85)  # C45.0
G.add_edge("pleural mesothelioma sarcomatoid", "level_2", weight=0.85)  # C45.0
G.add_edge("poisoning aspirin", "level_2", weight=0.85)  # T39.0
G.add_edge("poisoning benzodiazepines", "level_2", weight=0.85)  # T42.4
G.add_edge("poisoning opioids", "level_2", weight=0.85)  # T40.2
G.add_edge("poisoning organophosphate", "level_2", weight=0.85)  # T60.0
G.add_edge("poisoning paracetamol", "level_2", weight=0.85)  # T39.1
G.add_edge("poisoning tricyclic antidepressants", "level_2", weight=0.85)  # T43.0
G.add_edge("polyhydramnios", "level_2", weight=0.85)  # O40.9
G.add_edge("portal vein thrombosis", "level_2", weight=0.85)  # I81
G.add_edge("portal vein thrombosis PVT", "level_2", weight=0.85)  # I81
G.add_edge("post MI pericarditis Dressler", "level_2", weight=0.85)  # I24.1
G.add_edge("postcricoid area cancer", "level_2", weight=0.85)  # C13.0
G.add_edge("postpartum hemorrhage primary", "level_2", weight=0.85)  # O72.0
G.add_edge("postpartum hemorrhage secondary", "level_2", weight=0.85)  # O72.2
G.add_edge("precipitous labour", "level_2", weight=0.85)  # O62.3
G.add_edge("preterm labor", "level_2", weight=0.85)  # O60.0
G.add_edge("primary CNS lymphoma", "level_2", weight=0.85)  # C83.3
G.add_edge("primary cutaneous CD4 lymphoma", "level_2", weight=0.85)  # C84.9
G.add_edge("primary cutaneous follicle center", "level_2", weight=0.85)  # C82.90
G.add_edge("primary lymphedema", "level_2", weight=0.85)  # I89.0
G.add_edge("primary mediastinal DLBCL", "level_2", weight=0.85)  # C83.30
G.add_edge("primary myelofibrosis", "level_2", weight=0.85)  # C94.4
G.add_edge("propofol infusion syndrome", "level_2", weight=0.85)  # T41.291
G.add_edge("prostate adenocarcinoma Gleason", "level_2", weight=0.85)  # C61
G.add_edge("prostate cancer biochemical recurrence", "level_2", weight=0.85)  # C61
G.add_edge("prostate cancer hormone sensitive mCSPC", "level_2", weight=0.85)  # C61
G.add_edge("prostate cancer oligo-metastatic", "level_2", weight=0.85)  # C61
G.add_edge("prosthetic valve dysfunction", "level_2", weight=0.85)  # T82.09
G.add_edge("protein losing enteropathy lymphangiectasia", "level_2", weight=0.85)  # I89.0
G.add_edge("pseudomyxoma peritonei", "level_2", weight=0.85)  # C78.6
G.add_edge("puerperal sepsis", "level_2", weight=0.85)  # O85
G.add_edge("pulmonary arterial hypertension idiopathic", "level_2", weight=0.85)  # I27.0
G.add_edge("pulmonary blastoma", "level_2", weight=0.85)  # C34.90
G.add_edge("pulmonary capillary hemangiomatosis", "level_2", weight=0.85)  # I28.8
G.add_edge("pulmonary carcinoid typical", "level_2", weight=0.85)  # C7A.090
G.add_edge("pulmonary embolism acute", "level_2", weight=0.85)  # I26.09
G.add_edge("pulmonary embolism pregnancy", "level_2", weight=0.85)  # O88.2
G.add_edge("pulmonary embolism with cor pulmonale", "level_2", weight=0.85)  # I26.01
G.add_edge("pulmonary regurgitation", "level_2", weight=0.85)  # I37.1
G.add_edge("pulmonary regurgitation post-repair TOF", "level_2", weight=0.85)  # I37.1
G.add_edge("pulmonary veno-occlusive disease", "level_2", weight=0.85)  # I28.8
G.add_edge("pyriform sinus cancer", "level_2", weight=0.85)  # C12
G.add_edge("rectal carcinoma", "level_2", weight=0.85)  # C20
G.add_edge("rectosigmoid junction cancer", "level_2", weight=0.85)  # C19
G.add_edge("recurrent bacterial meningitis", "level_2", weight=0.85)  # G00.9
G.add_edge("recurrent miscarriage", "level_2", weight=0.85)  # O26.2
G.add_edge("reinfarction early", "level_2", weight=0.85)  # I22.9
G.add_edge("renal clear cell carcinoma", "level_2", weight=0.85)  # C64.9
G.add_edge("renal collecting duct carcinoma", "level_2", weight=0.85)  # C64.9
G.add_edge("respiratory distress syndrome newborn", "level_2", weight=0.85)  # P22.0
G.add_edge("restrictive cardiomyopathy", "level_2", weight=0.85)  # I42.5
G.add_edge("retained placenta", "level_2", weight=0.85)  # O73.0
G.add_edge("retinoblastoma", "level_2", weight=0.85)  # C69.2
G.add_edge("retinoblastoma bilateral", "level_2", weight=0.85)  # C69.21
G.add_edge("retinoblastoma unilateral", "level_2", weight=0.85)  # C69.20
G.add_edge("retinopathy of prematurity", "level_2", weight=0.85)  # P35.1
G.add_edge("retromolar area cancer", "level_2", weight=0.85)  # C06.2
G.add_edge("reversible cerebral vasoconstriction RCVS", "level_2", weight=0.85)  # I67.841
G.add_edge("rhabdomyosarcoma", "level_2", weight=0.85)  # C49.9
G.add_edge("rheumatic aortic regurgitation", "level_2", weight=0.85)  # I06.1
G.add_edge("rheumatic fever with carditis", "level_2", weight=0.85)  # I01.1
G.add_edge("rheumatic mitral regurgitation", "level_2", weight=0.85)  # I05.1
G.add_edge("right bundle branch block", "level_2", weight=0.85)  # I45.10
G.add_edge("rubella with encephalitis", "level_2", weight=0.85)  # B06.01
G.add_edge("second degree heart block Mobitz I", "level_2", weight=0.85)  # I44.1
G.add_edge("second degree heart block Mobitz II", "level_2", weight=0.85)  # I44.1
G.add_edge("secondary liver metastasis", "level_2", weight=0.85)  # C78.7
G.add_edge("secondary lung metastasis", "level_2", weight=0.85)  # C78.00
G.add_edge("secondary lymphedema", "level_2", weight=0.85)  # I97.2
G.add_edge("secondary syphilis encephalitis", "level_2", weight=0.85)  # A51.41
G.add_edge("selective fetal growth restriction sFGR", "level_2", weight=0.85)  # O43.8
G.add_edge("seminoma testis", "level_2", weight=0.85)  # C62.9
G.add_edge("serum sickness drug reaction", "level_2", weight=0.85)  # T78.1
G.add_edge("severe fetal growth restriction placental", "level_2", weight=0.85)  # P05.1
G.add_edge("short QT syndrome", "level_2", weight=0.85)  # I45.81
G.add_edge("shoulder dystocia", "level_2", weight=0.85)  # O66.0
G.add_edge("sigmoid colon cancer", "level_2", weight=0.85)  # C18.7
G.add_edge("small bowel neuroendocrine tumor NET", "level_2", weight=0.85)  # C7A.019
G.add_edge("small cell lung cancer", "level_2", weight=0.85)  # C34.90
G.add_edge("small lymphocytic lymphoma SLL", "level_2", weight=0.85)  # C91.1
G.add_edge("snake bite", "level_2", weight=0.85)  # T63.0
G.add_edge("soft palate cancer", "level_2", weight=0.85)  # C05.1
G.add_edge("somatostatinoma", "level_2", weight=0.85)  # C25.4
G.add_edge("sphenoid sinus cancer", "level_2", weight=0.85)  # C31.3
G.add_edge("spinal cord injury neurogenic bladder", "level_2", weight=0.85)  # G95.89
G.add_edge("spinal cord metastasis", "level_2", weight=0.85)  # C79.49
G.add_edge("splenic diffuse small B cell", "level_2", weight=0.85)  # C83.90
G.add_edge("splenic flexure cancer", "level_2", weight=0.85)  # C18.5
G.add_edge("splenic marginal zone lymphoma", "level_2", weight=0.85)  # C83.0
G.add_edge("spontaneous abortion complete", "level_2", weight=0.85)  # O03.9
G.add_edge("squamous cell carcinoma skin", "level_2", weight=0.85)  # C44.92
G.add_edge("squamous cell esophagus", "level_2", weight=0.85)  # C15.3
G.add_edge("stable angina pectoris", "level_2", weight=0.85)  # I20.9
G.add_edge("stomach antrum cancer", "level_2", weight=0.85)  # C16.3
G.add_edge("stomach body cancer", "level_2", weight=0.85)  # C16.2
G.add_edge("stomach cardia cancer", "level_2", weight=0.85)  # C16.0
G.add_edge("stomach fundus cancer", "level_2", weight=0.85)  # C16.1
G.add_edge("stomach greater curvature", "level_2", weight=0.85)  # C16.6
G.add_edge("stomach lesser curvature", "level_2", weight=0.85)  # C16.5
G.add_edge("stomach pylorus cancer", "level_2", weight=0.85)  # C16.4
G.add_edge("subacute bacterial endocarditis", "level_2", weight=0.85)  # I33.0
G.add_edge("subacute sclerosing panencephalitis", "level_2", weight=0.85)  # A81.1
G.add_edge("subcutaneous panniculitis T cell", "level_2", weight=0.85)  # C84.9
G.add_edge("subglottis cancer", "level_2", weight=0.85)  # C32.2
G.add_edge("sublingual gland cancer", "level_2", weight=0.85)  # C08.1
G.add_edge("submandibular gland cancer", "level_2", weight=0.85)  # C08.0
G.add_edge("sudden cardiac death", "level_2", weight=0.85)  # I46.1
G.add_edge("superior sulcus Pancoast tumor", "level_2", weight=0.85)  # C34.10
G.add_edge("superior vena cava syndrome", "level_2", weight=0.85)  # I87.1
G.add_edge("supraglottis cancer", "level_2", weight=0.85)  # C32.1
G.add_edge("supraventricular tachycardia", "level_2", weight=0.85)  # I47.1
G.add_edge("surfactant replacement therapy", "level_2", weight=0.85)  # P22.0
G.add_edge("symphysis pubis diastasis", "level_2", weight=0.85)  # O26.71
G.add_edge("synovial sarcoma knee", "level_2", weight=0.85)  # C49.2
G.add_edge("systemic lupus erythematosus", "level_2", weight=0.85)  # M32.9
G.add_edge("systemic mastocytosis with SM-AHN", "level_2", weight=0.85)  # D47.02
G.add_edge("systemic sclerosis diffuse", "level_2", weight=0.85)  # M34.0
G.add_edge("systemic sclerosis limited CREST", "level_2", weight=0.85)  # M34.1
G.add_edge("tachycardia induced cardiomyopathy", "level_2", weight=0.85)  # I42.9
G.add_edge("testicular choriocarcinoma", "level_2", weight=0.85)  # C62.90
G.add_edge("testicular embryonal carcinoma", "level_2", weight=0.85)  # C62.90
G.add_edge("testicular pure seminoma", "level_2", weight=0.85)  # C62.90
G.add_edge("testicular teratoma mature", "level_2", weight=0.85)  # C62.90
G.add_edge("testicular yolk sac tumor", "level_2", weight=0.85)  # C62.90
G.add_edge("thoracic aortic aneurysm", "level_2", weight=0.85)  # I71.2
G.add_edge("thoracic outlet syndrome vascular", "level_2", weight=0.85)  # I77.89
G.add_edge("thrombophilia pregnancy APS", "level_2", weight=0.85)  # O99.1
G.add_edge("thrombotic thrombocytopenic purpura", "level_2", weight=0.85)  # M31.1
G.add_edge("thrombotic thrombocytopenic purpura TTP", "level_2", weight=0.85)  # M31.1
G.add_edge("thrombotic thrombocytopenic purpura hereditary", "level_2", weight=0.85)  # M31.1
G.add_edge("thymic carcinoid NET", "level_2", weight=0.85)  # C37
G.add_edge("thymic carcinoma", "level_2", weight=0.85)  # C37
G.add_edge("thymoma malignant", "level_2", weight=0.85)  # C37
G.add_edge("tick borne encephalitis Central European", "level_2", weight=0.85)  # A84.0
G.add_edge("tick borne encephalitis unspecified", "level_2", weight=0.85)  # A84.9
G.add_edge("tick-borne viral encephalitis", "level_2", weight=0.85)  # A84
G.add_edge("tongue base cancer", "level_2", weight=0.85)  # C01
G.add_edge("tongue dorsal surface cancer", "level_2", weight=0.85)  # C02.0
G.add_edge("tongue lateral border cancer", "level_2", weight=0.85)  # C02.1
G.add_edge("tongue overlapping sites", "level_2", weight=0.85)  # C02.8
G.add_edge("tongue ventral surface cancer", "level_2", weight=0.85)  # C02.2
G.add_edge("tonsil anterior pillar cancer", "level_2", weight=0.85)  # C09.0
G.add_edge("tonsillar fossa cancer", "level_2", weight=0.85)  # C09.1
G.add_edge("toxoplasma meningoencephalitis", "level_2", weight=0.85)  # B58.2
G.add_edge("tramadol serotonin syndrome", "level_2", weight=0.85)  # T42.8
G.add_edge("transient neonatal myasthenia", "level_2", weight=0.85)  # P94.0
G.add_edge("transient tachypnea newborn", "level_2", weight=0.85)  # P22.1
G.add_edge("transitional cell bladder carcinoma", "level_2", weight=0.85)  # C67.9
G.add_edge("transverse colon cancer", "level_2", weight=0.85)  # C18.4
G.add_edge("tricuspid regurgitation", "level_2", weight=0.85)  # I36.1
G.add_edge("tricuspid regurgitation functional", "level_2", weight=0.85)  # I07.1
G.add_edge("triple negative breast cancer", "level_2", weight=0.85)  # C50.919
G.add_edge("tubular carcinoma breast", "level_2", weight=0.85)  # C50.919
G.add_edge("twin to twin transfusion syndrome", "level_2", weight=0.85)  # O43.0
G.add_edge("unstable angina", "level_2", weight=0.85)  # I20.0
G.add_edge("unstable angina crescendo", "level_2", weight=0.85)  # I20.0
G.add_edge("upper lobe adenocarcinoma", "level_2", weight=0.85)  # C34.11
G.add_edge("upper lobe squamous cell", "level_2", weight=0.85)  # C34.11
G.add_edge("upper tract urothelial carcinoma", "level_2", weight=0.85)  # C65.9
G.add_edge("upper urinary tract TCC renal pelvis", "level_2", weight=0.85)  # C65.9
G.add_edge("ureteral TCC", "level_2", weight=0.85)  # C66.9
G.add_edge("uterine atony", "level_2", weight=0.85)  # O62.2
G.add_edge("uterine inversion puerperal", "level_2", weight=0.85)  # O71.2
G.add_edge("uterine leiomyosarcoma", "level_2", weight=0.85)  # C54.1
G.add_edge("uterine papillary serous carcinoma", "level_2", weight=0.85)  # C54.1
G.add_edge("uveal melanoma choroidal", "level_2", weight=0.85)  # C69.32
G.add_edge("uvula cancer", "level_2", weight=0.85)  # C05.2
G.add_edge("vaginal clear cell carcinoma", "level_2", weight=0.85)  # C52
G.add_edge("vaginal squamous cell carcinoma", "level_2", weight=0.85)  # C52
G.add_edge("varicella encephalitis", "level_2", weight=0.85)  # B01.11
G.add_edge("varicella encephalitis with meningitis", "level_2", weight=0.85)  # B01.11
G.add_edge("varicocele", "level_2", weight=0.85)  # I86.1
G.add_edge("varicose vein with ulcer", "level_2", weight=0.85)  # I83.0
G.add_edge("varicose veins lower limbs", "level_2", weight=0.85)  # I83.9
G.add_edge("vasa previa", "level_2", weight=0.85)  # O44.1
G.add_edge("venous stasis leg ulcer", "level_2", weight=0.85)  # I83.009
G.add_edge("ventricular septal defect", "level_2", weight=0.85)  # I23.2
G.add_edge("ventricular tachycardia", "level_2", weight=0.85)  # I47.2
G.add_edge("verrucous carcinoma oral florid", "level_2", weight=0.85)  # C00.9
G.add_edge("vestibule mouth cancer", "level_2", weight=0.85)  # C06.1
G.add_edge("viral encephalitis unspecified", "level_2", weight=0.85)  # A86
G.add_edge("viral meningitis enterovirus", "level_2", weight=0.85)  # G02
G.add_edge("viral meningitis unspecified", "level_2", weight=0.85)  # A87.9
G.add_edge("viral pericarditis", "level_2", weight=0.85)  # I30.1
G.add_edge("vulvar Paget disease extramammary", "level_2", weight=0.85)  # C51.9
G.add_edge("vulvar melanoma", "level_2", weight=0.85)  # C51.9
G.add_edge("vulvar squamous cell carcinoma", "level_2", weight=0.85)  # C51.9
G.add_edge("zoster encephalitis meningitis", "level_2", weight=0.85)  # B02.0

# --- level_3: URGENT (weight=0.7) ---

G.add_edge("22q11 deletion DiGeorge VCFS", "level_3", weight=0.7)  # D82.1
G.add_edge("3-methylcrotonyl-CoA carboxylase", "level_3", weight=0.7)  # E71.112
G.add_edge("3-methylglutaconic aciduria", "level_3", weight=0.7)  # E71.1
G.add_edge("ACL rupture", "level_3", weight=0.7)  # S83.5
G.add_edge("ADA SCID", "level_3", weight=0.7)  # D81.3
G.add_edge("AIN anal intraepithelial", "level_3", weight=0.7)  # D01.3
G.add_edge("AL cardiac amyloidosis", "level_3", weight=0.7)  # E85.4
G.add_edge("ALPS autoimmune lymphoproliferative", "level_3", weight=0.7)  # D89.82
G.add_edge("ALS amyotrophic lateral sclerosis", "level_3", weight=0.7)  # G12.21
G.add_edge("ALS frontotemporal dementia", "level_3", weight=0.7)  # G12.21
G.add_edge("ANCA vasculitis nephritis GPA MPA", "level_3", weight=0.7)  # N08
G.add_edge("Addison disease autoimmune", "level_3", weight=0.7)  # E27.1
G.add_edge("Alexander disease GFAP", "level_3", weight=0.7)  # E75.23
G.add_edge("Alport syndrome", "level_3", weight=0.7)  # Q87.81
G.add_edge("Alzheimer dementia early onset", "level_3", weight=0.7)  # F00.00
G.add_edge("Alzheimer dementia late onset", "level_3", weight=0.7)  # F00.10
G.add_edge("Alzheimer dementia with behavioral disturbance", "level_3", weight=0.7)  # F00.11
G.add_edge("Andersen-Tawil syndrome", "level_3", weight=0.7)  # G72.3
G.add_edge("Angelman syndrome", "level_3", weight=0.7)  # Q93.51
G.add_edge("Angelman syndrome epilepsy", "level_3", weight=0.7)  # Q93.51
G.add_edge("Argentine hemorrhagic fever Junin", "level_3", weight=0.7)  # A96.0
G.add_edge("Arnold-Chiari malformation", "level_3", weight=0.7)  # Q07.0
G.add_edge("B12 deficiency anemia other", "level_3", weight=0.7)  # D51.9
G.add_edge("Bardet-Biedl syndrome nephropathy", "level_3", weight=0.7)  # Q61.9
G.add_edge("Barrett esophagus with dysplasia", "level_3", weight=0.7)  # K22.71
G.add_edge("Barrett esophagus without dysplasia", "level_3", weight=0.7)  # K22.70
G.add_edge("Barth syndrome tafazzin", "level_3", weight=0.7)  # G71.2
G.add_edge("Bartter syndrome NKCCl", "level_3", weight=0.7)  # E87.6
G.add_edge("Becker muscular dystrophy", "level_3", weight=0.7)  # G71.01
G.add_edge("Beckwith-Wiedemann BWS", "level_3", weight=0.7)  # Q87.3
G.add_edge("Bell palsy facial nerve", "level_3", weight=0.7)  # G51.0
G.add_edge("Bernard-Soulier syndrome GPIb", "level_3", weight=0.7)  # D69.1
G.add_edge("Boerhaave syndrome", "level_3", weight=0.7)  # K22.3
G.add_edge("Bolivian hemorrhagic fever Machupo", "level_3", weight=0.7)  # A96.1
G.add_edge("Bowen disease skin", "level_3", weight=0.7)  # D04.9
G.add_edge("Brazilian purpuric fever", "level_3", weight=0.7)  # A48.4
G.add_edge("Brody disease", "level_3", weight=0.7)  # G71.19
G.add_edge("Brugada syndrome type 1", "level_3", weight=0.7)  # I49.8
G.add_edge("C diff fulminant toxic megacolon", "level_3", weight=0.7)  # A04.72
G.add_edge("C difficile colitis not recurrent", "level_3", weight=0.7)  # A04.72
G.add_edge("C difficile colitis recurrent", "level_3", weight=0.7)  # A04.71
G.add_edge("C1q nephropathy", "level_3", weight=0.7)  # N04.8
G.add_edge("C3 glomerulopathy", "level_3", weight=0.7)  # N04.8
G.add_edge("CHARGE syndrome", "level_3", weight=0.7)  # Q89.8
G.add_edge("CHARGE syndrome CHD7", "level_3", weight=0.7)  # Q89.8
G.add_edge("CHILD syndrome congenital", "level_3", weight=0.7)  # Q80.8
G.add_edge("CIDP chronic inflammatory", "level_3", weight=0.7)  # G61.81
G.add_edge("CIN I cervical mild dysplasia", "level_3", weight=0.7)  # D06.0
G.add_edge("CIN II cervical moderate", "level_3", weight=0.7)  # D06.1
G.add_edge("COPD exacerbation", "level_3", weight=0.7)  # J44.1
G.add_edge("COPD unspecified", "level_3", weight=0.7)  # J44.9
G.add_edge("COVID-19", "level_3", weight=0.7)  # U07.1
G.add_edge("COVID-19 suspected", "level_3", weight=0.7)  # U07.2
G.add_edge("CPVT catecholaminergic polymorphic", "level_3", weight=0.7)  # I49.8
G.add_edge("Canavan disease aspartoacylase", "level_3", weight=0.7)  # E71.2
G.add_edge("Charcot-Marie-Tooth disease", "level_3", weight=0.7)  # G60.0
G.add_edge("Charcot-Marie-Tooth type 1 demyelinating", "level_3", weight=0.7)  # G60.0
G.add_edge("Charcot-Marie-Tooth type 2 axonal", "level_3", weight=0.7)  # G60.0
G.add_edge("Chediak-Higashi neutrophil", "level_3", weight=0.7)  # D71
G.add_edge("Chediak-Higashi syndrome", "level_3", weight=0.7)  # E70.330
G.add_edge("Chikungunya fever no joint", "level_3", weight=0.7)  # A92.0
G.add_edge("Chikungunya with arthritis", "level_3", weight=0.7)  # A92.0
G.add_edge("Clostridium difficile colitis pseudomembranous", "level_3", weight=0.7)  # A04.72
G.add_edge("Clostridium perfringens food poisoning", "level_3", weight=0.7)  # A05.2
G.add_edge("Clutton joints congenital syphilis", "level_3", weight=0.7)  # A50.51
G.add_edge("Cornelia de Lange syndrome NIPBL", "level_3", weight=0.7)  # Q87.19
G.add_edge("Costello syndrome HRAS", "level_3", weight=0.7)  # Q87.89
G.add_edge("Coxiella Q fever pneumonia", "level_3", weight=0.7)  # A78
G.add_edge("Coxiella burnetii Q fever", "level_3", weight=0.7)  # A78
G.add_edge("Creutzfeldt-Jakob disease familial", "level_3", weight=0.7)  # A81.09
G.add_edge("Creutzfeldt-Jakob disease sporadic", "level_3", weight=0.7)  # A81.00
G.add_edge("Creutzfeldt-Jakob disease variant", "level_3", weight=0.7)  # A81.01
G.add_edge("Cri-du-chat 5p deletion", "level_3", weight=0.7)  # Q93.4
G.add_edge("Crigler-Najjar syndrome", "level_3", weight=0.7)  # E80.5
G.add_edge("Crimean Congo hemorrhagic fever", "level_3", weight=0.7)  # A98.0
G.add_edge("Crimean-Congo hemorrhagic fever", "level_3", weight=0.7)  # A98.0
G.add_edge("Crohn disease large intestine", "level_3", weight=0.7)  # K50.1
G.add_edge("Crohn disease small intestine", "level_3", weight=0.7)  # K50.0
G.add_edge("Crohn disease unspecified", "level_3", weight=0.7)  # K50.9
G.add_edge("Cronkhite-Canada syndrome", "level_3", weight=0.7)  # K90.89
G.add_edge("Cushing disease pituitary", "level_3", weight=0.7)  # E24.0
G.add_edge("Cushing syndrome adrenal adenoma", "level_3", weight=0.7)  # E24.0
G.add_edge("Cushing syndrome iatrogenic", "level_3", weight=0.7)  # E24.2
G.add_edge("DCIS breast", "level_3", weight=0.7)  # D05
G.add_edge("DIC disseminated intravascular coagulation", "level_3", weight=0.7)  # D65
G.add_edge("DIC obstetric amniotic fluid", "level_3", weight=0.7)  # D65
G.add_edge("DRPLA dentatorubral pallidoluysian", "level_3", weight=0.7)  # G11.19
G.add_edge("Dandy-Walker malformation", "level_3", weight=0.7)  # Q03.1
G.add_edge("Darier disease ATP2A2", "level_3", weight=0.7)  # Q82.8
G.add_edge("Denys-Drash syndrome WT1", "level_3", weight=0.7)  # N04.1
G.add_edge("DiGeorge syndrome", "level_3", weight=0.7)  # D82.1
G.add_edge("DiGeorge syndrome 22q11", "level_3", weight=0.7)  # D82.1
G.add_edge("Doose syndrome myoclonic astatic", "level_3", weight=0.7)  # G40.B19
G.add_edge("Down syndrome trisomy 21", "level_3", weight=0.7)  # Q90.9
G.add_edge("Dravet syndrome SCN1A", "level_3", weight=0.7)  # G40.833
G.add_edge("Dubin-Johnson syndrome", "level_3", weight=0.7)  # E80.6
G.add_edge("Duchenne muscular dystrophy", "level_3", weight=0.7)  # G71.01
G.add_edge("Dup7q11.23 Williams duplication", "level_3", weight=0.7)  # Q92.8
G.add_edge("E coli STEC HUS", "level_3", weight=0.7)  # A04.3
G.add_edge("EVALI e-cigarette vaping", "level_3", weight=0.7)  # J68.0
G.add_edge("Ebstein anomaly", "level_3", weight=0.7)  # Q22.5
G.add_edge("Ebstein anomaly adult presentation", "level_3", weight=0.7)  # Q22.5
G.add_edge("Edward syndrome trisomy 18", "level_3", weight=0.7)  # Q91.3
G.add_edge("Ehlers Danlos vascular type IV", "level_3", weight=0.7)  # Q79.62
G.add_edge("Ehlers-Danlos syndrome hypermobile", "level_3", weight=0.7)  # Q79.61
G.add_edge("Ehrlichiosis due to Anaplasma", "level_3", weight=0.7)  # A79.82
G.add_edge("Eisenmenger syndrome", "level_3", weight=0.7)  # Q21.8
G.add_edge("FIRES febrile illness refractory", "level_3", weight=0.7)  # G40.901
G.add_edge("Fabry cardiomyopathy", "level_3", weight=0.7)  # E75.21
G.add_edge("Fabry disease", "level_3", weight=0.7)  # E75.21
G.add_edge("Fabry nephropathy", "level_3", weight=0.7)  # N08
G.add_edge("Fanconi anemia DNA repair", "level_3", weight=0.7)  # D61.09
G.add_edge("Fanconi syndrome proximal", "level_3", weight=0.7)  # N25.89
G.add_edge("Fournier gangrene scrotum perineum", "level_3", weight=0.7)  # N49.3
G.add_edge("Fragile X syndrome", "level_3", weight=0.7)  # Q99.2
G.add_edge("Friedreich ataxia", "level_3", weight=0.7)  # G11.11
G.add_edge("G6PD A-minus African mild", "level_3", weight=0.7)  # D55.0
G.add_edge("G6PD Mediterranean severe variant", "level_3", weight=0.7)  # D55.0
G.add_edge("GI tuberculosis ileocecal", "level_3", weight=0.7)  # A18.32
G.add_edge("GIST uncertain", "level_3", weight=0.7)  # D37.2
G.add_edge("GIST uncertain behavior stomach", "level_3", weight=0.7)  # D37.1
G.add_edge("GM1 gangliosidosis", "level_3", weight=0.7)  # E75.19
G.add_edge("GM2 gangliosidosis Sandhoff", "level_3", weight=0.7)  # E75.01
G.add_edge("Galeazzi fracture", "level_3", weight=0.7)  # S52.3
G.add_edge("Galloway-Mowat syndrome WDR73", "level_3", weight=0.7)  # N04.9
G.add_edge("Gaucher disease", "level_3", weight=0.7)  # E75.22
G.add_edge("Gerstmann-Straussler-Scheinker syndrome", "level_3", weight=0.7)  # A81.82
G.add_edge("Gilbert syndrome", "level_3", weight=0.7)  # E80.4
G.add_edge("Gitelman syndrome thiazide-like", "level_3", weight=0.7)  # E87.6
G.add_edge("Glanzmann thrombasthenia GPIIb/IIIa", "level_3", weight=0.7)  # D69.1
G.add_edge("Goldenhar syndrome hemifacial microsomia", "level_3", weight=0.7)  # Q18.5
G.add_edge("Gray platelet syndrome GPS", "level_3", weight=0.7)  # D69.1
G.add_edge("Guillain-Barre syndrome", "level_3", weight=0.7)  # G61.0
G.add_edge("H pylori gastritis", "level_3", weight=0.7)  # K29.3
G.add_edge("HIV disease with CMV retinitis", "level_3", weight=0.7)  # B20
G.add_edge("HIV disease with Kaposi sarcoma skin", "level_3", weight=0.7)  # B20
G.add_edge("HIV disease with Mycobacterium avium", "level_3", weight=0.7)  # B20
G.add_edge("HIV disease with Pneumocystis pneumonia", "level_3", weight=0.7)  # B20
G.add_edge("HIV disease with candida esophagitis", "level_3", weight=0.7)  # B20
G.add_edge("HIV disease with cerebral toxoplasmosis", "level_3", weight=0.7)  # B20
G.add_edge("HIV disease with cryptococcal meningitis", "level_3", weight=0.7)  # B20
G.add_edge("HIV disease with encephalopathy", "level_3", weight=0.7)  # B20
G.add_edge("HIV disease with herpes simplex", "level_3", weight=0.7)  # B20
G.add_edge("HIV disease with lymphoma", "level_3", weight=0.7)  # B20
G.add_edge("HIV disease with tuberculosis", "level_3", weight=0.7)  # B20
G.add_edge("HIV disease with wasting syndrome", "level_3", weight=0.7)  # B20
G.add_edge("HIV-associated neurocognitive disorder", "level_3", weight=0.7)  # B20
G.add_edge("Haemophilus influenzae infections", "level_3", weight=0.7)  # A49.2
G.add_edge("Hailey-Hailey disease ATP2C1", "level_3", weight=0.7)  # Q82.8
G.add_edge("Hantavirus disease Hantaan", "level_3", weight=0.7)  # A98.5
G.add_edge("Hantavirus pulmonary syndrome", "level_3", weight=0.7)  # A98.5
G.add_edge("Hartnup disease", "level_3", weight=0.7)  # E72.02
G.add_edge("Hashimoto thyrotoxicosis hashitoxicosis", "level_3", weight=0.7)  # E06.3
G.add_edge("Henoch-Schonlein purpura", "level_3", weight=0.7)  # D69.0
G.add_edge("Henoch-Schonlein purpura nephritis IgA", "level_3", weight=0.7)  # N08
G.add_edge("Hermansky-Pudlak bleeding", "level_3", weight=0.7)  # D69.1
G.add_edge("Hermansky-Pudlak syndrome", "level_3", weight=0.7)  # E70.331
G.add_edge("Hirschsprung disease", "level_3", weight=0.7)  # Q43.1
G.add_edge("Homocystinuria CBS classic", "level_3", weight=0.7)  # E72.11
G.add_edge("Hunter syndrome MPS II", "level_3", weight=0.7)  # E76.1
G.add_edge("Huntington disease", "level_3", weight=0.7)  # G10
G.add_edge("Hurler syndrome MPS I", "level_3", weight=0.7)  # E76.01
G.add_edge("Hurler-Scheie syndrome MPS IHS", "level_3", weight=0.7)  # E76.02
G.add_edge("Hutchinson teeth congenital syphilis", "level_3", weight=0.7)  # A50.52
G.add_edge("Hutchinson-Gilford progeria", "level_3", weight=0.7)  # E34.8
G.add_edge("I-cell disease mucolipidosis", "level_3", weight=0.7)  # E77.0
G.add_edge("IIH papilledema vision", "level_3", weight=0.7)  # G93.2
G.add_edge("IPEX syndrome FOXP3", "level_3", weight=0.7)  # D89.89
G.add_edge("ITP secondary SLE", "level_3", weight=0.7)  # D69.3
G.add_edge("IgA nephropathy", "level_3", weight=0.7)  # N02.8
G.add_edge("IgA nephropathy Oxford MEST", "level_3", weight=0.7)  # N02.8
G.add_edge("Isaac syndrome neuromyotonia", "level_3", weight=0.7)  # G71.19
G.add_edge("Job syndrome hyper IgE", "level_3", weight=0.7)  # D82.4
G.add_edge("Johanson-Blizzard syndrome UBR1", "level_3", weight=0.7)  # Q87.89
G.add_edge("Kabuki syndrome KMT2D", "level_3", weight=0.7)  # Q87.89
G.add_edge("Kallmann syndrome anosmia", "level_3", weight=0.7)  # E23.0
G.add_edge("Kartagener syndrome situs inversus bronchiectasis", "level_3", weight=0.7)  # J98.09
G.add_edge("Kennedy disease SBMA", "level_3", weight=0.7)  # G12.1
G.add_edge("Klebsiella pneumoniae infection", "level_3", weight=0.7)  # B96.1
G.add_edge("Kleine-Levin syndrome", "level_3", weight=0.7)  # G47.13
G.add_edge("Klinefelter hypogonadism infertility", "level_3", weight=0.7)  # Q98.0
G.add_edge("Klinefelter syndrome", "level_3", weight=0.7)  # Q98.0
G.add_edge("Krabbe disease globoid", "level_3", weight=0.7)  # E75.23
G.add_edge("Kyasanur Forest disease", "level_3", weight=0.7)  # A98.2
G.add_edge("LCAT deficiency", "level_3", weight=0.7)  # E78.89
G.add_edge("LCIS breast", "level_3", weight=0.7)  # D05.1
G.add_edge("LEOPARD syndrome Noonan related", "level_3", weight=0.7)  # Q87.19
G.add_edge("Lambert-Eaton LEMS anti-VGCC", "level_3", weight=0.7)  # G73.1
G.add_edge("Lambert-Eaton syndrome", "level_3", weight=0.7)  # G73.1
G.add_edge("Lennox-Gastaut syndrome", "level_3", weight=0.7)  # G40.812
G.add_edge("Lesch-Nyhan syndrome", "level_3", weight=0.7)  # E79.1
G.add_edge("Lewy body dementia", "level_3", weight=0.7)  # G31.83
G.add_edge("Liddle pseudoaldosteronism ENaC", "level_3", weight=0.7)  # E26.81
G.add_edge("Liddle syndrome", "level_3", weight=0.7)  # E26.81
G.add_edge("Lisfranc injury", "level_3", weight=0.7)  # S93.3
G.add_edge("Lyme arthritis", "level_3", weight=0.7)  # A69.23
G.add_edge("MELAS syndrome", "level_3", weight=0.7)  # G71.3
G.add_edge("MGUS IgG kappa", "level_3", weight=0.7)  # D47.2
G.add_edge("MOG antibody disease MOGAD", "level_3", weight=0.7)  # G36.0
G.add_edge("MRSA infection unspecified", "level_3", weight=0.7)  # A49.02
G.add_edge("MRSA sepsis", "level_3", weight=0.7)  # A41.02
G.add_edge("MSA cerebellar", "level_3", weight=0.7)  # G23.3
G.add_edge("MSA parkinsonism", "level_3", weight=0.7)  # G23.3
G.add_edge("MSSA infection unspecified", "level_3", weight=0.7)  # A49.01
G.add_edge("MTHFR homocystinuria mild", "level_3", weight=0.7)  # E72.12
G.add_edge("MUTYH associated polyposis MAP", "level_3", weight=0.7)  # D12.9
G.add_edge("Mallory-Weiss tear", "level_3", weight=0.7)  # K22.6
G.add_edge("Marfan syndrome", "level_3", weight=0.7)  # Q87.40
G.add_edge("Maroteaux-Lamy MPS VI", "level_3", weight=0.7)  # E76.29
G.add_edge("Mediterranean spotted fever", "level_3", weight=0.7)  # A77.1
G.add_edge("Menkes kinky hair disease", "level_3", weight=0.7)  # E83.09
G.add_edge("Miller Fisher syndrome GBS variant", "level_3", weight=0.7)  # G61.0
G.add_edge("Mirizzi syndrome extrinsic compression", "level_3", weight=0.7)  # K83.1
G.add_edge("Monteggia fracture", "level_3", weight=0.7)  # S52.0
G.add_edge("Morquio syndrome MPS IV", "level_3", weight=0.7)  # E76.219
G.add_edge("Morton neuroma", "level_3", weight=0.7)  # G57.60
G.add_edge("Mounier-Kuhn syndrome tracheobronchomegaly", "level_3", weight=0.7)  # J98.09
G.add_edge("Mycoplasma infections unspecified", "level_3", weight=0.7)  # A49.3
G.add_edge("NMO AQP4 positive", "level_3", weight=0.7)  # G36.0
G.add_edge("NMO MOG antibody positive", "level_3", weight=0.7)  # G36.0
G.add_edge("Nelson syndrome", "level_3", weight=0.7)  # E24.1
G.add_edge("Nelson syndrome post adrenalectomy", "level_3", weight=0.7)  # E24.1
G.add_edge("Netherton syndrome SPINK5", "level_3", weight=0.7)  # Q80.8
G.add_edge("Niemann-Pick disease", "level_3", weight=0.7)  # E75.2
G.add_edge("Niemann-Pick type A B", "level_3", weight=0.7)  # E75.240
G.add_edge("Niemann-Pick type C", "level_3", weight=0.7)  # E75.242
G.add_edge("Noonan syndrome PTPN11", "level_3", weight=0.7)  # Q87.19
G.add_edge("O'nyong nyong fever", "level_3", weight=0.7)  # A92.1
G.add_edge("Omenn syndrome", "level_3", weight=0.7)  # D81.9
G.add_edge("Omsk hemorrhagic fever", "level_3", weight=0.7)  # A98.1
G.add_edge("PCL rupture", "level_3", weight=0.7)  # S83.5
G.add_edge("PCSK9 gain function hypercholesterolemia", "level_3", weight=0.7)  # E78.0
G.add_edge("PIN prostatic intraepithelial", "level_3", weight=0.7)  # D07.5
G.add_edge("PNP SCID", "level_3", weight=0.7)  # D81.5
G.add_edge("POEMS polyneuropathy organomegaly M protein", "level_3", weight=0.7)  # G63
G.add_edge("PSC with IBD ulcerative colitis", "level_3", weight=0.7)  # K83.01
G.add_edge("PSP parkinsonism variant", "level_3", weight=0.7)  # G23.1
G.add_edge("Pallister-Killian mosaic tetrasomy", "level_3", weight=0.7)  # Q92.8
G.add_edge("Panayiotopoulos syndrome", "level_3", weight=0.7)  # G40.009
G.add_edge("Parkinson plus PSP Richardson", "level_3", weight=0.7)  # G23.1
G.add_edge("Patau syndrome trisomy 13", "level_3", weight=0.7)  # Q91.7
G.add_edge("Pelizaeus-Merzbacher PLP1", "level_3", weight=0.7)  # E75.29
G.add_edge("Peyronie calcium plaque", "level_3", weight=0.7)  # N48.6
G.add_edge("Peyronie disease", "level_3", weight=0.7)  # N48.6
G.add_edge("Pierre Robin sequence", "level_3", weight=0.7)  # Q87.0
G.add_edge("Pompe disease GAA infantile", "level_3", weight=0.7)  # E74.02
G.add_edge("Pompe disease GAA late onset", "level_3", weight=0.7)  # E74.02
G.add_edge("Prader-Willi syndrome", "level_3", weight=0.7)  # Q87.11
G.add_edge("Pseudomonas aeruginosa infection", "level_3", weight=0.7)  # A49.0
G.add_edge("Q fever", "level_3", weight=0.7)  # A78
G.add_edge("Queensland tick typhus", "level_3", weight=0.7)  # A77.2
G.add_edge("Queyrat erythroplasia penis", "level_3", weight=0.7)  # D07.4
G.add_edge("RAG SCID", "level_3", weight=0.7)  # D81.9
G.add_edge("REM sleep behavior disorder", "level_3", weight=0.7)  # G47.52
G.add_edge("Refsum disease phytanic acid", "level_3", weight=0.7)  # E71.540
G.add_edge("Richter hernia incarcerated", "level_3", weight=0.7)  # K46.1
G.add_edge("Rift Valley fever", "level_3", weight=0.7)  # A92.4
G.add_edge("Rocky Mountain spotted fever", "level_3", weight=0.7)  # A77.0
G.add_edge("Ross River fever", "level_3", weight=0.7)  # A92.4
G.add_edge("Rubinstein-Taybi syndrome CREBBP", "level_3", weight=0.7)  # Q87.11
G.add_edge("SARS-CoV-2 COVID-19 confirmed", "level_3", weight=0.7)  # U07.1
G.add_edge("SCA1 ataxin 1", "level_3", weight=0.7)  # G11.19
G.add_edge("SCA2 ataxin 2", "level_3", weight=0.7)  # G11.19
G.add_edge("SCA3 Machado-Joseph", "level_3", weight=0.7)  # G11.19
G.add_edge("SCA6 calcium channel", "level_3", weight=0.7)  # G11.19
G.add_edge("SIADH", "level_3", weight=0.7)  # E22.2
G.add_edge("SIADH syndrome inappropriate ADH", "level_3", weight=0.7)  # E22.2
G.add_edge("SIBO fermentation bloating methane", "level_3", weight=0.7)  # K90.3
G.add_edge("SMA type 2 Dubowitz", "level_3", weight=0.7)  # G12.1
G.add_edge("SMA type 3 Kugelberg-Welander", "level_3", weight=0.7)  # G12.1
G.add_edge("SMA type 4 adult onset", "level_3", weight=0.7)  # G12.1
G.add_edge("SMA type I Werdnig-Hoffmann", "level_3", weight=0.7)  # G12.0
G.add_edge("STI unspecified", "level_3", weight=0.7)  # A64
G.add_edge("SUDEP sudden unexpected death epilepsy", "level_3", weight=0.7)  # G40.909
G.add_edge("SUNCT SUNA headache", "level_3", weight=0.7)  # G44.059
G.add_edge("Salmonella non-typhoidal bacteremia", "level_3", weight=0.7)  # A02.1
G.add_edge("Sanfilippo syndrome MPS III", "level_3", weight=0.7)  # E76.22
G.add_edge("Schatzki ring esophageal", "level_3", weight=0.7)  # K22.2
G.add_edge("Scheie syndrome MPS IS", "level_3", weight=0.7)  # E76.03
G.add_edge("Scott syndrome phosphatidylserine", "level_3", weight=0.7)  # D69.1
G.add_edge("Sheehan syndrome", "level_3", weight=0.7)  # E23.0
G.add_edge("Shwachman-Diamond syndrome neutropenia", "level_3", weight=0.7)  # D61.09
G.add_edge("Sjogren-Larsson syndrome ALDH3A2", "level_3", weight=0.7)  # Q80.8
G.add_edge("Sly syndrome MPS VII", "level_3", weight=0.7)  # E76.29
G.add_edge("Smith-Lemli-Opitz syndrome DHCR7", "level_3", weight=0.7)  # Q87.89
G.add_edge("Smith-Magenis syndrome RAI1 17p11", "level_3", weight=0.7)  # Q87.89
G.add_edge("Sotos syndrome NSD1", "level_3", weight=0.7)  # Q87.3
G.add_edge("Spigelian hernia lateral", "level_3", weight=0.7)  # K43.9
G.add_edge("Streptococcus pneumoniae infection", "level_3", weight=0.7)  # B95.3
G.add_edge("Sydenham chorea", "level_3", weight=0.7)  # G24.8
G.add_edge("TB adrenal glands Addison", "level_3", weight=0.7)  # A18.7
G.add_edge("TEF esophageal atresia type C", "level_3", weight=0.7)  # Q39.1
G.add_edge("TIA transient ischemic attack", "level_3", weight=0.7)  # G45.9
G.add_edge("TMJ disorder", "level_3", weight=0.7)  # K07.6
G.add_edge("Tangier disease HDL deficiency", "level_3", weight=0.7)  # E78.6
G.add_edge("Tay-Sachs disease", "level_3", weight=0.7)  # E75.02
G.add_edge("Treacher Collins syndrome", "level_3", weight=0.7)  # Q75.4
G.add_edge("Turner syndrome", "level_3", weight=0.7)  # Q96.9
G.add_edge("VACTERL association", "level_3", weight=0.7)  # Q89.8
G.add_edge("VAIN vaginal intraepithelial", "level_3", weight=0.7)  # D07.2
G.add_edge("VATER VACTERL association", "level_3", weight=0.7)  # Q89.8
G.add_edge("VIN vulvar intraepithelial", "level_3", weight=0.7)  # D07.1
G.add_edge("VIPoma WDHA Verner-Morrison", "level_3", weight=0.7)  # E16.8
G.add_edge("Werner syndrome progeria", "level_3", weight=0.7)  # E34.8
G.add_edge("West Nile fever", "level_3", weight=0.7)  # A92.30
G.add_edge("West Nile virus neuroinvasive", "level_3", weight=0.7)  # A92.31
G.add_edge("West Nile virus non-neuroinvasive", "level_3", weight=0.7)  # A92.39
G.add_edge("Whipple disease", "level_3", weight=0.7)  # K90.81
G.add_edge("Wilkie syndrome SMA syndrome", "level_3", weight=0.7)  # K31.5
G.add_edge("Williams syndrome", "level_3", weight=0.7)  # Q93.82
G.add_edge("Williams-Campbell syndrome bronchial cartilage", "level_3", weight=0.7)  # J98.09
G.add_edge("Wilson disease", "level_3", weight=0.7)  # E83.01
G.add_edge("Wilson disease neurological", "level_3", weight=0.7)  # G23.9
G.add_edge("Wilson disease tremor psychiatric", "level_3", weight=0.7)  # G23.9
G.add_edge("Wilson hepatitis acute fulminant", "level_3", weight=0.7)  # E83.01
G.add_edge("Wiskott-Aldrich syndrome", "level_3", weight=0.7)  # D82.0
G.add_edge("Wolf-Hirschhorn 4p deletion", "level_3", weight=0.7)  # Q93.3
G.add_edge("Wolman disease acid lipase", "level_3", weight=0.7)  # E75.5
G.add_edge("X-linked CMT CMTX", "level_3", weight=0.7)  # G60.0
G.add_edge("X-linked agammaglobulinemia", "level_3", weight=0.7)  # D80.0
G.add_edge("Y microdeletion azoospermia", "level_3", weight=0.7)  # Q99.8
G.add_edge("Zellweger syndrome peroxisomal", "level_3", weight=0.7)  # E71.510
G.add_edge("Zenker diverticulum pharyngeal pouch", "level_3", weight=0.7)  # K22.5
G.add_edge("Zika virus confirmed", "level_3", weight=0.7)  # A92.5
G.add_edge("Zika virus infection", "level_3", weight=0.7)  # A92.5
G.add_edge("Zollinger Ellison gastrinoma", "level_3", weight=0.7)  # E16.4
G.add_edge("abdominal TB peritonitis", "level_3", weight=0.7)  # A18.31
G.add_edge("abdominal actinomycosis", "level_3", weight=0.7)  # A42.2
G.add_edge("abetalipoproteinemia", "level_3", weight=0.7)  # E78.6
G.add_edge("absence seizure", "level_3", weight=0.7)  # G40.A09
G.add_edge("aceruloplasminemia", "level_3", weight=0.7)  # E83.10
G.add_edge("achalasia", "level_3", weight=0.7)  # K22.0
G.add_edge("achondroplasia", "level_3", weight=0.7)  # Q77.4
G.add_edge("acoustic neuroma", "level_3", weight=0.7)  # D33.3
G.add_edge("acoustic neuroma bilateral NF2", "level_3", weight=0.7)  # D33.3
G.add_edge("acquired von Willebrand AVWS", "level_3", weight=0.7)  # D68.04
G.add_edge("acromegaly", "level_3", weight=0.7)  # E22.0
G.add_edge("actinomycosis", "level_3", weight=0.7)  # A42
G.add_edge("actinomycosis unspecified", "level_3", weight=0.7)  # A42.9
G.add_edge("acute amebic dysentery", "level_3", weight=0.7)  # A06.0
G.add_edge("acute bronchiolitis RSV", "level_3", weight=0.7)  # J21.0
G.add_edge("acute bronchiolitis unspecified", "level_3", weight=0.7)  # J21.9
G.add_edge("acute cholecystitis", "level_3", weight=0.7)  # K81.0
G.add_edge("acute decompensated heart failure", "level_3", weight=0.7)  # I50.9
G.add_edge("acute gastritis erosive", "level_3", weight=0.7)  # K29.0
G.add_edge("acute glanders", "level_3", weight=0.7)  # A24.0
G.add_edge("acute inflammatory demyelinating polyneuropathy GBS", "level_3", weight=0.7)  # G61.0
G.add_edge("acute interstitial nephritis", "level_3", weight=0.7)  # N10
G.add_edge("acute interstitial pneumonia Hamman-Rich", "level_3", weight=0.7)  # J84.114
G.add_edge("acute kidney injury stage 1", "level_3", weight=0.7)  # N17.9
G.add_edge("acute kidney injury stage 2", "level_3", weight=0.7)  # N17.9
G.add_edge("acute kidney injury unspecified", "level_3", weight=0.7)  # N17.9
G.add_edge("acute laryngitis", "level_3", weight=0.7)  # J04.0
G.add_edge("acute melioidosis pneumonia", "level_3", weight=0.7)  # A24.1
G.add_edge("acute miliary tuberculosis multiple sites", "level_3", weight=0.7)  # A19.1
G.add_edge("acute miliary tuberculosis single site", "level_3", weight=0.7)  # A19.0
G.add_edge("acute motor axonal neuropathy AMAN", "level_3", weight=0.7)  # G61.0
G.add_edge("acute motor sensory axonal AMSAN", "level_3", weight=0.7)  # G61.0
G.add_edge("acute nephritic syndrome post-strep", "level_3", weight=0.7)  # N00.9
G.add_edge("acute non-paralytic poliomyelitis", "level_3", weight=0.7)  # A80.4
G.add_edge("acute pancreatitis", "level_3", weight=0.7)  # K85.9
G.add_edge("acute paralytic polio other", "level_3", weight=0.7)  # A80.3
G.add_edge("acute paralytic poliomyelitis vaccine associated", "level_3", weight=0.7)  # A80.0
G.add_edge("acute paralytic poliomyelitis wild virus", "level_3", weight=0.7)  # A80.1
G.add_edge("acute pharyngitis streptococcal", "level_3", weight=0.7)  # J02.0
G.add_edge("acute pharyngitis viral", "level_3", weight=0.7)  # J02.9
G.add_edge("acute polio wild virus type 1", "level_3", weight=0.7)  # A80.1
G.add_edge("acute polio wild virus type 2", "level_3", weight=0.7)  # A80.2
G.add_edge("acute polio wild virus type 3", "level_3", weight=0.7)  # A80.2
G.add_edge("acute poliomyelitis unspecified", "level_3", weight=0.7)  # A80.9
G.add_edge("acute tubular necrosis", "level_3", weight=0.7)  # N17.0
G.add_edge("adenine phosphoribosyl transferase", "level_3", weight=0.7)  # E79.8
G.add_edge("adenoid hypertrophy", "level_3", weight=0.7)  # J35.2
G.add_edge("adenomyosis", "level_3", weight=0.7)  # N80.0
G.add_edge("adenoviral enteritis", "level_3", weight=0.7)  # A08.2
G.add_edge("adrenal adenoma", "level_3", weight=0.7)  # D35.0
G.add_edge("adrenal cortical adenoma non-functioning", "level_3", weight=0.7)  # D35.00
G.add_edge("adrenal insufficiency secondary", "level_3", weight=0.7)  # E27.40
G.add_edge("adrenal virilism", "level_3", weight=0.7)  # E25.9
G.add_edge("adrenoleukodystrophy ALD X-linked", "level_3", weight=0.7)  # E71.520
G.add_edge("advanced sleep phase disorder", "level_3", weight=0.7)  # G47.22
G.add_edge("agenesis corpus callosum", "level_3", weight=0.7)  # Q04.0
G.add_edge("agranulocytosis", "level_3", weight=0.7)  # D70
G.add_edge("alcohol related dementia Korsakoff", "level_3", weight=0.7)  # F10.97
G.add_edge("alcoholic cirrhosis", "level_3", weight=0.7)  # K70.3
G.add_edge("alcoholic fatty liver", "level_3", weight=0.7)  # K70.0
G.add_edge("alcoholic hepatitis", "level_3", weight=0.7)  # K70.1
G.add_edge("alcoholic neuropathy", "level_3", weight=0.7)  # G62.1
G.add_edge("alkaptonuria", "level_3", weight=0.7)  # E70.2
G.add_edge("alpha thalassemia", "level_3", weight=0.7)  # D56.0
G.add_edge("alpha-1 antitrypsin deficiency liver", "level_3", weight=0.7)  # K74.8
G.add_edge("amaurosis fugax", "level_3", weight=0.7)  # G45.3
G.add_edge("amebiasis unspecified", "level_3", weight=0.7)  # A06.9
G.add_edge("amebic brain abscess", "level_3", weight=0.7)  # A06.6
G.add_edge("amebic cystitis", "level_3", weight=0.7)  # A06.81
G.add_edge("amebic genitourinary infection", "level_3", weight=0.7)  # A06.82
G.add_edge("amebic liver abscess", "level_3", weight=0.7)  # A06.4
G.add_edge("amebic lung abscess", "level_3", weight=0.7)  # A06.5
G.add_edge("amebic nondysenteric colitis", "level_3", weight=0.7)  # A06.2
G.add_edge("ameboma of intestine", "level_3", weight=0.7)  # A06.3
G.add_edge("amegakaryocytic thrombocytopenia congenital", "level_3", weight=0.7)  # D69.41
G.add_edge("amenorrhea primary", "level_3", weight=0.7)  # N91.0
G.add_edge("amenorrhea secondary", "level_3", weight=0.7)  # N91.2
G.add_edge("amyloid neuropathy", "level_3", weight=0.7)  # G63
G.add_edge("amyloidosis", "level_3", weight=0.7)  # E85.9
G.add_edge("anal fissure acute", "level_3", weight=0.7)  # K60.0
G.add_edge("anal fissure chronic", "level_3", weight=0.7)  # K60.1
G.add_edge("anal fistula", "level_3", weight=0.7)  # K60.3
G.add_edge("analgesic nephropathy", "level_3", weight=0.7)  # N14.0
G.add_edge("anejaculation retrograde", "level_3", weight=0.7)  # N53.14
G.add_edge("anemia of chronic disease", "level_3", weight=0.7)  # D63.8
G.add_edge("anemia of chronic kidney disease", "level_3", weight=0.7)  # D63.1
G.add_edge("anencephaly", "level_3", weight=0.7)  # Q00.0
G.add_edge("angiodysplasia colon", "level_3", weight=0.7)  # K55.20
G.add_edge("angiomyolipoma kidney benign", "level_3", weight=0.7)  # D30.0
G.add_edge("aniridia", "level_3", weight=0.7)  # Q13.1
G.add_edge("ankle fracture bimalleolar", "level_3", weight=0.7)  # S82.8
G.add_edge("anorectal abscess", "level_3", weight=0.7)  # K61.0
G.add_edge("anorectal malformation imperforate anus", "level_3", weight=0.7)  # Q42.3
G.add_edge("anosmia hyposmia post-viral", "level_3", weight=0.7)  # J34.89
G.add_edge("anthrax cutaneous", "level_3", weight=0.7)  # A22.0
G.add_edge("anthrax gastrointestinal", "level_3", weight=0.7)  # A22.2
G.add_edge("anthrax meningitis", "level_3", weight=0.7)  # A22.8
G.add_edge("anthrax pulmonary", "level_3", weight=0.7)  # A22.1
G.add_edge("anthrax septicemia", "level_3", weight=0.7)  # A22.7
G.add_edge("anthrax unspecified", "level_3", weight=0.7)  # A22.9
G.add_edge("anti-GBM nephritis Goodpasture kidney", "level_3", weight=0.7)  # N01.7
G.add_edge("antiphospholipid syndrome", "level_3", weight=0.7)  # D68.61
G.add_edge("antiphospholipid syndrome neurological", "level_3", weight=0.7)  # G63
G.add_edge("antiretroviral neuropathy HIV", "level_3", weight=0.7)  # G62.1
G.add_edge("antithrombin III deficiency", "level_3", weight=0.7)  # D68.59
G.add_edge("aortic regurgitation", "level_3", weight=0.7)  # I35.1
G.add_edge("aortic regurgitation chronic severe", "level_3", weight=0.7)  # I35.1
G.add_edge("aortic rupture traumatic", "level_3", weight=0.7)  # S25.0
G.add_edge("aortic stenosis", "level_3", weight=0.7)  # I35.0
G.add_edge("aortic valve bicuspid stenosis", "level_3", weight=0.7)  # Q23.1
G.add_edge("aphthous stomatitis", "level_3", weight=0.7)  # K12.0
G.add_edge("aplastic anemia", "level_3", weight=0.7)  # D61.9
G.add_edge("aplastic anemia constitutional", "level_3", weight=0.7)  # D61.09
G.add_edge("aplastic anemia drug induced", "level_3", weight=0.7)  # D61.1
G.add_edge("aplastic anemia moderate MAA", "level_3", weight=0.7)  # D61.9
G.add_edge("apparent mineralocorticoid excess", "level_3", weight=0.7)  # E26.81
G.add_edge("arenavirus hemorrhagic fever unspecified", "level_3", weight=0.7)  # A96.9
G.add_edge("arteriovenous malformation skin AVM", "level_3", weight=0.7)  # D18.09
G.add_edge("asbestosis", "level_3", weight=0.7)  # J61
G.add_edge("ascariasis larval pneumonia", "level_3", weight=0.7)  # B77.81
G.add_edge("ascariasis pneumonia", "level_3", weight=0.7)  # B77.81
G.add_edge("assault", "level_3", weight=0.7)  # Y09
G.add_edge("asthma NSAID exacerbated", "level_3", weight=0.7)  # J45.40
G.add_edge("asthma severe persistent", "level_3", weight=0.7)  # J45.50
G.add_edge("asthma unspecified", "level_3", weight=0.7)  # J45.909
G.add_edge("astrovirus enteritis", "level_3", weight=0.7)  # A08.32
G.add_edge("ataxia telangiectasia", "level_3", weight=0.7)  # G11.3
G.add_edge("atrial flutter", "level_3", weight=0.7)  # I48.3
G.add_edge("atrial flutter atypical", "level_3", weight=0.7)  # I48.4
G.add_edge("atrial flutter typical", "level_3", weight=0.7)  # I48.3
G.add_edge("atrial septal defect", "level_3", weight=0.7)  # Q21.1
G.add_edge("atrial septal defect congenital", "level_3", weight=0.7)  # Q21.1
G.add_edge("atrioventricular septal defect", "level_3", weight=0.7)  # Q21.2
G.add_edge("atypical HUS complement", "level_3", weight=0.7)  # D59.3
G.add_edge("autism level 2 substantial support", "level_3", weight=0.7)  # F84.0
G.add_edge("autism level 3 very substantial", "level_3", weight=0.7)  # F84.0
G.add_edge("autoimmune hemolytic anemia cold", "level_3", weight=0.7)  # D59.1
G.add_edge("autoimmune hemolytic anemia warm", "level_3", weight=0.7)  # D59.1
G.add_edge("autoimmune hepatitis", "level_3", weight=0.7)  # K75.4
G.add_edge("autoimmune lymphoproliferative syndrome", "level_3", weight=0.7)  # D89.82
G.add_edge("autoimmune pancreatitis AIP type 1", "level_3", weight=0.7)  # K86.1
G.add_edge("autoimmune pancreatitis AIP type 2", "level_3", weight=0.7)  # K86.1
G.add_edge("autoimmune polyglandular syndrome type 1", "level_3", weight=0.7)  # E31.0
G.add_edge("autoimmune polyglandular syndrome type 2", "level_3", weight=0.7)  # E31.0
G.add_edge("autosomal dominant cerebellar ataxia ADCA", "level_3", weight=0.7)  # G11.1
G.add_edge("autosomal dominant tubular acidosis RTA 1", "level_3", weight=0.7)  # N25.89
G.add_edge("autosomal recessive RTA type 2", "level_3", weight=0.7)  # N25.89
G.add_edge("bacillus cereus food poisoning", "level_3", weight=0.7)  # A05.4
G.add_edge("back pain", "level_3", weight=0.7)  # M54.9
G.add_edge("bacterial foodborne intoxication unspecified", "level_3", weight=0.7)  # A05.9
G.add_edge("bacterial infection unspecified", "level_3", weight=0.7)  # A49.9
G.add_edge("bacterial intestinal infection unspecified", "level_3", weight=0.7)  # A04.9
G.add_edge("balantidiasis", "level_3", weight=0.7)  # A07.0
G.add_edge("bartonellosis", "level_3", weight=0.7)  # A44
G.add_edge("bartonellosis Verruga peruana", "level_3", weight=0.7)  # A44.1
G.add_edge("bartonellosis acute Oroya fever", "level_3", weight=0.7)  # A44.0
G.add_edge("bartonellosis other specified", "level_3", weight=0.7)  # A44.8
G.add_edge("bartonellosis unspecified", "level_3", weight=0.7)  # A44.9
G.add_edge("bejel endemic syphilis", "level_3", weight=0.7)  # A65
G.add_edge("benign meningioma WHO grade 1", "level_3", weight=0.7)  # D32.9
G.add_edge("beriberi", "level_3", weight=0.7)  # E51.1
G.add_edge("biliary atresia", "level_3", weight=0.7)  # Q44.2
G.add_edge("biliary leak post-cholecystectomy", "level_3", weight=0.7)  # K83.8
G.add_edge("biotinidase deficiency", "level_3", weight=0.7)  # E53.8
G.add_edge("bird fancier lung", "level_3", weight=0.7)  # J67.2
G.add_edge("bladder exstrophy", "level_3", weight=0.7)  # Q64.10
G.add_edge("bladder outlet obstruction", "level_3", weight=0.7)  # N32.0
G.add_edge("bladder papilloma benign", "level_3", weight=0.7)  # D30.3
G.add_edge("bladder rupture", "level_3", weight=0.7)  # S37.2
G.add_edge("blepharospasm", "level_3", weight=0.7)  # G24.5
G.add_edge("blind loop syndrome", "level_3", weight=0.7)  # K90.3
G.add_edge("botulism food poisoning", "level_3", weight=0.7)  # A05.1
G.add_edge("botulism neonatal", "level_3", weight=0.7)  # A48.51
G.add_edge("bowenoid papulosis HPV", "level_3", weight=0.7)  # D07.4
G.add_edge("boxer fracture", "level_3", weight=0.7)  # S62.3
G.add_edge("brachial neuritis", "level_3", weight=0.7)  # G54.5
G.add_edge("brain abscess", "level_3", weight=0.7)  # G06.0
G.add_edge("branchial cyst", "level_3", weight=0.7)  # Q18.0
G.add_edge("breast abscess", "level_3", weight=0.7)  # N61.1
G.add_edge("bronchiectasis with exacerbation", "level_3", weight=0.7)  # J47.1
G.add_edge("bronchiectasis without exacerbation", "level_3", weight=0.7)  # J47.9
G.add_edge("bronchitis recurrent childhood", "level_3", weight=0.7)  # J40
G.add_edge("brucellosis due to brucella abortus", "level_3", weight=0.7)  # A23.1
G.add_edge("brucellosis due to brucella melitensis", "level_3", weight=0.7)  # A23.0
G.add_edge("brucellosis due to brucella suis", "level_3", weight=0.7)  # A23.2
G.add_edge("brucellosis unspecified", "level_3", weight=0.7)  # A23.9
G.add_edge("brucellosis with arthritis", "level_3", weight=0.7)  # A23.3
G.add_edge("brucellosis with other complications", "level_3", weight=0.7)  # A23.8
G.add_edge("bubonic plague", "level_3", weight=0.7)  # A20.0
G.add_edge("burn second degree partial thickness", "level_3", weight=0.7)  # T30.0
G.add_edge("calcaneum fracture", "level_3", weight=0.7)  # S92.0
G.add_edge("calciphylaxis", "level_3", weight=0.7)  # E83.59
G.add_edge("calciphylaxis skin necrosis ESRD", "level_3", weight=0.7)  # E83.59
G.add_edge("calicivirus enteritis", "level_3", weight=0.7)  # A08.31
G.add_edge("campylobacter enteritis", "level_3", weight=0.7)  # A04.5
G.add_edge("carcinoid appendix benign", "level_3", weight=0.7)  # D37.5
G.add_edge("carcinoid intestine uncertain", "level_3", weight=0.7)  # D37.4
G.add_edge("carcinoid syndrome", "level_3", weight=0.7)  # E34.0
G.add_edge("carcinoid syndrome hepatic metastases", "level_3", weight=0.7)  # E34.0
G.add_edge("carcinoid tumor", "level_3", weight=0.7)  # E34.0
G.add_edge("carcinoid uncertain behavior", "level_3", weight=0.7)  # D37
G.add_edge("carcinoma in situ bladder", "level_3", weight=0.7)  # D09.0
G.add_edge("carcinoma in situ cervix CIN III", "level_3", weight=0.7)  # D06
G.add_edge("carcinoma in situ colon", "level_3", weight=0.7)  # D01.0
G.add_edge("carcinoma in situ oral cavity lip", "level_3", weight=0.7)  # D00.01
G.add_edge("carcinoma in situ pharynx", "level_3", weight=0.7)  # D00.08
G.add_edge("carcinoma in situ tongue", "level_3", weight=0.7)  # D00.07
G.add_edge("cardiac amyloid AL TTR", "level_3", weight=0.7)  # E85.4
G.add_edge("cardiac contusion", "level_3", weight=0.7)  # S26.0
G.add_edge("cardiac fibroma", "level_3", weight=0.7)  # D15.1
G.add_edge("cardiac lipoma", "level_3", weight=0.7)  # D15.1
G.add_edge("cardiac papillary fibroelastoma", "level_3", weight=0.7)  # D15.1
G.add_edge("cardiac rhabdomyoma TSC", "level_3", weight=0.7)  # D15.1
G.add_edge("cardio-facio-cutaneous syndrome RAF1 BRAF", "level_3", weight=0.7)  # Q87.89
G.add_edge("cardiogenic shock", "level_3", weight=0.7)  # I50.9
G.add_edge("cardiovascular congenital syphilis", "level_3", weight=0.7)  # A50.54
G.add_edge("carnitine deficiency primary", "level_3", weight=0.7)  # E71.40
G.add_edge("carnitine deficiency secondary", "level_3", weight=0.7)  # E71.43
G.add_edge("carotid sinus hypersensitivity", "level_3", weight=0.7)  # G90.01
G.add_edge("carpal tunnel syndrome", "level_3", weight=0.7)  # G56.00
G.add_edge("cat scratch disease", "level_3", weight=0.7)  # A28.1
G.add_edge("cat scratch disease specific", "level_3", weight=0.7)  # A28.1
G.add_edge("cataract congenital", "level_3", weight=0.7)  # Q12.0
G.add_edge("cavernous malformation cerebral", "level_3", weight=0.7)  # Q28.3
G.add_edge("celiac disease", "level_3", weight=0.7)  # K90.0
G.add_edge("celiac disease seronegative", "level_3", weight=0.7)  # K90.0
G.add_edge("cellulitis face", "level_3", weight=0.7)  # L03.21
G.add_edge("cellulocutaneous plague", "level_3", weight=0.7)  # A20.1
G.add_edge("central core disease", "level_3", weight=0.7)  # G71.2
G.add_edge("central pontine myelinolysis", "level_3", weight=0.7)  # G37.2
G.add_edge("central sensitization", "level_3", weight=0.7)  # G89.29
G.add_edge("central sleep apnea", "level_3", weight=0.7)  # G47.31
G.add_edge("cerebral palsy ataxic", "level_3", weight=0.7)  # G80.4
G.add_edge("cerebral palsy dyskinetic", "level_3", weight=0.7)  # G80.3
G.add_edge("cerebral palsy spastic bilateral", "level_3", weight=0.7)  # G80.0
G.add_edge("cerebral venous sinus thrombosis", "level_3", weight=0.7)  # G08
G.add_edge("cervical dystonia torticollis", "level_3", weight=0.7)  # G24.3
G.add_edge("cervical fracture", "level_3", weight=0.7)  # S12.9
G.add_edge("cervical incompetence", "level_3", weight=0.7)  # N88.3
G.add_edge("cervical polyp benign", "level_3", weight=0.7)  # D26.0
G.add_edge("cervical radiculopathy C6", "level_3", weight=0.7)  # M54.12
G.add_edge("cervical radiculopathy C7", "level_3", weight=0.7)  # M54.12
G.add_edge("cervicofacial actinomycosis", "level_3", weight=0.7)  # A42.0
G.add_edge("chancroid", "level_3", weight=0.7)  # A57
G.add_edge("chemical pneumonitis", "level_3", weight=0.7)  # J68.0
G.add_edge("chemotherapy induced peripheral neuropathy", "level_3", weight=0.7)  # G62.0
G.add_edge("chikungunya fever", "level_3", weight=0.7)  # A92.0
G.add_edge("chlamydia psittaci infection", "level_3", weight=0.7)  # A70
G.add_edge("chlamydial conjunctivitis", "level_3", weight=0.7)  # A74.0
G.add_edge("chlamydial cystitis urethritis", "level_3", weight=0.7)  # A56.01
G.add_edge("chlamydial epididymitis orchitis", "level_3", weight=0.7)  # A56.19
G.add_edge("chlamydial infection lower genitourinary", "level_3", weight=0.7)  # A56.0
G.add_edge("chlamydial infection other", "level_3", weight=0.7)  # A56.8
G.add_edge("chlamydial infection pharynx", "level_3", weight=0.7)  # A56.4
G.add_edge("chlamydial infection rectum", "level_3", weight=0.7)  # A56.3
G.add_edge("chlamydial infection unspecified", "level_3", weight=0.7)  # A56.9
G.add_edge("chlamydial pelvic inflammatory disease", "level_3", weight=0.7)  # A56.11
G.add_edge("chlamydial peritonitis", "level_3", weight=0.7)  # A56.11
G.add_edge("chlamydial pneumonia atypical", "level_3", weight=0.7)  # J16.0
G.add_edge("chlamydial salpingitis", "level_3", weight=0.7)  # A56.11
G.add_edge("cholangitis ascending", "level_3", weight=0.7)  # K83.0
G.add_edge("choledocholithiasis", "level_3", weight=0.7)  # K80.50
G.add_edge("cholera due to vibrio cholerae classical", "level_3", weight=0.7)  # A00.0
G.add_edge("cholera due to vibrio cholerae el tor", "level_3", weight=0.7)  # A00.1
G.add_edge("cholera unspecified", "level_3", weight=0.7)  # A00.9
G.add_edge("cholera vibrio classical biovar", "level_3", weight=0.7)  # A00.0
G.add_edge("cholera vibrio el tor biovar", "level_3", weight=0.7)  # A00.1
G.add_edge("cholesteryl ester storage disease CESD", "level_3", weight=0.7)  # E75.5
G.add_edge("chronic appendicitis", "level_3", weight=0.7)  # K36
G.add_edge("chronic bronchitis unspecified", "level_3", weight=0.7)  # J42
G.add_edge("chronic cholecystitis", "level_3", weight=0.7)  # K81.1
G.add_edge("chronic cluster headache", "level_3", weight=0.7)  # G44.029
G.add_edge("chronic eosinophilic leukemia NOS", "level_3", weight=0.7)  # D47.5
G.add_edge("chronic fatigue syndrome", "level_3", weight=0.7)  # G93.32
G.add_edge("chronic granulomatous disease", "level_3", weight=0.7)  # D71
G.add_edge("chronic interstitial nephritis", "level_3", weight=0.7)  # N11.9
G.add_edge("chronic intestinal amebiasis", "level_3", weight=0.7)  # A06.1
G.add_edge("chronic ischemic heart disease", "level_3", weight=0.7)  # I25.10
G.add_edge("chronic kidney disease stage 1", "level_3", weight=0.7)  # N18.1
G.add_edge("chronic kidney disease stage 2", "level_3", weight=0.7)  # N18.2
G.add_edge("chronic kidney disease stage 3a", "level_3", weight=0.7)  # N18.31
G.add_edge("chronic kidney disease stage 3b", "level_3", weight=0.7)  # N18.32
G.add_edge("chronic kidney disease stage 4", "level_3", weight=0.7)  # N18.4
G.add_edge("chronic kidney disease stage 5", "level_3", weight=0.7)  # N18.5
G.add_edge("chronic meningococcemia", "level_3", weight=0.7)  # A39.3
G.add_edge("chronic mesenteric ischemia angina", "level_3", weight=0.7)  # K55.1
G.add_edge("chronic migraine", "level_3", weight=0.7)  # G43.709
G.add_edge("chronic miliary tuberculosis", "level_3", weight=0.7)  # A19.8
G.add_edge("chronic pancreatitis", "level_3", weight=0.7)  # K86.1
G.add_edge("chronic pelvic pain syndrome male", "level_3", weight=0.7)  # N41.3
G.add_edge("chronic thromboembolic pulmonary hypertension", "level_3", weight=0.7)  # I27.24
G.add_edge("circadian rhythm sleep disorder", "level_3", weight=0.7)  # G47.20
G.add_edge("clavicle fracture", "level_3", weight=0.7)  # S42.0
G.add_edge("cleft lip", "level_3", weight=0.7)  # Q36.9
G.add_edge("cleft palate", "level_3", weight=0.7)  # Q35.9
G.add_edge("clinically isolated syndrome CIS", "level_3", weight=0.7)  # G37.9
G.add_edge("clostridial infection unspecified", "level_3", weight=0.7)  # A48.89
G.add_edge("cluster headache episodic", "level_3", weight=0.7)  # G44.019
G.add_edge("coal workers pneumoconiosis", "level_3", weight=0.7)  # J60
G.add_edge("coarctation of aorta", "level_3", weight=0.7)  # Q25.1
G.add_edge("cold agglutinin disease primary", "level_3", weight=0.7)  # D59.13
G.add_edge("collapsing FSGS HIV associated", "level_3", weight=0.7)  # N04.1
G.add_edge("colon adenoma high grade dysplasia", "level_3", weight=0.7)  # D12.6
G.add_edge("colon polyp adenoma", "level_3", weight=0.7)  # D12
G.add_edge("colonic hyperplastic polyp", "level_3", weight=0.7)  # D12.0
G.add_edge("colonic serrated polyp", "level_3", weight=0.7)  # D12.0
G.add_edge("colonic tubular adenoma", "level_3", weight=0.7)  # D12.0
G.add_edge("colonic tubulovillous adenoma", "level_3", weight=0.7)  # D12.0
G.add_edge("colonic villous adenoma", "level_3", weight=0.7)  # D12.0
G.add_edge("colostomy malfunction", "level_3", weight=0.7)  # K94.0
G.add_edge("common peroneal nerve palsy", "level_3", weight=0.7)  # G57.30
G.add_edge("common variable immunodeficiency", "level_3", weight=0.7)  # D83.9
G.add_edge("complete androgen insensitivity CAIS", "level_3", weight=0.7)  # Q99.1
G.add_edge("complex regional pain syndrome", "level_3", weight=0.7)  # G90.50
G.add_edge("complex regional pain syndrome type I", "level_3", weight=0.7)  # G90.50
G.add_edge("complex regional pain syndrome type II", "level_3", weight=0.7)  # G90.52
G.add_edge("concussion", "level_3", weight=0.7)  # S09.90
G.add_edge("condyloma acuminatum", "level_3", weight=0.7)  # A63.0
G.add_edge("congenital adrenal hyperplasia", "level_3", weight=0.7)  # E25.0
G.add_edge("congenital adrenal hyperplasia 11-hydroxylase", "level_3", weight=0.7)  # E25.0
G.add_edge("congenital adrenal hyperplasia 21-OH female", "level_3", weight=0.7)  # E25.0
G.add_edge("congenital adrenal hyperplasia 3-beta-HSD", "level_3", weight=0.7)  # E25.0
G.add_edge("congenital cataract dense", "level_3", weight=0.7)  # Q12.0
G.add_edge("congenital diaphragmatic hernia right sided", "level_3", weight=0.7)  # Q79.0
G.add_edge("congenital hyperinsulinism", "level_3", weight=0.7)  # E16.1
G.add_edge("congenital myasthenic syndrome", "level_3", weight=0.7)  # G70.09
G.add_edge("congenital nephrotic syndrome Finnish", "level_3", weight=0.7)  # N04.0
G.add_edge("congenital pneumonia", "level_3", weight=0.7)  # P23.9
G.add_edge("congenital syphilis early", "level_3", weight=0.7)  # A50.0
G.add_edge("congenital syphilis late", "level_3", weight=0.7)  # A50.3
G.add_edge("congenital syphilis periostitis", "level_3", weight=0.7)  # A50.02
G.add_edge("congenital syphilis unspecified", "level_3", weight=0.7)  # A50.9
G.add_edge("congenital syphilitic hepatomegaly", "level_3", weight=0.7)  # A50.08
G.add_edge("conjoined twins", "level_3", weight=0.7)  # Q89.4
G.add_edge("constipation", "level_3", weight=0.7)  # K59.0
G.add_edge("contrast nephropathy", "level_3", weight=0.7)  # N17.9
G.add_edge("contusion brain", "level_3", weight=0.7)  # S06.3
G.add_edge("copper deficiency", "level_3", weight=0.7)  # E61.0
G.add_edge("cor pulmonale chronic", "level_3", weight=0.7)  # I27.81
G.add_edge("coronary artery aneurysm", "level_3", weight=0.7)  # I25.41
G.add_edge("coronary artery atherosclerosis native", "level_3", weight=0.7)  # I25.10
G.add_edge("corticobasal degeneration", "level_3", weight=0.7)  # G23.9
G.add_edge("corticobasal syndrome CBS", "level_3", weight=0.7)  # G31.09
G.add_edge("cranial diabetes insipidus central", "level_3", weight=0.7)  # E23.2
G.add_edge("craniopharyngioma", "level_3", weight=0.7)  # D35.3
G.add_edge("craniopharyngioma adamantinomatous", "level_3", weight=0.7)  # D35.3
G.add_edge("craniopharyngioma papillary", "level_3", weight=0.7)  # D35.3
G.add_edge("craniosynostosis", "level_3", weight=0.7)  # Q75.0
G.add_edge("critical illness neuropathy", "level_3", weight=0.7)  # G62.81
G.add_edge("croup bacterial tracheitis", "level_3", weight=0.7)  # J05.0
G.add_edge("croup laryngotracheobronchitis", "level_3", weight=0.7)  # J05.0
G.add_edge("cryptorchidism intra-abdominal", "level_3", weight=0.7)  # Q53.1
G.add_edge("cryptorchidism undescended testis", "level_3", weight=0.7)  # Q53.9
G.add_edge("cryptosporidiosis", "level_3", weight=0.7)  # A07.2
G.add_edge("cryptosporidiosis intestinal", "level_3", weight=0.7)  # A07.2
G.add_edge("cubital tunnel syndrome", "level_3", weight=0.7)  # G56.20
G.add_edge("cutaneous amebiasis", "level_3", weight=0.7)  # A06.7
G.add_edge("cutaneous anthrax", "level_3", weight=0.7)  # A22.0
G.add_edge("cutaneous nocardiosis", "level_3", weight=0.7)  # A43.1
G.add_edge("cyclosporiasis", "level_3", weight=0.7)  # A07.4
G.add_edge("cystic fibrosis", "level_3", weight=0.7)  # E84.9
G.add_edge("cystic hygroma lymphatic malformation", "level_3", weight=0.7)  # D18.1
G.add_edge("cystinuria", "level_3", weight=0.7)  # E72.01
G.add_edge("cystinuria stone", "level_3", weight=0.7)  # E72.01
G.add_edge("cystitis interstitial hunner ulcer", "level_3", weight=0.7)  # N30.1
G.add_edge("cystocele", "level_3", weight=0.7)  # N81.1
G.add_edge("deep vein thrombosis femoral", "level_3", weight=0.7)  # I82.4
G.add_edge("deep vein thrombosis popliteal", "level_3", weight=0.7)  # I82.4
G.add_edge("deep vein thrombosis pregnancy", "level_3", weight=0.7)  # O22.2
G.add_edge("deep vein thrombosis tibial", "level_3", weight=0.7)  # I82.4
G.add_edge("deep vein thrombosis unspecified", "level_3", weight=0.7)  # I82.409
G.add_edge("dehydration", "level_3", weight=0.7)  # E86.0
G.add_edge("delayed sleep phase disorder", "level_3", weight=0.7)  # G47.21
G.add_edge("dementia in HIV", "level_3", weight=0.7)  # F02.4
G.add_edge("dementia in Parkinson disease", "level_3", weight=0.7)  # F02.3
G.add_edge("dementia with Lewy bodies fluctuating", "level_3", weight=0.7)  # G31.83
G.add_edge("dengue fever", "level_3", weight=0.7)  # A90
G.add_edge("dengue fever with thrombocytopenia", "level_3", weight=0.7)  # A91
G.add_edge("dengue fever without hemorrhagic manifestation", "level_3", weight=0.7)  # A90
G.add_edge("dengue hemorrhagic fever", "level_3", weight=0.7)  # A91
G.add_edge("dengue shock syndrome", "level_3", weight=0.7)  # A91
G.add_edge("dental caries", "level_3", weight=0.7)  # K02.9
G.add_edge("desmoid tumor mesenteric", "level_3", weight=0.7)  # D48.1
G.add_edge("desquamative interstitial pneumonia DIP", "level_3", weight=0.7)  # J84.2
G.add_edge("deviated nasal septum", "level_3", weight=0.7)  # J34.2
G.add_edge("dextrocardia", "level_3", weight=0.7)  # Q24.0
G.add_edge("diabetes drug induced secondary", "level_3", weight=0.7)  # E09.9
G.add_edge("diabetes insipidus", "level_3", weight=0.7)  # E23.2
G.add_edge("diabetic nodular glomerulosclerosis Kimmelstiel-Wilson", "level_3", weight=0.7)  # N08
G.add_edge("diamond blackfan anemia DBA", "level_3", weight=0.7)  # D61.01
G.add_edge("diaphragm paralysis", "level_3", weight=0.7)  # J98.6
G.add_edge("diaphragmatic eventuation", "level_3", weight=0.7)  # J98.6
G.add_edge("diaphragmatic hernia congenital", "level_3", weight=0.7)  # Q79.0
G.add_edge("diphtheria anterior nasal", "level_3", weight=0.7)  # A36.0
G.add_edge("diphtheria conjunctival", "level_3", weight=0.7)  # A36.86
G.add_edge("diphtheria cutaneous", "level_3", weight=0.7)  # A36.3
G.add_edge("diphtheria myocarditis", "level_3", weight=0.7)  # A36.81
G.add_edge("diphtheria nasopharynx", "level_3", weight=0.7)  # A36.1
G.add_edge("diphtheria nervous system", "level_3", weight=0.7)  # A36.89
G.add_edge("diphtheria of nasopharynx", "level_3", weight=0.7)  # A36.1
G.add_edge("diphtheria of pharynx", "level_3", weight=0.7)  # A36.0
G.add_edge("diphtheria other specified", "level_3", weight=0.7)  # A36.89
G.add_edge("diphtheria unspecified", "level_3", weight=0.7)  # A36.9
G.add_edge("diplegia lower limbs", "level_3", weight=0.7)  # G82.20
G.add_edge("disseminated gonococcal skin", "level_3", weight=0.7)  # A54.89
G.add_edge("disseminated intravascular coagulation sepsis", "level_3", weight=0.7)  # D65
G.add_edge("distal radius fracture Colles", "level_3", weight=0.7)  # S52.5
G.add_edge("distal radius fracture Smith", "level_3", weight=0.7)  # S52.5
G.add_edge("diverticular disease", "level_3", weight=0.7)  # K57.30
G.add_edge("diverticulitis acute without abscess", "level_3", weight=0.7)  # K57.32
G.add_edge("diverticulitis with abscess", "level_3", weight=0.7)  # K57.20
G.add_edge("dog bite", "level_3", weight=0.7)  # W54.0
G.add_edge("drug induced immune hemolytic anemia", "level_3", weight=0.7)  # D59.2
G.add_edge("drug induced parkinsonism antipsychotic", "level_3", weight=0.7)  # G21.11
G.add_edge("drug induced thyroiditis amiodarone", "level_3", weight=0.7)  # E06.4
G.add_edge("drug-induced hemolytic anemia", "level_3", weight=0.7)  # D59.0
G.add_edge("drug-induced liver injury", "level_3", weight=0.7)  # K71.9
G.add_edge("drug-induced neuropathy", "level_3", weight=0.7)  # G62.0
G.add_edge("drug-induced pneumonitis", "level_3", weight=0.7)  # J70.2
G.add_edge("dumping syndrome early", "level_3", weight=0.7)  # K91.1
G.add_edge("dumping syndrome late", "level_3", weight=0.7)  # K91.1
G.add_edge("duodenal adenoma familial polyposis", "level_3", weight=0.7)  # D13.2
G.add_edge("dyskeratosis congenita telomere", "level_3", weight=0.7)  # D61.09
G.add_edge("dystonia", "level_3", weight=0.7)  # G24.9
G.add_edge("dystonia focal task-specific", "level_3", weight=0.7)  # G24.9
G.add_edge("early congenital syphilis osteochondropathy", "level_3", weight=0.7)  # A50.02
G.add_edge("early congenital syphilis other", "level_3", weight=0.7)  # A50.09
G.add_edge("early congenital syphilis skin mucous", "level_3", weight=0.7)  # A50.06
G.add_edge("early congenital syphilis unspecified", "level_3", weight=0.7)  # A50.1
G.add_edge("early congenital syphilis with late complications", "level_3", weight=0.7)  # A50.30
G.add_edge("early repolarization syndrome ERS", "level_3", weight=0.7)  # I49.8
G.add_edge("early syphilis unspecified", "level_3", weight=0.7)  # A51.9
G.add_edge("ectopic ACTH syndrome", "level_3", weight=0.7)  # E24.3
G.add_edge("ectopic PTH syndrome", "level_3", weight=0.7)  # E21.3
G.add_edge("elbow dislocation", "level_3", weight=0.7)  # S53.1
G.add_edge("emphysema", "level_3", weight=0.7)  # J43.9
G.add_edge("emphysema centriacinar", "level_3", weight=0.7)  # J43.2
G.add_edge("emphysema panacinar", "level_3", weight=0.7)  # J43.1
G.add_edge("emphysematous pyelonephritis", "level_3", weight=0.7)  # N10
G.add_edge("empty nose syndrome turbinate", "level_3", weight=0.7)  # J34.89
G.add_edge("empty sella syndrome", "level_3", weight=0.7)  # E23.6
G.add_edge("empyema thoracis", "level_3", weight=0.7)  # J86.9
G.add_edge("end stage renal disease on dialysis", "level_3", weight=0.7)  # N18.6
G.add_edge("endemic syphilis", "level_3", weight=0.7)  # A65
G.add_edge("endometrial polyp", "level_3", weight=0.7)  # D28.1
G.add_edge("enteric hyperoxaluria", "level_3", weight=0.7)  # E72.59
G.add_edge("enterohemorrhagic E coli infection", "level_3", weight=0.7)  # A04.3
G.add_edge("enteroinvasive E coli infection", "level_3", weight=0.7)  # A04.2
G.add_edge("enteropathogenic E coli infection", "level_3", weight=0.7)  # A04.0
G.add_edge("enterotoxigenic E coli infection", "level_3", weight=0.7)  # A04.1
G.add_edge("enteroviral acute hemorrhagic conjunctivitis", "level_3", weight=0.7)  # A85.3
G.add_edge("eosinophilia", "level_3", weight=0.7)  # D72.1
G.add_edge("eosinophilia drug induced", "level_3", weight=0.7)  # D72.10
G.add_edge("eosinophilia tropical parasitic", "level_3", weight=0.7)  # D72.10
G.add_edge("eosinophilic esophagitis EoE", "level_3", weight=0.7)  # K20.0
G.add_edge("eosinophilic gastroenteritis", "level_3", weight=0.7)  # K52.81
G.add_edge("eosinophilic meningitis Angiostrongylus", "level_3", weight=0.7)  # A83.9
G.add_edge("eosinophilic pneumonia", "level_3", weight=0.7)  # J82
G.add_edge("ependymoma benign grade 2", "level_3", weight=0.7)  # D33.0
G.add_edge("epidemic typhus louse-borne", "level_3", weight=0.7)  # A75.0
G.add_edge("epidermolysis bullosa", "level_3", weight=0.7)  # Q81
G.add_edge("epidermolytic ichthyosis", "level_3", weight=0.7)  # Q80.3
G.add_edge("epididymitis", "level_3", weight=0.7)  # N45.1
G.add_edge("epilepsy ESES CSWS", "level_3", weight=0.7)  # G40.009
G.add_edge("epilepsy benign Rolandic BRE", "level_3", weight=0.7)  # G40.009
G.add_edge("episodic ataxia EA1 EA2", "level_3", weight=0.7)  # G11.19
G.add_edge("epispadias", "level_3", weight=0.7)  # Q64.0
G.add_edge("epistaxis", "level_3", weight=0.7)  # J34.0
G.add_edge("eruptive xanthoma triglyceridemia", "level_3", weight=0.7)  # E78.3
G.add_edge("erysipeloid", "level_3", weight=0.7)  # A26.0
G.add_edge("erysipeloid of skin", "level_3", weight=0.7)  # A26.0
G.add_edge("erysipeloid septicemia", "level_3", weight=0.7)  # A26.7
G.add_edge("erysipeloid unspecified", "level_3", weight=0.7)  # A26.9
G.add_edge("erythrasma", "level_3", weight=0.7)  # A46
G.add_edge("erythroplakia", "level_3", weight=0.7)  # K13.29
G.add_edge("esophageal in situ carcinoma", "level_3", weight=0.7)  # D00.1
G.add_edge("esophageal perforation iatrogenic", "level_3", weight=0.7)  # K22.3
G.add_edge("esophageal spasm diffuse", "level_3", weight=0.7)  # K22.4
G.add_edge("esophageal stricture", "level_3", weight=0.7)  # K22.2
G.add_edge("esophageal web Plummer-Vinson", "level_3", weight=0.7)  # K22.2
G.add_edge("essential thrombocythemia", "level_3", weight=0.7)  # D47.3
G.add_edge("essential thrombocythemia ET", "level_3", weight=0.7)  # D47.3
G.add_edge("essential tremor", "level_3", weight=0.7)  # G25.0
G.add_edge("essential tremor hands head predominant", "level_3", weight=0.7)  # G25.0
G.add_edge("euthyroid sick syndrome", "level_3", weight=0.7)  # E07.89
G.add_edge("exercise induced bronchoconstriction", "level_3", weight=0.7)  # J45.909
G.add_edge("facial fracture", "level_3", weight=0.7)  # S02.3
G.add_edge("facioscapulohumeral dystrophy", "level_3", weight=0.7)  # G71.02
G.add_edge("factor V Leiden thrombophilia", "level_3", weight=0.7)  # D68.51
G.add_edge("fall from height", "level_3", weight=0.7)  # W17.9
G.add_edge("fall from ladder", "level_3", weight=0.7)  # W11
G.add_edge("familial adenomatous polyposis FAP", "level_3", weight=0.7)  # D12.9
G.add_edge("familial amyloid polyneuropathy TTR", "level_3", weight=0.7)  # E85.1
G.add_edge("familial combined hyperlipidemia", "level_3", weight=0.7)  # E78.49
G.add_edge("familial hyperparathyroidism", "level_3", weight=0.7)  # E21.3
G.add_edge("farmer lung", "level_3", weight=0.7)  # J67.0
G.add_edge("fatal familial insomnia", "level_3", weight=0.7)  # A81.83
G.add_edge("female infertility ovulatory", "level_3", weight=0.7)  # N97.0
G.add_edge("female infertility tubal", "level_3", weight=0.7)  # N97.1
G.add_edge("feminizing adrenal syndrome", "level_3", weight=0.7)  # E25.9
G.add_edge("femoral hernia", "level_3", weight=0.7)  # K41.9
G.add_edge("fibrillary glomerulonephritis", "level_3", weight=0.7)  # N04.8
G.add_edge("fibrocystic breast disease", "level_3", weight=0.7)  # N60.1
G.add_edge("first episode psychosis FEP", "level_3", weight=0.7)  # F23
G.add_edge("flea borne murine typhus", "level_3", weight=0.7)  # A75.2
G.add_edge("fluid overload", "level_3", weight=0.7)  # E87.70
G.add_edge("focal seizure with impaired awareness", "level_3", weight=0.7)  # G40.109
G.add_edge("focal seizure without impaired awareness", "level_3", weight=0.7)  # G40.009
G.add_edge("folate deficiency anemia", "level_3", weight=0.7)  # D52
G.add_edge("foodborne staphylococcal intoxication", "level_3", weight=0.7)  # A05.0
G.add_edge("frontotemporal dementia", "level_3", weight=0.7)  # G31.09
G.add_edge("frontotemporal dementia behavioral variant", "level_3", weight=0.7)  # G31.09
G.add_edge("fucosidosis", "level_3", weight=0.7)  # E77.1
G.add_edge("functional constipation", "level_3", weight=0.7)  # K59.00
G.add_edge("functional diarrhea", "level_3", weight=0.7)  # K59.1
G.add_edge("galactorrhea", "level_3", weight=0.7)  # N64.3
G.add_edge("galactosemia", "level_3", weight=0.7)  # E74.2
G.add_edge("galactosemia neonatal", "level_3", weight=0.7)  # E74.2
G.add_edge("gallbladder empyema", "level_3", weight=0.7)  # K81.0
G.add_edge("gallbladder polyp cholesterol", "level_3", weight=0.7)  # K82.4
G.add_edge("gallstones cholelithiasis", "level_3", weight=0.7)  # K80.20
G.add_edge("ganglioneuroma benign", "level_3", weight=0.7)  # D36.10
G.add_edge("gastric antral vascular ectasia", "level_3", weight=0.7)  # K31.819
G.add_edge("gastric dysplasia high grade", "level_3", weight=0.7)  # D00.2
G.add_edge("gastrointestinal anthrax", "level_3", weight=0.7)  # A22.2
G.add_edge("gastrointestinal bleeding lower", "level_3", weight=0.7)  # K92.1
G.add_edge("gastrointestinal bleeding upper", "level_3", weight=0.7)  # K92.1
G.add_edge("gastrointestinal tularemia", "level_3", weight=0.7)  # A21.3
G.add_edge("gastroparesis", "level_3", weight=0.7)  # K31.84
G.add_edge("gastroschisis", "level_3", weight=0.7)  # Q79.3
G.add_edge("generalized tonic-clonic seizure", "level_3", weight=0.7)  # G40.309
G.add_edge("generalized tularemia", "level_3", weight=0.7)  # A21.7
G.add_edge("gestational hypertension", "level_3", weight=0.7)  # O13.9
G.add_edge("giardiasis", "level_3", weight=0.7)  # A07.1
G.add_edge("gigantism", "level_3", weight=0.7)  # E22.0
G.add_edge("gingivitis", "level_3", weight=0.7)  # K05.0
G.add_edge("glanders", "level_3", weight=0.7)  # A24.0
G.add_edge("glomus tumor", "level_3", weight=0.7)  # D18.09
G.add_edge("glossitis", "level_3", weight=0.7)  # K14.0
G.add_edge("glossopharyngeal neuralgia", "level_3", weight=0.7)  # G52.1
G.add_edge("glucagonoma", "level_3", weight=0.7)  # E16.3
G.add_edge("glucagonoma syndrome", "level_3", weight=0.7)  # E16.3
G.add_edge("glucose-6-phosphate dehydrogenase deficiency", "level_3", weight=0.7)  # D55.0
G.add_edge("glutaric aciduria type I", "level_3", weight=0.7)  # E72.3
G.add_edge("glycogen storage disease type 3 Cori", "level_3", weight=0.7)  # E74.03
G.add_edge("glycogen storage disease type 6 Hers", "level_3", weight=0.7)  # E74.09
G.add_edge("glycogen storage disease type I", "level_3", weight=0.7)  # E74.01
G.add_edge("glycogen storage disease type II Pompe", "level_3", weight=0.7)  # E74.02
G.add_edge("glycogen storage disease type V McArdle", "level_3", weight=0.7)  # E74.04
G.add_edge("gonococcal arthritis", "level_3", weight=0.7)  # A54.42
G.add_edge("gonococcal cervicitis", "level_3", weight=0.7)  # A54.03
G.add_edge("gonococcal conjunctivitis not neonatal", "level_3", weight=0.7)  # A54.31
G.add_edge("gonococcal endocarditis", "level_3", weight=0.7)  # A54.83
G.add_edge("gonococcal endometritis", "level_3", weight=0.7)  # A54.24
G.add_edge("gonococcal infection lower genitourinary", "level_3", weight=0.7)  # A54.0
G.add_edge("gonococcal infection unspecified", "level_3", weight=0.7)  # A54.9
G.add_edge("gonococcal keratitis", "level_3", weight=0.7)  # A54.33
G.add_edge("gonococcal liver abscess", "level_3", weight=0.7)  # A54.86
G.add_edge("gonococcal meningitis", "level_3", weight=0.7)  # A54.81
G.add_edge("gonococcal ophthalmia neonatorum", "level_3", weight=0.7)  # A54.31
G.add_edge("gonococcal orchitis epididymitis", "level_3", weight=0.7)  # A54.23
G.add_edge("gonococcal pelviperitonitis", "level_3", weight=0.7)  # A54.24
G.add_edge("gonococcal peritonitis", "level_3", weight=0.7)  # A54.85
G.add_edge("gonococcal periurethral abscess", "level_3", weight=0.7)  # A54.1
G.add_edge("gonococcal pharyngitis", "level_3", weight=0.7)  # A54.5
G.add_edge("gonococcal proctitis", "level_3", weight=0.7)  # A54.6
G.add_edge("gonococcal prostatitis", "level_3", weight=0.7)  # A54.22
G.add_edge("gonococcal salpingitis", "level_3", weight=0.7)  # A54.24
G.add_edge("gonococcal seminal vesiculitis", "level_3", weight=0.7)  # A54.24
G.add_edge("graft versus host disease", "level_3", weight=0.7)  # D89.810
G.add_edge("granuloma inguinale", "level_3", weight=0.7)  # A58
G.add_edge("granulomatous orchitis autoimmune", "level_3", weight=0.7)  # N45.2
G.add_edge("groove pancreatitis", "level_3", weight=0.7)  # K86.1
G.add_edge("hamartomatous polyposis Peutz-Jeghers", "level_3", weight=0.7)  # D13.9
G.add_edge("heart failure with preserved ejection fraction", "level_3", weight=0.7)  # I50.30
G.add_edge("heart failure with reduced ejection fraction", "level_3", weight=0.7)  # I50.20
G.add_edge("heat exhaustion", "level_3", weight=0.7)  # T67.3
G.add_edge("hemangioblastoma cerebellum", "level_3", weight=0.7)  # D33.1
G.add_edge("hemangioma", "level_3", weight=0.7)  # D18.0
G.add_edge("hemangioma infantile deep", "level_3", weight=0.7)  # D18.01
G.add_edge("hemiballismus", "level_3", weight=0.7)  # G25.5
G.add_edge("hemicrania continua", "level_3", weight=0.7)  # G44.51
G.add_edge("hemifacial spasm", "level_3", weight=0.7)  # G51.3
G.add_edge("hemiplegia", "level_3", weight=0.7)  # G81.90
G.add_edge("hemochromatosis", "level_3", weight=0.7)  # E83.10
G.add_edge("hemochromatosis cardiomyopathy", "level_3", weight=0.7)  # E83.110
G.add_edge("hemolytic anemia microangiopathic", "level_3", weight=0.7)  # D59.3
G.add_edge("hemolytic uremic syndrome", "level_3", weight=0.7)  # D59.3
G.add_edge("hemophilia A", "level_3", weight=0.7)  # D66
G.add_edge("hemophilia A severe mild moderate", "level_3", weight=0.7)  # D66
G.add_edge("hemophilia B Christmas disease", "level_3", weight=0.7)  # D67
G.add_edge("hemorrhagic fever unspecified", "level_3", weight=0.7)  # A99
G.add_edge("hemorrhoids external thrombosed", "level_3", weight=0.7)  # K64.2
G.add_edge("hemorrhoids internal grade 1", "level_3", weight=0.7)  # K64.0
G.add_edge("hemorrhoids unspecified", "level_3", weight=0.7)  # K64.9
G.add_edge("hemothorax", "level_3", weight=0.7)  # S27.1
G.add_edge("hepatic adenoma benign", "level_3", weight=0.7)  # D13.4
G.add_edge("hepatic focal nodular hyperplasia FNH", "level_3", weight=0.7)  # D13.4
G.add_edge("hepatic granuloma sarcoid", "level_3", weight=0.7)  # D86.89
G.add_edge("hepatic hemangioma benign", "level_3", weight=0.7)  # D18.09
G.add_edge("hepatic lipase deficiency", "level_3", weight=0.7)  # E78.89
G.add_edge("hepatic pseudocyst biloma", "level_3", weight=0.7)  # K76.89
G.add_edge("hepatic veno-occlusive disease", "level_3", weight=0.7)  # K76.5
G.add_edge("hepatic veno-occlusive disease VOD SOS", "level_3", weight=0.7)  # K76.5
G.add_edge("hepatorenal syndrome", "level_3", weight=0.7)  # K76.7
G.add_edge("hereditary angioedema", "level_3", weight=0.7)  # D84.1
G.add_edge("hereditary angioedema C1 inhibitor", "level_3", weight=0.7)  # D84.1
G.add_edge("hereditary angioedema GI", "level_3", weight=0.7)  # D84.1
G.add_edge("hereditary elliptocytosis", "level_3", weight=0.7)  # D58.1
G.add_edge("hereditary hemochromatosis HFE", "level_3", weight=0.7)  # E83.110
G.add_edge("hereditary neuropathy pressure palsies HNPP", "level_3", weight=0.7)  # G60.0
G.add_edge("hereditary pancreatitis PRSS1", "level_3", weight=0.7)  # K86.1
G.add_edge("hereditary spastic paraplegia complicated", "level_3", weight=0.7)  # G11.4
G.add_edge("hereditary spastic paraplegia pure", "level_3", weight=0.7)  # G11.4
G.add_edge("hereditary spherocytosis", "level_3", weight=0.7)  # D58.0
G.add_edge("hereditary spherocytosis ankyrin", "level_3", weight=0.7)  # D58.0
G.add_edge("hereditary transthyretin amyloidosis hATTR", "level_3", weight=0.7)  # E85.1
G.add_edge("herpes genitalis male", "level_3", weight=0.7)  # A60.02
G.add_edge("herpes genitalis unspecified", "level_3", weight=0.7)  # A60.9
G.add_edge("herpes simplex cervicitis", "level_3", weight=0.7)  # A60.03
G.add_edge("herpes simplex genital", "level_3", weight=0.7)  # A60.0
G.add_edge("herpes simplex perianal", "level_3", weight=0.7)  # A60.1
G.add_edge("herpes simplex proctitis", "level_3", weight=0.7)  # A60.1
G.add_edge("herpes simplex ulceration genitalia", "level_3", weight=0.7)  # A60.01
G.add_edge("hiatus hernia", "level_3", weight=0.7)  # K44.9
G.add_edge("hip dislocation posterior", "level_3", weight=0.7)  # S73.0
G.add_edge("holoprosencephaly", "level_3", weight=0.7)  # Q04.2
G.add_edge("homocystinuria", "level_3", weight=0.7)  # E72.1
G.add_edge("horseshoe kidney", "level_3", weight=0.7)  # Q63.1
G.add_edge("hospital acquired pneumonia", "level_3", weight=0.7)  # J15.8
G.add_edge("human immunodeficiency virus disease", "level_3", weight=0.7)  # B20
G.add_edge("humeral shaft fracture", "level_3", weight=0.7)  # S42.3
G.add_edge("hydatidiform mole partial", "level_3", weight=0.7)  # O01.1
G.add_edge("hydrocele", "level_3", weight=0.7)  # N43.3
G.add_edge("hydrocephalus congenital", "level_3", weight=0.7)  # Q03.9
G.add_edge("hypercholesterolemia familial", "level_3", weight=0.7)  # E78.01
G.add_edge("hypercholesterolemia unspecified", "level_3", weight=0.7)  # E78.00
G.add_edge("hyperemesis gravidarum", "level_3", weight=0.7)  # O21.0
G.add_edge("hypereosinophilia organ damage", "level_3", weight=0.7)  # D72.19
G.add_edge("hypereosinophilic syndrome", "level_3", weight=0.7)  # D72.1
G.add_edge("hypereosinophilic syndrome idiopathic", "level_3", weight=0.7)  # D47.5
G.add_edge("hyperkalemia", "level_3", weight=0.7)  # E87.5
G.add_edge("hyperkeratotic yaws palms soles", "level_3", weight=0.7)  # A66.3
G.add_edge("hyperlipoproteinemia type I", "level_3", weight=0.7)  # E78.3
G.add_edge("hypermagnesemia", "level_3", weight=0.7)  # E83.41
G.add_edge("hypernatremia", "level_3", weight=0.7)  # E87.0
G.add_edge("hyperprolactinemia", "level_3", weight=0.7)  # E22.1
G.add_edge("hypersensitivity pneumonitis", "level_3", weight=0.7)  # J67.9
G.add_edge("hypertensive retinopathy", "level_3", weight=0.7)  # H35.0
G.add_edge("hyperthyroidism with diffuse goiter", "level_3", weight=0.7)  # E05.0
G.add_edge("hypertriglyceridemia", "level_3", weight=0.7)  # E78.1
G.add_edge("hypertrophy of tonsils", "level_3", weight=0.7)  # J35.1
G.add_edge("hyperuricemia gout", "level_3", weight=0.7)  # E79.0
G.add_edge("hypervitaminosis A", "level_3", weight=0.7)  # E67.0
G.add_edge("hypervitaminosis D", "level_3", weight=0.7)  # E67.3
G.add_edge("hypnic headache", "level_3", weight=0.7)  # G44.81
G.add_edge("hypoglycemia non-diabetic other", "level_3", weight=0.7)  # E16.0
G.add_edge("hypokalemia", "level_3", weight=0.7)  # E87.6
G.add_edge("hypolipidemia", "level_3", weight=0.7)  # E78.6
G.add_edge("hypomagnesemia", "level_3", weight=0.7)  # E83.40
G.add_edge("hyponatremia", "level_3", weight=0.7)  # E87.1
G.add_edge("hypoparathyroidism", "level_3", weight=0.7)  # E20.0
G.add_edge("hypoparathyroidism autoimmune", "level_3", weight=0.7)  # E20.0
G.add_edge("hypoparathyroidism post-surgical", "level_3", weight=0.7)  # E20.0
G.add_edge("hypophosphatemia", "level_3", weight=0.7)  # E83.30
G.add_edge("hypoplastic left heart", "level_3", weight=0.7)  # Q23.4
G.add_edge("hypospadias", "level_3", weight=0.7)  # Q54.9
G.add_edge("hypospadias severe penoscrotal", "level_3", weight=0.7)  # Q54.3
G.add_edge("hypospermatogenesis maturation arrest", "level_3", weight=0.7)  # N46.11
G.add_edge("hypothermia", "level_3", weight=0.7)  # T68
G.add_edge("idiopathic hypersomnia", "level_3", weight=0.7)  # G47.11
G.add_edge("idiopathic pulmonary fibrosis", "level_3", weight=0.7)  # J84.112
G.add_edge("idiopathic pulmonary hemosiderosis", "level_3", weight=0.7)  # J84.2
G.add_edge("idiopathic thrombocytopenic purpura", "level_3", weight=0.7)  # D69.3
G.add_edge("ileostomy malfunction", "level_3", weight=0.7)  # K94.1
G.add_edge("immune thrombocytopenia ITP chronic refractory", "level_3", weight=0.7)  # D69.3
G.add_edge("immunotactoid glomerulopathy", "level_3", weight=0.7)  # N04.8
G.add_edge("incisional hernia", "level_3", weight=0.7)  # K43.9
G.add_edge("inclusion body myositis", "level_3", weight=0.7)  # G72.41
G.add_edge("infantile spasms", "level_3", weight=0.7)  # G40.822
G.add_edge("infectious gastroenteritis and colitis unspecified", "level_3", weight=0.7)  # A09
G.add_edge("infectious myositis", "level_3", weight=0.7)  # A48.0
G.add_edge("influenza A unspecified", "level_3", weight=0.7)  # J09.X9
G.add_edge("influenza A with pneumonia", "level_3", weight=0.7)  # J09.X1
G.add_edge("influenza B with pneumonia", "level_3", weight=0.7)  # J10.01
G.add_edge("influenza unspecified with pneumonia", "level_3", weight=0.7)  # J11.00
G.add_edge("influenza unspecified without pneumonia", "level_3", weight=0.7)  # J11.1
G.add_edge("inguinal hernia strangulated", "level_3", weight=0.7)  # K40.30
G.add_edge("inguinal hernia unilateral reducible", "level_3", weight=0.7)  # K40.90
G.add_edge("insulin resistance syndrome", "level_3", weight=0.7)  # E88.81
G.add_edge("insulinoma", "level_3", weight=0.7)  # E16.1
G.add_edge("intercostal neuralgia", "level_3", weight=0.7)  # G58.0
G.add_edge("intermediate pinta", "level_3", weight=0.7)  # A67.1
G.add_edge("internal hernia small bowel", "level_3", weight=0.7)  # K56.59
G.add_edge("interstitial cystitis", "level_3", weight=0.7)  # N30.1
G.add_edge("interstitial nephritis eosinophilic", "level_3", weight=0.7)  # N10
G.add_edge("intestinal atresia duodenal", "level_3", weight=0.7)  # Q41.0
G.add_edge("intestinal failure type 2 3", "level_3", weight=0.7)  # K91.2
G.add_edge("intestinal pseudo-obstruction", "level_3", weight=0.7)  # K59.89
G.add_edge("intracranial hypertension idiopathic", "level_3", weight=0.7)  # G93.2
G.add_edge("intradural neurofibroma", "level_3", weight=0.7)  # D33.4
G.add_edge("intussusception", "level_3", weight=0.7)  # K56.1
G.add_edge("inverted papilloma sinonasal", "level_3", weight=0.7)  # D14.0
G.add_edge("iodine deficiency NOS", "level_3", weight=0.7)  # E61.8
G.add_edge("iodine deficiency goiter", "level_3", weight=0.7)  # E01
G.add_edge("iris coloboma", "level_3", weight=0.7)  # Q13.2
G.add_edge("ischemic colitis", "level_3", weight=0.7)  # K55.0
G.add_edge("isodicentric chromosome 15 dup15q", "level_3", weight=0.7)  # Q92.8
G.add_edge("isosporiasis", "level_3", weight=0.7)  # A07.3
G.add_edge("isovaleric acidemia", "level_3", weight=0.7)  # E71.1
G.add_edge("junctional rhythm accelerated", "level_3", weight=0.7)  # I49.89
G.add_edge("juvenile myoclonic epilepsy", "level_3", weight=0.7)  # G40.B09
G.add_edge("juvenile pilocytic astrocytoma JPA", "level_3", weight=0.7)  # D33.0
G.add_edge("juvenile polyposis JPS SMAD4", "level_3", weight=0.7)  # D12.9
G.add_edge("kidney contusion", "level_3", weight=0.7)  # S37.0
G.add_edge("kidney stone calcium oxalate", "level_3", weight=0.7)  # N20.0
G.add_edge("kidney stone cystine", "level_3", weight=0.7)  # N20.0
G.add_edge("kidney stone struvite", "level_3", weight=0.7)  # N20.0
G.add_edge("kidney stone ureteric colic", "level_3", weight=0.7)  # N20.1
G.add_edge("kidney stone uric acid", "level_3", weight=0.7)  # N20.0
G.add_edge("kuru prion disease", "level_3", weight=0.7)  # A81.81
G.add_edge("kwashiorkor", "level_3", weight=0.7)  # E40
G.add_edge("lactase deficiency", "level_3", weight=0.7)  # E73.0
G.add_edge("lactic acidosis", "level_3", weight=0.7)  # E87.2
G.add_edge("lamellar ichthyosis congenital", "level_3", weight=0.7)  # Q80.2
G.add_edge("laryngeal diphtheria", "level_3", weight=0.7)  # A36.2
G.add_edge("laryngeal dystonia spasmodic", "level_3", weight=0.7)  # G24.4
G.add_edge("laryngeal leukoplakia", "level_3", weight=0.7)  # J38.7
G.add_edge("laryngeal papillomatosis", "level_3", weight=0.7)  # J38.1
G.add_edge("laryngomalacia", "level_3", weight=0.7)  # Q31.5
G.add_edge("late congenital syphilis unspecified", "level_3", weight=0.7)  # A50.7
G.add_edge("late pinta depigmented", "level_3", weight=0.7)  # A67.2
G.add_edge("late yaws bone periosteum", "level_3", weight=0.7)  # A66.6
G.add_edge("left atrial appendage thrombus", "level_3", weight=0.7)  # I49.89
G.add_edge("legionnaires disease", "level_3", weight=0.7)  # A48.1
G.add_edge("leprosy BB borderline borderline", "level_3", weight=0.7)  # A30.3
G.add_edge("leprosy BL borderline lepromatous", "level_3", weight=0.7)  # A30.4
G.add_edge("leprosy BT borderline tuberculoid", "level_3", weight=0.7)  # A30.2
G.add_edge("leprosy borderline", "level_3", weight=0.7)  # A30.3
G.add_edge("leprosy histoid", "level_3", weight=0.7)  # A30.5
G.add_edge("leprosy indeterminate", "level_3", weight=0.7)  # A30.0
G.add_edge("leprosy lepromatous", "level_3", weight=0.7)  # A30.5
G.add_edge("leprosy tuberculoid", "level_3", weight=0.7)  # A30.1
G.add_edge("leprosy unspecified", "level_3", weight=0.7)  # A30.9
G.add_edge("leprous neuropathy", "level_3", weight=0.7)  # A30.9
G.add_edge("leptospirosis Weil disease", "level_3", weight=0.7)  # A27.0
G.add_edge("leptospirosis icterohaemorrhagica", "level_3", weight=0.7)  # A27.0
G.add_edge("leptospirosis leptospira", "level_3", weight=0.7)  # A27
G.add_edge("leptospirosis unspecified", "level_3", weight=0.7)  # A27.9
G.add_edge("leptospirosis with meningitis", "level_3", weight=0.7)  # A27.81
G.add_edge("leukocytosis", "level_3", weight=0.7)  # D72.829
G.add_edge("leukoplakia oral", "level_3", weight=0.7)  # K13.21
G.add_edge("lichen planus oral", "level_3", weight=0.7)  # K13.70
G.add_edge("light chain MGUS", "level_3", weight=0.7)  # D47.2
G.add_edge("light chain deposition disease LCDD", "level_3", weight=0.7)  # N08
G.add_edge("limb girdle muscular dystrophy", "level_3", weight=0.7)  # G71.09
G.add_edge("lipoma", "level_3", weight=0.7)  # D17
G.add_edge("lipoprotein glomerulopathy", "level_3", weight=0.7)  # N04.8
G.add_edge("lipoprotein lipase deficiency type I", "level_3", weight=0.7)  # E78.3
G.add_edge("listeria other specified", "level_3", weight=0.7)  # A32.89
G.add_edge("listerial meningitis", "level_3", weight=0.7)  # A32.11
G.add_edge("listerial ocular disease", "level_3", weight=0.7)  # A32.81
G.add_edge("listerial septicemia", "level_3", weight=0.7)  # A32.7
G.add_edge("listeriosis", "level_3", weight=0.7)  # A32
G.add_edge("liver cirrhosis unspecified", "level_3", weight=0.7)  # K74.60
G.add_edge("liver hemangioma giant bleeding risk", "level_3", weight=0.7)  # D18.09
G.add_edge("liver laceration", "level_3", weight=0.7)  # S36.11
G.add_edge("lobar consolidation right lower lobe", "level_3", weight=0.7)  # J18.1
G.add_edge("lobar pneumonia unspecified", "level_3", weight=0.7)  # J18.1
G.add_edge("localized adiposity", "level_3", weight=0.7)  # E65
G.add_edge("long COVID", "level_3", weight=0.7)  # U09.9
G.add_edge("long chain hydroxy acyl CoA dehydrogenase", "level_3", weight=0.7)  # E71.312
G.add_edge("louse borne epidemic typhus", "level_3", weight=0.7)  # A75.0
G.add_edge("low back pain nonspecific", "level_3", weight=0.7)  # M54.5
G.add_edge("low pressure headache", "level_3", weight=0.7)  # G97.1
G.add_edge("lumbar disc herniation", "level_3", weight=0.7)  # M51.1
G.add_edge("lung abscess", "level_3", weight=0.7)  # J85.2
G.add_edge("lung abscess by aspiration", "level_3", weight=0.7)  # J85.0
G.add_edge("lupus nephritis diffuse class IV", "level_3", weight=0.7)  # N08
G.add_edge("lyme disease", "level_3", weight=0.7)  # A69.20
G.add_edge("lyme disease cardiac", "level_3", weight=0.7)  # A69.29
G.add_edge("lyme disease cranial nerve palsy", "level_3", weight=0.7)  # A69.22
G.add_edge("lyme disease neuroborreliosis", "level_3", weight=0.7)  # A69.22
G.add_edge("lyme disease unspecified", "level_3", weight=0.7)  # A69.20
G.add_edge("lyme disease with arthritis", "level_3", weight=0.7)  # A69.23
G.add_edge("lyme disease with meningitis", "level_3", weight=0.7)  # A69.21
G.add_edge("lyme disease with myopericarditis", "level_3", weight=0.7)  # A69.29
G.add_edge("lymphangioleiomyomatosis", "level_3", weight=0.7)  # J84.81
G.add_edge("lymphangioma", "level_3", weight=0.7)  # D18.1
G.add_edge("lymphatic malformation microcystic skin", "level_3", weight=0.7)  # D18.1
G.add_edge("lymphocytic choriomeningitis", "level_3", weight=0.7)  # A87.2
G.add_edge("lymphocytic hypophysitis", "level_3", weight=0.7)  # E23.6
G.add_edge("lymphogranuloma venereum", "level_3", weight=0.7)  # A55
G.add_edge("male infertility", "level_3", weight=0.7)  # N46.9
G.add_edge("mandible fracture", "level_3", weight=0.7)  # S02.6
G.add_edge("mannosidosis alpha", "level_3", weight=0.7)  # E77.1
G.add_edge("maple syrup urine disease", "level_3", weight=0.7)  # E71.0
G.add_edge("maple syrup urine disease neonatal", "level_3", weight=0.7)  # E71.0
G.add_edge("marasmus", "level_3", weight=0.7)  # E41
G.add_edge("mast cell activation syndrome MCAS", "level_3", weight=0.7)  # D47.09
G.add_edge("mastocytosis", "level_3", weight=0.7)  # D47.02
G.add_edge("measles complicated by pneumonia", "level_3", weight=0.7)  # B05.2
G.add_edge("mediastinitis", "level_3", weight=0.7)  # J98.51
G.add_edge("medium chain acyl CoA dehydrogenase", "level_3", weight=0.7)  # E71.311
G.add_edge("melena", "level_3", weight=0.7)  # K92.1
G.add_edge("melioidosis", "level_3", weight=0.7)  # A24.1
G.add_edge("melioidosis unspecified", "level_3", weight=0.7)  # A24.9
G.add_edge("membranoproliferative GN type 1", "level_3", weight=0.7)  # N04.5
G.add_edge("membranoproliferative GN type 2 dense deposit", "level_3", weight=0.7)  # N04.6
G.add_edge("meningeal tuberculoma", "level_3", weight=0.7)  # A17.1
G.add_edge("meningioma benign", "level_3", weight=0.7)  # D32
G.add_edge("meniscus tear medial", "level_3", weight=0.7)  # S83.2
G.add_edge("meralgia paresthetica", "level_3", weight=0.7)  # G57.10
G.add_edge("mesenteric artery stenosis", "level_3", weight=0.7)  # I77.1
G.add_edge("metabolic acidosis", "level_3", weight=0.7)  # E87.2
G.add_edge("metabolic alkalosis", "level_3", weight=0.7)  # E87.3
G.add_edge("metabolic syndrome", "level_3", weight=0.7)  # E88.81
G.add_edge("metachromatic leukodystrophy", "level_3", weight=0.7)  # E75.25
G.add_edge("methylmalonic acidemia", "level_3", weight=0.7)  # E71.1
G.add_edge("microcephaly", "level_3", weight=0.7)  # Q02
G.add_edge("microphthalmia", "level_3", weight=0.7)  # Q11.2
G.add_edge("microscopic colitis collagenous", "level_3", weight=0.7)  # K52.831
G.add_edge("microscopic colitis drug induced", "level_3", weight=0.7)  # K52.2
G.add_edge("microscopic colitis lymphocytic", "level_3", weight=0.7)  # K52.832
G.add_edge("migraine basilar type", "level_3", weight=0.7)  # G43.4
G.add_edge("migraine hemiplegic familial", "level_3", weight=0.7)  # G43.4
G.add_edge("migraine with aura", "level_3", weight=0.7)  # G43.109
G.add_edge("migraine without aura", "level_3", weight=0.7)  # G43.009
G.add_edge("migrainous infarct", "level_3", weight=0.7)  # G43.4
G.add_edge("mild cognitive impairment", "level_3", weight=0.7)  # G31.84
G.add_edge("miliary TB lung", "level_3", weight=0.7)  # A19.0
G.add_edge("miliary TB meninges", "level_3", weight=0.7)  # A19.1
G.add_edge("miliary TB other organs", "level_3", weight=0.7)  # A19.2
G.add_edge("miliary tuberculosis unspecified", "level_3", weight=0.7)  # A19.9
G.add_edge("mitochondrial myopathy", "level_3", weight=0.7)  # G71.3
G.add_edge("mitral stenosis", "level_3", weight=0.7)  # I05.0
G.add_edge("mitral stenosis non-rheumatic", "level_3", weight=0.7)  # I34.2
G.add_edge("mixed acid-base disorder", "level_3", weight=0.7)  # E87.4
G.add_edge("mixed gonadal dysgenesis", "level_3", weight=0.7)  # Q99.1
G.add_edge("mixed hyperlipidemia", "level_3", weight=0.7)  # E78.2
G.add_edge("mixed incontinence", "level_3", weight=0.7)  # N39.46
G.add_edge("moderate malnutrition", "level_3", weight=0.7)  # E44.0
G.add_edge("morbid obesity", "level_3", weight=0.7)  # E66.01
G.add_edge("mosquito borne fever unspecified", "level_3", weight=0.7)  # A92.9
G.add_edge("motor vehicle accident occupant", "level_3", weight=0.7)  # V49.9
G.add_edge("motorcycle accident", "level_3", weight=0.7)  # V29.9
G.add_edge("multicystic dysplastic kidney", "level_3", weight=0.7)  # Q61.4
G.add_edge("multifocal motor neuropathy", "level_3", weight=0.7)  # G61.82
G.add_edge("multilobar pneumonia severe", "level_3", weight=0.7)  # J18.1
G.add_edge("multiple endocrine neoplasia type 1", "level_3", weight=0.7)  # D44.8
G.add_edge("multiple endocrine neoplasia type 2A", "level_3", weight=0.7)  # D44.8
G.add_edge("multiple endocrine neoplasia type 2B", "level_3", weight=0.7)  # D44.8
G.add_edge("multiple system atrophy", "level_3", weight=0.7)  # G23.3
G.add_edge("murine typhus", "level_3", weight=0.7)  # A75.2
G.add_edge("myasthenia gravis anti-LRP4", "level_3", weight=0.7)  # G70.01
G.add_edge("myasthenia gravis anti-MuSK", "level_3", weight=0.7)  # G70.01
G.add_edge("myasthenia gravis generalized", "level_3", weight=0.7)  # G70.01
G.add_edge("myasthenia gravis ocular only", "level_3", weight=0.7)  # G70.01
G.add_edge("myasthenic crisis", "level_3", weight=0.7)  # G70.01
G.add_edge("myeloproliferative disease", "level_3", weight=0.7)  # D47.1
G.add_edge("myocardial infarction old", "level_3", weight=0.7)  # I25.2
G.add_edge("myoclonic seizure", "level_3", weight=0.7)  # G40.B09
G.add_edge("myoclonus cortical", "level_3", weight=0.7)  # G25.3
G.add_edge("myoclonus essential benign", "level_3", weight=0.7)  # G25.3
G.add_edge("myotonia congenita Thomsen", "level_3", weight=0.7)  # G71.12
G.add_edge("myotonic dystrophy type 1", "level_3", weight=0.7)  # G71.11
G.add_edge("narcolepsy", "level_3", weight=0.7)  # G47.419
G.add_edge("narcolepsy with cataplexy", "level_3", weight=0.7)  # G47.411
G.add_edge("nasal polyp unspecified", "level_3", weight=0.7)  # J33.9
G.add_edge("neck pain", "level_3", weight=0.7)  # M54.2
G.add_edge("necrotizing enterocolitis", "level_3", weight=0.7)  # P77.9
G.add_edge("necrotizing pneumonia cavity", "level_3", weight=0.7)  # J85.1
G.add_edge("nemaline myopathy", "level_3", weight=0.7)  # G71.2
G.add_edge("neonatal hyperbilirubinemia exchange transfusion", "level_3", weight=0.7)  # P59.9
G.add_edge("neonatal jaundice breast milk", "level_3", weight=0.7)  # P59.3
G.add_edge("neonatal jaundice physiological", "level_3", weight=0.7)  # P59.0
G.add_edge("nephrocalcinosis", "level_3", weight=0.7)  # E83.5
G.add_edge("nephrogenic diabetes insipidus", "level_3", weight=0.7)  # N25.1
G.add_edge("nephrogenic syndrome inappropriate", "level_3", weight=0.7)  # E22.2
G.add_edge("nephronophthisis NPHP", "level_3", weight=0.7)  # N11.9
G.add_edge("nephrotic syndrome FSGS", "level_3", weight=0.7)  # N04.1
G.add_edge("nephrotic syndrome membranous", "level_3", weight=0.7)  # N04.2
G.add_edge("nephrotic syndrome minimal change", "level_3", weight=0.7)  # N04.0
G.add_edge("nephrotic syndrome unspecified", "level_3", weight=0.7)  # N04.9
G.add_edge("neurofibroma cutaneous NF1", "level_3", weight=0.7)  # D36.10
G.add_edge("neurofibromatosis type 1", "level_3", weight=0.7)  # Q85.01
G.add_edge("neurogenic bladder MS", "level_3", weight=0.7)  # N31.9
G.add_edge("neuromyelitis optica", "level_3", weight=0.7)  # G36.0
G.add_edge("neurosyphilis unspecified", "level_3", weight=0.7)  # A52.3
G.add_edge("neutropenia drug induced", "level_3", weight=0.7)  # D70.1
G.add_edge("nocardiosis", "level_3", weight=0.7)  # A43
G.add_edge("nocardiosis other specified", "level_3", weight=0.7)  # A43.8
G.add_edge("nocardiosis unspecified", "level_3", weight=0.7)  # A43.9
G.add_edge("non-24 hour sleep wake disorder", "level_3", weight=0.7)  # G47.24
G.add_edge("non-alcoholic fatty liver NAFLD", "level_3", weight=0.7)  # K76.0
G.add_edge("non-alcoholic steatohepatitis NASH", "level_3", weight=0.7)  # K75.81
G.add_edge("non-specific interstitial pneumonia", "level_3", weight=0.7)  # J84.113
G.add_edge("nonfluent variant primary progressive aphasia", "level_3", weight=0.7)  # G31.09
G.add_edge("normal pressure hydrocephalus", "level_3", weight=0.7)  # G91.2
G.add_edge("normal pressure hydrocephalus parkinsonism", "level_3", weight=0.7)  # G91.2
G.add_edge("norovirus gastroenteritis", "level_3", weight=0.7)  # A08.11
G.add_edge("obesity hypoventilation", "level_3", weight=0.7)  # E66.2
G.add_edge("obesity unspecified", "level_3", weight=0.7)  # E66.9
G.add_edge("obstetric tetanus puerperal", "level_3", weight=0.7)  # A34
G.add_edge("obstetrical tetanus", "level_3", weight=0.7)  # A34
G.add_edge("obstructive azoospermia CFTR", "level_3", weight=0.7)  # N46.029
G.add_edge("obstructive sleep apnea adult", "level_3", weight=0.7)  # G47.33
G.add_edge("obturator hernia elderly woman", "level_3", weight=0.7)  # K46.9
G.add_edge("occupational asthma", "level_3", weight=0.7)  # J45.909
G.add_edge("occupational asthma sensitizer induced", "level_3", weight=0.7)  # J45.909
G.add_edge("oculocutaneous albinism type 1", "level_3", weight=0.7)  # E70.310
G.add_edge("oculocutaneous albinism type 2", "level_3", weight=0.7)  # E70.318
G.add_edge("oculoglandular tularemia", "level_3", weight=0.7)  # A21.1
G.add_edge("omphalocele exomphalos", "level_3", weight=0.7)  # Q79.2
G.add_edge("opiate induced constipation", "level_3", weight=0.7)  # K59.09
G.add_edge("orchitis", "level_3", weight=0.7)  # N45.2
G.add_edge("oromandibular dystonia", "level_3", weight=0.7)  # G24.4
G.add_edge("orthostatic hypotension neurogenic", "level_3", weight=0.7)  # I95.1
G.add_edge("orthostatic hypotension volume depletion", "level_3", weight=0.7)  # I95.1
G.add_edge("orthostatic tremor", "level_3", weight=0.7)  # G25.0
G.add_edge("osteogenesis imperfecta", "level_3", weight=0.7)  # Q78.0
G.add_edge("osteomalacia adult", "level_3", weight=0.7)  # E55.9
G.add_edge("osteomalacia oncogenic", "level_3", weight=0.7)  # E83.31
G.add_edge("other Lyme disease manifestations", "level_3", weight=0.7)  # A69.29
G.add_edge("other amebic infections", "level_3", weight=0.7)  # A06.89
G.add_edge("other arenavirus hemorrhagic fever", "level_3", weight=0.7)  # A96.8
G.add_edge("other bacterial infections unspecified site", "level_3", weight=0.7)  # A49.8
G.add_edge("other intestinal E coli infections", "level_3", weight=0.7)  # A04.4
G.add_edge("other leprosy forms", "level_3", weight=0.7)  # A30.8
G.add_edge("other leptospirosis", "level_3", weight=0.7)  # A27.89
G.add_edge("other melioidosis", "level_3", weight=0.7)  # A24.3
G.add_edge("other sites actinomycosis", "level_3", weight=0.7)  # A42.89
G.add_edge("other slow virus CNS", "level_3", weight=0.7)  # A81.89
G.add_edge("other small round virus gastroenteropathy", "level_3", weight=0.7)  # A08.19
G.add_edge("other specified STI", "level_3", weight=0.7)  # A63.8
G.add_edge("other specified bacterial intestinal infection", "level_3", weight=0.7)  # A04.8
G.add_edge("other specified clostridial infections", "level_3", weight=0.7)  # A48.8
G.add_edge("other specified ehrlichiosis", "level_3", weight=0.7)  # A79.89
G.add_edge("other specified erysipeloid", "level_3", weight=0.7)  # A26.8
G.add_edge("other specified foodborne bacterial intoxications", "level_3", weight=0.7)  # A05.8
G.add_edge("other specified hemorrhagic fevers", "level_3", weight=0.7)  # A98.8
G.add_edge("other specified intestinal infections", "level_3", weight=0.7)  # A08.8
G.add_edge("other specified mosquito borne fevers", "level_3", weight=0.7)  # A92.8
G.add_edge("other specified plague", "level_3", weight=0.7)  # A20.8
G.add_edge("other specified protozoal intestinal diseases", "level_3", weight=0.7)  # A07.8
G.add_edge("other specified salmonella", "level_3", weight=0.7)  # A02.8
G.add_edge("other specified tularemia", "level_3", weight=0.7)  # A21.8
G.add_edge("other specified viral CNS diseases", "level_3", weight=0.7)  # A88.8
G.add_edge("other specified viral enteritis", "level_3", weight=0.7)  # A08.39
G.add_edge("other specified zoonotic bacterial", "level_3", weight=0.7)  # A28.8
G.add_edge("other spotted fever Rickettsia", "level_3", weight=0.7)  # A77.8
G.add_edge("other staphylococcal infections", "level_3", weight=0.7)  # A49.0
G.add_edge("other streptococcal sepsis", "level_3", weight=0.7)  # A40.8
G.add_edge("other tetanus", "level_3", weight=0.7)  # A35
G.add_edge("other tuberculosis nervous system", "level_3", weight=0.7)  # A17.89
G.add_edge("other viral CNS infections unspecified", "level_3", weight=0.7)  # A88.9
G.add_edge("ovarian Brenner tumor benign", "level_3", weight=0.7)  # D27.9
G.add_edge("ovarian cyst", "level_3", weight=0.7)  # N83.2
G.add_edge("ovarian cyst torsion", "level_3", weight=0.7)  # N83.5
G.add_edge("ovarian fibroma", "level_3", weight=0.7)  # D27.9
G.add_edge("ovarian mucinous cystadenoma benign", "level_3", weight=0.7)  # D27.9
G.add_edge("ovarian serous cystadenoma benign", "level_3", weight=0.7)  # D27.9
G.add_edge("overactive bladder", "level_3", weight=0.7)  # N32.81
G.add_edge("overweight", "level_3", weight=0.7)  # E66.3
G.add_edge("ovotesticular disorder DSD", "level_3", weight=0.7)  # Q99.0
G.add_edge("palmoplantar keratoderma hereditary", "level_3", weight=0.7)  # Q82.8
G.add_edge("pancreatic insufficiency", "level_3", weight=0.7)  # K86.81
G.add_edge("pancreatic intraepithelial neoplasia", "level_3", weight=0.7)  # D01.7
G.add_edge("pancreatic pseudocyst", "level_3", weight=0.7)  # K86.3
G.add_edge("paraesophageal hernia", "level_3", weight=0.7)  # K44.9
G.add_edge("paraganglioma", "level_3", weight=0.7)  # D35.5
G.add_edge("paralytic ileus", "level_3", weight=0.7)  # K56.0
G.add_edge("paramyotonia congenita", "level_3", weight=0.7)  # G71.19
G.add_edge("paraphimosis", "level_3", weight=0.7)  # N47.2
G.add_edge("parathyroid adenoma", "level_3", weight=0.7)  # D35.1
G.add_edge("paratyphoid fever A", "level_3", weight=0.7)  # A01.1
G.add_edge("paratyphoid fever B", "level_3", weight=0.7)  # A01.2
G.add_edge("paratyphoid fever C", "level_3", weight=0.7)  # A01.3
G.add_edge("paratyphoid fever unspecified", "level_3", weight=0.7)  # A01.4
G.add_edge("paroxysmal nocturnal hemoglobinuria severe", "level_3", weight=0.7)  # D59.5
G.add_edge("partial androgen insensitivity PAIS", "level_3", weight=0.7)  # Q56.1
G.add_edge("pasteurellosis", "level_3", weight=0.7)  # A28.0
G.add_edge("patella fracture", "level_3", weight=0.7)  # S82.0
G.add_edge("patent ductus arteriosus", "level_3", weight=0.7)  # Q25.0
G.add_edge("pedestrian struck vehicle", "level_3", weight=0.7)  # V09.9
G.add_edge("peliosis hepatis", "level_3", weight=0.7)  # K76.4
G.add_edge("pellagra", "level_3", weight=0.7)  # E52
G.add_edge("pelvic inflammatory disease", "level_3", weight=0.7)  # N73.9
G.add_edge("pelvic organ prolapse", "level_3", weight=0.7)  # N81.9
G.add_edge("penile intraepithelial neoplasia high grade", "level_3", weight=0.7)  # D07.4
G.add_edge("peptic ulcer bleeding", "level_3", weight=0.7)  # K27.0
G.add_edge("peptic ulcer perforated", "level_3", weight=0.7)  # K27.1
G.add_edge("periapical abscess", "level_3", weight=0.7)  # K04.7
G.add_edge("perihilar FSGS obesity", "level_3", weight=0.7)  # N04.1
G.add_edge("perinephric abscess", "level_3", weight=0.7)  # N10
G.add_edge("periodic paralysis hyperkalemic", "level_3", weight=0.7)  # G72.3
G.add_edge("periodic paralysis hypokalemic", "level_3", weight=0.7)  # G72.3
G.add_edge("periodontitis", "level_3", weight=0.7)  # K05.3
G.add_edge("peristomal hernia parastomal", "level_3", weight=0.7)  # K43.9
G.add_edge("peritonitis bacterial", "level_3", weight=0.7)  # K65.0
G.add_edge("peritonsillar abscess", "level_3", weight=0.7)  # J36
G.add_edge("pertussis bordetella parapertussis", "level_3", weight=0.7)  # A37.10
G.add_edge("pertussis bordetella pertussis pneumonia", "level_3", weight=0.7)  # A37.01
G.add_edge("pertussis due to bordetella parapertussis", "level_3", weight=0.7)  # A37.1
G.add_edge("pertussis due to bordetella pertussis", "level_3", weight=0.7)  # A37.0
G.add_edge("pertussis other specified no pneumonia", "level_3", weight=0.7)  # A37.80
G.add_edge("pertussis other specified pneumonia", "level_3", weight=0.7)  # A37.81
G.add_edge("pertussis parapertussis pneumonia", "level_3", weight=0.7)  # A37.11
G.add_edge("pertussis unspecified no pneumonia", "level_3", weight=0.7)  # A37.90
G.add_edge("pertussis unspecified with pneumonia", "level_3", weight=0.7)  # A37.91
G.add_edge("phantom limb syndrome", "level_3", weight=0.7)  # G54.7
G.add_edge("pharyngeal-cervical-brachial GBS", "level_3", weight=0.7)  # G61.0
G.add_edge("phenylketonuria", "level_3", weight=0.7)  # E70.0
G.add_edge("phenylketonuria neonatal", "level_3", weight=0.7)  # E70.0
G.add_edge("pheochromocytoma", "level_3", weight=0.7)  # D35.0
G.add_edge("pheochromocytoma benign", "level_3", weight=0.7)  # D35.00
G.add_edge("phimosis", "level_3", weight=0.7)  # N47.1
G.add_edge("pinta", "level_3", weight=0.7)  # A67
G.add_edge("piriformis syndrome", "level_3", weight=0.7)  # G57.0
G.add_edge("pituitary adenoma", "level_3", weight=0.7)  # D35.2
G.add_edge("pituitary adenoma ACTH secreting", "level_3", weight=0.7)  # D35.2
G.add_edge("pituitary adenoma GH secreting", "level_3", weight=0.7)  # D35.2
G.add_edge("pituitary adenoma non-functioning", "level_3", weight=0.7)  # D35.2
G.add_edge("pituitary apoplexy", "level_3", weight=0.7)  # E23.6
G.add_edge("pituitary gigantism", "level_3", weight=0.7)  # E22.0
G.add_edge("pituitary insufficiency hypopituitarism", "level_3", weight=0.7)  # E23.0
G.add_edge("plague cutaneous", "level_3", weight=0.7)  # A20.1
G.add_edge("plague glandular", "level_3", weight=0.7)  # A20.0
G.add_edge("plague meningitis", "level_3", weight=0.7)  # A20.3
G.add_edge("plague unspecified", "level_3", weight=0.7)  # A20.9
G.add_edge("pleomorphic xanthoastrocytoma PXA", "level_3", weight=0.7)  # D33.0
G.add_edge("pleural effusion malignant", "level_3", weight=0.7)  # J91.0
G.add_edge("pleural effusion transudative", "level_3", weight=0.7)  # J90
G.add_edge("pleuroparenchymal fibroelastosis PPFE", "level_3", weight=0.7)  # J84.89
G.add_edge("pneumomediastinum", "level_3", weight=0.7)  # J98.2
G.add_edge("pneumonia Legionella", "level_3", weight=0.7)  # J15.0
G.add_edge("pneumonia PCP HIV aids", "level_3", weight=0.7)  # B59
G.add_edge("pneumonia aspiration", "level_3", weight=0.7)  # J69.0
G.add_edge("pneumonia haemophilus influenzae", "level_3", weight=0.7)  # J14
G.add_edge("pneumonia klebsiella", "level_3", weight=0.7)  # J15.0
G.add_edge("pneumonia mycoplasma", "level_3", weight=0.7)  # J15.7
G.add_edge("pneumonia organizing", "level_3", weight=0.7)  # J84.116
G.add_edge("pneumonia pneumococcal", "level_3", weight=0.7)  # J13
G.add_edge("pneumonia pseudomonas", "level_3", weight=0.7)  # J15.1
G.add_edge("pneumonia staphylococcal", "level_3", weight=0.7)  # J15.2
G.add_edge("pneumonia streptococcal other", "level_3", weight=0.7)  # J15.4
G.add_edge("pneumonia unspecified", "level_3", weight=0.7)  # J18.9
G.add_edge("pneumonia viral", "level_3", weight=0.7)  # J12.9
G.add_edge("pneumonic plague", "level_3", weight=0.7)  # A20.2
G.add_edge("pneumonic tularemia", "level_3", weight=0.7)  # A21.2
G.add_edge("pneumothorax traumatic", "level_3", weight=0.7)  # S27.0
G.add_edge("polycystic kidney disease autosomal dominant", "level_3", weight=0.7)  # Q61.2
G.add_edge("polycystic kidney disease autosomal recessive", "level_3", weight=0.7)  # Q61.1
G.add_edge("polycythemia vera", "level_3", weight=0.7)  # D45
G.add_edge("polycythemia vera primary", "level_3", weight=0.7)  # D45
G.add_edge("porphyria cutanea tarda", "level_3", weight=0.7)  # E80.20
G.add_edge("port wine stain Sturge-Weber", "level_3", weight=0.7)  # Q82.5
G.add_edge("portal hypertension", "level_3", weight=0.7)  # K76.6
G.add_edge("post COVID condition", "level_3", weight=0.7)  # U09.9
G.add_edge("post-COVID condition", "level_3", weight=0.7)  # U09.9
G.add_edge("post-LP headache low pressure", "level_3", weight=0.7)  # G97.1
G.add_edge("post-influenza pneumonia", "level_3", weight=0.7)  # J10.01
G.add_edge("post-traumatic headache", "level_3", weight=0.7)  # G44.309
G.add_edge("posterior urethral valves", "level_3", weight=0.7)  # Q64.2
G.add_edge("postpartum thyroiditis", "level_3", weight=0.7)  # E06.3
G.add_edge("pre-labor rupture membranes term PROM", "level_3", weight=0.7)  # O42.00
G.add_edge("preeclampsia mild", "level_3", weight=0.7)  # O14.00
G.add_edge("premature ovarian insufficiency", "level_3", weight=0.7)  # E28.31
G.add_edge("premature rupture membranes", "level_3", weight=0.7)  # O42.9
G.add_edge("priapism high flow arterial", "level_3", weight=0.7)  # N48.31
G.add_edge("priapism low flow ischemic", "level_3", weight=0.7)  # N48.32
G.add_edge("primary adrenal insufficiency Addison", "level_3", weight=0.7)  # E27.1
G.add_edge("primary amyloidosis AL", "level_3", weight=0.7)  # E85.81
G.add_edge("primary biliary cholangitis", "level_3", weight=0.7)  # K74.3
G.add_edge("primary biliary cholangitis cirrhosis end stage", "level_3", weight=0.7)  # K74.3
G.add_edge("primary biliary cirrhosis", "level_3", weight=0.7)  # K74.3
G.add_edge("primary ciliary dyskinesia PCD", "level_3", weight=0.7)  # J98.09
G.add_edge("primary hyperaldosteronism", "level_3", weight=0.7)  # E26.0
G.add_edge("primary hyperaldosteronism bilateral hyperplasia", "level_3", weight=0.7)  # E26.09
G.add_edge("primary hyperparathyroidism", "level_3", weight=0.7)  # E21.0
G.add_edge("primary lateral sclerosis", "level_3", weight=0.7)  # G12.29
G.add_edge("primary lateral sclerosis PLS", "level_3", weight=0.7)  # G12.29
G.add_edge("primary myelofibrosis prefibrotic", "level_3", weight=0.7)  # D47.1
G.add_edge("primary oxaluria type 1", "level_3", weight=0.7)  # E72.53
G.add_edge("primary oxaluria type 2", "level_3", weight=0.7)  # E72.53
G.add_edge("primary oxaluria type 3", "level_3", weight=0.7)  # E72.59
G.add_edge("primary pinta skin", "level_3", weight=0.7)  # A67.0
G.add_edge("primary sclerosing cholangitis", "level_3", weight=0.7)  # K83.01
G.add_edge("primary syphilis anal", "level_3", weight=0.7)  # A51.1
G.add_edge("primary syphilis genital", "level_3", weight=0.7)  # A51.0
G.add_edge("primary syphilis other sites", "level_3", weight=0.7)  # A51.2
G.add_edge("prion dementia CJD sporadic", "level_3", weight=0.7)  # A81.00
G.add_edge("prion disease Creutzfeldt-Jakob", "level_3", weight=0.7)  # A81.0
G.add_edge("prion disease unspecified", "level_3", weight=0.7)  # A81.9
G.add_edge("progressive multifocal leukoencephalopathy", "level_3", weight=0.7)  # A81.2
G.add_edge("progressive multifocal leukoencephalopathy JC", "level_3", weight=0.7)  # A81.2
G.add_edge("progressive muscular atrophy PMA", "level_3", weight=0.7)  # G12.29
G.add_edge("progressive supranuclear palsy", "level_3", weight=0.7)  # G23.1
G.add_edge("prolactinoma", "level_3", weight=0.7)  # D35.2
G.add_edge("prolonged latent phase labour", "level_3", weight=0.7)  # O63.0
G.add_edge("propionic acidemia", "level_3", weight=0.7)  # E71.1
G.add_edge("prostatitis acute bacterial", "level_3", weight=0.7)  # N41.0
G.add_edge("prostatitis chronic", "level_3", weight=0.7)  # N41.1
G.add_edge("protein C deficiency", "level_3", weight=0.7)  # D68.59
G.add_edge("protein C deficiency inherited", "level_3", weight=0.7)  # D68.59
G.add_edge("protein S deficiency", "level_3", weight=0.7)  # D68.59
G.add_edge("protein S deficiency inherited", "level_3", weight=0.7)  # D68.59
G.add_edge("protein deficiency anemia", "level_3", weight=0.7)  # D53.0
G.add_edge("protein-losing enteropathy", "level_3", weight=0.7)  # K90.89
G.add_edge("prothrombin G20210A mutation", "level_3", weight=0.7)  # D68.52
G.add_edge("prothrombin gene mutation thrombophilia", "level_3", weight=0.7)  # D68.52
G.add_edge("protozoal intestinal disease unspecified", "level_3", weight=0.7)  # A07.9
G.add_edge("proximal humerus fracture", "level_3", weight=0.7)  # S42.2
G.add_edge("prune belly syndrome Eagle-Barrett", "level_3", weight=0.7)  # Q79.4
G.add_edge("pseudohyponatremia", "level_3", weight=0.7)  # E87.1
G.add_edge("pseudohypoparathyroidism", "level_3", weight=0.7)  # E20.1
G.add_edge("pulmonary Langerhans cell histiocytosis", "level_3", weight=0.7)  # J84.82
G.add_edge("pulmonary actinomycosis", "level_3", weight=0.7)  # A42.0
G.add_edge("pulmonary alveolar proteinosis", "level_3", weight=0.7)  # J84.01
G.add_edge("pulmonary anthrax Woolsorter", "level_3", weight=0.7)  # A22.1
G.add_edge("pulmonary arterial hypertension", "level_3", weight=0.7)  # I27.0
G.add_edge("pulmonary atresia", "level_3", weight=0.7)  # Q22.0
G.add_edge("pulmonary capillaritis", "level_3", weight=0.7)  # J84.89
G.add_edge("pulmonary edema", "level_3", weight=0.7)  # J81.0
G.add_edge("pulmonary hypertension CTEPH Group 4", "level_3", weight=0.7)  # I27.24
G.add_edge("pulmonary hypertension Group 2 LHD", "level_3", weight=0.7)  # I27.24
G.add_edge("pulmonary hypertension Group 3 lung", "level_3", weight=0.7)  # I27.24
G.add_edge("pulmonary nocardiosis", "level_3", weight=0.7)  # A43.0
G.add_edge("pulmonary nocardiosis AIDS", "level_3", weight=0.7)  # A43.0
G.add_edge("pulmonary stenosis", "level_3", weight=0.7)  # I37.0
G.add_edge("pulmonary tularemia", "level_3", weight=0.7)  # A21.2
G.add_edge("pulpitis", "level_3", weight=0.7)  # K04.0
G.add_edge("purpura", "level_3", weight=0.7)  # D69.2
G.add_edge("pyloric stenosis congenital", "level_3", weight=0.7)  # Q40.0
G.add_edge("pyloric stenosis hypertrophic", "level_3", weight=0.7)  # K31.1
G.add_edge("pyridoxine deficiency", "level_3", weight=0.7)  # E53.1
G.add_edge("pyruvate kinase deficiency PK", "level_3", weight=0.7)  # D55.2
G.add_edge("quadriplegia complete C1-C4", "level_3", weight=0.7)  # G82.51
G.add_edge("rabies", "level_3", weight=0.7)  # A82
G.add_edge("rabies from dog", "level_3", weight=0.7)  # A82.0
G.add_edge("rabies unspecified", "level_3", weight=0.7)  # A82.9
G.add_edge("rabies urban", "level_3", weight=0.7)  # A82.0
G.add_edge("radial nerve palsy wrist drop", "level_3", weight=0.7)  # G56.30
G.add_edge("radiation injury", "level_3", weight=0.7)  # W90
G.add_edge("radiation pneumonitis", "level_3", weight=0.7)  # J70.0
G.add_edge("radiculopathy L4 root", "level_3", weight=0.7)  # M54.14
G.add_edge("radiculopathy L5 root", "level_3", weight=0.7)  # M54.15
G.add_edge("radiculopathy S1 root", "level_3", weight=0.7)  # M54.16
G.add_edge("rapidly progressive glomerulonephritis", "level_3", weight=0.7)  # N01.9
G.add_edge("rat bite fever spirillary", "level_3", weight=0.7)  # A25.1
G.add_edge("rat bite fever streptobacillary", "level_3", weight=0.7)  # A25.0
G.add_edge("rat bite fever unspecified", "level_3", weight=0.7)  # A25.9
G.add_edge("rat-bite fever due to spirillum", "level_3", weight=0.7)  # A25.0
G.add_edge("rat-bite fever due to streptobacillus", "level_3", weight=0.7)  # A25.1
G.add_edge("reactive hypoglycemia", "level_3", weight=0.7)  # E16.0
G.add_edge("reactive hypoglycemia dumping", "level_3", weight=0.7)  # E16.0
G.add_edge("recrudescent typhus Brill-Zinsser", "level_3", weight=0.7)  # A75.1
G.add_edge("rectal bleeding", "level_3", weight=0.7)  # K92.1
G.add_edge("rectal polyp benign", "level_3", weight=0.7)  # D12.8
G.add_edge("rectal prolapse", "level_3", weight=0.7)  # K62.3
G.add_edge("rectocele", "level_3", weight=0.7)  # N81.6
G.add_edge("recurrent CDI C diff", "level_3", weight=0.7)  # A04.72
G.add_edge("recurrent priapism stuttering", "level_3", weight=0.7)  # N48.39
G.add_edge("refeeding syndrome", "level_3", weight=0.7)  # E63.1
G.add_edge("reflux nephropathy", "level_3", weight=0.7)  # N11.0
G.add_edge("reflux nephropathy focal scar", "level_3", weight=0.7)  # N11.0
G.add_edge("refractory celiac type 1 2", "level_3", weight=0.7)  # K90.0
G.add_edge("reinke edema larynx", "level_3", weight=0.7)  # J38.4
G.add_edge("relapsing fever louse-borne", "level_3", weight=0.7)  # A68.0
G.add_edge("relapsing fever tick-borne", "level_3", weight=0.7)  # A68.1
G.add_edge("renal agenesis bilateral", "level_3", weight=0.7)  # Q60.1
G.add_edge("renal amyloid AA", "level_3", weight=0.7)  # N08
G.add_edge("renal artery stenosis", "level_3", weight=0.7)  # I70.1
G.add_edge("renal artery stenosis ARAS", "level_3", weight=0.7)  # I70.1
G.add_edge("renal artery stenosis FMD", "level_3", weight=0.7)  # I77.3
G.add_edge("renal cortical abscess", "level_3", weight=0.7)  # N10
G.add_edge("renal oncocytoma benign", "level_3", weight=0.7)  # D30.0
G.add_edge("renal papillary necrosis", "level_3", weight=0.7)  # N17.2
G.add_edge("renal pelvis ureter in situ", "level_3", weight=0.7)  # D09.19
G.add_edge("renal tuberculosis autonephrectomy", "level_3", weight=0.7)  # A18.11
G.add_edge("renovascular hypertension", "level_3", weight=0.7)  # I15.0
G.add_edge("resistant hypertension on 3 drugs", "level_3", weight=0.7)  # I10
G.add_edge("respiratory bronchiolitis ILD", "level_3", weight=0.7)  # J84.115
G.add_edge("respiratory failure type 1", "level_3", weight=0.7)  # J96.01
G.add_edge("respiratory failure type 2", "level_3", weight=0.7)  # J96.01
G.add_edge("respiratory syncytial virus RSV", "level_3", weight=0.7)  # B97.4
G.add_edge("restless legs syndrome", "level_3", weight=0.7)  # G25.81
G.add_edge("retinal migraine", "level_3", weight=0.7)  # G43.819
G.add_edge("retropharyngeal abscess", "level_3", weight=0.7)  # J39.0
G.add_edge("rheumatic aortic stenosis", "level_3", weight=0.7)  # I06.0
G.add_edge("rheumatic mitral stenosis", "level_3", weight=0.7)  # I05.0
G.add_edge("rib fracture", "level_3", weight=0.7)  # S22.3
G.add_edge("rickets vitamin D resistant", "level_3", weight=0.7)  # E83.31
G.add_edge("rickettsialpox", "level_3", weight=0.7)  # A79.1
G.add_edge("rickettsialpox Rickettsia akari", "level_3", weight=0.7)  # A79.1
G.add_edge("rickettsiosis unspecified", "level_3", weight=0.7)  # A79.9
G.add_edge("rippling muscle disease", "level_3", weight=0.7)  # G71.19
G.add_edge("rotator cuff tear traumatic", "level_3", weight=0.7)  # S46.0
G.add_edge("rotaviral enteritis", "level_3", weight=0.7)  # A08.0
G.add_edge("salmonella arthritis", "level_3", weight=0.7)  # A02.23
G.add_edge("salmonella enteritis", "level_3", weight=0.7)  # A02.0
G.add_edge("salmonella localized infection unspecified", "level_3", weight=0.7)  # A02.20
G.add_edge("salmonella meningitis", "level_3", weight=0.7)  # A02.21
G.add_edge("salmonella osteomyelitis", "level_3", weight=0.7)  # A02.24
G.add_edge("salmonella pneumonia", "level_3", weight=0.7)  # A02.22
G.add_edge("salmonella pyelonephritis", "level_3", weight=0.7)  # A02.25
G.add_edge("salmonella sepsis", "level_3", weight=0.7)  # A02.1
G.add_edge("salmonella with other localized infection", "level_3", weight=0.7)  # A02.29
G.add_edge("sarcoid lung", "level_3", weight=0.7)  # D86.0
G.add_edge("sarcoidosis", "level_3", weight=0.7)  # D86.9
G.add_edge("sarcoidosis lung", "level_3", weight=0.7)  # D86.0
G.add_edge("sarcoidosis lymph nodes", "level_3", weight=0.7)  # D86.1
G.add_edge("scaphoid fracture", "level_3", weight=0.7)  # S62.0
G.add_edge("scarlet fever", "level_3", weight=0.7)  # A38
G.add_edge("scarlet fever uncomplicated", "level_3", weight=0.7)  # A38.9
G.add_edge("scarlet fever with myocarditis", "level_3", weight=0.7)  # A38.1
G.add_edge("scarlet fever with other complications", "level_3", weight=0.7)  # A38.8
G.add_edge("schizophrenia undifferentiated", "level_3", weight=0.7)  # F20.3
G.add_edge("schwannoma benign acoustic", "level_3", weight=0.7)  # D33.3
G.add_edge("sciatica", "level_3", weight=0.7)  # M54.4
G.add_edge("scoliosis congenital", "level_3", weight=0.7)  # Q67.5
G.add_edge("scrub typhus", "level_3", weight=0.7)  # A75.3
G.add_edge("scrub typhus tsutsugamushi", "level_3", weight=0.7)  # A75.3
G.add_edge("scurvy", "level_3", weight=0.7)  # E54
G.add_edge("secondary amyloidosis AA", "level_3", weight=0.7)  # E85.3
G.add_edge("secondary hemochromatosis transfusion", "level_3", weight=0.7)  # E83.111
G.add_edge("secondary hyperparathyroidism", "level_3", weight=0.7)  # E21.1
G.add_edge("secondary parkinsonism drug induced", "level_3", weight=0.7)  # G21.11
G.add_edge("secondary sclerosing cholangitis ISC", "level_3", weight=0.7)  # K83.0
G.add_edge("secondary syphilis bone", "level_3", weight=0.7)  # A51.46
G.add_edge("secondary syphilis lymphadenopathy", "level_3", weight=0.7)  # A51.49
G.add_edge("secondary syphilis meningitis", "level_3", weight=0.7)  # A51.41
G.add_edge("secondary syphilis of mucous membranes", "level_3", weight=0.7)  # A51.39
G.add_edge("secondary syphilis of skin", "level_3", weight=0.7)  # A51.31
G.add_edge("secondary syphilis other", "level_3", weight=0.7)  # A51.49
G.add_edge("secondary syphilis skin mucous membranes", "level_3", weight=0.7)  # A51.31
G.add_edge("selective IgA deficiency", "level_3", weight=0.7)  # D80.2
G.add_edge("selenium deficiency Keshan", "level_3", weight=0.7)  # E59
G.add_edge("self-harm", "level_3", weight=0.7)  # X84
G.add_edge("semantic dementia primary progressive aphasia", "level_3", weight=0.7)  # G31.09
G.add_edge("sepsis Anaerobes", "level_3", weight=0.7)  # A41.4
G.add_edge("sepsis E coli", "level_3", weight=0.7)  # A41.51
G.add_edge("sepsis Klebsiella", "level_3", weight=0.7)  # A41.53
G.add_edge("sepsis Pseudomonas", "level_3", weight=0.7)  # A41.52
G.add_edge("sepsis due to gram negative organisms", "level_3", weight=0.7)  # A41.5
G.add_edge("sepsis other gram negative", "level_3", weight=0.7)  # A41.59
G.add_edge("sepsis unspecified organism", "level_3", weight=0.7)  # A41.9
G.add_edge("sepsis unspecified organism other", "level_3", weight=0.7)  # A41.89
G.add_edge("septic arthritis", "level_3", weight=0.7)  # M00.9
G.add_edge("septic arthritis staphylococcal", "level_3", weight=0.7)  # M00.0
G.add_edge("septicemic plague", "level_3", weight=0.7)  # A20.7
G.add_edge("sequelae of leprosy", "level_3", weight=0.7)  # A30
G.add_edge("serrated polyposis syndrome", "level_3", weight=0.7)  # D12.9
G.add_edge("severe combined immunodeficiency", "level_3", weight=0.7)  # D81.9
G.add_edge("severe protein calorie malnutrition", "level_3", weight=0.7)  # E43
G.add_edge("shift work sleep disorder", "level_3", weight=0.7)  # G47.26
G.add_edge("shigellosis due to shigella boydii", "level_3", weight=0.7)  # A03.2
G.add_edge("shigellosis due to shigella dysenteriae", "level_3", weight=0.7)  # A03.0
G.add_edge("shigellosis due to shigella flexneri", "level_3", weight=0.7)  # A03.1
G.add_edge("shigellosis due to shigella sonnei", "level_3", weight=0.7)  # A03.3
G.add_edge("shigellosis unspecified", "level_3", weight=0.7)  # A03.9
G.add_edge("short bowel syndrome", "level_3", weight=0.7)  # K91.2
G.add_edge("short bowel syndrome type 1 no colon", "level_3", weight=0.7)  # K91.2
G.add_edge("shoulder dislocation anterior", "level_3", weight=0.7)  # S43.0
G.add_edge("shoulder dislocation posterior", "level_3", weight=0.7)  # S43.0
G.add_edge("sialadenitis", "level_3", weight=0.7)  # K11.2
G.add_edge("sialolithiasis", "level_3", weight=0.7)  # K11.5
G.add_edge("sick sinus syndrome", "level_3", weight=0.7)  # I49.5
G.add_edge("sickle cell SC disease", "level_3", weight=0.7)  # D57.2
G.add_edge("sickle cell disease HbSS", "level_3", weight=0.7)  # D57.1
G.add_edge("sickle cell thalassemia", "level_3", weight=0.7)  # D57.40
G.add_edge("sideroblastic anemia", "level_3", weight=0.7)  # D64.0
G.add_edge("silent MI past history", "level_3", weight=0.7)  # I25.2
G.add_edge("silicosis acute", "level_3", weight=0.7)  # J62.8
G.add_edge("silicosis chronic", "level_3", weight=0.7)  # J62.8
G.add_edge("sinoatrial node dysfunction", "level_3", weight=0.7)  # I49.5
G.add_edge("sinonasal polyposis eosinophilic", "level_3", weight=0.7)  # J33.0
G.add_edge("sinus node dysfunction sick sinus", "level_3", weight=0.7)  # I49.5
G.add_edge("situs inversus", "level_3", weight=0.7)  # Q89.3
G.add_edge("skull base fracture", "level_3", weight=0.7)  # S02.1
G.add_edge("skull fracture temporal", "level_3", weight=0.7)  # S02.1
G.add_edge("sleep apnea obstructive tonsils adenoids", "level_3", weight=0.7)  # J35.3
G.add_edge("small intestinal bacterial overgrowth", "level_3", weight=0.7)  # K90.3
G.add_edge("smoke inhalation injury", "level_3", weight=0.7)  # J70.5
G.add_edge("smoldering multiple myeloma", "level_3", weight=0.7)  # D47.Z9
G.add_edge("somatostatinoma pancreatic", "level_3", weight=0.7)  # E16.8
G.add_edge("spasmodic dysphonia", "level_3", weight=0.7)  # J38.3
G.add_edge("sphingomyelin phosphodiesterase deficiency", "level_3", weight=0.7)  # E75.240
G.add_edge("spina bifida meningocele", "level_3", weight=0.7)  # Q05.0
G.add_edge("spina bifida myelomeningocele", "level_3", weight=0.7)  # Q05.0
G.add_edge("spina bifida occulta", "level_3", weight=0.7)  # Q76.0
G.add_edge("spina bifida with hydrocephalus", "level_3", weight=0.7)  # Q05.4
G.add_edge("spinal cord AVM", "level_3", weight=0.7)  # Q28.8
G.add_edge("spinal epidural abscess", "level_3", weight=0.7)  # G06.1
G.add_edge("spinal muscular atrophy", "level_3", weight=0.7)  # G12.9
G.add_edge("spinal schwannoma benign", "level_3", weight=0.7)  # D33.4
G.add_edge("spinocerebellar ataxia", "level_3", weight=0.7)  # G11.1
G.add_edge("splenic hemangioma benign", "level_3", weight=0.7)  # D18.09
G.add_edge("splenic laceration", "level_3", weight=0.7)  # S36.03
G.add_edge("spontaneous bacterial peritonitis", "level_3", weight=0.7)  # K65.2
G.add_edge("spontaneous intracranial hypotension SIH", "level_3", weight=0.7)  # G97.1
G.add_edge("spontaneous pneumothorax", "level_3", weight=0.7)  # J93.1
G.add_edge("spotted fever Rocky Mountain", "level_3", weight=0.7)  # A77.0
G.add_edge("spotted fever unspecified", "level_3", weight=0.7)  # A77.9
G.add_edge("staphylococcal sepsis aureus", "level_3", weight=0.7)  # A41.01
G.add_edge("startle disease hyperekplexia", "level_3", weight=0.7)  # G25.89
G.add_edge("statin induced neuropathy myopathy", "level_3", weight=0.7)  # G62.0
G.add_edge("status migrainosus", "level_3", weight=0.7)  # G43.601
G.add_edge("stiff person syndrome SPS", "level_3", weight=0.7)  # G25.82
G.add_edge("storage pool disease delta granule", "level_3", weight=0.7)  # D69.1
G.add_edge("streptococcal infections unspecified", "level_3", weight=0.7)  # A49.1
G.add_edge("streptococcal pneumoniae sepsis", "level_3", weight=0.7)  # A40.3
G.add_edge("streptococcal sepsis group A", "level_3", weight=0.7)  # A40.0
G.add_edge("streptococcal sepsis group B", "level_3", weight=0.7)  # A40.1
G.add_edge("streptococcal sepsis group D", "level_3", weight=0.7)  # A40.2
G.add_edge("streptococcal sepsis unspecified", "level_3", weight=0.7)  # A40.9
G.add_edge("streptococcus pneumoniae sepsis", "level_3", weight=0.7)  # A40.3
G.add_edge("stress urinary incontinence", "level_3", weight=0.7)  # N39.3
G.add_edge("struma ovarii hyperthyroidism", "level_3", weight=0.7)  # E05.8
G.add_edge("subclavian steal syndrome", "level_3", weight=0.7)  # G45.8
G.add_edge("subdural empyema", "level_3", weight=0.7)  # G06.0
G.add_edge("subdural hematoma chronic", "level_3", weight=0.7)  # S06.5
G.add_edge("subglottic stenosis congenital", "level_3", weight=0.7)  # Q31.1
G.add_edge("submucous fibrosis", "level_3", weight=0.7)  # K13.5
G.add_edge("succinic acidemia", "level_3", weight=0.7)  # E71.1
G.add_edge("sylvatic rabies", "level_3", weight=0.7)  # A82.1
G.add_edge("sylvatic rabies wild", "level_3", weight=0.7)  # A82.1
G.add_edge("syphilis primary anal", "level_3", weight=0.7)  # A51.1
G.add_edge("syphilis unspecified", "level_3", weight=0.7)  # A53.9
G.add_edge("syphilis unspecified late", "level_3", weight=0.7)  # A52.9
G.add_edge("syphilitic aortic aneurysm", "level_3", weight=0.7)  # A52.01
G.add_edge("syphilitic aortic insufficiency", "level_3", weight=0.7)  # A52.03
G.add_edge("syphilitic aortitis", "level_3", weight=0.7)  # A52.01
G.add_edge("syphilitic bursitis", "level_3", weight=0.7)  # A52.78
G.add_edge("syphilitic chorioretinitis", "level_3", weight=0.7)  # A52.71
G.add_edge("syphilitic dementia", "level_3", weight=0.7)  # A52.17
G.add_edge("syphilitic endocarditis", "level_3", weight=0.7)  # A52.03
G.add_edge("syphilitic episcleritis", "level_3", weight=0.7)  # A52.71
G.add_edge("syphilitic hepatitis", "level_3", weight=0.7)  # A52.74
G.add_edge("syphilitic meningitis", "level_3", weight=0.7)  # A52.13
G.add_edge("syphilitic optic atrophy", "level_3", weight=0.7)  # A52.15
G.add_edge("syphilitic parkinsonism", "level_3", weight=0.7)  # A52.17
G.add_edge("syphilitic peritonitis", "level_3", weight=0.7)  # A52.74
G.add_edge("syphilitic pulmonary", "level_3", weight=0.7)  # A52.09
G.add_edge("syphilitic uveitis", "level_3", weight=0.7)  # A52.71
G.add_edge("syringomyelia", "level_3", weight=0.7)  # G95.0
G.add_edge("syringomyelia Chiari related", "level_3", weight=0.7)  # G95.0
G.add_edge("tabes dorsalis", "level_3", weight=0.7)  # A52.11
G.add_edge("tabes dorsalis locomotor ataxia", "level_3", weight=0.7)  # A52.11
G.add_edge("tachy-brady syndrome", "level_3", weight=0.7)  # I49.5
G.add_edge("tardive dyskinesia", "level_3", weight=0.7)  # G24.01
G.add_edge("tarsal tunnel syndrome", "level_3", weight=0.7)  # G57.50
G.add_edge("temporal lobe epilepsy", "level_3", weight=0.7)  # G40.209
G.add_edge("teratoma benign", "level_3", weight=0.7)  # D27.9
G.add_edge("tertiary syphilis cardiovascular", "level_3", weight=0.7)  # A52.0
G.add_edge("testicular intraepithelial neoplasia GCNIS", "level_3", weight=0.7)  # D07.69
G.add_edge("tetanus neonatorum", "level_3", weight=0.7)  # A33
G.add_edge("tetanus unspecified", "level_3", weight=0.7)  # A35
G.add_edge("tetanus with neonatal onset", "level_3", weight=0.7)  # A33
G.add_edge("tetralogy of Fallot", "level_3", weight=0.7)  # Q21.3
G.add_edge("tetrasomy 18p", "level_3", weight=0.7)  # Q92.8
G.add_edge("thalassemia major", "level_3", weight=0.7)  # D56.1
G.add_edge("thalassemia minor", "level_3", weight=0.7)  # D56.3
G.add_edge("thiamine deficiency Wernicke", "level_3", weight=0.7)  # E51.2
G.add_edge("thin basement membrane disease", "level_3", weight=0.7)  # N02.8
G.add_edge("thoracic actinomycosis", "level_3", weight=0.7)  # A42.1
G.add_edge("thoracic outlet syndrome", "level_3", weight=0.7)  # G54.0
G.add_edge("threatened abortion", "level_3", weight=0.7)  # O20.0
G.add_edge("thrombocytopenia absent radii TAR", "level_3", weight=0.7)  # Q87.2
G.add_edge("thrombocytopenia drug induced", "level_3", weight=0.7)  # D69.5
G.add_edge("thrombocytosis", "level_3", weight=0.7)  # D75.838
G.add_edge("thyroglossal duct cyst", "level_3", weight=0.7)  # Q89.2
G.add_edge("thyroid Hurthle cell adenoma", "level_3", weight=0.7)  # D34
G.add_edge("thyroid adenoma", "level_3", weight=0.7)  # D34
G.add_edge("thyroid follicular adenoma", "level_3", weight=0.7)  # D34
G.add_edge("thyroid in situ", "level_3", weight=0.7)  # D09.3
G.add_edge("thyroiditis Riedel", "level_3", weight=0.7)  # E06.5
G.add_edge("thyroiditis hashimoto", "level_3", weight=0.7)  # E06.3
G.add_edge("thyroiditis silent", "level_3", weight=0.7)  # E06.3
G.add_edge("thyroiditis subacute", "level_3", weight=0.7)  # E06.1
G.add_edge("thyrotoxic crisis", "level_3", weight=0.7)  # E05.5
G.add_edge("thyrotoxicosis factitia exogenous", "level_3", weight=0.7)  # E05.40
G.add_edge("tibial plateau fracture", "level_3", weight=0.7)  # S82.1
G.add_edge("tibial shaft fracture", "level_3", weight=0.7)  # S82.2
G.add_edge("tick borne hemorrhagic fever other", "level_3", weight=0.7)  # A93.8
G.add_edge("torsades de pointes", "level_3", weight=0.7)  # I49.02
G.add_edge("torsion of testis", "level_3", weight=0.7)  # N44.0
G.add_edge("total anomalous pulmonary venous return", "level_3", weight=0.7)  # Q26.2
G.add_edge("toxic megacolon", "level_3", weight=0.7)  # K59.31
G.add_edge("toxic multinodular goiter", "level_3", weight=0.7)  # E05.2
G.add_edge("toxic shock syndrome", "level_3", weight=0.7)  # A48.3
G.add_edge("tracheal stenosis post-intubation", "level_3", weight=0.7)  # J95.5
G.add_edge("tracheobronchomalacia acquired", "level_3", weight=0.7)  # J98.09
G.add_edge("tracheomalacia", "level_3", weight=0.7)  # Q32.0
G.add_edge("trachoma", "level_3", weight=0.7)  # A71
G.add_edge("transcobalamin II deficiency", "level_3", weight=0.7)  # D51.9
G.add_edge("transient global amnesia", "level_3", weight=0.7)  # G45.4
G.add_edge("transposition of great arteries", "level_3", weight=0.7)  # Q20.3
G.add_edge("transverse myelitis", "level_3", weight=0.7)  # G37.3
G.add_edge("transverse myelitis acute partial", "level_3", weight=0.7)  # G37.3
G.add_edge("traumatic encephalopathy CTE", "level_3", weight=0.7)  # S09.90
G.add_edge("tricuspid atresia", "level_3", weight=0.7)  # Q22.4
G.add_edge("tricuspid stenosis", "level_3", weight=0.7)  # I36.0
G.add_edge("trigeminal neuralgia", "level_3", weight=0.7)  # G50.0
G.add_edge("trisomy 22 cat eye syndrome", "level_3", weight=0.7)  # Q92.8
G.add_edge("tropical sprue", "level_3", weight=0.7)  # K90.1
G.add_edge("tuberculoma of brain", "level_3", weight=0.7)  # A17.81
G.add_edge("tuberculosis anus rectum", "level_3", weight=0.7)  # A18.32
G.add_edge("tuberculosis bladder", "level_3", weight=0.7)  # A18.12
G.add_edge("tuberculosis choroid", "level_3", weight=0.7)  # A18.53
G.add_edge("tuberculosis endocrine other", "level_3", weight=0.7)  # A18.82
G.add_edge("tuberculosis female pelvic", "level_3", weight=0.7)  # A18.17
G.add_edge("tuberculosis hip", "level_3", weight=0.7)  # A18.02
G.add_edge("tuberculosis kidney", "level_3", weight=0.7)  # A18.11
G.add_edge("tuberculosis knee", "level_3", weight=0.7)  # A18.02
G.add_edge("tuberculosis lupus vulgaris face", "level_3", weight=0.7)  # A18.4
G.add_edge("tuberculosis male genital", "level_3", weight=0.7)  # A18.15
G.add_edge("tuberculosis nervous system unspecified", "level_3", weight=0.7)  # A17.9
G.add_edge("tuberculosis of adrenal glands", "level_3", weight=0.7)  # A18.7
G.add_edge("tuberculosis of bones joints", "level_3", weight=0.7)  # A18.0
G.add_edge("tuberculosis of conjunctiva", "level_3", weight=0.7)  # A18.59
G.add_edge("tuberculosis of digestive organs", "level_3", weight=0.7)  # A18.84
G.add_edge("tuberculosis of ear", "level_3", weight=0.7)  # A18.6
G.add_edge("tuberculosis of esophagus", "level_3", weight=0.7)  # A18.83
G.add_edge("tuberculosis of eye", "level_3", weight=0.7)  # A18.5
G.add_edge("tuberculosis of genitourinary system", "level_3", weight=0.7)  # A18.1
G.add_edge("tuberculosis of heart", "level_3", weight=0.7)  # A18.84
G.add_edge("tuberculosis of intestine peritoneum", "level_3", weight=0.7)  # A18.32
G.add_edge("tuberculosis of intestines peritoneum", "level_3", weight=0.7)  # A18.3
G.add_edge("tuberculosis of meninges", "level_3", weight=0.7)  # A17.0
G.add_edge("tuberculosis of meninges spinal cord", "level_3", weight=0.7)  # A17.0
G.add_edge("tuberculosis of nervous system", "level_3", weight=0.7)  # A17
G.add_edge("tuberculosis of other eye", "level_3", weight=0.7)  # A18.59
G.add_edge("tuberculosis of other sites", "level_3", weight=0.7)  # A18.89
G.add_edge("tuberculosis of peripheral lymph nodes", "level_3", weight=0.7)  # A18.2
G.add_edge("tuberculosis of sclera", "level_3", weight=0.7)  # A18.51
G.add_edge("tuberculosis of skin subcutaneous tissue", "level_3", weight=0.7)  # A18.4
G.add_edge("tuberculosis of spleen", "level_3", weight=0.7)  # A18.85
G.add_edge("tuberculosis of thyroid gland", "level_3", weight=0.7)  # A18.81
G.add_edge("tuberculosis other bones joints", "level_3", weight=0.7)  # A18.03
G.add_edge("tuberculosis other digestive organs", "level_3", weight=0.7)  # A18.39
G.add_edge("tuberculosis ureter", "level_3", weight=0.7)  # A18.11
G.add_edge("tuberculosis urinary tract", "level_3", weight=0.7)  # A18.10
G.add_edge("tuberculosis vertebra Potts", "level_3", weight=0.7)  # A18.01
G.add_edge("tuberculous iridocyclitis", "level_3", weight=0.7)  # A18.54
G.add_edge("tuberous sclerosis angiomyolipoma kidney", "level_3", weight=0.7)  # Q61.9
G.add_edge("tuberous sclerosis epilepsy", "level_3", weight=0.7)  # Q85.1
G.add_edge("tuberous sclerosis skin", "level_3", weight=0.7)  # Q85.1
G.add_edge("tularemia", "level_3", weight=0.7)  # A21
G.add_edge("tularemia unspecified", "level_3", weight=0.7)  # A21.9
G.add_edge("type III dysbetalipoproteinemia", "level_3", weight=0.7)  # E78.2
G.add_edge("typhoid arthritis", "level_3", weight=0.7)  # A01.04
G.add_edge("typhoid cardiac complications", "level_3", weight=0.7)  # A01.02
G.add_edge("typhoid fever unspecified", "level_3", weight=0.7)  # A01.00
G.add_edge("typhoid fever with heart involvement", "level_3", weight=0.7)  # A01.02
G.add_edge("typhoid fever with other complications", "level_3", weight=0.7)  # A01.09
G.add_edge("typhoid meningitis", "level_3", weight=0.7)  # A01.01
G.add_edge("typhoid osteomyelitis", "level_3", weight=0.7)  # A01.05
G.add_edge("typhoid pneumonia", "level_3", weight=0.7)  # A01.03
G.add_edge("typhus unspecified", "level_3", weight=0.7)  # A75.9
G.add_edge("typical HUS STEC child", "level_3", weight=0.7)  # D59.3
G.add_edge("tyrosinemia type I", "level_3", weight=0.7)  # E70.21
G.add_edge("tyrosinemia type II", "level_3", weight=0.7)  # E70.20
G.add_edge("ulcerative colitis left sided", "level_3", weight=0.7)  # K51.5
G.add_edge("ulcerative colitis pancolitis", "level_3", weight=0.7)  # K51.0
G.add_edge("ulcerative colitis proctitis", "level_3", weight=0.7)  # K51.2
G.add_edge("ulcerative colitis unspecified", "level_3", weight=0.7)  # K51.9
G.add_edge("ulceroglandular tularemia", "level_3", weight=0.7)  # A21.0
G.add_edge("umbilical hernia", "level_3", weight=0.7)  # K42.9
G.add_edge("undifferentiated connective tissue disease", "level_3", weight=0.7)  # M35.9
G.add_edge("undifferentiated uterine sarcoma", "level_3", weight=0.7)  # C54.1
G.add_edge("upper extremity DVT", "level_3", weight=0.7)  # I82.61
G.add_edge("upper lobe COPD with emphysema", "level_3", weight=0.7)  # J44.1
G.add_edge("uremia", "level_3", weight=0.7)  # N19
G.add_edge("ureteropelvic junction obstruction", "level_3", weight=0.7)  # Q62.1
G.add_edge("urethral stricture lichen sclerosus", "level_3", weight=0.7)  # N35.1
G.add_edge("urethral stricture male traumatic", "level_3", weight=0.7)  # N35.0
G.add_edge("urethritis gonococcal", "level_3", weight=0.7)  # A54.01
G.add_edge("urge urinary incontinence", "level_3", weight=0.7)  # N39.41
G.add_edge("urinary bladder in situ", "level_3", weight=0.7)  # D09.0
G.add_edge("usual interstitial pneumonia", "level_3", weight=0.7)  # J84.112
G.add_edge("uterine endometrial polyp benign", "level_3", weight=0.7)  # D26.0
G.add_edge("uterine fibroid leiomyoma", "level_3", weight=0.7)  # D25
G.add_edge("uterine prolapse", "level_3", weight=0.7)  # N81.2
G.add_edge("vaginal intraepithelial neoplasia VAIN 3", "level_3", weight=0.7)  # D07.2
G.add_edge("variant CJD", "level_3", weight=0.7)  # A81.01
G.add_edge("varicella pneumonia", "level_3", weight=0.7)  # B01.2
G.add_edge("vascular dementia", "level_3", weight=0.7)  # F01.9
G.add_edge("vascular dementia multi-infarct", "level_3", weight=0.7)  # F01.51
G.add_edge("vascular dementia subcortical", "level_3", weight=0.7)  # F01.51
G.add_edge("vascular dementia with acute onset", "level_3", weight=0.7)  # F01.50
G.add_edge("vascular parkinsonism", "level_3", weight=0.7)  # G21.4
G.add_edge("vascular ring trachea", "level_3", weight=0.7)  # Q25.8
G.add_edge("vasculitic neuropathy", "level_3", weight=0.7)  # G63
G.add_edge("venous malformation cutaneous", "level_3", weight=0.7)  # D18.09
G.add_edge("ventilator associated pneumonia", "level_3", weight=0.7)  # J95.851
G.add_edge("ventricular septal defect congenital", "level_3", weight=0.7)  # Q21.0
G.add_edge("very long chain acyl CoA dehydrogenase", "level_3", weight=0.7)  # E71.310
G.add_edge("vesicoureteral reflux", "level_3", weight=0.7)  # Q62.7
G.add_edge("vestibular migraine", "level_3", weight=0.7)  # G43.A19
G.add_edge("vibrio parahaemolyticus food poisoning", "level_3", weight=0.7)  # A05.3
G.add_edge("vibrio vulnificus intoxication", "level_3", weight=0.7)  # A05.5
G.add_edge("vincent angina", "level_3", weight=0.7)  # A69.1
G.add_edge("viral intestinal infection unspecified", "level_3", weight=0.7)  # A08.4
G.add_edge("vitamin A deficiency with corneal ulceration", "level_3", weight=0.7)  # E50.3
G.add_edge("vitamin A deficiency with night blindness", "level_3", weight=0.7)  # E50.5
G.add_edge("vitamin B12 deficiency anemia pernicious", "level_3", weight=0.7)  # D51.0
G.add_edge("vitamin D deficiency rickets", "level_3", weight=0.7)  # E55.0
G.add_edge("vitamin E deficiency", "level_3", weight=0.7)  # E56.0
G.add_edge("vitamin K deficiency", "level_3", weight=0.7)  # E56.1
G.add_edge("vocal cord dysfunction", "level_3", weight=0.7)  # J38.3
G.add_edge("vocal cord paralysis bilateral", "level_3", weight=0.7)  # J38.02
G.add_edge("von Hippel-Lindau kidney cysts", "level_3", weight=0.7)  # Q61.2
G.add_edge("von Willebrand disease", "level_3", weight=0.7)  # D68.0
G.add_edge("von Willebrand disease type 1", "level_3", weight=0.7)  # D68.0
G.add_edge("von Willebrand disease type 2A", "level_3", weight=0.7)  # D68.0
G.add_edge("von Willebrand disease type 2B", "level_3", weight=0.7)  # D68.0
G.add_edge("von Willebrand disease type 3 severe", "level_3", weight=0.7)  # D68.0
G.add_edge("warm autoimmune hemolytic anemia", "level_3", weight=0.7)  # D59.11
G.add_edge("whiplash injury", "level_3", weight=0.7)  # S13.4
G.add_edge("wild type ATTR cardiac amyloidosis", "level_3", weight=0.7)  # E85.4
G.add_edge("writer's cramp", "level_3", weight=0.7)  # G25.89
G.add_edge("xanthinuria molybdenum", "level_3", weight=0.7)  # E79.8
G.add_edge("xanthogranulomatous pyelonephritis", "level_3", weight=0.7)  # N11.9
G.add_edge("xeroderma pigmentosum", "level_3", weight=0.7)  # Q82.1
G.add_edge("xerostomia dry mouth", "level_3", weight=0.7)  # K11.7
G.add_edge("yaws", "level_3", weight=0.7)  # A66
G.add_edge("yaws primary initial", "level_3", weight=0.7)  # A66.0
G.add_edge("yaws secondary multiple", "level_3", weight=0.7)  # A66.1
G.add_edge("yaws unspecified", "level_3", weight=0.7)  # A66.9
G.add_edge("yellow fever", "level_3", weight=0.7)  # A95
G.add_edge("yellow fever sylvatic", "level_3", weight=0.7)  # A95.0
G.add_edge("yellow fever urban", "level_3", weight=0.7)  # A95.1
G.add_edge("yellow nail syndrome lymphedema", "level_3", weight=0.7)  # J39.8
G.add_edge("yersinia enterocolitica enteritis", "level_3", weight=0.7)  # A04.6
G.add_edge("zoonotic bacterial disease unspecified", "level_3", weight=0.7)  # A28.9

# --- level_4: SEMI-URGENT (weight=0.55) ---

G.add_edge("AAION giant cell arteritis optic", "level_4", weight=0.55)  # H47.01
G.add_edge("ABPA allergic bronchopulmonary aspergillosis", "level_4", weight=0.55)  # B44.81
G.add_edge("ADHD combined type", "level_4", weight=0.55)  # F90.2
G.add_edge("ADHD predominantly hyperactive-impulsive", "level_4", weight=0.55)  # F90.1
G.add_edge("ADHD predominantly inattentive", "level_4", weight=0.55)  # F90.0
G.add_edge("AMD geographic atrophy dry late", "level_4", weight=0.55)  # H35.31
G.add_edge("Achilles tendinopathy", "level_4", weight=0.55)  # M76.6
G.add_edge("African trypanosomiasis", "level_4", weight=0.55)  # B56
G.add_edge("African trypanosomiasis Gambian", "level_4", weight=0.55)  # B56.0
G.add_edge("African trypanosomiasis Rhodesian", "level_4", weight=0.55)  # B56.1
G.add_edge("American trypanosomiasis chagas", "level_4", weight=0.55)  # B57
G.add_edge("Asperger syndrome", "level_4", weight=0.55)  # F84.5
G.add_edge("BPPV horizontal canal", "level_4", weight=0.55)  # H81.10
G.add_edge("BPPV posterior canal", "level_4", weight=0.55)  # H81.1
G.add_edge("BPPV superior anterior canal", "level_4", weight=0.55)  # H81.10
G.add_edge("Bancroft filariasis lymphatic", "level_4", weight=0.55)  # B74.0
G.add_edge("Behcet disease", "level_4", weight=0.55)  # M35.2
G.add_edge("Best vitelliform macular dystrophy", "level_4", weight=0.55)  # H35.53
G.add_edge("Brown superior oblique syndrome", "level_4", weight=0.55)  # H50.61
G.add_edge("CME cystoid macular edema", "level_4", weight=0.55)  # H35.81
G.add_edge("CMV colitis GI immunocompromised", "level_4", weight=0.55)  # B25.8
G.add_edge("CMV enteritis colitis", "level_4", weight=0.55)  # B25.8
G.add_edge("CMV hepatitis", "level_4", weight=0.55)  # B25.1
G.add_edge("CMV mononucleosis", "level_4", weight=0.55)  # B27.10
G.add_edge("CMV mononucleosis polyneuropathy", "level_4", weight=0.55)  # B27.11
G.add_edge("CMV other disease", "level_4", weight=0.55)  # B25.8
G.add_edge("CMV pancreatitis", "level_4", weight=0.55)  # B25.2
G.add_edge("CMV pneumonitis", "level_4", weight=0.55)  # B25.0
G.add_edge("CMV retinitis", "level_4", weight=0.55)  # B25.8
G.add_edge("Campylobacter jejuni infection", "level_4", weight=0.55)  # B96.81
G.add_edge("Chagas cardiomyopathy Brazil", "level_4", weight=0.55)  # B57.2
G.add_edge("Chagas disease acute heart", "level_4", weight=0.55)  # B57.0
G.add_edge("Chagas disease acute other organ", "level_4", weight=0.55)  # B57.1
G.add_edge("Chagas disease chronic GI", "level_4", weight=0.55)  # B57.30
G.add_edge("Chagas disease chronic heart", "level_4", weight=0.55)  # B57.2
G.add_edge("Chagas disease chronic other", "level_4", weight=0.55)  # B57.49
G.add_edge("Chagas unspecified", "level_4", weight=0.55)  # B57.5
G.add_edge("Clostridium perfringens infection", "level_4", weight=0.55)  # B96.7
G.add_edge("Cowden syndrome PTEN hamartoma", "level_4", weight=0.55)  # Q85.8
G.add_edge("Coxsackievirus", "level_4", weight=0.55)  # B97.11
G.add_edge("DRESS drug reaction eosinophilia", "level_4", weight=0.55)  # L27.0
G.add_edge("Degos disease malignant atrophic", "level_4", weight=0.55)  # L95.8
G.add_edge("Duane retraction syndrome", "level_4", weight=0.55)  # H50.81
G.add_edge("Dupuytren contracture", "level_4", weight=0.55)  # M72.0
G.add_edge("EBV infectious mononucleosis no complication", "level_4", weight=0.55)  # B27.01
G.add_edge("EBV mononucleosis splenomegaly", "level_4", weight=0.55)  # B27.09
G.add_edge("EBV mononucleosis with hepatitis", "level_4", weight=0.55)  # B27.09
G.add_edge("EBV mononucleosis with meningitis", "level_4", weight=0.55)  # B27.02
G.add_edge("EBV mononucleosis with polyneuropathy", "level_4", weight=0.55)  # B27.01
G.add_edge("ECHO virus", "level_4", weight=0.55)  # B97.12
G.add_edge("Escherichia coli infection", "level_4", weight=0.55)  # B96.20
G.add_edge("Foster Kennedy syndrome", "level_4", weight=0.55)  # H47.102
G.add_edge("Freiberg disease", "level_4", weight=0.55)  # M92.7
G.add_edge("Fuchs endothelial dystrophy", "level_4", weight=0.55)  # H18.51
G.add_edge("GERD without esophagitis", "level_4", weight=0.55)  # K21.9
G.add_edge("Graves orbitopathy thyroid eye disease", "level_4", weight=0.55)  # H06.2
G.add_edge("Grover disease transient acantholytic", "level_4", weight=0.55)  # L11.1
G.add_edge("HHV-6 exanthema subitum roseola", "level_4", weight=0.55)  # B08.20
G.add_edge("HHV-7 roseola", "level_4", weight=0.55)  # B08.21
G.add_edge("HHV6 infection", "level_4", weight=0.55)  # B10.01
G.add_edge("HHV6 specified", "level_4", weight=0.55)  # B10.01
G.add_edge("HHV7 infection", "level_4", weight=0.55)  # B10.09
G.add_edge("HHV7 specified", "level_4", weight=0.55)  # B10.09
G.add_edge("HPPD hallucinogen persisting perception", "level_4", weight=0.55)  # F16.983
G.add_edge("Helicobacter pylori infection", "level_4", weight=0.55)  # B96.81
G.add_edge("ICE syndrome Chandler", "level_4", weight=0.55)  # H21.89
G.add_edge("Kaposi sarcoma herpesvirus", "level_4", weight=0.55)  # B10.89
G.add_edge("Kohler disease", "level_4", weight=0.55)  # M92.61
G.add_edge("Korsakoff psychosis amnestic", "level_4", weight=0.55)  # F10.26
G.add_edge("Korsakoff syndrome", "level_4", weight=0.55)  # F10.26
G.add_edge("Leber hereditary optic neuropathy", "level_4", weight=0.55)  # H47.22
G.add_edge("Legg-Calve-Perthes disease", "level_4", weight=0.55)  # M91.1
G.add_edge("Levamisole cocaine purpura", "level_4", weight=0.55)  # L95.8
G.add_edge("MEWDS multiple evanescent white dots", "level_4", weight=0.55)  # H30.809
G.add_edge("MODY maturity onset diabetes young", "level_4", weight=0.55)  # E13.9
G.add_edge("MS RRMS Barkhof criteria", "level_4", weight=0.55)  # G35
G.add_edge("MS progressive with activity", "level_4", weight=0.55)  # G35
G.add_edge("Malayan filariasis Brugia malayi", "level_4", weight=0.55)  # B74.1
G.add_edge("Meniere disease", "level_4", weight=0.55)  # H81.0
G.add_edge("Meniere disease bilateral", "level_4", weight=0.55)  # H81.03
G.add_edge("Meniere disease definite", "level_4", weight=0.55)  # H81.01
G.add_edge("NAION non-arteritic anterior", "level_4", weight=0.55)  # H47.01
G.add_edge("OCD", "level_4", weight=0.55)  # F42.2
G.add_edge("PANDAS strep related OCD", "level_4", weight=0.55)  # F98.9
G.add_edge("PANS pediatric acute onset neuropsychiatric", "level_4", weight=0.55)  # F98.9
G.add_edge("POEMS skin changes", "level_4", weight=0.55)  # M35.81
G.add_edge("PTSD", "level_4", weight=0.55)  # F43.10
G.add_edge("PTSD with dissociation", "level_4", weight=0.55)  # F43.10
G.add_edge("Paget disease of bone", "level_4", weight=0.55)  # M88.9
G.add_edge("Parkinson disease", "level_4", weight=0.55)  # G20
G.add_edge("Parkinson disease akinetic rigid", "level_4", weight=0.55)  # G20
G.add_edge("Parkinson disease nonmotor", "level_4", weight=0.55)  # G20
G.add_edge("Parkinson disease tremor dominant", "level_4", weight=0.55)  # G20
G.add_edge("Pendred syndrome deafness goiter", "level_4", weight=0.55)  # H90.3
G.add_edge("Proteus infection", "level_4", weight=0.55)  # B96.4
G.add_edge("Ramsay Hunt syndrome", "level_4", weight=0.55)  # B02.21
G.add_edge("Rett syndrome", "level_4", weight=0.55)  # F84.2
G.add_edge("SARS", "level_4", weight=0.55)  # B34.3
G.add_edge("Scheuermann kyphosis", "level_4", weight=0.55)  # M42.0
G.add_edge("Schistosoma haematobium infection", "level_4", weight=0.55)  # B65.0
G.add_edge("Schistosoma japonicum infection", "level_4", weight=0.55)  # B65.2
G.add_edge("Schistosoma mansoni infection", "level_4", weight=0.55)  # B65.1
G.add_edge("Shiga toxin E coli STEC", "level_4", weight=0.55)  # B96.21
G.add_edge("Sjogren syndrome keratoconjunctivitis", "level_4", weight=0.55)  # H04.12
G.add_edge("Sorsby fundus dystrophy", "level_4", weight=0.55)  # H35.53
G.add_edge("Staphylococcus aureus infection", "level_4", weight=0.55)  # B95.61
G.add_edge("Stargardt disease ABCA4", "level_4", weight=0.55)  # H35.53
G.add_edge("Streptococcus A carrier", "level_4", weight=0.55)  # B95.0
G.add_edge("Streptococcus B carrier", "level_4", weight=0.55)  # B95.1
G.add_edge("Streptococcus D carrier", "level_4", weight=0.55)  # B95.2
G.add_edge("Sturge-Weber glaucoma", "level_4", weight=0.55)  # H40.039
G.add_edge("Sweet syndrome", "level_4", weight=0.55)  # L98.2
G.add_edge("Takayasu arteritis", "level_4", weight=0.55)  # M31.4
G.add_edge("Timor filariasis Brugia timori", "level_4", weight=0.55)  # B74.2
G.add_edge("Tourette syndrome", "level_4", weight=0.55)  # F95.2
G.add_edge("Vogt-Koyanagi-Harada VKH", "level_4", weight=0.55)  # H44.131
G.add_edge("Waardenburg syndrome deafness", "level_4", weight=0.55)  # H90.3
G.add_edge("Wegener granulomatosis GPA", "level_4", weight=0.55)  # M31.3
G.add_edge("Wernicke encephalopathy alcohol", "level_4", weight=0.55)  # F10.26
G.add_edge("Zollinger-Ellison syndrome", "level_4", weight=0.55)  # K26.9
G.add_edge("abnormal uterine bleeding", "level_4", weight=0.55)  # N93.9
G.add_edge("acanthamoeba", "level_4", weight=0.55)  # B60.12
G.add_edge("acanthosis nigricans insulin resistance", "level_4", weight=0.55)  # L83
G.add_edge("acanthosis nigricans malignant", "level_4", weight=0.55)  # L83
G.add_edge("acariasis mite other", "level_4", weight=0.55)  # B88.0
G.add_edge("accommodative esotropia", "level_4", weight=0.55)  # H50.01
G.add_edge("achromatopsia rod monochromatism", "level_4", weight=0.55)  # H53.51
G.add_edge("acne rosacea", "level_4", weight=0.55)  # L71.9
G.add_edge("acoustic reflex absent stapedius", "level_4", weight=0.55)  # H93.2
G.add_edge("acrodermatitis continua Hallopeau", "level_4", weight=0.55)  # L40.2
G.add_edge("actinic keratosis", "level_4", weight=0.55)  # L57.0
G.add_edge("acute allergic conjunctivitis", "level_4", weight=0.55)  # H10.10
G.add_edge("acute bacterial conjunctivitis", "level_4", weight=0.55)  # H10.0
G.add_edge("acute bronchitis", "level_4", weight=0.55)  # J20.9
G.add_edge("acute cystitis female", "level_4", weight=0.55)  # N30.00
G.add_edge("acute cystitis male", "level_4", weight=0.55)  # N30.01
G.add_edge("acute delta hepatitis coinfection", "level_4", weight=0.55)  # B17.0
G.add_edge("acute hepatitis A without coma", "level_4", weight=0.55)  # B15.9
G.add_edge("acute hepatitis B surface ag no delta coma", "level_4", weight=0.55)  # B16.2
G.add_edge("acute hepatitis B surface antigen positive", "level_4", weight=0.55)  # B16.9
G.add_edge("acute hepatitis B unspecified", "level_4", weight=0.55)  # B16.9
G.add_edge("acute hepatitis B with delta coinfection", "level_4", weight=0.55)  # B16.0
G.add_edge("acute hepatitis B with delta coma", "level_4", weight=0.55)  # B16.0
G.add_edge("acute hepatitis B with delta no coma", "level_4", weight=0.55)  # B16.1
G.add_edge("acute hepatitis C with hepatic coma", "level_4", weight=0.55)  # B17.11
G.add_edge("acute hepatitis C without coma", "level_4", weight=0.55)  # B17.10
G.add_edge("acute hepatitis E", "level_4", weight=0.55)  # B17.2
G.add_edge("acute hepatitis E with coma", "level_4", weight=0.55)  # B17.21
G.add_edge("acute hepatitis E without coma", "level_4", weight=0.55)  # B17.20
G.add_edge("acute other hepatitis NEC", "level_4", weight=0.55)  # B17.89
G.add_edge("acute otitis media unspecified", "level_4", weight=0.55)  # H66.90
G.add_edge("acute retinal necrosis ARN", "level_4", weight=0.55)  # B00.50
G.add_edge("acute sinusitis ethmoid", "level_4", weight=0.55)  # J01.2
G.add_edge("acute sinusitis frontal", "level_4", weight=0.55)  # J01.1
G.add_edge("acute sinusitis maxillary", "level_4", weight=0.55)  # J01.0
G.add_edge("acute sinusitis pansinusitis", "level_4", weight=0.55)  # J01.4
G.add_edge("acute sinusitis sphenoid", "level_4", weight=0.55)  # J01.3
G.add_edge("acute stress disorder", "level_4", weight=0.55)  # F43.0
G.add_edge("acute stress reaction", "level_4", weight=0.55)  # F43.0
G.add_edge("acute suppurative otitis media", "level_4", weight=0.55)  # H66.0
G.add_edge("acute tonsillitis streptococcal", "level_4", weight=0.55)  # J03.0
G.add_edge("adenovirus infection", "level_4", weight=0.55)  # B97.0
G.add_edge("adhesive otitis media", "level_4", weight=0.55)  # H74.1
G.add_edge("adjustment disorder", "level_4", weight=0.55)  # F43.20
G.add_edge("adjustment disorder mixed", "level_4", weight=0.55)  # F43.23
G.add_edge("adult Still disease", "level_4", weight=0.55)  # M06.1
G.add_edge("age-related macular degeneration dry", "level_4", weight=0.55)  # H35.31
G.add_edge("age-related macular degeneration wet", "level_4", weight=0.55)  # H35.32
G.add_edge("agoraphobia", "level_4", weight=0.55)  # F40.0
G.add_edge("alcohol intoxication", "level_4", weight=0.55)  # F10.129
G.add_edge("alcohol use disorder mild", "level_4", weight=0.55)  # F10.10
G.add_edge("alcohol use disorder severe", "level_4", weight=0.55)  # F10.20
G.add_edge("alcohol withdrawal", "level_4", weight=0.55)  # F10.239
G.add_edge("alcoholic hallucinosis", "level_4", weight=0.55)  # F10.951
G.add_edge("allergic bronchopulmonary aspergillosis", "level_4", weight=0.55)  # B44.81
G.add_edge("allergic fungal sinusitis", "level_4", weight=0.55)  # J33.8
G.add_edge("allergic rhinitis perennial", "level_4", weight=0.55)  # J30.89
G.add_edge("allergic rhinitis seasonal", "level_4", weight=0.55)  # J30.1
G.add_edge("alopecia areata", "level_4", weight=0.55)  # L63.9
G.add_edge("alopecia totalis", "level_4", weight=0.55)  # L63.0
G.add_edge("alopecia universalis", "level_4", weight=0.55)  # L63.1
G.add_edge("amblyopia anisometropic", "level_4", weight=0.55)  # H53.0
G.add_edge("amblyopia deprivation", "level_4", weight=0.55)  # H53.021
G.add_edge("ametropic amblyopia", "level_4", weight=0.55)  # H53.021
G.add_edge("ancylostoma duodenale hookworm", "level_4", weight=0.55)  # B76.0
G.add_edge("androgenetic alopecia female", "level_4", weight=0.55)  # L64.8
G.add_edge("androgenetic alopecia male", "level_4", weight=0.55)  # L64.0
G.add_edge("angiostrongyliasis cerebral", "level_4", weight=0.55)  # B83.2
G.add_edge("angle closure glaucoma acute", "level_4", weight=0.55)  # H40.21
G.add_edge("anhidrosis", "level_4", weight=0.55)  # L74.4
G.add_edge("ankylosing spondylitis", "level_4", weight=0.55)  # M45.9
G.add_edge("anorexia nervosa binge purge", "level_4", weight=0.55)  # F50.02
G.add_edge("anorexia nervosa restricting", "level_4", weight=0.55)  # F50.01
G.add_edge("anorexia nervosa unspecified", "level_4", weight=0.55)  # F50.00
G.add_edge("anterior optic neuritis papillitis", "level_4", weight=0.55)  # H46.0
G.add_edge("anti-synthetase syndrome", "level_4", weight=0.55)  # M33.90
G.add_edge("anticoagulant skin necrosis warfarin", "level_4", weight=0.55)  # L95.8
G.add_edge("antisocial personality disorder", "level_4", weight=0.55)  # F60.2
G.add_edge("aquagenic urticaria", "level_4", weight=0.55)  # L56.3
G.add_edge("arfid avoidant restrictive food", "level_4", weight=0.55)  # F50.82
G.add_edge("ascariasis", "level_4", weight=0.55)  # B77.9
G.add_edge("ascariasis intestinal", "level_4", weight=0.55)  # B77.0
G.add_edge("ascariasis other complications", "level_4", weight=0.55)  # B77.89
G.add_edge("ascariasis unspecified", "level_4", weight=0.55)  # B77.9
G.add_edge("aspergillosis disseminated", "level_4", weight=0.55)  # B44.7
G.add_edge("aspergillosis lung invasive", "level_4", weight=0.55)  # B44.0
G.add_edge("aspergillosis lung other", "level_4", weight=0.55)  # B44.1
G.add_edge("aspergillosis orbital", "level_4", weight=0.55)  # B44.81
G.add_edge("aspergillosis other sites", "level_4", weight=0.55)  # B44.89
G.add_edge("aspergillosis pulmonary", "level_4", weight=0.55)  # B44.1
G.add_edge("aspergillosis tonsil", "level_4", weight=0.55)  # B44.2
G.add_edge("aspergillosis unspecified", "level_4", weight=0.55)  # B44.9
G.add_edge("asteatotic eczema", "level_4", weight=0.55)  # L85.3
G.add_edge("asteroid hyalosis benign", "level_4", weight=0.55)  # H43.89
G.add_edge("asthma mild persistent", "level_4", weight=0.55)  # J45.30
G.add_edge("asthma moderate persistent", "level_4", weight=0.55)  # J45.40
G.add_edge("astigmatism", "level_4", weight=0.55)  # H52.2
G.add_edge("atopic dermatitis", "level_4", weight=0.55)  # L20.9
G.add_edge("atrophic vaginitis", "level_4", weight=0.55)  # N95.2
G.add_edge("attenuated FAP AFAP", "level_4", weight=0.55)  # D12.9
G.add_edge("attic perforation cholesteatoma", "level_4", weight=0.55)  # H71.10
G.add_edge("auditory processing disorder", "level_4", weight=0.55)  # H93.25
G.add_edge("auditory processing disorder APD", "level_4", weight=0.55)  # H93.25
G.add_edge("aural fullness Eustachian", "level_4", weight=0.55)  # H68.9
G.add_edge("autism level 1 needs support", "level_4", weight=0.55)  # F84.0
G.add_edge("autism spectrum disorder", "level_4", weight=0.55)  # F84.0
G.add_edge("avascular necrosis femoral head", "level_4", weight=0.55)  # M87.05
G.add_edge("avoidant personality disorder", "level_4", weight=0.55)  # F60.6
G.add_edge("avoidant restrictive food intake", "level_4", weight=0.55)  # F50.82
G.add_edge("axial spondyloarthropathy", "level_4", weight=0.55)  # M46.1
G.add_edge("babesiosis", "level_4", weight=0.55)  # B60.00
G.add_edge("babesiosis divergens", "level_4", weight=0.55)  # B60.01
G.add_edge("babesiosis microti", "level_4", weight=0.55)  # B60.00
G.add_edge("babesiosis unspecified", "level_4", weight=0.55)  # B60.00
G.add_edge("balamuthia mandrillaris", "level_4", weight=0.55)  # B60.13
G.add_edge("band keratopathy calcification", "level_4", weight=0.55)  # H18.42
G.add_edge("benign ovarian cyst", "level_4", weight=0.55)  # D27
G.add_edge("benign prostatic hyperplasia", "level_4", weight=0.55)  # N40.0
G.add_edge("benign prostatic hyperplasia nodular", "level_4", weight=0.55)  # N40.0
G.add_edge("benzodiazepine use disorder", "level_4", weight=0.55)  # F13.20
G.add_edge("benzodiazepine withdrawal", "level_4", weight=0.55)  # F13.239
G.add_edge("binge eating disorder", "level_4", weight=0.55)  # F50.81
G.add_edge("binge purge anorexia", "level_4", weight=0.55)  # F50.02
G.add_edge("bipolar I current depressed", "level_4", weight=0.55)  # F31.3
G.add_edge("bipolar I current manic", "level_4", weight=0.55)  # F31.1
G.add_edge("bipolar I mixed features", "level_4", weight=0.55)  # F31.60
G.add_edge("bipolar I rapid cycling", "level_4", weight=0.55)  # F31.13
G.add_edge("bipolar I unspecified", "level_4", weight=0.55)  # F31.9
G.add_edge("bipolar I with psychotic features", "level_4", weight=0.55)  # F31.2
G.add_edge("bipolar II depressed", "level_4", weight=0.55)  # F31.81
G.add_edge("bipolar II disorder", "level_4", weight=0.55)  # F31.81
G.add_edge("bipolar II hypomanic", "level_4", weight=0.55)  # F31.81
G.add_edge("birdshot chorioretinopathy", "level_4", weight=0.55)  # H30.803
G.add_edge("bladder pain syndrome BPS", "level_4", weight=0.55)  # N30.1
G.add_edge("blastomycosis cutaneous", "level_4", weight=0.55)  # B40.3
G.add_edge("blastomycosis lung", "level_4", weight=0.55)  # B40.0
G.add_edge("blastomycosis lung chronic", "level_4", weight=0.55)  # B40.1
G.add_edge("blastomycosis meningitis", "level_4", weight=0.55)  # B40.81
G.add_edge("blastomycosis osseous", "level_4", weight=0.55)  # B40.5
G.add_edge("blastomycosis other organ", "level_4", weight=0.55)  # B40.89
G.add_edge("blastomycosis pulmonary", "level_4", weight=0.55)  # B40.2
G.add_edge("blepharitis anterior", "level_4", weight=0.55)  # H01.0
G.add_edge("blepharitis posterior", "level_4", weight=0.55)  # H01.0
G.add_edge("blepharitis seborrheic", "level_4", weight=0.55)  # H01.01
G.add_edge("blepharitis staphylococcal", "level_4", weight=0.55)  # H01.01
G.add_edge("body dysmorphic disorder", "level_4", weight=0.55)  # F45.22
G.add_edge("borderline personality disorder", "level_4", weight=0.55)  # F60.3
G.add_edge("branch retinal artery occlusion", "level_4", weight=0.55)  # H34.20
G.add_edge("brief psychotic disorder", "level_4", weight=0.55)  # F23
G.add_edge("bruxism", "level_4", weight=0.55)  # F45.8
G.add_edge("bulimia nervosa", "level_4", weight=0.55)  # F50.2
G.add_edge("bullous impetigo", "level_4", weight=0.55)  # L01.0
G.add_edge("bullous keratopathy", "level_4", weight=0.55)  # H18.10
G.add_edge("bullous pemphigoid", "level_4", weight=0.55)  # L12.0
G.add_edge("bursitis olecranon", "level_4", weight=0.55)  # M70.3
G.add_edge("bursitis prepatellar", "level_4", weight=0.55)  # M70.4
G.add_edge("bursitis shoulder subacromial", "level_4", weight=0.55)  # M75.5
G.add_edge("bursitis trochanteric", "level_4", weight=0.55)  # M70.6
G.add_edge("candida endocarditis", "level_4", weight=0.55)  # B37.6
G.add_edge("candida enteritis", "level_4", weight=0.55)  # B37.82
G.add_edge("candida esophagitis", "level_4", weight=0.55)  # B37.81
G.add_edge("candida meningitis", "level_4", weight=0.55)  # B37.5
G.add_edge("candida other sites", "level_4", weight=0.55)  # B37.89
G.add_edge("candida penis balanitis", "level_4", weight=0.55)  # B37.42
G.add_edge("candida pulmonary respiratory", "level_4", weight=0.55)  # B37.1
G.add_edge("candida septicemia candidemia", "level_4", weight=0.55)  # B37.7
G.add_edge("candida skin nails", "level_4", weight=0.55)  # B37.2
G.add_edge("candida stomatitis oral", "level_4", weight=0.55)  # B37.0
G.add_edge("candida urinary tract", "level_4", weight=0.55)  # B37.49
G.add_edge("candida vulvovagina", "level_4", weight=0.55)  # B37.3
G.add_edge("candidiasis endocarditis", "level_4", weight=0.55)  # B37.6
G.add_edge("candidiasis meningitis", "level_4", weight=0.55)  # B37.5
G.add_edge("candidiasis mouth thrush", "level_4", weight=0.55)  # B37.0
G.add_edge("candidiasis respiratory", "level_4", weight=0.55)  # B37.1
G.add_edge("candidiasis septicemia", "level_4", weight=0.55)  # B37.7
G.add_edge("candidiasis skin", "level_4", weight=0.55)  # B37.2
G.add_edge("candidiasis unspecified", "level_4", weight=0.55)  # B37.9
G.add_edge("candidiasis urogenital", "level_4", weight=0.55)  # B37.49
G.add_edge("candidiasis vulvovaginal", "level_4", weight=0.55)  # B37.3
G.add_edge("cannabis hyperemesis syndrome", "level_4", weight=0.55)  # F12.988
G.add_edge("cannabis intoxication", "level_4", weight=0.55)  # F12.129
G.add_edge("cannabis use disorder", "level_4", weight=0.55)  # F12.20
G.add_edge("capillariasis hepatic", "level_4", weight=0.55)  # B83.8
G.add_edge("capillariasis intestinal", "level_4", weight=0.55)  # B81.1
G.add_edge("carbuncle", "level_4", weight=0.55)  # L02.9
G.add_edge("cataract age-related cortical", "level_4", weight=0.55)  # H25.0
G.add_edge("cataract age-related nuclear", "level_4", weight=0.55)  # H25.1
G.add_edge("cataract diabetic", "level_4", weight=0.55)  # H26.2
G.add_edge("cataract traumatic", "level_4", weight=0.55)  # H26.1
G.add_edge("catatonia in mood disorder", "level_4", weight=0.55)  # F32.89
G.add_edge("cellulitis lower limb", "level_4", weight=0.55)  # L03.11
G.add_edge("central retinal vein non-ischemic", "level_4", weight=0.55)  # H34.80
G.add_edge("cerebral malaria", "level_4", weight=0.55)  # B50.0
G.add_edge("cerebrotendinous xanthomatosis", "level_4", weight=0.55)  # E75.5
G.add_edge("cervical disc herniation", "level_4", weight=0.55)  # M50.1
G.add_edge("cervical myelopathy", "level_4", weight=0.55)  # M47.12
G.add_edge("cheyletiellosis", "level_4", weight=0.55)  # B88.0
G.add_edge("chilblain lupus", "level_4", weight=0.55)  # L93.0
G.add_edge("childhood disintegrative disorder", "level_4", weight=0.55)  # F84.3
G.add_edge("childhood glaucoma infantile", "level_4", weight=0.55)  # H40.039
G.add_edge("childhood onset fluency disorder", "level_4", weight=0.55)  # F80.81
G.add_edge("chlamydial vulvovaginitis", "level_4", weight=0.55)  # A56.02
G.add_edge("cholesteatoma middle ear", "level_4", weight=0.55)  # H71.9
G.add_edge("choroideremia CHM", "level_4", weight=0.55)  # H31.21
G.add_edge("chromate contact allergy cement", "level_4", weight=0.55)  # L23.0
G.add_edge("chromoblastomycosis", "level_4", weight=0.55)  # B43
G.add_edge("chromoblastomycosis brain", "level_4", weight=0.55)  # B43.1
G.add_edge("chromomycosis skin", "level_4", weight=0.55)  # B43.0
G.add_edge("chronic actinic dermatitis", "level_4", weight=0.55)  # L57.8
G.add_edge("chronic anterior uveitis", "level_4", weight=0.55)  # H20.1
G.add_edge("chronic hepatitis B with delta", "level_4", weight=0.55)  # B18.0
G.add_edge("chronic hepatitis B without delta", "level_4", weight=0.55)  # B18.1
G.add_edge("chronic hepatitis C without coma", "level_4", weight=0.55)  # B18.2
G.add_edge("chronic insomnia disorder", "level_4", weight=0.55)  # F51.01
G.add_edge("chronic mastoiditis", "level_4", weight=0.55)  # H70.1
G.add_edge("chronic motor tic disorder", "level_4", weight=0.55)  # F95.1
G.add_edge("chronic pain", "level_4", weight=0.55)  # G89.29
G.add_edge("chronic pain syndrome", "level_4", weight=0.55)  # G89.29
G.add_edge("chronic plaque psoriasis biologics", "level_4", weight=0.55)  # L40.0
G.add_edge("chronic pulmonary aspergillosis CPA", "level_4", weight=0.55)  # B44.1
G.add_edge("chronic rhinitis", "level_4", weight=0.55)  # J31.0
G.add_edge("chronic sinusitis maxillary", "level_4", weight=0.55)  # J32.0
G.add_edge("chronic sinusitis with nasal polyps", "level_4", weight=0.55)  # J33.0
G.add_edge("chronic suppurative otitis media safe", "level_4", weight=0.55)  # H66.1
G.add_edge("chronic suppurative otitis media unsafe cholesteatoma", "level_4", weight=0.55)  # H71.90
G.add_edge("chronic suppurative otitis media with perforation", "level_4", weight=0.55)  # H66.10
G.add_edge("chronic urticaria", "level_4", weight=0.55)  # L50.1
G.add_edge("chronic urticaria autoimmune", "level_4", weight=0.55)  # L50.0
G.add_edge("cocaine intoxication", "level_4", weight=0.55)  # F14.129
G.add_edge("cocaine use disorder", "level_4", weight=0.55)  # F14.20
G.add_edge("coccidioidomycosis acute pulmonary", "level_4", weight=0.55)  # B38.0
G.add_edge("coccidioidomycosis chronic pulmonary", "level_4", weight=0.55)  # B38.1
G.add_edge("coccidioidomycosis disseminated", "level_4", weight=0.55)  # B38.7
G.add_edge("coccidioidomycosis meningitis", "level_4", weight=0.55)  # B38.4
G.add_edge("coccidioidomycosis other sites", "level_4", weight=0.55)  # B38.8
G.add_edge("coccidioidomycosis pulmonary", "level_4", weight=0.55)  # B38.2
G.add_edge("coccidioidomycosis skin", "level_4", weight=0.55)  # B38.3
G.add_edge("coccidioidomycosis unspecified", "level_4", weight=0.55)  # B38.9
G.add_edge("coccydynia", "level_4", weight=0.55)  # M53.3
G.add_edge("cochlear otosclerosis", "level_4", weight=0.55)  # H80.09
G.add_edge("cognitive symptoms schizophrenia", "level_4", weight=0.55)  # F20.9
G.add_edge("color blindness red green", "level_4", weight=0.55)  # H53.51
G.add_edge("complex PTSD from childhood", "level_4", weight=0.55)  # F43.10
G.add_edge("complicated grief prolonged grief", "level_4", weight=0.55)  # F43.8
G.add_edge("conduct disorder", "level_4", weight=0.55)  # F91.9
G.add_edge("congenital hypothyroidism", "level_4", weight=0.55)  # E03.1
G.add_edge("congenital iodine-deficiency hypothyroidism", "level_4", weight=0.55)  # E00
G.add_edge("contact dermatitis allergic", "level_4", weight=0.55)  # L23.9
G.add_edge("contact dermatitis irritant", "level_4", weight=0.55)  # L24.9
G.add_edge("conversion disorder", "level_4", weight=0.55)  # F44.4
G.add_edge("corneal dystrophy granular", "level_4", weight=0.55)  # H18.59
G.add_edge("corneal dystrophy lattice", "level_4", weight=0.55)  # H18.59
G.add_edge("corneal dystrophy map dot fingerprint", "level_4", weight=0.55)  # H18.50
G.add_edge("corneal edema", "level_4", weight=0.55)  # H18.2
G.add_edge("corneal ulcer acanthamoeba", "level_4", weight=0.55)  # H16.00
G.add_edge("corneal ulcer bacterial", "level_4", weight=0.55)  # H16.0
G.add_edge("corneal ulcer fungal", "level_4", weight=0.55)  # H16.00
G.add_edge("coronavirus infection NEC", "level_4", weight=0.55)  # B34.2
G.add_edge("coronavirus not COVID", "level_4", weight=0.55)  # B97.29
G.add_edge("cowpox", "level_4", weight=0.55)  # B08.010
G.add_edge("cowpox vaccinia", "level_4", weight=0.55)  # B08.010
G.add_edge("cryptococcal bone", "level_4", weight=0.55)  # B45.3
G.add_edge("cryptococcal disseminated", "level_4", weight=0.55)  # B45.7
G.add_edge("cryptococcal meningitis", "level_4", weight=0.55)  # B45.1
G.add_edge("cryptococcal meningitis brain", "level_4", weight=0.55)  # B45.1
G.add_edge("cryptococcal other CNS", "level_4", weight=0.55)  # B45.1
G.add_edge("cryptococcal pulmonary", "level_4", weight=0.55)  # B45.0
G.add_edge("cryptococcal skin", "level_4", weight=0.55)  # B45.2
G.add_edge("cryptococcosis unspecified", "level_4", weight=0.55)  # B45.9
G.add_edge("cutaneous larva migrans", "level_4", weight=0.55)  # B76.9
G.add_edge("cutaneous lupus DLE", "level_4", weight=0.55)  # L93.0
G.add_edge("cutaneous mucormycosis", "level_4", weight=0.55)  # B46.3
G.add_edge("cyclothymia", "level_4", weight=0.55)  # F34.0
G.add_edge("cysticercosis", "level_4", weight=0.55)  # B69
G.add_edge("cysticercosis brain neurocysticercosis", "level_4", weight=0.55)  # B69.0
G.add_edge("cysticercosis eye", "level_4", weight=0.55)  # B69.1
G.add_edge("cysticercosis other tissues", "level_4", weight=0.55)  # B69.89
G.add_edge("cysticercosis unspecified", "level_4", weight=0.55)  # B69.9
G.add_edge("cytomegaloviral mononucleosis", "level_4", weight=0.55)  # B27.10
G.add_edge("cytomegalovirus CMV retinitis", "level_4", weight=0.55)  # B25.8
G.add_edge("cytomegalovirus HHV5", "level_4", weight=0.55)  # B25.9
G.add_edge("cytomegalovirus disease unspecified", "level_4", weight=0.55)  # B25.9
G.add_edge("dacryoadenitis", "level_4", weight=0.55)  # H04.00
G.add_edge("dacryocystitis", "level_4", weight=0.55)  # H04.3
G.add_edge("delayed ejaculation", "level_4", weight=0.55)  # F52.32
G.add_edge("delayed endolymphatic hydrops", "level_4", weight=0.55)  # H81.09
G.add_edge("delirium", "level_4", weight=0.55)  # F05
G.add_edge("delirium not alcohol drugs", "level_4", weight=0.55)  # F05
G.add_edge("delusional disorder", "level_4", weight=0.55)  # F22
G.add_edge("dependent personality disorder", "level_4", weight=0.55)  # F60.7
G.add_edge("depersonalization derealization", "level_4", weight=0.55)  # F48.1
G.add_edge("depression with somatic symptoms", "level_4", weight=0.55)  # F32.9
G.add_edge("dermatitis herpetiformis", "level_4", weight=0.55)  # L13.0
G.add_edge("dermatographism symptomatic", "level_4", weight=0.55)  # L50.3
G.add_edge("dermatomyositis", "level_4", weight=0.55)  # M33.10
G.add_edge("dermatomyositis V sign shawl", "level_4", weight=0.55)  # M33.10
G.add_edge("dermatophytosis other specified", "level_4", weight=0.55)  # B35.8
G.add_edge("developmental coordination disorder", "level_4", weight=0.55)  # F82
G.add_edge("developmental language disorder", "level_4", weight=0.55)  # F80.9
G.add_edge("diabetes cystic fibrosis related", "level_4", weight=0.55)  # E13.9
G.add_edge("diabetic macular edema", "level_4", weight=0.55)  # H36
G.add_edge("diabetic macular edema diffuse", "level_4", weight=0.55)  # H36.09
G.add_edge("diabetic macular edema focal", "level_4", weight=0.55)  # H36.09
G.add_edge("diabetic peripheral neuropathy", "level_4", weight=0.55)  # E11.40
G.add_edge("diffuse idiopathic skeletal hyperostosis", "level_4", weight=0.55)  # M48.10
G.add_edge("diphyllobothriasis", "level_4", weight=0.55)  # B70.0
G.add_edge("diplopia binocular", "level_4", weight=0.55)  # H53.2
G.add_edge("disseminated herpes simplex", "level_4", weight=0.55)  # B00.7
G.add_edge("disseminated histoplasmosis", "level_4", weight=0.55)  # B39.3
G.add_edge("disseminated mucormycosis", "level_4", weight=0.55)  # B46.4
G.add_edge("dissociative amnesia", "level_4", weight=0.55)  # F44.0
G.add_edge("dissociative fugue", "level_4", weight=0.55)  # F44.1
G.add_edge("dissociative identity disorder DID", "level_4", weight=0.55)  # F44.81
G.add_edge("dominant optic atrophy OPA1", "level_4", weight=0.55)  # H47.22
G.add_edge("dracunculiasis guinea worm", "level_4", weight=0.55)  # B72
G.add_edge("dracunculiasis guinea worm leg", "level_4", weight=0.55)  # B72
G.add_edge("drug-induced lupus", "level_4", weight=0.55)  # M32.0
G.add_edge("dry eye syndrome", "level_4", weight=0.55)  # H04.12
G.add_edge("dyshidrotic eczema", "level_4", weight=0.55)  # L30.1
G.add_edge("dysmenorrhea primary", "level_4", weight=0.55)  # N94.4
G.add_edge("dysmenorrhea secondary", "level_4", weight=0.55)  # N94.5
G.add_edge("dyspareunia", "level_4", weight=0.55)  # N94.1
G.add_edge("echinococcosis hydatid cyst", "level_4", weight=0.55)  # B67
G.add_edge("echinococcosis liver granulosus", "level_4", weight=0.55)  # B67.0
G.add_edge("echinococcosis liver multilocularis", "level_4", weight=0.55)  # B67.5
G.add_edge("echinococcosis lung granulosus", "level_4", weight=0.55)  # B67.1
G.add_edge("echinococcosis other organs granulosus", "level_4", weight=0.55)  # B67.39
G.add_edge("echinococcosis unspecified", "level_4", weight=0.55)  # B67.90
G.add_edge("ectoparasitic infestation unspecified", "level_4", weight=0.55)  # B88.9
G.add_edge("ectopia lentis downward homocystinuria", "level_4", weight=0.55)  # H27.1
G.add_edge("ectopia lentis upward Marfan", "level_4", weight=0.55)  # H27.1
G.add_edge("encopresis", "level_4", weight=0.55)  # F98.1
G.add_edge("endometriosis ovary", "level_4", weight=0.55)  # N80.1
G.add_edge("endometriosis pelvic peritoneum", "level_4", weight=0.55)  # N80.3
G.add_edge("endometriosis unspecified", "level_4", weight=0.55)  # N80.9
G.add_edge("endophthalmitis", "level_4", weight=0.55)  # H44.0
G.add_edge("endophthalmitis post-cataract", "level_4", weight=0.55)  # H44.001
G.add_edge("enterobiasis pinworm", "level_4", weight=0.55)  # B80
G.add_edge("enterobiasis pinworm eggs", "level_4", weight=0.55)  # B80
G.add_edge("enteropathic arthritis IBD", "level_4", weight=0.55)  # M07.6
G.add_edge("enteroviral disease unspecified", "level_4", weight=0.55)  # B34.1
G.add_edge("enteroviral vesicular pharyngitis herpangina", "level_4", weight=0.55)  # B08.5
G.add_edge("enuresis", "level_4", weight=0.55)  # F98.0
G.add_edge("eosinophilic fasciitis Shulman", "level_4", weight=0.55)  # M35.4
G.add_edge("eosinophilic granulomatosis with polyangiitis", "level_4", weight=0.55)  # M30.1
G.add_edge("epiretinal membrane", "level_4", weight=0.55)  # H35.37
G.add_edge("epiretinal membrane macular pucker", "level_4", weight=0.55)  # H35.37
G.add_edge("episcleritis", "level_4", weight=0.55)  # H15.1
G.add_edge("episcleritis simple", "level_4", weight=0.55)  # H15.101
G.add_edge("erectile dysfunction", "level_4", weight=0.55)  # N52.9
G.add_edge("erysipelas", "level_4", weight=0.55)  # L01.9
G.add_edge("erythema annulare centrifugum", "level_4", weight=0.55)  # L53.1
G.add_edge("erythema elevatum diutinum", "level_4", weight=0.55)  # L95.1
G.add_edge("erythema infectiosum fifth disease", "level_4", weight=0.55)  # B08.3
G.add_edge("erythema infectiosum fifth disease B19", "level_4", weight=0.55)  # B08.3
G.add_edge("erythema multiforme", "level_4", weight=0.55)  # L51.0
G.add_edge("erythema nodosum", "level_4", weight=0.55)  # L52
G.add_edge("erythroderma drug induced", "level_4", weight=0.55)  # L27.0
G.add_edge("erythroderma eczema secondary", "level_4", weight=0.55)  # L26
G.add_edge("erythroderma psoriatic", "level_4", weight=0.55)  # L40.85
G.add_edge("esophagitis reflux", "level_4", weight=0.55)  # K21.0
G.add_edge("esotropia", "level_4", weight=0.55)  # H50.0
G.add_edge("esotropia infantile", "level_4", weight=0.55)  # H50.01
G.add_edge("essential primary hypertension", "level_4", weight=0.55)  # I10
G.add_edge("exanthema subitum by HHV6", "level_4", weight=0.55)  # B08.21
G.add_edge("excoriation skin picking", "level_4", weight=0.55)  # F42.4
G.add_edge("exotropia", "level_4", weight=0.55)  # H50.1
G.add_edge("external ear chondrodermatitis", "level_4", weight=0.55)  # H61.89
G.add_edge("factitious disorder", "level_4", weight=0.55)  # F68.10
G.add_edge("falciparum malaria cerebral", "level_4", weight=0.55)  # B50.0
G.add_edge("falciparum malaria severe complications", "level_4", weight=0.55)  # B50.8
G.add_edge("falciparum malaria unspecified", "level_4", weight=0.55)  # B50.9
G.add_edge("fibromyalgia", "level_4", weight=0.55)  # M79.7
G.add_edge("filariasis other specified", "level_4", weight=0.55)  # B74.8
G.add_edge("filariasis unspecified", "level_4", weight=0.55)  # B74.9
G.add_edge("fixed drug eruption", "level_4", weight=0.55)  # L27.1
G.add_edge("floaters", "level_4", weight=0.55)  # H53.1
G.add_edge("folliculitis", "level_4", weight=0.55)  # L73.9
G.add_edge("fourth nerve palsy", "level_4", weight=0.55)  # H49.1
G.add_edge("fragrance contact sensitization", "level_4", weight=0.55)  # L23.5
G.add_edge("free-living ameba infection", "level_4", weight=0.55)  # B60.1
G.add_edge("frozen shoulder adhesive capsulitis", "level_4", weight=0.55)  # M75.0
G.add_edge("functional neurological symptom", "level_4", weight=0.55)  # F44.4
G.add_edge("fungal meningitis cryptococcal confirmed", "level_4", weight=0.55)  # B45.1
G.add_edge("furunculosis", "level_4", weight=0.55)  # L02.9
G.add_edge("furunculosis external ear", "level_4", weight=0.55)  # H60.0
G.add_edge("gamma hydroxybutyrate GHB withdrawal", "level_4", weight=0.55)  # F13.239
G.add_edge("ganglion cyst", "level_4", weight=0.55)  # M67.4
G.add_edge("gastrointestinal mucormycosis", "level_4", weight=0.55)  # B46.2
G.add_edge("generalized anxiety disorder", "level_4", weight=0.55)  # F41.1
G.add_edge("giant papillary conjunctivitis", "level_4", weight=0.55)  # H10.2
G.add_edge("gnathostomiasis", "level_4", weight=0.55)  # B83.1
G.add_edge("gonococcal vulvovaginitis", "level_4", weight=0.55)  # A54.02
G.add_edge("goodpasture syndrome pulmonary renal", "level_4", weight=0.55)  # M31.0
G.add_edge("gout acute", "level_4", weight=0.55)  # M10.9
G.add_edge("gout first MTP joint", "level_4", weight=0.55)  # M10.07
G.add_edge("gyrate atrophy ornithine", "level_4", weight=0.55)  # H31.20
G.add_edge("hallucinogen use disorder", "level_4", weight=0.55)  # F16.20
G.add_edge("hallux valgus", "level_4", weight=0.55)  # M20.1
G.add_edge("hammer toe", "level_4", weight=0.55)  # M20.4
G.add_edge("hand foot and mouth enterovirus", "level_4", weight=0.55)  # B08.4
G.add_edge("hand foot mouth disease", "level_4", weight=0.55)  # B08.4
G.add_edge("health anxiety DSM5", "level_4", weight=0.55)  # F45.21
G.add_edge("hearing loss conductive bilateral", "level_4", weight=0.55)  # H90.0
G.add_edge("hearing loss mixed", "level_4", weight=0.55)  # H90.6
G.add_edge("helminthiasis unspecified", "level_4", weight=0.55)  # B83.9
G.add_edge("hepatitis A with coma", "level_4", weight=0.55)  # B15.0
G.add_edge("hepatitis A with hepatic coma", "level_4", weight=0.55)  # B15.0
G.add_edge("hepatitis G TTV transfusion", "level_4", weight=0.55)  # B17.89
G.add_edge("hereditary sensorineural hearing loss GJB2", "level_4", weight=0.55)  # H90.3
G.add_edge("herpes simplex conjunctivitis", "level_4", weight=0.55)  # B00.53
G.add_edge("herpes simplex esophagitis", "level_4", weight=0.55)  # B00.81
G.add_edge("herpes simplex gingivostomatitis", "level_4", weight=0.55)  # B00.2
G.add_edge("herpes simplex hepatitis", "level_4", weight=0.55)  # B00.81
G.add_edge("herpes simplex keratitis", "level_4", weight=0.55)  # B00.52
G.add_edge("herpes simplex keratitis dendritic", "level_4", weight=0.55)  # B00.52
G.add_edge("herpes simplex keratitis iridocyclitis", "level_4", weight=0.55)  # B00.52
G.add_edge("herpes simplex meningitis", "level_4", weight=0.55)  # B00.3
G.add_edge("herpes simplex neonatal", "level_4", weight=0.55)  # B00.7
G.add_edge("herpes simplex oral labial cold sore", "level_4", weight=0.55)  # B00.1
G.add_edge("herpes simplex other", "level_4", weight=0.55)  # B00.89
G.add_edge("herpes simplex unspecified", "level_4", weight=0.55)  # B00.9
G.add_edge("herpes simplex vulvovaginitis", "level_4", weight=0.55)  # A60.04
G.add_edge("herpes simplex whitlow", "level_4", weight=0.55)  # B00.89
G.add_edge("herpetic eczema", "level_4", weight=0.55)  # B00.0
G.add_edge("herpetic gingivostomatitis", "level_4", weight=0.55)  # B00.2
G.add_edge("herpetic septicemia", "level_4", weight=0.55)  # B00.7
G.add_edge("hidradenitis suppurativa", "level_4", weight=0.55)  # L73.2
G.add_edge("histoplasmosis capsulatum acute pulmonary", "level_4", weight=0.55)  # B39.0
G.add_edge("histoplasmosis capsulatum chronic pulmonary", "level_4", weight=0.55)  # B39.1
G.add_edge("histoplasmosis capsulatum disseminated", "level_4", weight=0.55)  # B39.3
G.add_edge("histoplasmosis capsulatum other", "level_4", weight=0.55)  # B39.4
G.add_edge("histoplasmosis duboisii African", "level_4", weight=0.55)  # B39.5
G.add_edge("histoplasmosis pulmonary", "level_4", weight=0.55)  # B39.2
G.add_edge("histoplasmosis unspecified", "level_4", weight=0.55)  # B39.9
G.add_edge("histrionic personality disorder", "level_4", weight=0.55)  # F60.4
G.add_edge("hoarding disorder", "level_4", weight=0.55)  # F42.3
G.add_edge("hookworm ancylostoma", "level_4", weight=0.55)  # B76.0
G.add_edge("hookworm necator", "level_4", weight=0.55)  # B76.1
G.add_edge("hookworm unspecified", "level_4", weight=0.55)  # B76.9
G.add_edge("hordeolum external stye", "level_4", weight=0.55)  # H00.01
G.add_edge("hordeolum internal", "level_4", weight=0.55)  # H00.01
G.add_edge("hordeolum stye", "level_4", weight=0.55)  # H00.0
G.add_edge("hydroxyapatite deposition", "level_4", weight=0.55)  # M11.0
G.add_edge("hyperacusis", "level_4", weight=0.55)  # H93.23
G.add_edge("hyperacusis noise sensitivity", "level_4", weight=0.55)  # H93.23
G.add_edge("hyperhidrosis", "level_4", weight=0.55)  # L74.51
G.add_edge("hyperopia", "level_4", weight=0.55)  # H52.0
G.add_edge("hyperosmolar hyperglycemic state", "level_4", weight=0.55)  # E11.0
G.add_edge("hypersomnia primary", "level_4", weight=0.55)  # F51.11
G.add_edge("hyphema", "level_4", weight=0.55)  # H21.0
G.add_edge("hypoglycemia drug induced", "level_4", weight=0.55)  # E11.641
G.add_edge("hypopyon", "level_4", weight=0.55)  # H21.3
G.add_edge("hypothyroidism congenital without goiter", "level_4", weight=0.55)  # E03.0
G.add_edge("hypothyroidism postprocedural", "level_4", weight=0.55)  # E89.0
G.add_edge("hypothyroidism unspecified", "level_4", weight=0.55)  # E03.9
G.add_edge("illness anxiety disorder", "level_4", weight=0.55)  # F45.21
G.add_edge("impacted cerumen", "level_4", weight=0.55)  # H61.2
G.add_edge("impetigo", "level_4", weight=0.55)  # L01.0
G.add_edge("infectious disease unspecified", "level_4", weight=0.55)  # B99.9
G.add_edge("infectious mononucleosis EBV", "level_4", weight=0.55)  # B27.00
G.add_edge("inhalant use disorder", "level_4", weight=0.55)  # F18.20
G.add_edge("insomnia primary", "level_4", weight=0.55)  # F51.01
G.add_edge("intermediate uveitis", "level_4", weight=0.55)  # H30.2
G.add_edge("intermittent explosive disorder", "level_4", weight=0.55)  # F63.81
G.add_edge("internet gaming disorder", "level_4", weight=0.55)  # F63.9
G.add_edge("intestinal angiostrongyliasis", "level_4", weight=0.55)  # B81.3
G.add_edge("intestinal helminthiasis unspecified", "level_4", weight=0.55)  # B82.0
G.add_edge("intraocular pressure elevated asymptomatic", "level_4", weight=0.55)  # H40.00
G.add_edge("invasive aspergillosis", "level_4", weight=0.55)  # B44.0
G.add_edge("iridocyclitis acute recurrent", "level_4", weight=0.55)  # H20.011
G.add_edge("iritis", "level_4", weight=0.55)  # H20.0
G.add_edge("iritis chronic", "level_4", weight=0.55)  # H20.10
G.add_edge("iron deficiency anemia blood loss", "level_4", weight=0.55)  # D50.0
G.add_edge("iron deficiency anemia malabsorption", "level_4", weight=0.55)  # D50.1
G.add_edge("iron deficiency anemia unspecified", "level_4", weight=0.55)  # D50.9
G.add_edge("irritable bowel syndrome mixed", "level_4", weight=0.55)  # K58.2
G.add_edge("irritable bowel syndrome unspecified", "level_4", weight=0.55)  # K58.9
G.add_edge("irritable bowel syndrome with constipation", "level_4", weight=0.55)  # K58.1
G.add_edge("irritable bowel syndrome with diarrhea", "level_4", weight=0.55)  # K58.0
G.add_edge("ischemic optic neuropathy anterior", "level_4", weight=0.55)  # H47.01
G.add_edge("isolated systolic hypertension elderly", "level_4", weight=0.55)  # I10
G.add_edge("joint pain", "level_4", weight=0.55)  # M25.50
G.add_edge("juvenile idiopathic arthritis oligoarticular", "level_4", weight=0.55)  # M08.4
G.add_edge("juvenile idiopathic arthritis polyarticular", "level_4", weight=0.55)  # M08.0
G.add_edge("keratoconus", "level_4", weight=0.55)  # H18.6
G.add_edge("kleptomania", "level_4", weight=0.55)  # F63.2
G.add_edge("kyphosis postural", "level_4", weight=0.55)  # M40.0
G.add_edge("labyrinthitis", "level_4", weight=0.55)  # H83.0
G.add_edge("labyrinthitis acute", "level_4", weight=0.55)  # H83.01
G.add_edge("language disorder", "level_4", weight=0.55)  # F80.9
G.add_edge("large vestibular aqueduct syndrome LVAS", "level_4", weight=0.55)  # H90.3
G.add_edge("late onset schizophrenia", "level_4", weight=0.55)  # F20.9
G.add_edge("latent autoimmune diabetes adult LADA", "level_4", weight=0.55)  # E10.9
G.add_edge("latent syphilis early", "level_4", weight=0.55)  # A51.5
G.add_edge("lateral epicondylitis", "level_4", weight=0.55)  # M77.1
G.add_edge("lattice degeneration retina", "level_4", weight=0.55)  # H35.41
G.add_edge("leishmaniasis cutaneous", "level_4", weight=0.55)  # B55.1
G.add_edge("leishmaniasis cutaneous diffuse", "level_4", weight=0.55)  # B55.1
G.add_edge("leishmaniasis mucocutaneous", "level_4", weight=0.55)  # B55.2
G.add_edge("leishmaniasis mucocutaneous espundia", "level_4", weight=0.55)  # B55.2
G.add_edge("leishmaniasis unspecified", "level_4", weight=0.55)  # B55.9
G.add_edge("leishmaniasis visceral kala azar", "level_4", weight=0.55)  # B55.0
G.add_edge("lens subluxation", "level_4", weight=0.55)  # H27.1
G.add_edge("leukocytoclastic vasculitis skin", "level_4", weight=0.55)  # L95.0
G.add_edge("leukokoria white pupil child", "level_4", weight=0.55)  # H44.819
G.add_edge("lichen planus", "level_4", weight=0.55)  # L43.9
G.add_edge("lichen sclerosus et atrophicus", "level_4", weight=0.55)  # L90.0
G.add_edge("lichen simplex chronicus", "level_4", weight=0.55)  # L28.0
G.add_edge("lichen striatus linear", "level_4", weight=0.55)  # L44.2
G.add_edge("linear IgA disease", "level_4", weight=0.55)  # L13.8
G.add_edge("livedo racemosa", "level_4", weight=0.55)  # L95.8
G.add_edge("loiasis", "level_4", weight=0.55)  # B74.3
G.add_edge("loiasis Loa loa eyeworm", "level_4", weight=0.55)  # B74.3
G.add_edge("lumbar spinal stenosis", "level_4", weight=0.55)  # M48.0
G.add_edge("lumbar spondylolisthesis", "level_4", weight=0.55)  # M43.1
G.add_edge("lupus nephritis", "level_4", weight=0.55)  # M32.14
G.add_edge("lupus nephritis class III", "level_4", weight=0.55)  # M32.14
G.add_edge("lupus nephritis class IV", "level_4", weight=0.55)  # M32.14
G.add_edge("lymphangitis", "level_4", weight=0.55)  # L03.90
G.add_edge("lymphatic filariasis", "level_4", weight=0.55)  # B74.0
G.add_edge("macular hole", "level_4", weight=0.55)  # H35.34
G.add_edge("macular hole full thickness", "level_4", weight=0.55)  # H35.32
G.add_edge("major depressive disorder recurrent moderate", "level_4", weight=0.55)  # F33.1
G.add_edge("major depressive disorder single episode severe", "level_4", weight=0.55)  # F32.2
G.add_edge("major depressive disorder unspecified", "level_4", weight=0.55)  # F32.9
G.add_edge("malaria unspecified", "level_4", weight=0.55)  # B54
G.add_edge("malariae malaria nephrotic", "level_4", weight=0.55)  # B52.0
G.add_edge("malariae malaria other complications", "level_4", weight=0.55)  # B52.8
G.add_edge("malariae malaria unspecified", "level_4", weight=0.55)  # B52.9
G.add_edge("malignant necrotizing otitis externa", "level_4", weight=0.55)  # H60.2
G.add_edge("mania with psychotic symptoms", "level_4", weight=0.55)  # F30.2
G.add_edge("manic episode without psychosis", "level_4", weight=0.55)  # F30.1
G.add_edge("mansonelliasis", "level_4", weight=0.55)  # B74.4
G.add_edge("mastalgia", "level_4", weight=0.55)  # N64.4
G.add_edge("mastoiditis acute", "level_4", weight=0.55)  # H70.00
G.add_edge("measles with intestinal complications", "level_4", weight=0.55)  # B05.4
G.add_edge("measles with other complications", "level_4", weight=0.55)  # B05.89
G.add_edge("medial epicondylitis", "level_4", weight=0.55)  # M77.0
G.add_edge("meibomian gland dysfunction", "level_4", weight=0.55)  # H01.029
G.add_edge("menopausal syndrome", "level_4", weight=0.55)  # N95.1
G.add_edge("menorrhagia", "level_4", weight=0.55)  # N92.0
G.add_edge("microscopic polyangiitis", "level_4", weight=0.55)  # M31.7
G.add_edge("microsporidiosis", "level_4", weight=0.55)  # B60.8
G.add_edge("mild intellectual disability", "level_4", weight=0.55)  # F70
G.add_edge("miliaria prickly heat", "level_4", weight=0.55)  # L74.3
G.add_edge("milker nodule paravaccinia", "level_4", weight=0.55)  # B08.03
G.add_edge("milkers nodule", "level_4", weight=0.55)  # B08.03
G.add_edge("mixed anxiety depressive disorder", "level_4", weight=0.55)  # F41.8
G.add_edge("mixed connective tissue disease", "level_4", weight=0.55)  # M35.1
G.add_edge("moderate intellectual disability", "level_4", weight=0.55)  # F71
G.add_edge("monkeypox", "level_4", weight=0.55)  # B04
G.add_edge("monkeypox mpox", "level_4", weight=0.55)  # B04
G.add_edge("mononucleosis unspecified", "level_4", weight=0.55)  # B27.90
G.add_edge("morbilliform drug eruption", "level_4", weight=0.55)  # L27.0
G.add_edge("morphea", "level_4", weight=0.55)  # L94.0
G.add_edge("mucormycosis", "level_4", weight=0.55)  # B46
G.add_edge("mucormycosis other specified", "level_4", weight=0.55)  # B46.5
G.add_edge("mucormycosis unspecified", "level_4", weight=0.55)  # B46.9
G.add_edge("multifocal choroiditis punctate inner", "level_4", weight=0.55)  # H30.809
G.add_edge("multifocal neuropathy mononeuritis multiplex", "level_4", weight=0.55)  # M79.2
G.add_edge("multiple sclerosis primary progressive", "level_4", weight=0.55)  # G35
G.add_edge("multiple sclerosis relapsing remitting", "level_4", weight=0.55)  # G35
G.add_edge("multiple sclerosis secondary progressive", "level_4", weight=0.55)  # G35
G.add_edge("multisystem inflammatory syndrome MIS-C", "level_4", weight=0.55)  # M35.81
G.add_edge("mumps arthritis", "level_4", weight=0.55)  # B26.85
G.add_edge("mumps meningitis", "level_4", weight=0.55)  # B26.1
G.add_edge("mumps meningitis aseptic", "level_4", weight=0.55)  # B26.1
G.add_edge("mumps myocarditis", "level_4", weight=0.55)  # B26.82
G.add_edge("mumps nephritis", "level_4", weight=0.55)  # B26.83
G.add_edge("mumps orchitis", "level_4", weight=0.55)  # B26.0
G.add_edge("mumps orchitis epididymitis", "level_4", weight=0.55)  # B26.0
G.add_edge("mumps pancreatitis", "level_4", weight=0.55)  # B26.3
G.add_edge("mumps polyneuropathy", "level_4", weight=0.55)  # B26.84
G.add_edge("mumps with other complications", "level_4", weight=0.55)  # B26.89
G.add_edge("mumps without complication", "level_4", weight=0.55)  # B26.9
G.add_edge("muscle dysmorphia", "level_4", weight=0.55)  # F45.22
G.add_edge("muscle weakness", "level_4", weight=0.55)  # M62.81
G.add_edge("mycosis unspecified", "level_4", weight=0.55)  # B49
G.add_edge("myiasis", "level_4", weight=0.55)  # B87
G.add_edge("myiasis cutaneous", "level_4", weight=0.55)  # B87.0
G.add_edge("myiasis ear", "level_4", weight=0.55)  # B87.4
G.add_edge("myiasis genitourinary", "level_4", weight=0.55)  # B87.82
G.add_edge("myiasis nasopharyngeal", "level_4", weight=0.55)  # B87.3
G.add_edge("myiasis ocular", "level_4", weight=0.55)  # B87.2
G.add_edge("myiasis other", "level_4", weight=0.55)  # B87.89
G.add_edge("myiasis unspecified", "level_4", weight=0.55)  # B87.9
G.add_edge("myiasis wound fly larva", "level_4", weight=0.55)  # B87.0
G.add_edge("myopia", "level_4", weight=0.55)  # H52.1
G.add_edge("naegleria free living ameba", "level_4", weight=0.55)  # B60.10
G.add_edge("nail biting chronic", "level_4", weight=0.55)  # F98.8
G.add_edge("narcissistic personality disorder", "level_4", weight=0.55)  # F60.81
G.add_edge("nasolacrimal duct obstruction", "level_4", weight=0.55)  # H04.55
G.add_edge("necator americanus hookworm", "level_4", weight=0.55)  # B76.1
G.add_edge("negative symptoms schizophrenia", "level_4", weight=0.55)  # F20.5
G.add_edge("neovascular glaucoma", "level_4", weight=0.55)  # H40.5
G.add_edge("neovascular glaucoma rubeotic", "level_4", weight=0.55)  # H40.50
G.add_edge("new daily persistent headache", "level_4", weight=0.55)  # G44.52
G.add_edge("nickel contact dermatitis sensitization", "level_4", weight=0.55)  # L23.0
G.add_edge("nicotine dependence cigarettes", "level_4", weight=0.55)  # F17.210
G.add_edge("night eating syndrome", "level_4", weight=0.55)  # F50.89
G.add_edge("nightmare disorder", "level_4", weight=0.55)  # F51.5
G.add_edge("nitrous oxide B12 depletion", "level_4", weight=0.55)  # F16.18
G.add_edge("nocturnal eating syndrome", "level_4", weight=0.55)  # F50.89
G.add_edge("noise-induced hearing loss", "level_4", weight=0.55)  # H83.3
G.add_edge("non-allergic rhinitis vasomotor", "level_4", weight=0.55)  # J30.0
G.add_edge("non-proliferative diabetic retinopathy", "level_4", weight=0.55)  # H36
G.add_edge("normal tension glaucoma", "level_4", weight=0.55)  # H40.12
G.add_edge("normal tension glaucoma NTG", "level_4", weight=0.55)  # H40.12
G.add_edge("nummular eczema", "level_4", weight=0.55)  # L30.0
G.add_edge("nystagmus congenital", "level_4", weight=0.55)  # H55.0
G.add_edge("obsessive compulsive personality disorder", "level_4", weight=0.55)  # F60.5
G.add_edge("onchocerciasis", "level_4", weight=0.55)  # B73
G.add_edge("onchocerciasis eye", "level_4", weight=0.55)  # B73.01
G.add_edge("onchocerciasis skin", "level_4", weight=0.55)  # B73.09
G.add_edge("onchocerciasis unspecified", "level_4", weight=0.55)  # B73.9
G.add_edge("opioid use disorder", "level_4", weight=0.55)  # F11.20
G.add_edge("opioid withdrawal", "level_4", weight=0.55)  # F11.23
G.add_edge("oppositional defiant disorder", "level_4", weight=0.55)  # F91.3
G.add_edge("optic atrophy", "level_4", weight=0.55)  # H47.2
G.add_edge("optic disc drusen", "level_4", weight=0.55)  # H47.33
G.add_edge("optic disc pit", "level_4", weight=0.55)  # H47.09
G.add_edge("optic neuritis", "level_4", weight=0.55)  # H46
G.add_edge("optic neuritis retrobulbar", "level_4", weight=0.55)  # H46.1
G.add_edge("oral thrush candidiasis", "level_4", weight=0.55)  # B37.0
G.add_edge("orf", "level_4", weight=0.55)  # B08.02
G.add_edge("orf virus", "level_4", weight=0.55)  # B08.02
G.add_edge("orthorexia nervosa", "level_4", weight=0.55)  # F50.89
G.add_edge("orthostatic hypotension", "level_4", weight=0.55)  # I95.1
G.add_edge("osteoarthritis hand DIP", "level_4", weight=0.55)  # M15.2
G.add_edge("osteoarthritis hand interphalangeal", "level_4", weight=0.55)  # M15.1
G.add_edge("osteoarthritis hip bilateral", "level_4", weight=0.55)  # M16.0
G.add_edge("osteoarthritis hip unilateral", "level_4", weight=0.55)  # M16.1
G.add_edge("osteoarthritis knee bilateral", "level_4", weight=0.55)  # M17.0
G.add_edge("osteoarthritis knee unilateral", "level_4", weight=0.55)  # M17.1
G.add_edge("osteoarthritis spine", "level_4", weight=0.55)  # M47.8
G.add_edge("osteoarthritis thumb base", "level_4", weight=0.55)  # M18.1
G.add_edge("osteoarthritis unspecified", "level_4", weight=0.55)  # M19.9
G.add_edge("osteochondrosis Osgood-Schlatter", "level_4", weight=0.55)  # M92.5
G.add_edge("osteoporosis postmenopausal without fracture", "level_4", weight=0.55)  # M81.0
G.add_edge("osteoporosis secondary", "level_4", weight=0.55)  # M81.8
G.add_edge("osteoporosis with fracture", "level_4", weight=0.55)  # M80.0
G.add_edge("other HHV diseases", "level_4", weight=0.55)  # B10.89
G.add_edge("other acute viral hepatitis", "level_4", weight=0.55)  # B17.89
G.add_edge("other ectoparasite infestation", "level_4", weight=0.55)  # B88.8
G.add_edge("other free living ameba", "level_4", weight=0.55)  # B60.11
G.add_edge("other hookworm", "level_4", weight=0.55)  # B76.8
G.add_edge("other infectious disease NEC", "level_4", weight=0.55)  # B99.8
G.add_edge("other intestinal parasites", "level_4", weight=0.55)  # B82.9
G.add_edge("other mononucleosis toxoplasma", "level_4", weight=0.55)  # B27.80
G.add_edge("other mycoses specified", "level_4", weight=0.55)  # B48.8
G.add_edge("other parapoxvirus infections", "level_4", weight=0.55)  # B08.09
G.add_edge("other parasitologically confirmed malaria", "level_4", weight=0.55)  # B53.8
G.add_edge("other respiratory tuberculosis confirmed", "level_4", weight=0.55)  # A15.8
G.add_edge("other schistosomiasis", "level_4", weight=0.55)  # B65.8
G.add_edge("other specified bacterial agents", "level_4", weight=0.55)  # B96.89
G.add_edge("other specified viral infections", "level_4", weight=0.55)  # B34.8
G.add_edge("other specified viral skin", "level_4", weight=0.55)  # B08.8
G.add_edge("otitis externa acute diffuse swimmer", "level_4", weight=0.55)  # H60.33
G.add_edge("otitis externa acute hemorrhagic", "level_4", weight=0.55)  # H60.20
G.add_edge("otitis externa diffuse", "level_4", weight=0.55)  # H60.33
G.add_edge("otitis externa fungal", "level_4", weight=0.55)  # H62.40
G.add_edge("otitis externa necrotizing", "level_4", weight=0.55)  # H60.2
G.add_edge("otitis media with effusion", "level_4", weight=0.55)  # H65.2
G.add_edge("otitis media with effusion chronic", "level_4", weight=0.55)  # H65.23
G.add_edge("otoacoustic emissions absent", "level_4", weight=0.55)  # H91.3
G.add_edge("otosclerosis", "level_4", weight=0.55)  # H80.9
G.add_edge("otosclerosis stapedial", "level_4", weight=0.55)  # H80.09
G.add_edge("ototoxicity hearing loss", "level_4", weight=0.55)  # H91.0
G.add_edge("ozena atrophic rhinitis", "level_4", weight=0.55)  # J31.0
G.add_edge("palmoplantar pustulosis", "level_4", weight=0.55)  # L40.3
G.add_edge("panic disorder without agoraphobia", "level_4", weight=0.55)  # F41.0
G.add_edge("panophthalmitis", "level_4", weight=0.55)  # H44.0
G.add_edge("panuveitis", "level_4", weight=0.55)  # H44.1
G.add_edge("papilledema", "level_4", weight=0.55)  # H47.1
G.add_edge("papilledema grade 3 4", "level_4", weight=0.55)  # H47.102
G.add_edge("papillomavirus unspecified", "level_4", weight=0.55)  # B34.4
G.add_edge("paracoccidioidomycosis", "level_4", weight=0.55)  # B41
G.add_edge("paracoccidioidomycosis mucocutaneous", "level_4", weight=0.55)  # B41.7
G.add_edge("paracoccidioidomycosis pulmonary", "level_4", weight=0.55)  # B41.0
G.add_edge("paranoid personality disorder", "level_4", weight=0.55)  # F60.0
G.add_edge("parapsoriasis", "level_4", weight=0.55)  # L41.4
G.add_edge("paronychia acute", "level_4", weight=0.55)  # L03.0
G.add_edge("paronychia chronic", "level_4", weight=0.55)  # L03.0
G.add_edge("parotitis viral", "level_4", weight=0.55)  # B26.9
G.add_edge("pars planitis intermediate uveitis", "level_4", weight=0.55)  # H30.209
G.add_edge("parvovirus B19 infection", "level_4", weight=0.55)  # B34.3
G.add_edge("patent foramen ovale", "level_4", weight=0.55)  # Q21.1
G.add_edge("pathological gambling disorder gambling", "level_4", weight=0.55)  # F63.0
G.add_edge("pathological intoxication alcohol", "level_4", weight=0.55)  # F10.129
G.add_edge("pattern dystrophy", "level_4", weight=0.55)  # H35.54
G.add_edge("patulous Eustachian tube", "level_4", weight=0.55)  # H69.0
G.add_edge("pelvic radiation proctitis cystitis", "level_4", weight=0.55)  # N30.4
G.add_edge("pemphigus foliaceus", "level_4", weight=0.55)  # L10.2
G.add_edge("pemphigus vulgaris", "level_4", weight=0.55)  # L10.0
G.add_edge("peptic ulcer disease duodenal", "level_4", weight=0.55)  # K26.9
G.add_edge("peptic ulcer disease gastric", "level_4", weight=0.55)  # K25.9
G.add_edge("perichondritis ear", "level_4", weight=0.55)  # H61.0
G.add_edge("perilymph fistula", "level_4", weight=0.55)  # H83.09
G.add_edge("perioral dermatitis", "level_4", weight=0.55)  # L71.0
G.add_edge("persistent depressive disorder dysthymia", "level_4", weight=0.55)  # F34.1
G.add_edge("persistent pain disorder somatoform", "level_4", weight=0.55)  # F45.41
G.add_edge("pertussis-like syndrome adenoviral", "level_4", weight=0.55)  # J20.9
G.add_edge("phobia animal", "level_4", weight=0.55)  # F40.218
G.add_edge("phobia blood injection injury", "level_4", weight=0.55)  # F40.23
G.add_edge("phobia natural environment", "level_4", weight=0.55)  # F40.228
G.add_edge("phobia situational", "level_4", weight=0.55)  # F40.248
G.add_edge("photoallergic contact dermatitis", "level_4", weight=0.55)  # L56.1
G.add_edge("photopsia", "level_4", weight=0.55)  # H53.1
G.add_edge("photosensitivity drug-induced", "level_4", weight=0.55)  # L56.0
G.add_edge("phthisis bulbi", "level_4", weight=0.55)  # H44.5
G.add_edge("pica", "level_4", weight=0.55)  # F98.3
G.add_edge("pigment dispersion syndrome glaucoma", "level_4", weight=0.55)  # H40.13
G.add_edge("pilonidal cyst", "level_4", weight=0.55)  # L05.91
G.add_edge("pinguecula", "level_4", weight=0.55)  # H11.1
G.add_edge("pityriasis lichenoides", "level_4", weight=0.55)  # L41.1
G.add_edge("pityriasis rosea", "level_4", weight=0.55)  # L42
G.add_edge("plantar fasciitis", "level_4", weight=0.55)  # M72.2
G.add_edge("plasmodium falciparum malaria", "level_4", weight=0.55)  # B50
G.add_edge("plasmodium malariae malaria", "level_4", weight=0.55)  # B52
G.add_edge("plasmodium ovale malaria", "level_4", weight=0.55)  # B53.0
G.add_edge("plasmodium vivax malaria", "level_4", weight=0.55)  # B51
G.add_edge("polyarteritis nodosa", "level_4", weight=0.55)  # M30.0
G.add_edge("polycystic ovarian syndrome", "level_4", weight=0.55)  # E28.2
G.add_edge("polymorphous light eruption", "level_4", weight=0.55)  # L56.4
G.add_edge("polymyalgia rheumatica", "level_4", weight=0.55)  # M35.3
G.add_edge("polymyositis", "level_4", weight=0.55)  # M33.20
G.add_edge("polypoidal choroidal vasculopathy PCV", "level_4", weight=0.55)  # H35.32
G.add_edge("polysubstance dependence", "level_4", weight=0.55)  # F19.20
G.add_edge("porphyria cutanea tarda skin", "level_4", weight=0.55)  # L56.3
G.add_edge("posterior capsule opacification", "level_4", weight=0.55)  # H26.4
G.add_edge("posterior subcapsular cataract", "level_4", weight=0.55)  # H25.2
G.add_edge("posterior uveitis choroiditis", "level_4", weight=0.55)  # H30.9
G.add_edge("postherpetic neuralgia", "level_4", weight=0.55)  # B02.29
G.add_edge("postoperative cognitive dysfunction POCD", "level_4", weight=0.55)  # F05
G.add_edge("postpartum depression", "level_4", weight=0.55)  # F53.0
G.add_edge("postpartum psychosis puerperal", "level_4", weight=0.55)  # F53.1
G.add_edge("premature ejaculation lifelong", "level_4", weight=0.55)  # F52.4
G.add_edge("premenstrual dysphoric disorder", "level_4", weight=0.55)  # F32.81
G.add_edge("presbycusis", "level_4", weight=0.55)  # H91.1
G.add_edge("presbycusis age related", "level_4", weight=0.55)  # H91.10
G.add_edge("presbyopia", "level_4", weight=0.55)  # H52.4
G.add_edge("pressure urticaria delayed", "level_4", weight=0.55)  # L50.8
G.add_edge("presumed ocular histoplasmosis POHS", "level_4", weight=0.55)  # H30.809
G.add_edge("primary angle-closure glaucoma acute", "level_4", weight=0.55)  # H40.211
G.add_edge("primary angle-closure glaucoma chronic", "level_4", weight=0.55)  # H40.22
G.add_edge("primary complex tuberculosis", "level_4", weight=0.55)  # A15.7
G.add_edge("primary open-angle glaucoma mild", "level_4", weight=0.55)  # H40.10
G.add_edge("primary open-angle glaucoma moderate", "level_4", weight=0.55)  # H40.11
G.add_edge("primary respiratory tuberculosis", "level_4", weight=0.55)  # A15.7
G.add_edge("profound intellectual disability", "level_4", weight=0.55)  # F73
G.add_edge("progressive outer retinal necrosis PORN", "level_4", weight=0.55)  # B00.50
G.add_edge("proliferative diabetic retinopathy", "level_4", weight=0.55)  # H36
G.add_edge("prurigo nodularis", "level_4", weight=0.55)  # L28.1
G.add_edge("pruritus generalized", "level_4", weight=0.55)  # L29.9
G.add_edge("pseudoexfoliation glaucoma PEX", "level_4", weight=0.55)  # H40.13
G.add_edge("pseudogout CPPD", "level_4", weight=0.55)  # M11.2
G.add_edge("psoriasis arthritis mutilans", "level_4", weight=0.55)  # L40.52
G.add_edge("psoriasis guttate", "level_4", weight=0.55)  # L40.4
G.add_edge("psoriasis nail isolated", "level_4", weight=0.55)  # L40.52
G.add_edge("psoriasis pustular generalized", "level_4", weight=0.55)  # L40.1
G.add_edge("psoriasis scalp sebopsoriasis", "level_4", weight=0.55)  # L40.0
G.add_edge("psoriasis vulgaris", "level_4", weight=0.55)  # L40.0
G.add_edge("psoriatic arthritis", "level_4", weight=0.55)  # M07.3
G.add_edge("psoriatic erythroderma", "level_4", weight=0.55)  # L40.85
G.add_edge("psychotic depression major", "level_4", weight=0.55)  # F32.3
G.add_edge("pterygium", "level_4", weight=0.55)  # H11.0
G.add_edge("pterygium corneal", "level_4", weight=0.55)  # H11.001
G.add_edge("pulmonary cryptococcosis", "level_4", weight=0.55)  # B45.0
G.add_edge("pulmonary toxoplasmosis", "level_4", weight=0.55)  # B58.3
G.add_edge("pyoderma gangrenosum", "level_4", weight=0.55)  # L88
G.add_edge("pyoderma gangrenosum peristomal", "level_4", weight=0.55)  # L88
G.add_edge("pyogenic granuloma pregnancy", "level_4", weight=0.55)  # L98.0
G.add_edge("pyromania fire-setting", "level_4", weight=0.55)  # F63.1
G.add_edge("radioiodine hypothyroidism", "level_4", weight=0.55)  # E89.0
G.add_edge("radiologically isolated syndrome RIS", "level_4", weight=0.55)  # G35
G.add_edge("reactive arthritis", "level_4", weight=0.55)  # M02.3
G.add_edge("reactive arthritis Reiter syndrome", "level_4", weight=0.55)  # M02.3
G.add_edge("reactive arthritis skin", "level_4", weight=0.55)  # M02.3
G.add_edge("reactive attachment disorder", "level_4", weight=0.55)  # F94.1
G.add_edge("reactive perforating collagenosis", "level_4", weight=0.55)  # L87.1
G.add_edge("recurrent UTI female", "level_4", weight=0.55)  # N30.0
G.add_edge("relapsing polychondritis", "level_4", weight=0.55)  # M94.1
G.add_edge("respiratory tuberculosis", "level_4", weight=0.55)  # A15
G.add_edge("respiratory tuberculosis unspecified confirmed", "level_4", weight=0.55)  # A15.9
G.add_edge("retinal detachment exudative", "level_4", weight=0.55)  # H33.20
G.add_edge("retinal detachment rhegmatogenous", "level_4", weight=0.55)  # H33.0
G.add_edge("retinal detachment tractional", "level_4", weight=0.55)  # H33.40
G.add_edge("retinitis pigmentosa", "level_4", weight=0.55)  # H35.52
G.add_edge("retinoschisis degenerative", "level_4", weight=0.55)  # H33.10
G.add_edge("rhabdomyolysis", "level_4", weight=0.55)  # M62.82
G.add_edge("rheumatoid arthritis seronegative", "level_4", weight=0.55)  # M06.0
G.add_edge("rheumatoid arthritis seropositive", "level_4", weight=0.55)  # M05.9
G.add_edge("rhinocerebral mucormycosis", "level_4", weight=0.55)  # B46.1
G.add_edge("rhinovirus", "level_4", weight=0.55)  # B97.89
G.add_edge("roseola infantum", "level_4", weight=0.55)  # B08.20
G.add_edge("rotator cuff syndrome", "level_4", weight=0.55)  # M75.1
G.add_edge("rotator cuff tear", "level_4", weight=0.55)  # M75.10
G.add_edge("rubber latex contact dermatitis", "level_4", weight=0.55)  # L23.5
G.add_edge("rubella with meningitis", "level_4", weight=0.55)  # B06.02
G.add_edge("rubella with thrombocytopenic purpura", "level_4", weight=0.55)  # B06.89
G.add_edge("rubella without complication", "level_4", weight=0.55)  # B06.9
G.add_edge("rubeola measles", "level_4", weight=0.55)  # B05.9
G.add_edge("rubeola measles with keratitis", "level_4", weight=0.55)  # B05.81
G.add_edge("rumination disorder", "level_4", weight=0.55)  # F98.21
G.add_edge("sacroiliac joint dysfunction", "level_4", weight=0.55)  # M53.3
G.add_edge("sarcocystosis", "level_4", weight=0.55)  # B60.89
G.add_edge("scarlet fever with otitis media", "level_4", weight=0.55)  # A38.0
G.add_edge("schistosomiasis cercarial dermatitis", "level_4", weight=0.55)  # B65.3
G.add_edge("schistosomiasis haematobium urinary", "level_4", weight=0.55)  # B65.0
G.add_edge("schistosomiasis japonicum liver", "level_4", weight=0.55)  # B65.2
G.add_edge("schistosomiasis mansoni intestinal", "level_4", weight=0.55)  # B65.1
G.add_edge("schistosomiasis unspecified", "level_4", weight=0.55)  # B65.9
G.add_edge("schizoaffective disorder bipolar", "level_4", weight=0.55)  # F25.0
G.add_edge("schizoaffective disorder depressive", "level_4", weight=0.55)  # F25.1
G.add_edge("schizoid personality disorder", "level_4", weight=0.55)  # F60.1
G.add_edge("schizophrenia catatonic", "level_4", weight=0.55)  # F20.2
G.add_edge("schizophrenia disorganized", "level_4", weight=0.55)  # F20.1
G.add_edge("schizophrenia paranoid type", "level_4", weight=0.55)  # F20.0
G.add_edge("schizophrenia residual", "level_4", weight=0.55)  # F20.5
G.add_edge("schizophrenia unspecified", "level_4", weight=0.55)  # F20.9
G.add_edge("schizophreniform disorder", "level_4", weight=0.55)  # F20.81
G.add_edge("schizotypal personality disorder", "level_4", weight=0.55)  # F21
G.add_edge("scleredema diabeticorum", "level_4", weight=0.55)  # L90.5
G.add_edge("scleritis", "level_4", weight=0.55)  # H15.0
G.add_edge("scleritis necrotizing without inflammation", "level_4", weight=0.55)  # H15.051
G.add_edge("scoliosis adolescent idiopathic", "level_4", weight=0.55)  # M41.1
G.add_edge("seasonal affective disorder", "level_4", weight=0.55)  # F33.9
G.add_edge("seasonal bipolar pattern", "level_4", weight=0.55)  # F31.81
G.add_edge("seasonal major depression SAD", "level_4", weight=0.55)  # F33.9
G.add_edge("seborrheic dermatitis face", "level_4", weight=0.55)  # L21.9
G.add_edge("seborrheic dermatitis scalp", "level_4", weight=0.55)  # L21.0
G.add_edge("secondary glaucoma steroid induced", "level_4", weight=0.55)  # H40.6
G.add_edge("secondary hypertension", "level_4", weight=0.55)  # I15.9
G.add_edge("sedative hypnotic withdrawal", "level_4", weight=0.55)  # F13.239
G.add_edge("seizure non-epileptic PNES", "level_4", weight=0.55)  # F44.5
G.add_edge("selective eating disorder", "level_4", weight=0.55)  # F50.89
G.add_edge("selective mutism", "level_4", weight=0.55)  # F94.0
G.add_edge("selective mutism anxiety based", "level_4", weight=0.55)  # F94.0
G.add_edge("sensorineural hearing loss noise induced", "level_4", weight=0.55)  # H83.3
G.add_edge("sensorineural hearing loss sudden", "level_4", weight=0.55)  # H91.2
G.add_edge("separation anxiety adult", "level_4", weight=0.55)  # F40.00
G.add_edge("separation anxiety disorder", "level_4", weight=0.55)  # F93.0
G.add_edge("sequelae of TB CNS", "level_4", weight=0.55)  # B90.0
G.add_edge("sequelae of TB musculoskeletal", "level_4", weight=0.55)  # B90.2
G.add_edge("sequelae of TB other organs", "level_4", weight=0.55)  # B90.8
G.add_edge("sequelae of TB respiratory", "level_4", weight=0.55)  # B90.9
G.add_edge("sequelae of other parasitic diseases", "level_4", weight=0.55)  # B94.8
G.add_edge("sequelae of other viral infections", "level_4", weight=0.55)  # B94.1
G.add_edge("sequelae of poliomyelitis", "level_4", weight=0.55)  # B91
G.add_edge("sequelae of trachoma", "level_4", weight=0.55)  # B94.0
G.add_edge("sequelae of tuberculosis", "level_4", weight=0.55)  # B90
G.add_edge("sequelae of unspecified infections", "level_4", weight=0.55)  # B94.9
G.add_edge("serpiginous choroiditis", "level_4", weight=0.55)  # H30.809
G.add_edge("severe intellectual disability", "level_4", weight=0.55)  # F72
G.add_edge("shared delusional disorder", "level_4", weight=0.55)  # F24
G.add_edge("shoulder impingement syndrome", "level_4", weight=0.55)  # M75.1
G.add_edge("sickle cell retinopathy", "level_4", weight=0.55)  # H36
G.add_edge("sixth nerve palsy", "level_4", weight=0.55)  # H49.2
G.add_edge("sjogren syndrome primary", "level_4", weight=0.55)  # M35.00
G.add_edge("sjogren syndrome secondary", "level_4", weight=0.55)  # M35.01
G.add_edge("skin picking excoriation OCD spectrum", "level_4", weight=0.55)  # F42.4
G.add_edge("sleep terror disorder", "level_4", weight=0.55)  # F51.4
G.add_edge("sleepwalking", "level_4", weight=0.55)  # F51.3
G.add_edge("smallpox", "level_4", weight=0.55)  # B03
G.add_edge("smallpox variola", "level_4", weight=0.55)  # B03
G.add_edge("social anxiety disorder", "level_4", weight=0.55)  # F40.10
G.add_edge("social pragmatic communication disorder", "level_4", weight=0.55)  # F80.89
G.add_edge("solar urticaria", "level_4", weight=0.55)  # L56.3
G.add_edge("somatic symptom disorder", "level_4", weight=0.55)  # F45.1
G.add_edge("sparganosis", "level_4", weight=0.55)  # B70.1
G.add_edge("specific learning disorder dyscalculia", "level_4", weight=0.55)  # F81.2
G.add_edge("specific learning disorder dyslexia", "level_4", weight=0.55)  # F81.0
G.add_edge("specific phobia", "level_4", weight=0.55)  # F40.2
G.add_edge("speech sound disorder", "level_4", weight=0.55)  # F80.0
G.add_edge("sporotrichosis", "level_4", weight=0.55)  # B42
G.add_edge("sporotrichosis arthritis", "level_4", weight=0.55)  # B42.82
G.add_edge("sporotrichosis disseminated", "level_4", weight=0.55)  # B42.7
G.add_edge("sporotrichosis lymphocutaneous", "level_4", weight=0.55)  # B42.0
G.add_edge("sporotrichosis meningitis", "level_4", weight=0.55)  # B42.81
G.add_edge("sporotrichosis other", "level_4", weight=0.55)  # B42.89
G.add_edge("sporotrichosis pulmonary", "level_4", weight=0.55)  # B42.1
G.add_edge("sporotrichosis unspecified", "level_4", weight=0.55)  # B42.9
G.add_edge("stasis dermatitis", "level_4", weight=0.55)  # L97.9
G.add_edge("stereotypic movement disorder", "level_4", weight=0.55)  # F98.4
G.add_edge("stimulant psychosis cocaine methamphetamine", "level_4", weight=0.55)  # F14.959
G.add_edge("stimulant use disorder", "level_4", weight=0.55)  # F15.20
G.add_edge("strongyloides cutaneous", "level_4", weight=0.55)  # B78.1
G.add_edge("strongyloides disseminated hyperinfection", "level_4", weight=0.55)  # B78.7
G.add_edge("strongyloides intestinal", "level_4", weight=0.55)  # B78.0
G.add_edge("strongyloides unspecified", "level_4", weight=0.55)  # B78.9
G.add_edge("strongyloidiasis", "level_4", weight=0.55)  # B78
G.add_edge("subacute cutaneous lupus SCLE", "level_4", weight=0.55)  # L93.1
G.add_edge("subacute thyroiditis tender", "level_4", weight=0.55)  # E06.1
G.add_edge("subclinical iodine deficiency hypothyroidism", "level_4", weight=0.55)  # E02
G.add_edge("subconjunctival hemorrhage", "level_4", weight=0.55)  # H11.3
G.add_edge("substance-induced psychosis", "level_4", weight=0.55)  # F19.959
G.add_edge("sudden hearing loss with vertigo Lermoyez", "level_4", weight=0.55)  # H91.2
G.add_edge("sudden sensorineural hearing loss", "level_4", weight=0.55)  # H91.2
G.add_edge("sunburn first degree", "level_4", weight=0.55)  # L55.0
G.add_edge("sunburn second degree blistering", "level_4", weight=0.55)  # L55.1
G.add_edge("superior canal dehiscence Lucas-Critchley", "level_4", weight=0.55)  # H83.09
G.add_edge("sympathetic ophthalmia", "level_4", weight=0.55)  # H44.131
G.add_edge("sympathetic uveitis", "level_4", weight=0.55)  # H44.131
G.add_edge("synthetic cannabinoid psychosis", "level_4", weight=0.55)  # F12.959
G.add_edge("taeniasis", "level_4", weight=0.55)  # B68
G.add_edge("taeniasis saginata beef tapeworm", "level_4", weight=0.55)  # B68.1
G.add_edge("taeniasis solium pork tapeworm", "level_4", weight=0.55)  # B68.0
G.add_edge("taeniasis unspecified", "level_4", weight=0.55)  # B68.9
G.add_edge("tanapox yabapox", "level_4", weight=0.55)  # B08.71
G.add_edge("telogen effluvium", "level_4", weight=0.55)  # L66.1
G.add_edge("tension-type headache chronic", "level_4", weight=0.55)  # G44.229
G.add_edge("third nerve palsy complete", "level_4", weight=0.55)  # H49.0
G.add_edge("tilted disc syndrome", "level_4", weight=0.55)  # H47.09
G.add_edge("tinea barbae barbers itch", "level_4", weight=0.55)  # B35.0
G.add_edge("tinea capitis", "level_4", weight=0.55)  # B35.0
G.add_edge("tinea capitis scalp", "level_4", weight=0.55)  # B35.0
G.add_edge("tinea corporis", "level_4", weight=0.55)  # B35.4
G.add_edge("tinea corporis trunk", "level_4", weight=0.55)  # B35.4
G.add_edge("tinea cruris", "level_4", weight=0.55)  # B35.6
G.add_edge("tinea cruris groin", "level_4", weight=0.55)  # B35.6
G.add_edge("tinea faciei face", "level_4", weight=0.55)  # B35.8
G.add_edge("tinea manuum", "level_4", weight=0.55)  # B35.2
G.add_edge("tinea manuum hand", "level_4", weight=0.55)  # B35.2
G.add_edge("tinea pedis athletes foot", "level_4", weight=0.55)  # B35.3
G.add_edge("tinea pedis foot", "level_4", weight=0.55)  # B35.3
G.add_edge("tinea unguium nail", "level_4", weight=0.55)  # B35.1
G.add_edge("tinea unguium onychomycosis", "level_4", weight=0.55)  # B35.1
G.add_edge("tinea unspecified", "level_4", weight=0.55)  # B35.9
G.add_edge("tinnitus", "level_4", weight=0.55)  # H93.1
G.add_edge("tophaceous gout", "level_4", weight=0.55)  # M10.00
G.add_edge("toxic single thyroid nodule", "level_4", weight=0.55)  # E05.1
G.add_edge("toxocariasis", "level_4", weight=0.55)  # B83.0
G.add_edge("toxocariasis visceral larva migrans", "level_4", weight=0.55)  # B83.0
G.add_edge("toxoplasma hepatitis", "level_4", weight=0.55)  # B58.1
G.add_edge("toxoplasma ocular", "level_4", weight=0.55)  # B58.00
G.add_edge("toxoplasma retinochoroiditis", "level_4", weight=0.55)  # B58.01
G.add_edge("toxoplasmosis cerebral", "level_4", weight=0.55)  # B58.2
G.add_edge("toxoplasmosis hepatitis", "level_4", weight=0.55)  # B58.1
G.add_edge("toxoplasmosis ocular", "level_4", weight=0.55)  # B58.0
G.add_edge("toxoplasmosis other specified", "level_4", weight=0.55)  # B58.89
G.add_edge("toxoplasmosis pneumonitis", "level_4", weight=0.55)  # B58.3
G.add_edge("toxoplasmosis unspecified", "level_4", weight=0.55)  # B58.9
G.add_edge("tracheobronchial TB airway", "level_4", weight=0.55)  # A15.5
G.add_edge("tracheobronchitis acute", "level_4", weight=0.55)  # J06.9
G.add_edge("traction alopecia", "level_4", weight=0.55)  # L66.3
G.add_edge("tractional retinal detachment", "level_4", weight=0.55)  # H33.4
G.add_edge("transient neonatal pustulosis", "level_4", weight=0.55)  # L08.0
G.add_edge("treatment resistant depression TRD", "level_4", weight=0.55)  # F32.9
G.add_edge("treatment resistant schizophrenia TRS", "level_4", weight=0.55)  # F20.9
G.add_edge("trichinosis", "level_4", weight=0.55)  # B75
G.add_edge("trichinosis intestinal acute", "level_4", weight=0.55)  # B75
G.add_edge("trichinosis muscle periorbital", "level_4", weight=0.55)  # B75
G.add_edge("trichotillomania", "level_4", weight=0.55)  # F63.3
G.add_edge("trichotillomania hair pulling OCD", "level_4", weight=0.55)  # F63.3
G.add_edge("trichuriasis whipworm", "level_4", weight=0.55)  # B79
G.add_edge("tuberculosis confirmed by sputum culture", "level_4", weight=0.55)  # A15.0
G.add_edge("tuberculosis of bronchus", "level_4", weight=0.55)  # A15.5
G.add_edge("tuberculosis of intrathoracic lymph nodes", "level_4", weight=0.55)  # A15.4
G.add_edge("tuberculosis of larynx trachea bronchus", "level_4", weight=0.55)  # A15.5
G.add_edge("tuberculosis of lung", "level_4", weight=0.55)  # A15.0
G.add_edge("tuberculosis pleura", "level_4", weight=0.55)  # A15.6
G.add_edge("tumid lupus", "level_4", weight=0.55)  # L93.2
G.add_edge("tungiasis", "level_4", weight=0.55)  # B88.1
G.add_edge("tungiasis jigger flea", "level_4", weight=0.55)  # B88.1
G.add_edge("tympanic membrane perforation", "level_4", weight=0.55)  # H72.9
G.add_edge("tympanosclerosis", "level_4", weight=0.55)  # H74.0
G.add_edge("type 1 diabetes CKD stage 1", "level_4", weight=0.55)  # E10.21
G.add_edge("type 1 diabetes CKD stage 2", "level_4", weight=0.55)  # E10.22
G.add_edge("type 1 diabetes CKD stage 3", "level_4", weight=0.55)  # E10.22
G.add_edge("type 1 diabetes CKD stage 4", "level_4", weight=0.55)  # E10.22
G.add_edge("type 1 diabetes CKD stage 5", "level_4", weight=0.55)  # E10.22
G.add_edge("type 1 diabetes Charcot joint", "level_4", weight=0.55)  # E10.610
G.add_edge("type 1 diabetes foot ulcer neuropathic", "level_4", weight=0.55)  # E10.621
G.add_edge("type 1 diabetes hyper unspecified", "level_4", weight=0.55)  # E10.65
G.add_edge("type 1 diabetes hyperosmolar", "level_4", weight=0.55)  # E10.01
G.add_edge("type 1 diabetes hypoglycemia coma", "level_4", weight=0.55)  # E10.641
G.add_edge("type 1 diabetes hypoglycemia unconscious", "level_4", weight=0.55)  # E10.641
G.add_edge("type 1 diabetes mild nonproliferative retinopathy", "level_4", weight=0.55)  # E10.321
G.add_edge("type 1 diabetes moderate nonproliferative retinopathy", "level_4", weight=0.55)  # E10.331
G.add_edge("type 1 diabetes oral complication", "level_4", weight=0.55)  # E10.638
G.add_edge("type 1 diabetes peripheral angiopathy", "level_4", weight=0.55)  # E10.51
G.add_edge("type 1 diabetes proliferative retinopathy", "level_4", weight=0.55)  # E10.351
G.add_edge("type 1 diabetes severe nonproliferative retinopathy", "level_4", weight=0.55)  # E10.341
G.add_edge("type 1 diabetes skin complication", "level_4", weight=0.55)  # E10.628
G.add_edge("type 1 diabetes skin ulcer", "level_4", weight=0.55)  # E10.622
G.add_edge("type 1 diabetes with hypoglycemia", "level_4", weight=0.55)  # E10.641
G.add_edge("type 1 diabetes with ketoacidosis", "level_4", weight=0.55)  # E10.1
G.add_edge("type 1 diabetes with nephropathy", "level_4", weight=0.55)  # E10.21
G.add_edge("type 1 diabetes with neuropathy", "level_4", weight=0.55)  # E10.40
G.add_edge("type 1 diabetes with retinopathy", "level_4", weight=0.55)  # E10.31
G.add_edge("type 1 diabetes without complications", "level_4", weight=0.55)  # E10.9
G.add_edge("type 2 diabetes CKD stage 1", "level_4", weight=0.55)  # E11.21
G.add_edge("type 2 diabetes CKD stage 2", "level_4", weight=0.55)  # E11.22
G.add_edge("type 2 diabetes CKD stage 3a", "level_4", weight=0.55)  # E11.2231
G.add_edge("type 2 diabetes CKD stage 3b", "level_4", weight=0.55)  # E11.2232
G.add_edge("type 2 diabetes CKD stage 4", "level_4", weight=0.55)  # E11.2241
G.add_edge("type 2 diabetes CKD stage 5", "level_4", weight=0.55)  # E11.2251
G.add_edge("type 2 diabetes PDR", "level_4", weight=0.55)  # E11.351
G.add_edge("type 2 diabetes amputation foot", "level_4", weight=0.55)  # E11.621
G.add_edge("type 2 diabetes chronic limb ischemia", "level_4", weight=0.55)  # E11.52
G.add_edge("type 2 diabetes gastroparesis", "level_4", weight=0.55)  # E11.43
G.add_edge("type 2 diabetes in remission", "level_4", weight=0.55)  # E11.3X9
G.add_edge("type 2 diabetes macular edema bilateral", "level_4", weight=0.55)  # E11.311
G.add_edge("type 2 diabetes mild NPDR", "level_4", weight=0.55)  # E11.321
G.add_edge("type 2 diabetes moderate NPDR", "level_4", weight=0.55)  # E11.331
G.add_edge("type 2 diabetes mononeuropathy", "level_4", weight=0.55)  # E11.41
G.add_edge("type 2 diabetes no retinopathy", "level_4", weight=0.55)  # E11.319
G.add_edge("type 2 diabetes polyneuropathy", "level_4", weight=0.55)  # E11.40
G.add_edge("type 2 diabetes radiculopathy", "level_4", weight=0.55)  # E11.43
G.add_edge("type 2 diabetes severe NPDR", "level_4", weight=0.55)  # E11.341
G.add_edge("type 2 diabetes stable PDR", "level_4", weight=0.55)  # E11.355
G.add_edge("type 2 diabetes traction retinal detachment", "level_4", weight=0.55)  # E11.354
G.add_edge("type 2 diabetes vitreous hemorrhage", "level_4", weight=0.55)  # E11.311
G.add_edge("type 2 diabetes with CKD stage 3", "level_4", weight=0.55)  # E11.22
G.add_edge("type 2 diabetes with autonomic neuropathy", "level_4", weight=0.55)  # E11.43
G.add_edge("type 2 diabetes with diabetic foot", "level_4", weight=0.55)  # E11.621
G.add_edge("type 2 diabetes with hyperglycemia", "level_4", weight=0.55)  # E11.65
G.add_edge("type 2 diabetes with hypoglycemia", "level_4", weight=0.55)  # E11.641
G.add_edge("type 2 diabetes with ketoacidosis", "level_4", weight=0.55)  # E11.1
G.add_edge("type 2 diabetes with macular edema", "level_4", weight=0.55)  # E11.311
G.add_edge("type 2 diabetes without complications", "level_4", weight=0.55)  # E11.9
G.add_edge("ultra high risk psychosis UHR", "level_4", weight=0.55)  # F23
G.add_edge("unspecified viral hepatitis coma", "level_4", weight=0.55)  # B19.0
G.add_edge("unspecified viral hepatitis no coma", "level_4", weight=0.55)  # B19.9
G.add_edge("unspecified viral hepatitis with coma", "level_4", weight=0.55)  # B19.0
G.add_edge("urethritis non-gonococcal", "level_4", weight=0.55)  # N34.1
G.add_edge("urogenital schistosomiasis hematuria", "level_4", weight=0.55)  # B65.0
G.add_edge("urticaria", "level_4", weight=0.55)  # L50.9
G.add_edge("urticaria acute", "level_4", weight=0.55)  # L50.0
G.add_edge("urticaria vasculitis hypocomplementemic", "level_4", weight=0.55)  # L95.0
G.add_edge("usher syndrome retinitis deafness", "level_4", weight=0.55)  # H90.3
G.add_edge("vaginismus", "level_4", weight=0.55)  # F52.5
G.add_edge("vaginitis bacterial", "level_4", weight=0.55)  # N76.0
G.add_edge("vaginitis trichomonal", "level_4", weight=0.55)  # A59.01
G.add_edge("varicella complications other", "level_4", weight=0.55)  # B01.89
G.add_edge("varicella encephalomyelitis", "level_4", weight=0.55)  # B01.12
G.add_edge("varicella meningitis", "level_4", weight=0.55)  # B01.0
G.add_edge("varicella without complication", "level_4", weight=0.55)  # B01.9
G.add_edge("vasculitis giant cell arteritis", "level_4", weight=0.55)  # M31.6
G.add_edge("vernal keratoconjunctivitis", "level_4", weight=0.55)  # H10.1
G.add_edge("vertebral osteomyelitis", "level_4", weight=0.55)  # M46.2
G.add_edge("vestibular neuritis", "level_4", weight=0.55)  # H81.2
G.add_edge("vestibular neuritis acute", "level_4", weight=0.55)  # H81.21
G.add_edge("viral arthritis", "level_4", weight=0.55)  # M02.9
G.add_edge("viral conjunctivitis", "level_4", weight=0.55)  # H10.3
G.add_edge("viral hepatitis NEC B25-B34", "level_4", weight=0.55)  # B34.9
G.add_edge("viral infection with skin rash unspecified", "level_4", weight=0.55)  # B09
G.add_edge("visual field defect", "level_4", weight=0.55)  # H53.4
G.add_edge("vitiligo", "level_4", weight=0.55)  # L80
G.add_edge("vitreomacular traction VMT", "level_4", weight=0.55)  # H43.82
G.add_edge("vitreous hemorrhage", "level_4", weight=0.55)  # H43.1
G.add_edge("vitreous hemorrhage spontaneous", "level_4", weight=0.55)  # H43.10
G.add_edge("vivax malaria other complications", "level_4", weight=0.55)  # B51.8
G.add_edge("vivax malaria unspecified", "level_4", weight=0.55)  # B51.9
G.add_edge("vivax malaria with rupture spleen", "level_4", weight=0.55)  # B51.0
G.add_edge("vulvodynia", "level_4", weight=0.55)  # N94.819
G.add_edge("vulvovaginitis candidal", "level_4", weight=0.55)  # B37.3
G.add_edge("wet AMD type 1 neovascularization", "level_4", weight=0.55)  # H35.32
G.add_edge("whipworm intestinal", "level_4", weight=0.55)  # B79
G.add_edge("zinc deficiency acrodermatitis", "level_4", weight=0.55)  # E60
G.add_edge("zoster auricularis", "level_4", weight=0.55)  # B02.21
G.add_edge("zoster conjunctivitis", "level_4", weight=0.55)  # B02.31
G.add_edge("zoster cranial nerve involvement", "level_4", weight=0.55)  # B02.21
G.add_edge("zoster iridocyclitis", "level_4", weight=0.55)  # B02.32
G.add_edge("zoster keratitis", "level_4", weight=0.55)  # B02.33
G.add_edge("zoster meningitis", "level_4", weight=0.55)  # B02.1
G.add_edge("zoster meningitis only", "level_4", weight=0.55)  # B02.1
G.add_edge("zoster myelitis", "level_4", weight=0.55)  # B02.24
G.add_edge("zoster ophthalmicus", "level_4", weight=0.55)  # B02.30
G.add_edge("zoster opthalmicus", "level_4", weight=0.55)  # B02.30
G.add_edge("zoster other complications", "level_4", weight=0.55)  # B02.8
G.add_edge("zoster oticus Ramsay Hunt", "level_4", weight=0.55)  # B02.21
G.add_edge("zoster polyneuropathy", "level_4", weight=0.55)  # B02.23
G.add_edge("zoster without complication", "level_4", weight=0.55)  # B02.9
G.add_edge("zygomycosis pulmonary", "level_4", weight=0.55)  # B46.0

# --- level_5: NON-URGENT (weight=0.4) ---

G.add_edge("Anogenital warts HPV", "level_5", weight=0.4)  # A63.0
G.add_edge("HIV status positive", "level_5", weight=0.4)  # Z21
G.add_edge("Lichen aureus hemosiderotic", "level_5", weight=0.4)  # L81.7
G.add_edge("Lynch syndrome hereditary colorectal", "level_5", weight=0.4)  # Z15.09
G.add_edge("Molluscum contagiosum genital", "level_5", weight=0.4)  # A63.0
G.add_edge("Norwegian crusted scabies", "level_5", weight=0.4)  # B86
G.add_edge("Phthirus pubis pubic lice crabs", "level_5", weight=0.4)  # B85.3
G.add_edge("Pigmented purpuric dermatosis Schamberg", "level_5", weight=0.4)  # L81.7
G.add_edge("Warthin tumor parotid", "level_5", weight=0.4)  # D11.0
G.add_edge("acne conglobata", "level_5", weight=0.4)  # L70.1
G.add_edge("acne vulgaris", "level_5", weight=0.4)  # L70.0
G.add_edge("acute nasopharyngitis common cold", "level_5", weight=0.4)  # J00
G.add_edge("alcohol use", "level_5", weight=0.4)  # Z72.1
G.add_edge("allergy to penicillin", "level_5", weight=0.4)  # Z88.0
G.add_edge("allergy to sulfonamides", "level_5", weight=0.4)  # Z88.2
G.add_edge("asthma mild intermittent", "level_5", weight=0.4)  # J45.20
G.add_edge("benign salivary gland mixed tumor pleomorphic adenoma", "level_5", weight=0.4)  # D11.0
G.add_edge("black piedra hair", "level_5", weight=0.4)  # B36.3
G.add_edge("burnout", "level_5", weight=0.4)  # Z73.0
G.add_edge("chalazion", "level_5", weight=0.4)  # H00.1
G.add_edge("current smoker", "level_5", weight=0.4)  # Z72.0
G.add_edge("de Quervain tenosynovitis", "level_5", weight=0.4)  # M65.4
G.add_edge("dermatofibroma benign skin", "level_5", weight=0.4)  # D23.9
G.add_edge("do not resuscitate order", "level_5", weight=0.4)  # Z66
G.add_edge("ectropion", "level_5", weight=0.4)  # H02.1
G.add_edge("ectropion cicatricial", "level_5", weight=0.4)  # H02.10
G.add_edge("entropion", "level_5", weight=0.4)  # H02.0
G.add_edge("entropion spastic", "level_5", weight=0.4)  # H02.001
G.add_edge("epidermal inclusion cyst benign", "level_5", weight=0.4)  # D23.9
G.add_edge("exotropia intermittent", "level_5", weight=0.4)  # H50.31
G.add_edge("family history coronary artery disease", "level_5", weight=0.4)  # Z82.49
G.add_edge("family history diabetes", "level_5", weight=0.4)  # Z83.3
G.add_edge("family history malignant neoplasm", "level_5", weight=0.4)  # Z80.9
G.add_edge("floppy eyelid syndrome", "level_5", weight=0.4)  # H02.89
G.add_edge("geographic tongue", "level_5", weight=0.4)  # K14.1
G.add_edge("granuloma annulare generalized", "level_5", weight=0.4)  # L92.0
G.add_edge("granuloma faciale", "level_5", weight=0.4)  # L92.2
G.add_edge("health examination adult", "level_5", weight=0.4)  # Z00.00
G.add_edge("history of smoking", "level_5", weight=0.4)  # Z87.891
G.add_edge("homeless", "level_5", weight=0.4)  # Z59.0
G.add_edge("hypertrophic scar", "level_5", weight=0.4)  # L91.0
G.add_edge("ichthyosis vulgaris", "level_5", weight=0.4)  # L85.0
G.add_edge("immunocompromised status", "level_5", weight=0.4)  # Z87.39
G.add_edge("inadequate food", "level_5", weight=0.4)  # Z59.4
G.add_edge("keloid", "level_5", weight=0.4)  # L91.0
G.add_edge("lagophthalmos", "level_5", weight=0.4)  # H02.2
G.add_edge("latent yaws", "level_5", weight=0.4)  # A66.8
G.add_edge("malingering", "level_5", weight=0.4)  # Z76.5
G.add_edge("melasma", "level_5", weight=0.4)  # L81.1
G.add_edge("molluscum contagiosum", "level_5", weight=0.4)  # B08.1
G.add_edge("mucoepidermoid tumor salivary benign", "level_5", weight=0.4)  # D11.9
G.add_edge("nail disorder psoriasis", "level_5", weight=0.4)  # L60.3
G.add_edge("necrobiosis lipoidica diabeticorum", "level_5", weight=0.4)  # L92.1
G.add_edge("neurosyphilis asymptomatic", "level_5", weight=0.4)  # A52.2
G.add_edge("occupational exposure", "level_5", weight=0.4)  # Z57.9
G.add_edge("onycholysis", "level_5", weight=0.4)  # L60.1
G.add_edge("palliative care", "level_5", weight=0.4)  # Z51.5
G.add_edge("palmoplantar keratoderma punctate", "level_5", weight=0.4)  # L85.2
G.add_edge("pediculosis capitis head lice", "level_5", weight=0.4)  # B85.0
G.add_edge("pediculosis capitis head lice only", "level_5", weight=0.4)  # B85.0
G.add_edge("pediculosis corporis body lice", "level_5", weight=0.4)  # B85.1
G.add_edge("pediculosis mixed", "level_5", weight=0.4)  # B85.4
G.add_edge("pediculosis pubis", "level_5", weight=0.4)  # B85.3
G.add_edge("pediculosis unspecified", "level_5", weight=0.4)  # B85.9
G.add_edge("persistent pupillary membrane", "level_5", weight=0.4)  # Q13.89
G.add_edge("personal history of MI", "level_5", weight=0.4)  # Z86.19
G.add_edge("personal history of cancer", "level_5", weight=0.4)  # Z85.9
G.add_edge("personal history of stroke", "level_5", weight=0.4)  # Z86.73
G.add_edge("piedra white hair", "level_5", weight=0.4)  # B36.2
G.add_edge("pilar cyst trichilemmal", "level_5", weight=0.4)  # D23.9
G.add_edge("pityriasis versicolor", "level_5", weight=0.4)  # B36.0
G.add_edge("post-inflammatory hyperpigmentation", "level_5", weight=0.4)  # L81.0
G.add_edge("ptosis eyelid", "level_5", weight=0.4)  # H02.4
G.add_edge("ptosis mechanical", "level_5", weight=0.4)  # H02.41
G.add_edge("ptosis myogenic", "level_5", weight=0.4)  # H02.41
G.add_edge("rhinophyma", "level_5", weight=0.4)  # L71.1
G.add_edge("scabies", "level_5", weight=0.4)  # B86
G.add_edge("screening colonoscopy", "level_5", weight=0.4)  # Z12.11
G.add_edge("skin seborrheic keratosis benign", "level_5", weight=0.4)  # D23.9
G.add_edge("social isolation", "level_5", weight=0.4)  # Z60.2
G.add_edge("solid organ transplant status", "level_5", weight=0.4)  # Z94.0
G.add_edge("sporadic hyperparathyroidism asymptomatic", "level_5", weight=0.4)  # E21.0
G.add_edge("superficial mycosis other", "level_5", weight=0.4)  # B36.8
G.add_edge("superficial mycosis unspecified", "level_5", weight=0.4)  # B36.9
G.add_edge("tendinous xanthoma hypercholesterolemia", "level_5", weight=0.4)  # E78.0
G.add_edge("tension-type headache episodic", "level_5", weight=0.4)  # G44.209
G.add_edge("tinea nigra", "level_5", weight=0.4)  # B36.1
G.add_edge("tinea versicolor", "level_5", weight=0.4)  # B36.0
G.add_edge("trichiasis", "level_5", weight=0.4)  # H02.05
G.add_edge("trigger finger stenosing tenosynovitis", "level_5", weight=0.4)  # M65.3
G.add_edge("viral warts", "level_5", weight=0.4)  # B07
G.add_edge("xanthelasma eyelid", "level_5", weight=0.4)  # H02.60


# ============================================================
# SECTION 3: v2 ADDITIONS — 131 new diseases
# ============================================================

# --- NEW SYMPTOM → DISEASE EDGES ---

G.add_edge("painless skin ulcer undermined edges tropics", "buruli ulcer Mycobacterium ulcerans", weight=0.9)
G.add_edge("M ulcerans indolent ulcer Africa", "buruli ulcer Mycobacterium ulcerans", weight=0.75)
G.add_edge("warty verrucous skin lesion fungal tropics", "chromoblastomycosis verrucous nodule", weight=0.9)
G.add_edge("chromoblastomycosis cauliflower lesion", "chromoblastomycosis verrucous nodule", weight=0.75)
G.add_edge("keloid-like nodules dolphin fisherman Lacazia", "lobomycosis Jorge Lobo", weight=0.9)
G.add_edge("lobomycosis South America", "lobomycosis Jorge Lobo", weight=0.75)
G.add_edge("nasal polyp bleeding India Sri Lanka Rhinosporidium", "rhinosporidiosis Seeberi", weight=0.9)
G.add_edge("nasopharyngeal polyp endemic", "rhinosporidiosis Seeberi", weight=0.75)
G.add_edge("subcutaneous swelling Africa Basidiobolus", "entomophthoromycosis basidiobolus", weight=0.9)
G.add_edge("tropical subcutaneous zygomycosis", "entomophthoromycosis basidiobolus", weight=0.75)
G.add_edge("Trypanosoma cruzi mother newborn vertical", "Chagas disease congenital neonatal", weight=0.9)
G.add_edge("neonatal Chagas congenital transmission", "Chagas disease congenital neonatal", weight=0.75)
G.add_edge("fever splenomegaly weight loss Leishmania donovani kala-azar", "visceral leishmaniasis Kala-azar", weight=0.9)
G.add_edge("pancytopenia leishmaniasis visceral", "visceral leishmaniasis Kala-azar", weight=0.75)
G.add_edge("multiple eschars lymphadenopathy Africa Rickettsia africae", "African tick bite fever Rickettsia africae", weight=0.9)
G.add_edge("tick bite fever sub-Saharan", "African tick bite fever Rickettsia africae", weight=0.75)
G.add_edge("painless black eschar with fever rash mite Asia", "scrub typhus with eschar", weight=0.9)
G.add_edge("tsutsugamushi eschar lymphadenopathy", "scrub typhus with eschar", weight=0.75)
G.add_edge("gangrenous stomatitis malnourished child Africa", "noma cancrum oris", weight=0.9)
G.add_edge("necrotizing orofacial gangrene poverty", "noma cancrum oris", weight=0.75)
G.add_edge("progressive myopia irregular astigmatism after laser eye surgery", "corneal ectasia post-LASIK", weight=0.9)
G.add_edge("post-refractive ectasia", "corneal ectasia post-LASIK", weight=0.75)
G.add_edge("peripheral corneal thinning superior painless vascularization", "Terrien marginal degeneration", weight=0.9)
G.add_edge("Terrien marginal corneal", "Terrien marginal degeneration", weight=0.75)
G.add_edge("painful peripheral corneal ulcer creeping edge autoimmune", "Mooren ulcer idiopathic corneal", weight=0.9)
G.add_edge("Mooren ulcer bilateral", "Mooren ulcer idiopathic corneal", weight=0.75)
G.add_edge("deep stromal vascularization ghost vessels salmon patch syphilis", "interstitial keratitis syphilitic", weight=0.9)
G.add_edge("congenital syphilis cornea", "interstitial keratitis syphilitic", weight=0.75)
G.add_edge("unilateral blue-grey episcleral pigmentation Ota melanocytosis", "ocular melanocytosis Ota nevus", weight=0.9)
G.add_edge("nevus of Ota glaucoma risk", "ocular melanocytosis Ota nevus", weight=0.75)
G.add_edge("stationary night blindness white dots fundus RDH5", "fundus albipunctatus stationary night blindness", weight=0.9)
G.add_edge("fundus albipunctatus congenital", "fundus albipunctatus stationary night blindness", weight=0.75)
G.add_edge("glistening intraretinal crystals corneal CYP4V2 progressive", "Bietti crystalline dystrophy", weight=0.9)
G.add_edge("Bietti crystalline corneoretinal", "Bietti crystalline dystrophy", weight=0.75)
G.add_edge("NR2E3 nyctalopia retinoschisis goldmann-favre vitreous degeneration", "enhanced S-cone syndrome Goldmann-Favre", weight=0.9)
G.add_edge("enhanced S-cone NR2E3", "enhanced S-cone syndrome Goldmann-Favre", weight=0.75)
G.add_edge("photoreceptor antibodies visual loss ERG abnormal no cancer", "autoimmune retinopathy non-paraneoplastic", weight=0.9)
G.add_edge("non-paraneoplastic AIR", "autoimmune retinopathy non-paraneoplastic", weight=0.75)
G.add_edge("rapid visual loss recoverin antibody small cell lung cancer", "cancer associated retinopathy CAR", weight=0.9)
G.add_edge("paraneoplastic retinopathy CAR", "cancer associated retinopathy CAR", weight=0.75)
G.add_edge("shimmering photopsia bipolar cell antibody metastatic melanoma", "melanoma-associated retinopathy MAR", weight=0.9)
G.add_edge("MAR paraneoplastic retinopathy", "melanoma-associated retinopathy MAR", weight=0.75)
G.add_edge("work-related wheeze worse workday better holiday TDI MDI", "occupational asthma isocyanate TDI", weight=0.9)
G.add_edge("isocyanate occupational sensitization", "occupational asthma isocyanate TDI", weight=0.75)
G.add_edge("cobalt tungsten carbide giant cell interstitial pneumonitis", "hard metal lung disease cobalt", weight=0.9)
G.add_edge("hard metal lung cobalt", "hard metal lung disease cobalt", weight=0.75)
G.add_edge("nylon flock inhalation interstitial pneumonitis peribronchiolar", "flock workers lung nylon", weight=0.9)
G.add_edge("flock worker lung disease", "flock workers lung nylon", weight=0.75)
G.add_edge("Monday morning fever welding zinc oxide shivering myalgia", "metal fume fever zinc oxide", weight=0.9)
G.add_edge("smelters shakes Monday disease", "metal fume fever zinc oxide", weight=0.75)
G.add_edge("Teflon heated fumes fever dyspnea non-cardiogenic pulmonary edema", "polymer fume fever PTFE", weight=0.9)
G.add_edge("PTFE fume fever", "polymer fume fever PTFE", weight=0.75)
G.add_edge("nitrogen dioxide silo farmer pulmonary edema bronchiolitis obliterans", "silo filler disease NO2", weight=0.9)
G.add_edge("silo gas nitrogen dioxide", "silo filler disease NO2", weight=0.75)
G.add_edge("immediate IgE latex allergy healthcare worker anaphylaxis risk", "occupational contact urticaria latex", weight=0.9)
G.add_edge("latex rubber occupational urticaria", "occupational contact urticaria latex", weight=0.75)
G.add_edge("hand-arm vibration syndrome blanching fingers chainsaw drills", "vibration white finger hand-arm", weight=0.9)
G.add_edge("HAVS vibration induced Raynaud", "vibration white finger hand-arm", weight=0.75)
G.add_edge("neurological symptoms after dive ascent spinal cord bends type 2", "decompression illness type 2 CNS", weight=0.9)
G.add_edge("serious DCI spinal bends", "decompression illness type 2 CNS", weight=0.75)
G.add_edge("retinal hemorrhage high altitude >5000m trekker", "altitude retinal hemorrhage", weight=0.9)
G.add_edge("altitude induced retinal bleed", "altitude retinal hemorrhage", weight=0.75)
G.add_edge("core temperature >40C exercise hot dry skin altered consciousness", "exertional heat stroke", weight=0.9)
G.add_edge("exercise-induced hyperthermia core >40", "exertional heat stroke", weight=0.75)
G.add_edge("low sodium overdrinking endurance marathon hyponatremia", "exercise-associated hyponatremia EAH", weight=0.9)
G.add_edge("EAH dilutional hyponatremia exercise", "exercise-associated hyponatremia EAH", weight=0.75)
G.add_edge("tibial stress fracture military athlete insidious shin pain", "stress fracture tibia march", weight=0.9)
G.add_edge("march fracture tibial overuse", "stress fracture tibia march", weight=0.75)
G.add_edge("femoral neck stress fracture high risk complete displacement risk", "stress fracture femoral neck high risk", weight=0.9)
G.add_edge("tension-side stress fracture femur", "stress fracture femoral neck high risk", weight=0.75)
G.add_edge("sport concussion headache cognitive slowness SCAT protocol", "concussion sport related SCAT", weight=0.9)
G.add_edge("mild TBI sport return to play", "concussion sport related SCAT", weight=0.75)
G.add_edge("overhead athlete rotator cuff tendinopathy impingement swimmer", "swimmer shoulder supraspinatus overuse", weight=0.9)
G.add_edge("swimmer shoulder impingement tendinopathy", "swimmer shoulder supraspinatus overuse", weight=0.75)
G.add_edge("medial elbow pain child pitcher throwing medial epicondyle apophysitis", "little leaguer elbow medial apophysitis", weight=0.9)
G.add_edge("little leaguer elbow youth pitcher", "little leaguer elbow medial apophysitis", weight=0.75)
G.add_edge("lateral knee pain runner IT band Noble compression test", "iliotibial band syndrome runner knee", weight=0.9)
G.add_edge("iliotibial band friction syndrome", "iliotibial band syndrome runner knee", weight=0.75)
G.add_edge("inferior patellar pole pain volleyball basketball jumper", "patellar tendinopathy jumper knee", weight=0.9)
G.add_edge("jumper knee patellar tendinopathy", "patellar tendinopathy jumper knee", weight=0.75)
G.add_edge("low energy availability stress fracture amenorrhea female athlete triad", "female athlete triad RED-S", weight=0.9)
G.add_edge("RED-S relative energy deficiency sport", "female athlete triad RED-S", weight=0.75)
G.add_edge("mitochondrial encephalomyopathy lactic acidosis stroke-like episodes", "MELAS syndrome mitochondrial", weight=0.9)
G.add_edge("MELAS m.3243A>G maternal", "MELAS syndrome mitochondrial", weight=0.75)
G.add_edge("myoclonic epilepsy ragged red fibers mitochondrial MERRF m.8344A>G", "MERRF syndrome myoclonic epilepsy", weight=0.9)
G.add_edge("MERRF myoclonus ataxia", "MERRF syndrome myoclonic epilepsy", weight=0.75)
G.add_edge("subacute necrotizing encephalomyelopathy infant mitochondrial basal ganglia", "Leigh syndrome subacute necrotizing", weight=0.9)
G.add_edge("Leigh disease infantile", "Leigh syndrome subacute necrotizing", weight=0.75)
G.add_edge("POLG polymerase gamma neuropathy ataxia parkinsonism liver", "POLG mitochondrial spinocerebellar ataxia", weight=0.9)
G.add_edge("POLG1 Alpers Huttenlocher", "POLG mitochondrial spinocerebellar ataxia", weight=0.75)
G.add_edge("diabetes insipidus diabetes mellitus optic atrophy deafness WFS1", "Wolfram syndrome DIDMOAD", weight=0.9)
G.add_edge("DIDMOAD Wolfram WFS1", "Wolfram syndrome DIDMOAD", weight=0.75)
G.add_edge("ALMS1 rod-cone dystrophy obesity hearing loss cardiomyopathy diabetes", "Alstrom syndrome ALMS1", weight=0.9)
G.add_edge("Alstrom ALMS1 multisystem", "Alstrom syndrome ALMS1", weight=0.75)
G.add_edge("molar tooth sign MRI hyperpnea nystagmus cerebellar aplasia JBTS", "Joubert syndrome JBTS cerebellar", weight=0.9)
G.add_edge("Joubert molar tooth MRI", "Joubert syndrome JBTS cerebellar", weight=0.75)
G.add_edge("occipital encephalocele polydactyly polycystic kidneys lethal ciliopathy", "Meckel-Gruber syndrome MKS lethal", weight=0.9)
G.add_edge("Meckel Gruber lethal MKS", "Meckel-Gruber syndrome MKS lethal", weight=0.75)
G.add_edge("rod-cone dystrophy obesity polydactyly learning difficulty renal BBS", "Bardet-Biedl syndrome BBS ciliopathy", weight=0.9)
G.add_edge("BBS ciliopathy multiple organs", "Bardet-Biedl syndrome BBS ciliopathy", weight=0.75)
G.add_edge("severe visual impairment birth nystagmus oculodigital sign RPE65 CEP290", "Leber congenital amaurosis LCA", weight=0.9)
G.add_edge("LCA infantile retinal dystrophy", "Leber congenital amaurosis LCA", weight=0.75)
G.add_edge("nephronophthisis retinal dystrophy NPHP5 NPHP6 ciliopathy", "Senior-Loken syndrome nephronophthisis retina", weight=0.9)
G.add_edge("Senior-Loken NPHP retina kidney", "Senior-Loken syndrome nephronophthisis retina", weight=0.75)
G.add_edge("intellectual disability truncal obesity neutropenia characteristic facies VPS13B", "Cohen syndrome VPS13B", weight=0.9)
G.add_edge("Cohen VPS13B facial features", "Cohen syndrome VPS13B", weight=0.75)
G.add_edge("mental retardation adducted thumbs shuffling gait hydrocephalus L1CAM X-linked", "MASA syndrome L1CAM hydrocephalus", weight=0.9)
G.add_edge("MASA L1CAM X-linked", "MASA syndrome L1CAM hydrocephalus", weight=0.75)
G.add_edge("partial CHARGE CHD7 variant coloboma ear anomaly mild", "CHARGE syndrome incomplete forme fruste", weight=0.9)
G.add_edge("incomplete CHARGE syndrome CHD7", "CHARGE syndrome incomplete forme fruste", weight=0.75)
G.add_edge("iris coloboma preauricular tag anal atresia inv dup 22 cat eye", "cat eye syndrome inv dup 22", weight=0.9)
G.add_edge("CES cat eye tetrasomy 22p", "cat eye syndrome inv dup 22", weight=0.75)
G.add_edge("hypothalamic hamartoma gelastic seizures polydactyly GLI3", "Pallister-Hall hypothalamic hamartoma", weight=0.9)
G.add_edge("Pallister-Hall GLI3 hamartoma", "Pallister-Hall hypothalamic hamartoma", weight=0.75)
G.add_edge("regular periodic fever 3-5 weeks aphthous stomatitis pharyngitis adenitis child", "PFAPA periodic fever aphthous stomatitis", weight=0.9)
G.add_edge("PFAPA Marshall syndrome child", "PFAPA periodic fever aphthous stomatitis", weight=0.75)
G.add_edge("TNFRSF1A prolonged fever periorbit edema migratory rash TRAPS", "TRAPS TNF receptor autoinflammatory", weight=0.9)
G.add_edge("TNF receptor associated periodic syndrome", "TRAPS TNF receptor autoinflammatory", weight=0.75)
G.add_edge("urticaria-like rash sensorineural deafness amyloidosis NLRP3 cryopyrin", "Muckle-Wells syndrome NLRP3", weight=0.9)
G.add_edge("Muckle-Wells CAPS urticaria deafness", "Muckle-Wells syndrome NLRP3", weight=0.75)
G.add_edge("neonatal urticaria meningitis deforming arthropathy NLRP3 CINCA", "NOMID neonatal onset multisystem inflammatory", weight=0.9)
G.add_edge("NOMID CINCA most severe CAPS", "NOMID neonatal onset multisystem inflammatory", weight=0.75)
G.add_edge("neonatal sterile multifocal osteomyelitis periostitis pustulosis IL1RN", "DIRA deficiency IL-1 receptor antagonist", weight=0.9)
G.add_edge("DIRA IL1RA deficiency pustulosis bone", "DIRA deficiency IL-1 receptor antagonist", weight=0.75)
G.add_edge("generalized pustular psoriasis IL36RN deficiency DITRA fever", "DITRA deficiency IL-36 receptor antagonist", weight=0.9)
G.add_edge("IL36RN deficiency pustular psoriasis", "DITRA deficiency IL-36 receptor antagonist", weight=0.75)
G.add_edge("CECR1 ADA2 vasculopathy ischemic stroke livedo reticularis polyarteritis nodosa-like", "adenosine deaminase 2 deficiency DADA2", weight=0.9)
G.add_edge("DADA2 ADA2 deficiency", "adenosine deaminase 2 deficiency DADA2", weight=0.75)
G.add_edge("UBA1 somatic mutation relapsing polychondritis myelodysplasia vacuoles male", "VEXAS syndrome UBA1", weight=0.9)
G.add_edge("VEXAS UBA1 autoinflammatory", "VEXAS syndrome UBA1", weight=0.75)
G.add_edge("TNFAIP3 Behcet-like aphthosis arthritis early onset HA20", "haploinsufficiency A20 HA20", weight=0.9)
G.add_edge("A20 haploinsufficiency autoinflammatory", "haploinsufficiency A20 HA20", weight=0.75)
G.add_edge("bilateral granulomatous uveitis mutton-fat KP iris nodules sarcoidosis", "sarcoid uveitis bilateral granulomatous", weight=0.9)
G.add_edge("sarcoid granulomatous anterior uveitis", "sarcoid uveitis bilateral granulomatous", weight=0.75)
G.add_edge("IgA pemphigus intraepidermal sterile pustules subcorneal", "pemphigus IgA intraepidermal pustular", weight=0.9)
G.add_edge("IgA intraepithelial neutrophilic dermatosis", "pemphigus IgA intraepidermal pustular", weight=0.75)
G.add_edge("scarring mucosal blistering conjunctiva oral esophagus cicatricial pemphigoid", "mucous membrane pemphigoid cicatricial", weight=0.9)
G.add_edge("MMP ocular scarring symblepharon", "mucous membrane pemphigoid cicatricial", weight=0.75)
G.add_edge("severe mucosal erosions bronchiolitis obliterans tumor pemphigus antigens", "paraneoplastic pemphigus PNP", weight=0.9)
G.add_edge("PNP paraneoplastic severe", "paraneoplastic pemphigus PNP", weight=0.75)
G.add_edge("anti-type VII collagen scarring subepidermal blisters trauma-prone", "epidermolysis bullosa acquisita EBA", weight=0.9)
G.add_edge("EBA type VII collagen antibody", "epidermolysis bullosa acquisita EBA", weight=0.75)
G.add_edge("skin fragility blisters dorsa hands face milia hypertrichosis URO-D", "porphyria cutanea tarda PCT", weight=0.9)
G.add_edge("PCT porphyria cutanea tarda hepatic", "porphyria cutanea tarda PCT", weight=0.75)
G.add_edge("severe burning sun exposure FECH ALAS2 erythrocyte protoporphyrin liver", "erythropoietic protoporphyria EPP", weight=0.9)
G.add_edge("EPP phototoxic burning no blisters", "erythropoietic protoporphyria EPP", weight=0.75)
G.add_edge("ALAS2 gain of function protoporphyria burning severe liver risk male", "X-linked dominant protoporphyria XLDPP", weight=0.9)
G.add_edge("XLDPP ALAS2 X-linked dominant", "X-linked dominant protoporphyria XLDPP", weight=0.75)
G.add_edge("congenital hemidysplasia ichthyosiform erythroderma limb defect NSDHL right side", "CHILD syndrome ichthyosis hemidysplasia", weight=0.9)
G.add_edge("CHILD NSDHL X-linked dominant", "CHILD syndrome ichthyosis hemidysplasia", weight=0.75)
G.add_edge("GJB2 connexin 26 gain-of-function keratitis leathery skin deafness", "KID syndrome keratitis ichthyosis deafness", weight=0.9)
G.add_edge("KID syndrome GJB2 keratitis", "KID syndrome keratitis ichthyosis deafness", weight=0.75)
G.add_edge("blistering infancy poikiloderma photosensitivity FERMT1 kindlin-1", "Kindler syndrome FERMT1 poikiloderma", weight=0.9)
G.add_edge("Kindler syndrome FERMT1", "Kindler syndrome FERMT1 poikiloderma", weight=0.75)
G.add_edge("LVAD pump thrombosis stroke GI bleed right heart failure driveline infection", "left ventricular assist device LVAD complications", weight=0.9)
G.add_edge("LVAD complication mechanical heart", "left ventricular assist device LVAD complications", weight=0.75)
G.add_edge("CRT biventricular pacing non-responder LBBB reverse remodeling fail", "cardiac resynchronization CRT non-responder", weight=0.9)
G.add_edge("CRT non-response optimization", "cardiac resynchronization CRT non-responder", weight=0.75)
G.add_edge("implantable cardioverter defibrillator inappropriate shock T-wave oversensing SVT", "ICD inappropriate shock", weight=0.9)
G.add_edge("ICD inappropriate therapy shock", "ICD inappropriate shock", weight=0.75)
G.add_edge("angina normal coronaries microvascular dysfunction women cardiac syndrome X", "microvascular angina cardiac syndrome X", weight=0.9)
G.add_edge("microvascular angina ANOCA", "microvascular angina cardiac syndrome X", weight=0.75)
G.add_edge("young woman SCAD peripartum fibromuscular dysplasia chest pain", "spontaneous coronary artery dissection SCAD", weight=0.9)
G.add_edge("spontaneous coronary dissection SCAD", "spontaneous coronary artery dissection SCAD", weight=0.75)
G.add_edge("eosinophilic infiltration myocardium hypersensitivity drug parasite", "eosinophilic myocarditis hypereosinophilic", weight=0.9)
G.add_edge("eosinophilic heart disease Loeffler", "eosinophilic myocarditis hypereosinophilic", weight=0.75)
G.add_edge("complete heart block young adult sarcoid granuloma ICD required", "cardiac sarcoidosis complete heart block", weight=0.9)
G.add_edge("sarcoid heart complete AV block", "cardiac sarcoidosis complete heart block", weight=0.75)
G.add_edge("chest pain elevated troponin young male after mRNA vaccine myocarditis", "coronavirus vaccine myocarditis", weight=0.9)
G.add_edge("post-vaccine myocarditis mRNA", "coronavirus vaccine myocarditis", weight=0.75)
G.add_edge("apical ballooning emotional physical stress elevated catecholamine octopus pot", "transient left ventricular ballooning Takotsubo", weight=0.9)
G.add_edge("Takotsubo emotional stress cardiomyopathy", "transient left ventricular ballooning Takotsubo", weight=0.75)
G.add_edge("young woman psychosis seizures dysautonomia ovarian teratoma anti-NMDAR", "anti-NMDA receptor encephalitis ovarian teratoma", weight=0.9)
G.add_edge("anti-NMDAR encephalitis psychiatric onset", "anti-NMDA receptor encephalitis ovarian teratoma", weight=0.75)
G.add_edge("febrile illness refractory status epilepticus school-age unknown cause FIRES", "FIRES febrile refractory new onset epilepsy", weight=0.9)
G.add_edge("FIRES severe status unknown", "FIRES febrile refractory new onset epilepsy", weight=0.75)
G.add_edge("cranial neuropathy facial palsy leptomeningeal enhancement sarcoid CNS", "neurosarcoidosis leptomeningeal", weight=0.9)
G.add_edge("neurosarcoidosis cranial nerve", "neurosarcoidosis leptomeningeal", weight=0.75)
G.add_edge("young adult stroke alopecia spondylosis HTRA1 recessive Japanese", "cerebral autosomal recessive arteriopathy CARASIL", weight=0.9)
G.add_edge("CARASIL HTRA1 hereditary stroke", "cerebral autosomal recessive arteriopathy CARASIL", weight=0.75)
G.add_edge("progressive spastic paraparesis neuropathy adult late-onset galactosylceramidase", "Krabbe adult onset late", weight=0.9)
G.add_edge("adult Krabbe GALC late", "Krabbe adult onset late", weight=0.75)
G.add_edge("mitochondrial inner membrane fusion optic atrophy neuropathy cerebellar SLC25A46", "SLC25A46 optic atrophy neuropathy", weight=0.9)
G.add_edge("SLC25A46 optic neuropathy", "SLC25A46 optic atrophy neuropathy", weight=0.75)
G.add_edge("progressive spastic paraplegia intellectual disability cerebellar atrophy KIF1A de novo", "KIF1A associated neurological disorder KAND", weight=0.9)
G.add_edge("KAND KIF1A neurological", "KIF1A associated neurological disorder KAND", weight=0.75)
G.add_edge("GNAO1 de novo infantile hyperkinesia epilepsy movement disorder", "GNAO1 encephalopathy hyperkinesia", weight=0.9)
G.add_edge("GNAO1 variant hyperkinetic epilepsy", "GNAO1 encephalopathy hyperkinesia", weight=0.75)
G.add_edge("neonatal severe seizures hypotonic encephalopathy KCNQ2 gain loss function", "KCNQ2 neonatal epileptic encephalopathy", weight=0.9)
G.add_edge("KCNQ2 neonatal epilepsy", "KCNQ2 neonatal epileptic encephalopathy", weight=0.75)
G.add_edge("SPAST spastin lower limb spasticity most common HSP autosomal dominant", "SPG4 hereditary spastic paraplegia spastin", weight=0.9)
G.add_edge("SPG4 spastin HSP", "SPG4 hereditary spastic paraplegia spastin", weight=0.75)
G.add_edge("nephrotic proteinuria intramembranous dense deposits complement C3 MPGN type 2", "C3 dense deposit disease MPGN", weight=0.9)
G.add_edge("DDD C3 glomerulopathy MPGN2", "C3 dense deposit disease MPGN", weight=0.75)
G.add_edge("IgG4 plasma cell infiltrate kidney tubulointerstitial nephritis cortical atrophy", "IgG4 related kidney disease tubulointerstitial", weight=0.9)
G.add_edge("IgG4-TIN kidney IgG4-RKD", "IgG4 related kidney disease tubulointerstitial", weight=0.75)
G.add_edge("persistent microscopic hematuria thin GBM COL4A3 COL4A4 benign familial", "thin glomerular basement membrane disease", weight=0.9)
G.add_edge("thin basement membrane nephropathy TBMN", "thin glomerular basement membrane disease", weight=0.75)
G.add_edge("UMOD MUCIN1 REN slowly progressive CKD gout hyperuricemia ADTKD", "ADTKD autosomal dominant tubulointerstitial", weight=0.9)
G.add_edge("uromodulin kidney disease ADTKD", "ADTKD autosomal dominant tubulointerstitial", weight=0.75)
G.add_edge("very low serum uric acid exercise-induced AKI URAT1 SLC22A12", "idiopathic renal hypouricemia SLC22A12", weight=0.9)
G.add_edge("renal hypouricemia URAT1 deficiency", "idiopathic renal hypouricemia SLC22A12", weight=0.75)
G.add_edge("purple toe blue toe eosinophilia renal failure cholesterol crystals after catheter", "cholesterol crystal embolism atheroembolic", weight=0.9)
G.add_edge("atheroembolic renal disease CCE", "cholesterol crystal embolism atheroembolic", weight=0.75)
G.add_edge("aggressive renal collecting duct cancer sickle cell trait young African", "renal medullary carcinoma sickle cell", weight=0.9)
G.add_edge("renal medullary carcinoma SMARCB1", "renal medullary carcinoma sickle cell", weight=0.75)
G.add_edge("intractable diarrhea anti-enterocyte antibody no villous atrophy child adult", "autoimmune enteropathy intractable diarrhea", weight=0.9)
G.add_edge("AIE autoimmune enteropathy", "autoimmune enteropathy intractable diarrhea", weight=0.75)
G.add_edge("secretory diarrhea newborn MYO5B intractable congenital diarrhea death", "microvillus inclusion disease MVID", weight=0.9)
G.add_edge("MVID microvillus inclusion disease", "microvillus inclusion disease MVID", weight=0.75)
G.add_edge("intestinal epithelial dysplasia teardrop tufts EpCAM intractable diarrhea infant", "tufting enteropathy epithelial dysplasia", weight=0.9)
G.add_edge("tufting enteropathy EpCAM", "tufting enteropathy epithelial dysplasia", weight=0.75)
G.add_edge("protein-losing enteropathy lymphocytopenia edema chylous ascites dilated lacteals", "intestinal lymphangiectasia Waldmann", weight=0.9)
G.add_edge("Waldmann disease intestinal lymphangiec", "intestinal lymphangiectasia Waldmann", weight=0.75)
G.add_edge("multiple serrated polyps proximal colon MSI high colorectal cancer risk sessile serrated", "hyperplastic polyposis serrated", weight=0.9)
G.add_edge("serrated polyposis WHO criteria", "hyperplastic polyposis serrated", weight=0.75)
G.add_edge("dehydrated erythrocytes PIEZO1 hemolytic anemia iron overload splenomegaly", "hereditary xerocytosis dehydrated stomatocytosis", weight=0.9)
G.add_edge("xerocytosis PIEZO1 hereditary", "hereditary xerocytosis dehydrated stomatocytosis", weight=0.75)
G.add_edge("ineffective erythropoiesis binucleate erythroblasts jaundice splenomegaly CDAN1 SEC23B", "congenital dyserythropoietic anemia CDA", weight=0.9)
G.add_edge("CDA type 1 2 3", "congenital dyserythropoietic anemia CDA", weight=0.75)
G.add_edge("ABCG5 ABCG8 plant sterol accumulation xanthomas premature atherosclerosis thrombocytopenia", "sitosterolemia ABCG5 ABCG8", weight=0.9)
G.add_edge("sitosterolemia phytosterolemia", "sitosterolemia ABCG5 ABCG8", weight=0.75)
G.add_edge("SLC7A7 dibasic amino acid urea cycle dysfunction hyperammonemia pulmonary alveolar", "lysinuric protein intolerance LPI", weight=0.9)
G.add_edge("LPI SLC7A7 lysinuric", "lysinuric protein intolerance LPI", weight=0.75)
G.add_edge("severe insulin resistance acanthosis nigricans hyperandrogenism HAIRAN PCOS variant", "PCOS severe hyperandrogenism HAIRAN", weight=0.9)
G.add_edge("HAIRAN syndrome PCOS extreme IR", "PCOS severe hyperandrogenism HAIRAN", weight=0.75)
G.add_edge("TSH receptor blocking antibody hypothyroidism autoimmune TBAb", "TSH receptor antibody hypothyroidism blocking", weight=0.9)
G.add_edge("blocking TSHR antibody hypothyroid", "TSH receptor antibody hypothyroidism blocking", weight=0.75)
G.add_edge("autoimmune thyroid disease with type 1 diabetes or another autoimmune not Addison APS3", "autoimmune polyendocrine APS3", weight=0.9)
G.add_edge("APS type 3 thyroid autoimmune", "autoimmune polyendocrine APS3", weight=0.75)
G.add_edge("unicentric Castleman POEMS overlap VEGF organomegaly skin changes", "POEMS syndrome castleman variant", weight=0.9)
G.add_edge("POEMS Castleman variant VEGF", "POEMS syndrome castleman variant", weight=0.75)
G.add_edge("asymptomatic adrenal incidentaloma fat myeloid tissue benign myelolipoma", "adrenal myelolipoma incidentaloma", weight=0.9)
G.add_edge("adrenal myelolipoma fat benign", "adrenal myelolipoma incidentaloma", weight=0.75)
G.add_edge("neonatal meningitis gram negative nosocomial Elizabethkingia ICU multiresistant", "Elizabethkingia meningoseptica neonatal", weight=0.9)
G.add_edge("Elizabethkingia neonatal sepsis", "Elizabethkingia meningoseptica neonatal", weight=0.75)
G.add_edge("Talaromyces marneffei Southeast Asia HIV fever skin papules umbilicated", "Talaromyces marneffei disseminated HIV", weight=0.9)
G.add_edge("penicilliosis marneffei disseminated", "Talaromyces marneffei disseminated HIV", weight=0.75)
G.add_edge("Emmonsia adiasporomycosis lung rodents soil respiratory", "Emmonsia parva adiaspiromycosis lung", weight=0.9)
G.add_edge("adiaspiromycosis pulmonary", "Emmonsia parva adiaspiromycosis lung", weight=0.75)
G.add_edge("freshwater fish gastroenteritis Laribacter diarrhea Asia travel", "Laribacter hongkongensis gastroenteritis", weight=0.9)
G.add_edge("Laribacter hongkongensis traveler diarrhea", "Laribacter hongkongensis gastroenteritis", weight=0.75)
G.add_edge("Borrelia miyamotoi relapsing fever Ixodes tick northeastern US Europe", "Borrelia miyamotoi relapsing fever tick", weight=0.9)
G.add_edge("hard tick relapsing fever miyamotoi", "Borrelia miyamotoi relapsing fever tick", weight=0.75)
G.add_edge("Heartland Thogotovirus tick Lone Star tick fever thrombocytopenia leukopenia", "Heartland virus Thogotovirus", weight=0.9)
G.add_edge("Heartland virus tick southeastern US", "Heartland virus Thogotovirus", weight=0.75)
G.add_edge("Powassan virus tick Ixodes Canada northeastern US encephalitis fatal", "Powassan virus encephalitis tick", weight=0.9)
G.add_edge("Powassan tick encephalitis serious", "Powassan virus encephalitis tick", weight=0.75)
G.add_edge("Chapare arenavirus Bolivia hemorrhagic fever person-to-person rare", "Chapare virus hemorrhagic fever Bolivia", weight=0.9)
G.add_edge("Chapare hemorrhagic fever arenavirus", "Chapare virus hemorrhagic fever Bolivia", weight=0.75)
G.add_edge("Macacine herpesvirus 1 macaque bite encephalitis fatal vesicle ascending", "monkey B virus Macacine alphaherpesvirus", weight=0.9)
G.add_edge("B virus herpes B monkey fatal", "monkey B virus Macacine alphaherpesvirus", weight=0.75)
G.add_edge("progressive vaccinia immunodeficiency smallpox vaccine necrotic expanding lesion fatal", "progressive vaccinia vaccinia necrosum", weight=0.9)
G.add_edge("vaccinia necrosum immunocompromised", "progressive vaccinia vaccinia necrosum", weight=0.75)
G.add_edge("dyspnea fatigue exercise intolerance months after COVID PASC cardiopulmonary", "post-acute sequelae SARS-CoV-2 cardiopulmonary", weight=0.9)
G.add_edge("long COVID cardiorespiratory symptoms", "post-acute sequelae SARS-CoV-2 cardiopulmonary", weight=0.75)
G.add_edge("brain fog cognitive impairment memory fatigue months after COVID neurological PASC", "post-acute sequelae SARS-CoV-2 neurological", weight=0.9)
G.add_edge("long COVID neurocognitive", "post-acute sequelae SARS-CoV-2 neurological", weight=0.75)
G.add_edge("multisystem inflammatory syndrome adult after COVID cardiac renal elevated inflammatory", "MIS-A multisystem inflammatory adults COVID", weight=0.9)
G.add_edge("MIS-A adults post COVID", "MIS-A multisystem inflammatory adults COVID", weight=0.75)

# --- NEW DISEASE → TRIAGE EDGES ---

G.add_edge("ADTKD autosomal dominant tubulointerstitial", "level_3", weight=0.7)  # N15.8
G.add_edge("African tick bite fever Rickettsia africae", "level_3", weight=0.7)  # A77.8
G.add_edge("Alstrom syndrome ALMS1", "level_3", weight=0.7)  # Q87.89
G.add_edge("Bardet-Biedl syndrome BBS ciliopathy", "level_3", weight=0.7)  # Q87.89
G.add_edge("Bietti crystalline dystrophy", "level_4", weight=0.55)  # H35.53
G.add_edge("Borrelia miyamotoi relapsing fever tick", "level_3", weight=0.7)  # A68.9
G.add_edge("C3 dense deposit disease MPGN", "level_3", weight=0.7)  # N04.6
G.add_edge("CHARGE syndrome incomplete forme fruste", "level_3", weight=0.7)  # Q89.8
G.add_edge("CHILD syndrome ichthyosis hemidysplasia", "level_3", weight=0.7)  # Q80.8
G.add_edge("Chagas disease congenital neonatal", "level_2", weight=0.85)  # B57.1
G.add_edge("Chapare virus hemorrhagic fever Bolivia", "level_1", weight=1.0)  # A96.8
G.add_edge("Cohen syndrome VPS13B", "level_4", weight=0.55)  # Q87.89
G.add_edge("DIRA deficiency IL-1 receptor antagonist", "level_2", weight=0.85)  # M04.8
G.add_edge("DITRA deficiency IL-36 receptor antagonist", "level_2", weight=0.85)  # M04.8
G.add_edge("Elizabethkingia meningoseptica neonatal", "level_2", weight=0.85)  # A49.8
G.add_edge("Emmonsia parva adiaspiromycosis lung", "level_3", weight=0.7)  # B48.8
G.add_edge("FIRES febrile refractory new onset epilepsy", "level_1", weight=1.0)  # G40.901
G.add_edge("GNAO1 encephalopathy hyperkinesia", "level_2", weight=0.85)  # G24.1
G.add_edge("Heartland virus Thogotovirus", "level_3", weight=0.7)  # A93.8
G.add_edge("ICD inappropriate shock", "level_2", weight=0.85)  # T82.5
G.add_edge("IgG4 related kidney disease tubulointerstitial", "level_3", weight=0.7)  # N10
G.add_edge("Joubert syndrome JBTS cerebellar", "level_3", weight=0.7)  # Q04.3
G.add_edge("KCNQ2 neonatal epileptic encephalopathy", "level_1", weight=1.0)  # G40.3
G.add_edge("KID syndrome keratitis ichthyosis deafness", "level_3", weight=0.7)  # Q80.8
G.add_edge("KIF1A associated neurological disorder KAND", "level_3", weight=0.7)  # G12.8
G.add_edge("Kindler syndrome FERMT1 poikiloderma", "level_3", weight=0.7)  # Q82.8
G.add_edge("Krabbe adult onset late", "level_3", weight=0.7)  # E75.23
G.add_edge("Laribacter hongkongensis gastroenteritis", "level_4", weight=0.55)  # A09
G.add_edge("Leber congenital amaurosis LCA", "level_3", weight=0.7)  # H35.50
G.add_edge("Leigh syndrome subacute necrotizing", "level_1", weight=1.0)  # G31.82
G.add_edge("MASA syndrome L1CAM hydrocephalus", "level_2", weight=0.85)  # Q03.9
G.add_edge("MELAS syndrome mitochondrial", "level_2", weight=0.85)  # G31.81
G.add_edge("MERRF syndrome myoclonic epilepsy", "level_2", weight=0.85)  # G31.82
G.add_edge("MIS-A multisystem inflammatory adults COVID", "level_2", weight=0.85)  # M35.81
G.add_edge("Meckel-Gruber syndrome MKS lethal", "level_1", weight=1.0)  # Q61.9
G.add_edge("Mooren ulcer idiopathic corneal", "level_3", weight=0.7)  # H16.00
G.add_edge("Muckle-Wells syndrome NLRP3", "level_3", weight=0.7)  # M04.2
G.add_edge("NOMID neonatal onset multisystem inflammatory", "level_2", weight=0.85)  # M04.2
G.add_edge("PCOS severe hyperandrogenism HAIRAN", "level_3", weight=0.7)  # E28.2
G.add_edge("PFAPA periodic fever aphthous stomatitis", "level_3", weight=0.7)  # M04.8
G.add_edge("POEMS syndrome castleman variant", "level_2", weight=0.85)  # M35.81
G.add_edge("POLG mitochondrial spinocerebellar ataxia", "level_3", weight=0.7)  # G11.8
G.add_edge("Pallister-Hall hypothalamic hamartoma", "level_2", weight=0.85)  # Q87.89
G.add_edge("Powassan virus encephalitis tick", "level_2", weight=0.85)  # A84.8
G.add_edge("SLC25A46 optic atrophy neuropathy", "level_3", weight=0.7)  # H47.22
G.add_edge("SPG4 hereditary spastic paraplegia spastin", "level_4", weight=0.55)  # G11.4
G.add_edge("Senior-Loken syndrome nephronophthisis retina", "level_3", weight=0.7)  # Q61.4
G.add_edge("TRAPS TNF receptor autoinflammatory", "level_3", weight=0.7)  # M04.1
G.add_edge("TSH receptor antibody hypothyroidism blocking", "level_3", weight=0.7)  # E03.9
G.add_edge("Talaromyces marneffei disseminated HIV", "level_2", weight=0.85)  # B48.8
G.add_edge("Terrien marginal degeneration", "level_4", weight=0.55)  # H18.49
G.add_edge("VEXAS syndrome UBA1", "level_2", weight=0.85)  # M04.8
G.add_edge("Wolfram syndrome DIDMOAD", "level_3", weight=0.7)  # E13.9
G.add_edge("X-linked dominant protoporphyria XLDPP", "level_3", weight=0.7)  # E80.0
G.add_edge("adenosine deaminase 2 deficiency DADA2", "level_2", weight=0.85)  # M04.8
G.add_edge("adrenal myelolipoma incidentaloma", "level_5", weight=0.4)  # D35.00
G.add_edge("altitude retinal hemorrhage", "level_2", weight=0.85)  # H35.6
G.add_edge("anti-NMDA receptor encephalitis ovarian teratoma", "level_1", weight=1.0)  # G04.81
G.add_edge("autoimmune enteropathy intractable diarrhea", "level_2", weight=0.85)  # K90.89
G.add_edge("autoimmune polyendocrine APS3", "level_3", weight=0.7)  # E31.0
G.add_edge("autoimmune retinopathy non-paraneoplastic", "level_3", weight=0.7)  # H35.89
G.add_edge("buruli ulcer Mycobacterium ulcerans", "level_3", weight=0.7)  # A31.1
G.add_edge("cancer associated retinopathy CAR", "level_2", weight=0.85)  # H35.89
G.add_edge("cardiac resynchronization CRT non-responder", "level_3", weight=0.7)  # T82.5
G.add_edge("cardiac sarcoidosis complete heart block", "level_2", weight=0.85)  # D86.85
G.add_edge("cat eye syndrome inv dup 22", "level_3", weight=0.7)  # Q92.8
G.add_edge("cerebral autosomal recessive arteriopathy CARASIL", "level_3", weight=0.7)  # I67.89
G.add_edge("cholesterol crystal embolism atheroembolic", "level_2", weight=0.85)  # I75.81
G.add_edge("chromoblastomycosis verrucous nodule", "level_4", weight=0.55)  # B43.0
G.add_edge("concussion sport related SCAT", "level_3", weight=0.7)  # S09.90
G.add_edge("congenital dyserythropoietic anemia CDA", "level_3", weight=0.7)  # D64.4
G.add_edge("corneal ectasia post-LASIK", "level_3", weight=0.7)  # H18.60
G.add_edge("coronavirus vaccine myocarditis", "level_2", weight=0.85)  # U12.9
G.add_edge("decompression illness type 2 CNS", "level_1", weight=1.0)  # T70.3
G.add_edge("enhanced S-cone syndrome Goldmann-Favre", "level_4", weight=0.55)  # H35.53
G.add_edge("entomophthoromycosis basidiobolus", "level_3", weight=0.7)  # B46.8
G.add_edge("eosinophilic myocarditis hypereosinophilic", "level_2", weight=0.85)  # I41
G.add_edge("epidermolysis bullosa acquisita EBA", "level_3", weight=0.7)  # L12.2
G.add_edge("erythropoietic protoporphyria EPP", "level_3", weight=0.7)  # E80.0
G.add_edge("exercise-associated hyponatremia EAH", "level_2", weight=0.85)  # E87.1
G.add_edge("exertional heat stroke", "level_1", weight=1.0)  # T67.0
G.add_edge("female athlete triad RED-S", "level_3", weight=0.7)  # F50.89
G.add_edge("flock workers lung nylon", "level_3", weight=0.7)  # J68.0
G.add_edge("fundus albipunctatus stationary night blindness", "level_4", weight=0.55)  # H53.60
G.add_edge("haploinsufficiency A20 HA20", "level_3", weight=0.7)  # M04.8
G.add_edge("hard metal lung disease cobalt", "level_3", weight=0.7)  # J68.0
G.add_edge("hereditary xerocytosis dehydrated stomatocytosis", "level_3", weight=0.7)  # D58.8
G.add_edge("hyperplastic polyposis serrated", "level_3", weight=0.7)  # D12.9
G.add_edge("idiopathic renal hypouricemia SLC22A12", "level_4", weight=0.55)  # E79.8
G.add_edge("iliotibial band syndrome runner knee", "level_4", weight=0.55)  # M76.3
G.add_edge("interstitial keratitis syphilitic", "level_2", weight=0.85)  # A50.31
G.add_edge("intestinal lymphangiectasia Waldmann", "level_3", weight=0.7)  # I89.0
G.add_edge("left ventricular assist device LVAD complications", "level_2", weight=0.85)  # T82.5
G.add_edge("little leaguer elbow medial apophysitis", "level_3", weight=0.7)  # M92.9
G.add_edge("lobomycosis Jorge Lobo", "level_4", weight=0.55)  # B48.0
G.add_edge("lysinuric protein intolerance LPI", "level_3", weight=0.7)  # E72.3
G.add_edge("melanoma-associated retinopathy MAR", "level_2", weight=0.85)  # H35.89
G.add_edge("metal fume fever zinc oxide", "level_4", weight=0.55)  # J68.1
G.add_edge("microvascular angina cardiac syndrome X", "level_3", weight=0.7)  # I20.8
G.add_edge("microvillus inclusion disease MVID", "level_1", weight=1.0)  # K90.89
G.add_edge("monkey B virus Macacine alphaherpesvirus", "level_1", weight=1.0)  # B00.89
G.add_edge("mucous membrane pemphigoid cicatricial", "level_3", weight=0.7)  # L12.1
G.add_edge("neurosarcoidosis leptomeningeal", "level_3", weight=0.7)  # D86.82
G.add_edge("noma cancrum oris", "level_1", weight=1.0)  # A69.0
G.add_edge("occupational asthma isocyanate TDI", "level_3", weight=0.7)  # J45.909
G.add_edge("occupational contact urticaria latex", "level_3", weight=0.7)  # L50.0
G.add_edge("ocular melanocytosis Ota nevus", "level_4", weight=0.55)  # H21.89
G.add_edge("paraneoplastic pemphigus PNP", "level_1", weight=1.0)  # L10.9
G.add_edge("patellar tendinopathy jumper knee", "level_4", weight=0.55)  # M76.50
G.add_edge("pemphigus IgA intraepidermal pustular", "level_3", weight=0.7)  # L10.9
G.add_edge("polymer fume fever PTFE", "level_4", weight=0.55)  # J68.1
G.add_edge("porphyria cutanea tarda PCT", "level_3", weight=0.7)  # E80.1
G.add_edge("post-acute sequelae SARS-CoV-2 cardiopulmonary", "level_3", weight=0.7)  # U09.9
G.add_edge("post-acute sequelae SARS-CoV-2 neurological", "level_3", weight=0.7)  # U09.9
G.add_edge("progressive vaccinia vaccinia necrosum", "level_1", weight=1.0)  # T88.1
G.add_edge("renal medullary carcinoma sickle cell", "level_2", weight=0.85)  # C64.9
G.add_edge("rhinosporidiosis Seeberi", "level_3", weight=0.7)  # B48.1
G.add_edge("sarcoid uveitis bilateral granulomatous", "level_3", weight=0.7)  # D86.89
G.add_edge("scrub typhus with eschar", "level_2", weight=0.85)  # A75.3
G.add_edge("silo filler disease NO2", "level_1", weight=1.0)  # J68.0
G.add_edge("sitosterolemia ABCG5 ABCG8", "level_3", weight=0.7)  # E78.89
G.add_edge("spontaneous coronary artery dissection SCAD", "level_1", weight=1.0)  # I25.42
G.add_edge("stress fracture femoral neck high risk", "level_2", weight=0.85)  # M84.352
G.add_edge("stress fracture tibia march", "level_3", weight=0.7)  # M84.362
G.add_edge("swimmer shoulder supraspinatus overuse", "level_4", weight=0.55)  # M75.1
G.add_edge("thin glomerular basement membrane disease", "level_4", weight=0.55)  # N02.8
G.add_edge("transient left ventricular ballooning Takotsubo", "level_2", weight=0.85)  # I51.81
G.add_edge("tufting enteropathy epithelial dysplasia", "level_2", weight=0.85)  # K90.89
G.add_edge("vibration white finger hand-arm", "level_4", weight=0.55)  # T75.21
G.add_edge("visceral leishmaniasis Kala-azar", "level_2", weight=0.85)  # B55.0

# ============================================================
# v3 ADDITIONS — O/P/S/T/V/W/X/Y + gap fills
# 768 symptom->disease + 384 disease->triage
# ============================================================

# --- SYMPTOM -> DISEASE ---

G.add_edge("elderly primigravida first baby over 35", "supervision high-risk pregnancy elderly primigravida", weight=0.9)
G.add_edge("advanced maternal age first pregnancy", "supervision high-risk pregnancy elderly primigravida", weight=0.75)
G.add_edge("grand multipara 5 or more pregnancies", "supervision high-risk pregnancy grand multipara", weight=0.9)
G.add_edge("grand multiparous high-risk pregnancy", "supervision high-risk pregnancy grand multipara", weight=0.75)
G.add_edge("recurrent pregnancy loss supervision", "supervision pregnancy with history of recurrent miscarriage", weight=0.9)
G.add_edge("habitual aborter antecedent history", "supervision pregnancy with history of recurrent miscarriage", weight=0.75)
G.add_edge("pregnancy after infertility treatment IVF", "supervision pregnancy with infertility", weight=0.9)
G.add_edge("assisted reproduction supervision pregnancy", "supervision pregnancy with infertility", weight=0.75)
G.add_edge("pre-existing hypertension pregnant", "chronic hypertension complicating pregnancy", weight=0.9)
G.add_edge("chronic HTN antedating pregnancy", "chronic hypertension complicating pregnancy", weight=0.75)
G.add_edge("preeclampsia superimposed on chronic hypertension", "superimposed preeclampsia on chronic hypertension", weight=0.9)
G.add_edge("chronic hypertension preeclampsia combined", "superimposed preeclampsia on chronic hypertension", weight=0.75)
G.add_edge("gestational proteinuria no HTN", "gestational proteinuria without hypertension", weight=0.9)
G.add_edge("isolated proteinuria pregnancy third trimester", "gestational proteinuria without hypertension", weight=0.75)
G.add_edge("PET with severe features HELLP stroke risk", "severe preeclampsia with severe features", weight=0.9)
G.add_edge("severe preeclampsia headache epigastric visual", "severe preeclampsia with severe features", weight=0.75)
G.add_edge("maternal hypertension at delivery", "unspecified maternal hypertension complicating delivery", weight=0.9)
G.add_edge("hypertension complicating delivery unspecified", "unspecified maternal hypertension complicating delivery", weight=0.75)
G.add_edge("T1DM pre-existing pregnancy", "pre-existing type 1 diabetes complicating pregnancy", weight=0.9)
G.add_edge("pre-gestational type 1 diabetes pregnant", "pre-existing type 1 diabetes complicating pregnancy", weight=0.75)
G.add_edge("T2DM pre-existing pregnancy", "pre-existing type 2 diabetes complicating pregnancy", weight=0.9)
G.add_edge("pre-gestational type 2 diabetes pregnant", "pre-existing type 2 diabetes complicating pregnancy", weight=0.75)
G.add_edge("GDM diet only A1 gestational", "gestational diabetes diet controlled", weight=0.9)
G.add_edge("gestational diabetes diet controlled A1GDM", "gestational diabetes diet controlled", weight=0.75)
G.add_edge("GDM insulin A2 gestational", "gestational diabetes insulin controlled", weight=0.9)
G.add_edge("gestational diabetes insulin requiring A2GDM", "gestational diabetes insulin controlled", weight=0.75)
G.add_edge("maternal malnutrition pregnancy", "malnutrition complicating pregnancy", weight=0.9)
G.add_edge("nutritional deficiency complicating pregnancy", "malnutrition complicating pregnancy", weight=0.75)
G.add_edge("obstetric intrahepatic cholestasis ICP bile acids", "liver disorders complicating pregnancy cholestasis", weight=0.9)
G.add_edge("pregnancy cholestasis pruritus elevated bile acid", "liver disorders complicating pregnancy cholestasis", weight=0.75)
G.add_edge("iron deficiency anaemia pregnancy", "maternal anemia complicating pregnancy", weight=0.9)
G.add_edge("anaemia complicating pregnancy first second trimester", "maternal anemia complicating pregnancy", weight=0.75)
G.add_edge("obesity BMI over 30 pregnancy complication", "maternal obesity complicating pregnancy", weight=0.9)
G.add_edge("obese parturient risk pregnancy", "maternal obesity complicating pregnancy", weight=0.75)
G.add_edge("thyroid disease pregnancy hypothyroid hyperthyroid", "maternal thyroid disorder complicating pregnancy", weight=0.9)
G.add_edge("thyroid dysfunction complicating pregnancy", "maternal thyroid disorder complicating pregnancy", weight=0.75)
G.add_edge("SLE complicating pregnancy", "maternal systemic lupus erythematosus pregnancy", weight=0.9)
G.add_edge("lupus pregnancy neonatal lupus risk", "maternal systemic lupus erythematosus pregnancy", weight=0.75)
G.add_edge("RA pregnancy flare medication risk", "rheumatoid arthritis complicating pregnancy", weight=0.9)
G.add_edge("rheumatoid complicating pregnancy", "rheumatoid arthritis complicating pregnancy", weight=0.75)
G.add_edge("epilepsy complicating pregnancy AED teratogenicity", "maternal epilepsy complicating pregnancy", weight=0.9)
G.add_edge("seizure disorder pregnancy antiepileptic", "maternal epilepsy complicating pregnancy", weight=0.75)
G.add_edge("antenatal depression complicating pregnancy", "maternal depression complicating pregnancy", weight=0.9)
G.add_edge("depression complicating pregnancy screening", "maternal depression complicating pregnancy", weight=0.75)
G.add_edge("substance use disorder pregnancy NAS risk", "maternal substance abuse complicating pregnancy", weight=0.9)
G.add_edge("drug misuse pregnancy fetal risk", "maternal substance abuse complicating pregnancy", weight=0.75)
G.add_edge("DVT first trimester pregnancy leg clot", "antepartum deep vein thrombosis", weight=0.9)
G.add_edge("antepartum deep venous thrombosis", "antepartum deep vein thrombosis", weight=0.75)
G.add_edge("PE pregnancy antepartum dyspnoea", "antepartum pulmonary embolism", weight=0.9)
G.add_edge("pulmonary embolism antepartum trimester", "antepartum pulmonary embolism", weight=0.75)
G.add_edge("varicose veins vulva pregnancy discomfort", "varicose veins vulva perineum pregnancy", weight=0.9)
G.add_edge("vulval varicosities pregnancy", "varicose veins vulva perineum pregnancy", weight=0.75)
G.add_edge("haemorrhoids pregnancy rectal pain bleeding", "hemorrhoids complicating pregnancy", weight=0.9)
G.add_edge("pregnancy haemorrhoids constipation", "hemorrhoids complicating pregnancy", weight=0.75)
G.add_edge("UTI pregnancy risk pyelonephritis", "urinary tract infection complicating pregnancy", weight=0.9)
G.add_edge("bacteriuria complicating pregnancy asymptomatic", "urinary tract infection complicating pregnancy", weight=0.75)
G.add_edge("kidney infection pregnancy preterm risk", "pyelonephritis complicating pregnancy", weight=0.9)
G.add_edge("acute pyelonephritis pregnancy sepsis risk", "pyelonephritis complicating pregnancy", weight=0.75)
G.add_edge("idiopathic polyhydramnios large for dates", "polyhydramnios idiopathic", weight=0.9)
G.add_edge("excess amniotic fluid unknown cause AFI high", "polyhydramnios idiopathic", weight=0.75)
G.add_edge("oligohydramnios intact membranes IUGR renal", "oligohydramnios without rupture membranes", weight=0.9)
G.add_edge("reduced amniotic fluid pregnancy intact membranes", "oligohydramnios without rupture membranes", weight=0.75)
G.add_edge("chronic placental insufficiency IUGR Doppler", "placental insufficiency chronic", weight=0.9)
G.add_edge("uteroplacental insufficiency reduced fetal flow", "placental insufficiency chronic", weight=0.75)
G.add_edge("circumvallate placenta velamentous cord", "circumvallate placenta marginal insertion", weight=0.9)
G.add_edge("marginal cord insertion antepartum hemorrhage risk", "circumvallate placenta marginal insertion", weight=0.75)
G.add_edge("succenturiate lobe accessory placenta PPH risk", "succenturiate placenta accessory lobe", weight=0.9)
G.add_edge("accessory placental lobe retained risk", "succenturiate placenta accessory lobe", weight=0.75)
G.add_edge("fetal macrosomia shoulder dystocia risk", "fetal macrosomia over 4500g", weight=0.9)
G.add_edge("macrosomia over 4.5kg labour complication", "fetal macrosomia over 4500g", weight=0.75)
G.add_edge("non-reassuring fetal heart rate pattern", "fetal distress intrapartum", weight=0.9)
G.add_edge("category 2 3 CTG fetal distress labour", "fetal distress intrapartum", weight=0.75)
G.add_edge("prolonged second stage labour pushing", "prolonged second stage labour", weight=0.9)
G.add_edge("delayed second stage descent failure", "prolonged second stage labour", weight=0.75)
G.add_edge("induction of labour failure cervical", "failed induction of labour", weight=0.9)
G.add_edge("failed IOL Foley balloon prostaglandin", "failed induction of labour", weight=0.75)
G.add_edge("previous uterine scar caesarean repeat", "caesarean section previous scar", weight=0.9)
G.add_edge("VBAC versus repeat caesarean scar uterus", "caesarean section previous scar", weight=0.75)
G.add_edge("uterine rupture VBAC trial scar", "uterine rupture scar", weight=0.9)
G.add_edge("rupture of uterus scar previous caesarean", "uterine rupture scar", weight=0.75)
G.add_edge("acute uterine inversion third stage", "inversion of uterus acute", weight=0.9)
G.add_edge("uterus turns inside out postpartum haemorrhage", "inversion of uterus acute", weight=0.75)
G.add_edge("3rd degree tear anal sphincter", "perineal laceration third degree", weight=0.9)
G.add_edge("obstetric anal sphincter injury OASI", "perineal laceration third degree", weight=0.75)
G.add_edge("4th degree tear rectal mucosa", "perineal laceration fourth degree", weight=0.9)
G.add_edge("complete perineal tear rectovaginal", "perineal laceration fourth degree", weight=0.75)
G.add_edge("cervical tear delivery", "cervical laceration", weight=0.9)
G.add_edge("laceration cervix parturition", "cervical laceration", weight=0.75)
G.add_edge("puerperal pyrexia non-specific", "postpartum pyrexia puerperal fever non-septic", weight=0.9)
G.add_edge("postpartum fever not sepsis endometritis", "postpartum pyrexia puerperal fever non-septic", weight=0.75)
G.add_edge("puerperal endometritis uterine infection", "postpartum endometritis", weight=0.9)
G.add_edge("endometritis postpartum fever uterine tender", "postpartum endometritis", weight=0.75)
G.add_edge("caesarean section wound infection", "wound infection caesarean section", weight=0.9)
G.add_edge("post-caesarean wound infection haematoma", "wound infection caesarean section", weight=0.75)
G.add_edge("lactation mastitis blocked duct infection", "puerperal mastitis", weight=0.9)
G.add_edge("postpartum breast infection breastfeeding", "puerperal mastitis", weight=0.75)
G.add_edge("breast engorgement lactation fever", "breast engorgement puerperal", weight=0.9)
G.add_edge("postpartum engorgement mastitis risk", "breast engorgement puerperal", weight=0.75)
G.add_edge("insufficient milk supply lactation failure", "failure of lactation", weight=0.9)
G.add_edge("primary lactation failure breastfeeding", "failure of lactation", weight=0.75)
G.add_edge("puerperal psychosis hallucinations confusion", "postpartum psychosis", weight=0.9)
G.add_edge("postnatal psychosis psychiatric emergency", "postpartum psychosis", weight=0.75)
G.add_edge("late PPH 24 hours to 12 weeks", "secondary postpartum haemorrhage", weight=0.9)
G.add_edge("secondary PPH infection retained products", "secondary postpartum haemorrhage", weight=0.75)
G.add_edge("retained placenta third stage no bleed", "retained placenta no haemorrhage", weight=0.9)
G.add_edge("placenta not delivered 30 min no haemorrhage", "retained placenta no haemorrhage", weight=0.75)
G.add_edge("RPOC retained POC incomplete delivery", "retained products of conception", weight=0.9)
G.add_edge("retained products postpartum haemorrhage infection", "retained products of conception", weight=0.75)
G.add_edge("newborn maternal hypertension preeclampsia effect", "newborn affected by maternal preeclampsia", weight=0.9)
G.add_edge("neonatal effect maternal hypertension", "newborn affected by maternal preeclampsia", weight=0.75)
G.add_edge("newborn maternal diabetes large for dates", "newborn affected by maternal diabetes", weight=0.9)
G.add_edge("neonatal effect maternal diabetes macrosomia", "newborn affected by maternal diabetes", weight=0.75)
G.add_edge("newborn maternal infection listeria GBS risk", "newborn affected by maternal infection", weight=0.9)
G.add_edge("neonatal effect maternal infection", "newborn affected by maternal infection", weight=0.75)
G.add_edge("newborn previous intrauterine surgery", "newborn affected by intrauterine surgery", weight=0.9)
G.add_edge("fetal surgery effect neonate", "newborn affected by intrauterine surgery", weight=0.75)
G.add_edge("Erb palsy birth brachial plexus shoulder dystocia", "birth injury brachial plexus Erb palsy", weight=0.9)
G.add_edge("neonatal brachial plexus injury shoulder dystocia", "birth injury brachial plexus Erb palsy", weight=0.75)
G.add_edge("fractured clavicle birth injury", "birth injury clavicle fracture", weight=0.9)
G.add_edge("neonatal clavicle fracture delivery", "birth injury clavicle fracture", weight=0.75)
G.add_edge("subgaleal haematoma vacuum delivery", "birth injury subgaleal haemorrhage", weight=0.9)
G.add_edge("subgaleal bleed neonatal scalp", "birth injury subgaleal haemorrhage", weight=0.75)
G.add_edge("cephalhaematoma birth trauma scalp swelling", "birth injury cephalhaematoma", weight=0.9)
G.add_edge("neonatal cephalhaematoma parietal bone", "birth injury cephalhaematoma", weight=0.75)
G.add_edge("spinal cord birth injury hyperextension", "birth injury spinal cord", weight=0.9)
G.add_edge("neonatal cervical cord injury", "birth injury spinal cord", weight=0.75)
G.add_edge("facial nerve palsy forceps birth", "birth injury peripheral nerve facial palsy", weight=0.9)
G.add_edge("neonatal facial palsy birth trauma", "birth injury peripheral nerve facial palsy", weight=0.75)
G.add_edge("RDS type I hyaline membrane disease surfactant", "neonatal respiratory distress syndrome premature surfactant", weight=0.9)
G.add_edge("premature lung surfactant deficiency RDS", "neonatal respiratory distress syndrome premature surfactant", weight=0.75)
G.add_edge("transient tachypnoea newborn wet lung caesarean", "neonatal transient tachypnoea TTN", weight=0.9)
G.add_edge("TTN fluid retained lung neonatal", "neonatal transient tachypnoea TTN", weight=0.75)
G.add_edge("meconium aspiration MAS meconium stained", "neonatal meconium aspiration pneumonitis", weight=0.9)
G.add_edge("meconium aspirated pulmonary hypertension", "neonatal meconium aspiration pneumonitis", weight=0.75)
G.add_edge("congenital GBS pneumonia early onset", "congenital pneumonia GBS", weight=0.9)
G.add_edge("early onset GBS pneumonia neonatal", "congenital pneumonia GBS", weight=0.75)
G.add_edge("neonatal chlamydial pneumonia afebrile staccato", "congenital pneumonia Chlamydial", weight=0.9)
G.add_edge("Chlamydia trachomatis neonatal pneumonia", "congenital pneumonia Chlamydial", weight=0.75)
G.add_edge("pulmonary haemorrhage newborn surfactant", "neonatal pulmonary haemorrhage", weight=0.9)
G.add_edge("neonatal pulmonary bleeding prematurity", "neonatal pulmonary haemorrhage", weight=0.75)
G.add_edge("PPHN neonatal pulmonary hypertension right to left shunt", "persistent pulmonary hypertension newborn PPHN", weight=0.9)
G.add_edge("persistent fetal circulation neonatal", "persistent pulmonary hypertension newborn PPHN", weight=0.75)
G.add_edge("neonatal heart failure cardiomegaly tachycardia", "neonatal cardiac failure", weight=0.9)
G.add_edge("heart failure neonate congenital cardiac", "neonatal cardiac failure", weight=0.75)
G.add_edge("SVT neonate tachycardia hydrops fetal", "neonatal arrhythmia supraventricular tachycardia", weight=0.9)
G.add_edge("neonatal SVT tachyarrhythmia", "neonatal arrhythmia supraventricular tachycardia", weight=0.75)
G.add_edge("VKDB vitamin K deficiency bleeding newborn", "haemorrhagic disease newborn vitamin K deficiency", weight=0.9)
G.add_edge("haemorrhagic disease newborn unvaccinated vitamin K", "haemorrhagic disease newborn vitamin K deficiency", weight=0.75)
G.add_edge("neonatal low platelets NAIT thrombocytopaenia", "neonatal thrombocytopaenia", weight=0.9)
G.add_edge("low platelet count neonate immune", "neonatal thrombocytopaenia", weight=0.75)
G.add_edge("neonatal polycythaemia hyperviscosity plethora", "neonatal polycythaemia", weight=0.9)
G.add_edge("newborn high haematocrit polycythaemia", "neonatal polycythaemia", weight=0.75)
G.add_edge("ABO incompatibility jaundice haemolysis newborn", "haemolytic disease ABO incompatibility", weight=0.9)
G.add_edge("ABO haemolytic disease newborn jaundice", "haemolytic disease ABO incompatibility", weight=0.75)
G.add_edge("neonatal anaemia blood loss haemolysis", "neonatal anaemia early", weight=0.9)
G.add_edge("newborn anaemia pale lethargy", "neonatal anaemia early", weight=0.75)
G.add_edge("early neonatal hypocalcaemia low calcium jitter", "neonatal hypocalcaemia early", weight=0.9)
G.add_edge("neonatal tetany hypocalcaemia", "neonatal hypocalcaemia early", weight=0.75)
G.add_edge("hypomagnesaemia neonate seizures", "neonatal hypomagnesaemia", weight=0.9)
G.add_edge("neonatal low magnesium magnesaemia", "neonatal hypomagnesaemia", weight=0.75)
G.add_edge("hypernatraemic dehydration breastfed newborn", "neonatal hypernatraemia", weight=0.9)
G.add_edge("high sodium neonate dehydration breastfeeding", "neonatal hypernatraemia", weight=0.75)
G.add_edge("transient diabetes newborn hyperglycaemia", "transient neonatal diabetes mellitus", weight=0.9)
G.add_edge("transient neonatal DM SGA", "transient neonatal diabetes mellitus", weight=0.75)
G.add_edge("transient neonatal hypothyroid iodine maternal", "transient neonatal hypothyroidism", weight=0.9)
G.add_edge("neonatal thyroid suppression maternal drug", "transient neonatal hypothyroidism", weight=0.75)
G.add_edge("adrenal haemorrhage birth neonatal adrenal bleed", "neonatal adrenal haemorrhage", weight=0.9)
G.add_edge("neonatal adrenal gland haemorrhage traumatic", "neonatal adrenal haemorrhage", weight=0.75)
G.add_edge("meconium plug syndrome neonatal obstruction", "neonatal intestinal obstruction meconium plug", weight=0.9)
G.add_edge("neonatal intestinal obstruction meconium plug", "neonatal intestinal obstruction meconium plug", weight=0.75)
G.add_edge("milk curd neonatal obstruction formula milk", "neonatal intestinal obstruction milk curd", weight=0.9)
G.add_edge("inspissated milk curd intestinal neonatal", "neonatal intestinal obstruction milk curd", weight=0.75)
G.add_edge("sclerema neonatorum hardening subcutaneous fat", "sclerema neonatorum", weight=0.9)
G.add_edge("neonatal cold injury skin hardening premature", "sclerema neonatorum", weight=0.75)
G.add_edge("erythema toxicum newborn self-limiting rash", "erythema toxicum neonatorum", weight=0.9)
G.add_edge("ETN neonatal benign rash blotchy", "erythema toxicum neonatorum", weight=0.75)
G.add_edge("neonatal transient pustular melanosis", "neonatal skin pustulosis transient", weight=0.9)
G.add_edge("transient neonatal skin pustulosis", "neonatal skin pustulosis transient", weight=0.75)
G.add_edge("subcutaneous fat necrosis neonate calcium", "neonatal subcutaneous fat necrosis", weight=0.9)
G.add_edge("neonatal fat necrosis cold injury", "neonatal subcutaneous fat necrosis", weight=0.75)
G.add_edge("NAS neonatal opioid withdrawal jitteriness feeding", "neonatal abstinence syndrome opioid NAS", weight=0.9)
G.add_edge("opioid withdrawal neonate NAS scoring Finnegan", "neonatal abstinence syndrome opioid NAS", weight=0.75)
G.add_edge("neonatal seizures subtle tonic clonic myoclonic", "neonatal seizures non-febrile", weight=0.9)
G.add_edge("newborn seizures encephalopathy", "neonatal seizures non-febrile", weight=0.75)
G.add_edge("HIE cooling therapy 33.5 degrees neonatal encephalopathy", "neonatal encephalopathy hypoxic ischaemic", weight=0.9)
G.add_edge("neonatal HIE therapeutic hypothermia grading", "neonatal encephalopathy hypoxic ischaemic", weight=0.75)
G.add_edge("late onset GBS sepsis day 7-90 meningitis", "neonatal sepsis GBS late onset", weight=0.9)
G.add_edge("late onset group B strep neonatal", "neonatal sepsis GBS late onset", weight=0.75)
G.add_edge("E coli neonatal sepsis gram negative", "neonatal sepsis E coli", weight=0.9)
G.add_edge("Escherichia coli neonatal infection septicaemia", "neonatal sepsis E coli", weight=0.75)
G.add_edge("Listeria monocytogenes neonatal sepsis meningitis", "neonatal sepsis Listeria", weight=0.9)
G.add_edge("listeriosis neonatal granulomatosis infantiseptica", "neonatal sepsis Listeria", weight=0.75)
G.add_edge("CONS neonatal sepsis central line prematurity", "neonatal sepsis coagulase negative staphylococcus", weight=0.9)
G.add_edge("coagulase negative staphylococcal neonatal line infection", "neonatal sepsis coagulase negative staphylococcus", weight=0.75)
G.add_edge("ROP zone 2 3 stage 1 demarcation line", "retinopathy of prematurity stage 1", weight=0.9)
G.add_edge("mild retinopathy of prematurity zone", "retinopathy of prematurity stage 1", weight=0.75)
G.add_edge("ROP stage 3 plus disease laser treatment", "retinopathy of prematurity stage 3 plus", weight=0.9)
G.add_edge("severe ROP plus disease aggressive posterior", "retinopathy of prematurity stage 3 plus", weight=0.75)
G.add_edge("PVL cystic periventricular white matter damage", "periventricular leukomalacia PVL", weight=0.9)
G.add_edge("periventricular leukomalacia premature cerebral palsy", "periventricular leukomalacia PVL", weight=0.75)
G.add_edge("grade 1 germinal matrix haemorrhage premature", "neonatal germinal matrix haemorrhage", weight=0.9)
G.add_edge("IVH grade 1 germinal matrix subependymal", "neonatal germinal matrix haemorrhage", weight=0.75)
G.add_edge("porencephalic cyst neonatal cerebral infarction", "porencephaly neonatal", weight=0.9)
G.add_edge("brain cyst porencephaly perinatal stroke", "porencephaly neonatal", weight=0.75)
G.add_edge("neonatal short bowel NEC resection", "neonatal gut failure short bowel", weight=0.9)
G.add_edge("necrotising enterocolitis short gut parenteral", "neonatal gut failure short bowel", weight=0.75)
G.add_edge("conjugated hyperbilirubinaemia neonate cholestasis", "neonatal cholestasis", weight=0.9)
G.add_edge("neonatal cholestasis biliary atresia excluded", "neonatal cholestasis", weight=0.75)
G.add_edge("SIP premature intestinal perforation no NEC", "spontaneous intestinal perforation SIP premature", weight=0.9)
G.add_edge("focal intestinal perforation premature indomethacin", "spontaneous intestinal perforation SIP premature", weight=0.75)
G.add_edge("congenital syphilis osteochondritis Wimberger sign", "congenital syphilis bone periostitis", weight=0.9)
G.add_edge("neonatal syphilis long bone periostitis", "congenital syphilis bone periostitis", weight=0.75)
G.add_edge("neonatal HSV disseminated DIC hepatitis encephalitis", "neonatal herpes HSV disseminated", weight=0.9)
G.add_edge("herpes simplex neonate disseminated type", "neonatal herpes HSV disseminated", weight=0.75)
G.add_edge("immune hydrops Rhesus D incompatibility", "hydrops fetalis immune Rhesus", weight=0.9)
G.add_edge("Rh haemolytic disease severe hydrops fetal", "hydrops fetalis immune Rhesus", weight=0.75)
G.add_edge("non-immune hydrops cardiac SVT structural", "hydrops fetalis non-immune cardiac", weight=0.9)
G.add_edge("NIHF cardiac cause structural heart disease", "hydrops fetalis non-immune cardiac", weight=0.75)
G.add_edge("TTTS monochorionic twins polyhydramnios oligohydramnios", "twin transfusion syndrome TTTS", weight=0.9)
G.add_edge("twin-to-twin transfusion syndrome Quintero stage", "twin transfusion syndrome TTTS", weight=0.75)
G.add_edge("scalp wound laceration head", "scalp laceration", weight=0.9)
G.add_edge("scalp cut bleeding wound", "scalp laceration", weight=0.75)
G.add_edge("orbital floor fracture blow-out enophthalmos diplopia", "orbital blow-out fracture", weight=0.9)
G.add_edge("floor orbit fracture inferior rectus entrapment", "orbital blow-out fracture", weight=0.75)
G.add_edge("fractured nose displaced nasal bone", "nasal fracture displaced", weight=0.9)
G.add_edge("nasal bone fracture deformity", "nasal fracture displaced", weight=0.75)
G.add_edge("zygomatic tripod fracture cheek bone", "zygomatic fracture tripod", weight=0.9)
G.add_edge("malar fracture zygomatic arch tripod", "zygomatic fracture tripod", weight=0.75)
G.add_edge("condylar fracture mandible restricted opening", "mandibular fracture condylar", weight=0.9)
G.add_edge("condylar process fracture temporomandibular", "mandibular fracture condylar", weight=0.75)
G.add_edge("avulsed tooth traumatic tooth loss", "dental trauma avulsion", weight=0.9)
G.add_edge("dental avulsion replantation urgency", "dental trauma avulsion", weight=0.75)
G.add_edge("moderate TBI GCS 9-13 admission", "traumatic brain injury moderate", weight=0.9)
G.add_edge("moderate traumatic brain injury contusion", "traumatic brain injury moderate", weight=0.75)
G.add_edge("diffuse axonal injury high speed deceleration", "diffuse axonal injury DAI", weight=0.9)
G.add_edge("DAI white matter shear axonal", "diffuse axonal injury DAI", weight=0.75)
G.add_edge("traumatic cerebral oedema raised ICP", "cerebral oedema traumatic", weight=0.9)
G.add_edge("brain swelling post-traumatic", "cerebral oedema traumatic", weight=0.75)
G.add_edge("depressed skull fracture dural breach", "depressed skull fracture", weight=0.9)
G.add_edge("depressed cranial fracture neurosurgery", "depressed skull fracture", weight=0.75)
G.add_edge("cervical cord incomplete ASIA B C central cord", "cervical spinal cord injury incomplete", weight=0.9)
G.add_edge("incomplete cervical SCI central cord syndrome", "cervical spinal cord injury incomplete", weight=0.75)
G.add_edge("cervical SCI complete ASIA A quadriplegia", "cervical spinal cord injury complete", weight=0.9)
G.add_edge("complete cervical spinal cord quadriplegic", "cervical spinal cord injury complete", weight=0.75)
G.add_edge("anterior cord syndrome paraplegia hypalgesia preserved proprioception", "anterior cord syndrome cervical", weight=0.9)
G.add_edge("anterior cervical cord infarction syndrome", "anterior cord syndrome cervical", weight=0.75)
G.add_edge("central cord syndrome elderly hyperextension arms weaker", "central cord syndrome elderly", weight=0.9)
G.add_edge("elderly cervical cord central contusion", "central cord syndrome elderly", weight=0.75)
G.add_edge("type 2 dens fracture odontoid peg", "odontoid fracture type 2", weight=0.9)
G.add_edge("C2 odontoid fracture unstable", "odontoid fracture type 2", weight=0.75)
G.add_edge("Hangman fracture C2 bilateral pars fracture", "Hangman fracture C2", weight=0.9)
G.add_edge("traumatic spondylolisthesis C2 axis", "Hangman fracture C2", weight=0.75)
G.add_edge("Jefferson fracture C1 atlas burst", "Jefferson fracture C1 burst", weight=0.9)
G.add_edge("atlas ring fracture C1 burst", "Jefferson fracture C1 burst", weight=0.75)
G.add_edge("whiplash WAD grade 2 neck pain reduced ROM", "whiplash associated disorder grade 2", weight=0.9)
G.add_edge("cervical sprain grade 2 no neuro", "whiplash associated disorder grade 2", weight=0.75)
G.add_edge("whiplash WAD grade 3 neurological signs", "whiplash associated disorder grade 3", weight=0.9)
G.add_edge("cervical whiplash radiculopathy neurological", "whiplash associated disorder grade 3", weight=0.75)
G.add_edge("blunt laryngeal trauma hoarseness stridor", "laryngotracheal injury blunt", weight=0.9)
G.add_edge("laryngeal fracture blunt neck trauma", "laryngotracheal injury blunt", weight=0.75)
G.add_edge("sternal fracture anterior chest pain direct blow", "sternal fracture", weight=0.9)
G.add_edge("fractured sternum bruising crepitus", "sternal fracture", weight=0.75)
G.add_edge("haemopneumothorax chest drain trauma", "traumatic haemopneumothorax", weight=0.9)
G.add_edge("traumatic haemo-pneumothorax combined", "traumatic haemopneumothorax", weight=0.75)
G.add_edge("bilateral pulmonary contusion ARDS risk", "pulmonary contusion bilateral", weight=0.9)
G.add_edge("lung contusion respiratory failure bilateral", "pulmonary contusion bilateral", weight=0.75)
G.add_edge("traumatic aortic intimal tear grade 1 2", "traumatic aortic injury grade 1-2", weight=0.9)
G.add_edge("blunt aortic injury minor deceleration", "traumatic aortic injury grade 1-2", weight=0.75)
G.add_edge("oesophageal perforation trauma iatrogenic", "oesophageal perforation traumatic", weight=0.9)
G.add_edge("traumatic oesophageal tear mediastinitis", "oesophageal perforation traumatic", weight=0.75)
G.add_edge("diaphragm rupture blunt trauma bowel hernia", "traumatic diaphragm rupture", weight=0.9)
G.add_edge("diaphragmatic tear left sided bowel herniation", "traumatic diaphragm rupture", weight=0.75)
G.add_edge("cardiac chamber rupture blunt trauma", "traumatic cardiac rupture", weight=0.9)
G.add_edge("traumatic myocardial rupture pericardial tamponade", "traumatic cardiac rupture", weight=0.75)
G.add_edge("grade 3 splenic laceration non-operative", "splenic laceration grade 3", weight=0.9)
G.add_edge("spleen laceration >3cm deep parenchyma", "splenic laceration grade 3", weight=0.75)
G.add_edge("grade 4 5 splenic injury angioembolisation", "splenic laceration grade 4-5 vascular", weight=0.9)
G.add_edge("devascularised shattered spleen hilar injury", "splenic laceration grade 4-5 vascular", weight=0.75)
G.add_edge("grade 3 liver laceration 3-10cm depth parenchyma", "liver laceration grade 3", weight=0.9)
G.add_edge("hepatic laceration non-operative right lobe", "liver laceration grade 3", weight=0.75)
G.add_edge("grade 4 5 hepatic injury vascular hepatic vein IVC", "liver laceration grade 4-5 vascular", weight=0.9)
G.add_edge("major hepatic injury hepatic vein IVC damage", "liver laceration grade 4-5 vascular", weight=0.75)
G.add_edge("mesenteric haematoma blunt abdominal trauma", "mesenteric haematoma", weight=0.9)
G.add_edge("mesentery injury haematoma bowel ischaemia risk", "mesenteric haematoma", weight=0.75)
G.add_edge("intramural duodenal haematoma child handlebars", "duodenal haematoma intramural", weight=0.9)
G.add_edge("duodenal haematoma obstruction child", "duodenal haematoma intramural", weight=0.75)
G.add_edge("pancreatic transection main duct injury", "pancreatic transection traumatic", weight=0.9)
G.add_edge("pancreatic ductal disruption traumatic", "pancreatic transection traumatic", weight=0.75)
G.add_edge("renal laceration grade 3 4 collecting system", "renal laceration grade 3-4", weight=0.9)
G.add_edge("kidney laceration urinary extravasation", "renal laceration grade 3-4", weight=0.75)
G.add_edge("type C pelvic ring fracture haemodynamic instability", "pelvic ring fracture unstable type C", weight=0.9)
G.add_edge("unstable pelvis fracture major haemorrhage", "pelvic ring fracture unstable type C", weight=0.75)
G.add_edge("type B open book pubic diastasis sacroiliac", "pelvic ring fracture open book type B", weight=0.9)
G.add_edge("open book pelvic fracture anterior posterior compression", "pelvic ring fracture open book type B", weight=0.75)
G.add_edge("bulbar urethral rupture straddle injury", "urethral rupture bulbar", weight=0.9)
G.add_edge("male urethra rupture perineal trauma blood meatus", "urethral rupture bulbar", weight=0.75)
G.add_edge("posterior urethral rupture pelvic fracture", "urethral rupture membranous pelvic", weight=0.9)
G.add_edge("membranous urethral injury pelvic fracture male", "urethral rupture membranous pelvic", weight=0.75)
G.add_edge("blunt scrotal trauma haematoma testicular rupture", "scrotal haematoma blunt trauma", weight=0.9)
G.add_edge("testicular trauma haematoma ultrasound", "scrotal haematoma blunt trauma", weight=0.75)
G.add_edge("AC joint dislocation grade 3 complete disruption", "acromioclavicular joint dislocation grade 3", weight=0.9)
G.add_edge("acromioclavicular separation grade 3 surgery", "acromioclavicular joint dislocation grade 3", weight=0.75)
G.add_edge("4-part proximal humerus fracture Neer classification", "proximal humerus fracture 4-part", weight=0.9)
G.add_edge("Neer 4-part humerus arthroplasty required", "proximal humerus fracture 4-part", weight=0.75)
G.add_edge("humeral shaft fracture radial nerve palsy wrist drop", "humeral shaft fracture radial nerve palsy", weight=0.9)
G.add_edge("Holstein-Lewis fracture radial nerve", "humeral shaft fracture radial nerve palsy", weight=0.75)
G.add_edge("supracondylar fracture child extension type", "supracondylar humerus fracture child", weight=0.9)
G.add_edge("paediatric supracondylar fracture anterior interosseous nerve", "supracondylar humerus fracture child", weight=0.75)
G.add_edge("radial head fracture comminuted Mason 3 excision", "radial head fracture Mason type 3", weight=0.9)
G.add_edge("comminuted radial head fracture elbow", "radial head fracture Mason type 3", weight=0.75)
G.add_edge("Barton fracture intra-articular distal radius", "distal radius fracture intra-articular Barton", weight=0.9)
G.add_edge("intra-articular distal radius fracture ORIF", "distal radius fracture intra-articular Barton", weight=0.75)
G.add_edge("perilunate dislocation lunate dislocation carpal", "lunate dislocation Mayfield stage 4", weight=0.9)
G.add_edge("lunate dislocation median nerve compression", "lunate dislocation Mayfield stage 4", weight=0.75)
G.add_edge("scaphoid non-union avascular necrosis proximal pole", "scaphoid fracture non-union avascular", weight=0.9)
G.add_edge("delayed scaphoid union AVN surgery required", "scaphoid fracture non-union avascular", weight=0.75)
G.add_edge("zone 2 flexor tendon laceration no man land", "flexor tendon laceration zone 2", weight=0.9)
G.add_edge("flexor digitorum profundus laceration finger", "flexor tendon laceration zone 2", weight=0.75)
G.add_edge("mallet finger bony or tendinous distal phalanx", "extensor tendon mallet finger", weight=0.9)
G.add_edge("terminal extensor tendon rupture dropped tip", "extensor tendon mallet finger", weight=0.75)
G.add_edge("Bennett fracture first metacarpal base dislocation", "Bennett fracture first metacarpal", weight=0.9)
G.add_edge("Bennett intra-articular thumb metacarpal", "Bennett fracture first metacarpal", weight=0.75)
G.add_edge("Rolando comminuted first metacarpal base", "rolando fracture comminuted", weight=0.9)
G.add_edge("comminuted first metacarpal intra-articular", "rolando fracture comminuted", weight=0.75)
G.add_edge("volar plate rupture PIP hyperextension", "volar plate injury hyperextension PIP", weight=0.9)
G.add_edge("PIP volar plate avulsion hyperextension finger", "volar plate injury hyperextension PIP", weight=0.75)
G.add_edge("open femoral shaft fracture Gustilo classification", "femoral shaft fracture open", weight=0.9)
G.add_edge("compound femur fracture vascular injury", "femoral shaft fracture open", weight=0.75)
G.add_edge("distal femur fracture supracondylar intercondylar", "distal femur fracture supracondylar", weight=0.9)
G.add_edge("distal femoral fracture articular knee", "distal femur fracture supracondylar", weight=0.75)
G.add_edge("posterior acetabular wall fracture hip dislocation", "acetabular fracture posterior wall", weight=0.9)
G.add_edge("posterior wall acetabulum fracture femoral head", "acetabular fracture posterior wall", weight=0.75)
G.add_edge("anterior hip dislocation rare femoral vessel risk", "hip dislocation anterior", weight=0.9)
G.add_edge("obturator anterior hip dislocation", "hip dislocation anterior", weight=0.75)
G.add_edge("Schatzker 4 5 6 bicondylar plateau complex", "tibial plateau fracture Schatzker 4-6", weight=0.9)
G.add_edge("complex tibial plateau fracture ORIF", "tibial plateau fracture Schatzker 4-6", weight=0.75)
G.add_edge("grade 3 open tibia fracture Gustilo IIIB", "tibial shaft fracture open grade 3", weight=0.9)
G.add_edge("open tibial shaft fracture soft tissue loss", "tibial shaft fracture open grade 3", weight=0.75)
G.add_edge("Maisonneuve fracture proximal fibula ankle injury", "fibula fracture proximal Maisonneuve", weight=0.9)
G.add_edge("proximal fibula fracture syndesmosis disruption", "fibula fracture proximal Maisonneuve", weight=0.75)
G.add_edge("Lisfranc injury tarsometatarsal disruption", "Lisfranc tarsometatarsal fracture dislocation", weight=0.9)
G.add_edge("midfoot instability Lisfranc ORIF", "Lisfranc tarsometatarsal fracture dislocation", weight=0.75)
G.add_edge("first-time lateral patellar dislocation MPFL", "patellar dislocation lateral first time", weight=0.9)
G.add_edge("acute patellar dislocation osteochondral fragment", "patellar dislocation lateral first time", weight=0.75)
G.add_edge("multiligament knee injury KD classification", "knee multiligament injury", weight=0.9)
G.add_edge("knee dislocation multiple ligament surgical reconstruction", "knee multiligament injury", weight=0.75)
G.add_edge("trimalleolar ankle fracture posterior malleolus", "ankle fracture trimalleolar", weight=0.9)
G.add_edge("trimalleolar fracture ORIF three malleoli", "ankle fracture trimalleolar", weight=0.75)
G.add_edge("talus neck fracture avascular necrosis Hawkins", "talus fracture neck Hawkins", weight=0.9)
G.add_edge("talar neck fracture high AVN risk", "talus fracture neck Hawkins", weight=0.75)
G.add_edge("Sanders intra-articular calcaneal fracture", "calcaneal fracture intra-articular Sanders", weight=0.9)
G.add_edge("calcaneal fracture subtalar joint extension", "calcaneal fracture intra-articular Sanders", weight=0.75)
G.add_edge("Chopart joint fracture dislocation midfoot", "Chopart joint dislocation", weight=0.9)
G.add_edge("midtarsal joint dislocation Chopart complex", "Chopart joint dislocation", weight=0.75)
G.add_edge("Achilles tendon complete rupture Thompson positive", "Achilles tendon rupture Thompson test", weight=0.9)
G.add_edge("tendo-Achilles rupture equinus deformity", "Achilles tendon rupture Thompson test", weight=0.75)
G.add_edge("acute plantar fascia rupture steroid injection", "plantar fascia rupture acute", weight=0.9)
G.add_edge("plantar fasciitis rupture sudden pain relief then worse", "plantar fascia rupture acute", weight=0.75)
G.add_edge("first degree face burn superficial", "burn face first degree", weight=0.9)
G.add_edge("superficial face scald hot liquid", "burn face first degree", weight=0.75)
G.add_edge("partial thickness hand burn 2nd degree", "burn hand second degree partial thickness", weight=0.9)
G.add_edge("hand burn blistering partial thickness", "burn hand second degree partial thickness", weight=0.75)
G.add_edge("trunk burn 10-19 percent TBSA", "burn trunk 10-19 percent", weight=0.9)
G.add_edge("torso burn 10-19 percent body surface", "burn trunk 10-19 percent", weight=0.75)
G.add_edge("20-29 percent full thickness burn critical", "burn full thickness 20-29 percent TBSA", weight=0.9)
G.add_edge("major burn 20-29 percent total body surface", "burn full thickness 20-29 percent TBSA", weight=0.75)
G.add_edge("inhalation burn pulmonary damage airway", "burn inhalation with pulmonary damage", weight=0.9)
G.add_edge("smoke inhalation pulmonary injury soot", "burn inhalation with pulmonary damage", weight=0.75)
G.add_edge("acid burn face chemical eye", "burn chemical acid face", weight=0.9)
G.add_edge("hydrochloric sulfuric acid face burn", "burn chemical acid face", weight=0.75)
G.add_edge("electrical burn cardiac monitoring arrhythmia", "burn electrical cardiac arrhythmia", weight=0.9)
G.add_edge("electrocution cardiac risk myonecrosis", "burn electrical cardiac arrhythmia", weight=0.75)
G.add_edge("major burn over 30 percent total body surface", "burn >30 percent TBSA major", weight=0.9)
G.add_edge("large area burn burn centre transfer", "burn >30 percent TBSA major", weight=0.75)
G.add_edge("frostbite fingers toes superficial", "frostbite digits superficial", weight=0.9)
G.add_edge("superficial frostbite digits blanching", "frostbite digits superficial", weight=0.75)
G.add_edge("deep frostbite digits amputation risk", "frostbite digits deep full thickness", weight=0.9)
G.add_edge("full thickness frostbite blistering necrosis", "frostbite digits deep full thickness", weight=0.75)
G.add_edge("late paracetamol NAC hepatotoxicity risk", "paracetamol poisoning late NAC", weight=0.9)
G.add_edge("delayed acetaminophen treatment liver failure", "paracetamol poisoning late NAC", weight=0.75)
G.add_edge("salicylate poisoning tinnitus hyperventilation metabolic alkalosis", "aspirin salicylate poisoning", weight=0.9)
G.add_edge("aspirin overdose Kussmaul breathing", "aspirin salicylate poisoning", weight=0.75)
G.add_edge("iron poisoning GI phase child abdominal pain", "iron poisoning child GI phase", weight=0.9)
G.add_edge("childhood iron overdose haematemesis", "iron poisoning child GI phase", weight=0.75)
G.add_edge("TCA overdose wide QRS seizures arrhythmia", "tricyclic antidepressant overdose", weight=0.9)
G.add_edge("tricyclic overdose sodium channel blockade", "tricyclic antidepressant overdose", weight=0.75)
G.add_edge("chronic lithium toxicity tremor coarse ataxia DI", "lithium toxicity chronic", weight=0.9)
G.add_edge("lithium toxicity nephrogenic diabetes insipidus tremor", "lithium toxicity chronic", weight=0.75)
G.add_edge("methotrexate toxicity mucositis myelosuppression", "methotrexate toxicity overdose", weight=0.9)
G.add_edge("methotrexate acute toxicity folinic acid rescue", "methotrexate toxicity overdose", weight=0.75)
G.add_edge("digoxin toxicity yellow vision bradycardia arrhythmia", "digoxin toxicity", weight=0.9)
G.add_edge("digitalis toxicity visual halos bradyarrhythmia", "digoxin toxicity", weight=0.75)
G.add_edge("warfarin over-anticoagulation bleeding INR high", "warfarin overdose bleeding", weight=0.9)
G.add_edge("anticoagulant overdose reversal FFP vitamin K", "warfarin overdose bleeding", weight=0.75)
G.add_edge("beta blocker overdose bradycardia hypotension", "beta blocker overdose bradycardia", weight=0.9)
G.add_edge("propranolol atenolol overdose high dose insulin", "beta blocker overdose bradycardia", weight=0.75)
G.add_edge("CCB overdose bradycardia peripheral vasodilatation", "calcium channel blocker overdose", weight=0.9)
G.add_edge("verapamil diltiazem overdose insulin glucagon", "calcium channel blocker overdose", weight=0.75)
G.add_edge("antipsychotic QTc prolongation torsades de pointes", "antipsychotic QTc prolongation", weight=0.9)
G.add_edge("haloperidol QT prolongation ventricular arrhythmia", "antipsychotic QTc prolongation", weight=0.75)
G.add_edge("SSRI serotonin syndrome mild tremor myoclonus", "SSRI serotonin syndrome mild", weight=0.9)
G.add_edge("mild serotonin toxicity clonus restlessness", "SSRI serotonin syndrome mild", weight=0.75)
G.add_edge("opioid overdose pinpoint pupils respiratory depression", "opioid overdose respiratory depression naloxone", weight=0.9)
G.add_edge("heroin morphine respiratory arrest naloxone reversal", "opioid overdose respiratory depression naloxone", weight=0.75)
G.add_edge("benzodiazepine overdose CNS depression drowsy slurred", "benzodiazepine overdose CNS depression", weight=0.9)
G.add_edge("diazepam lorazepam overdose flumazenil", "benzodiazepine overdose CNS depression", weight=0.75)
G.add_edge("GHB overdose sudden coma rapid recovery", "GHB overdose coma recovery", weight=0.9)
G.add_edge("gamma-hydroxybutyrate coma abrupt awakening", "GHB overdose coma recovery", weight=0.75)
G.add_edge("ketamine cystitis bladder fibrosis recreational", "ketamine dissociative bladder cystitis", weight=0.9)
G.add_edge("ketamine uropathy small contracted bladder", "ketamine dissociative bladder cystitis", weight=0.75)
G.add_edge("cocaine induced chest pain vasospasm MI", "cocaine chest pain MI mimic", weight=0.9)
G.add_edge("cocaine cardiovascular complication ACS mimic", "cocaine chest pain MI mimic", weight=0.75)
G.add_edge("amphetamine MDMA hyperthermia rhabdomyolysis", "amphetamine MDMA hyperthermia", weight=0.9)
G.add_edge("ecstasy MDMA heat hyponatraemia seizure", "amphetamine MDMA hyperthermia", weight=0.75)
G.add_edge("fentanyl analogue carfentanil ultra-potent opioid", "synthetic opioid fentanyl analogue", weight=0.9)
G.add_edge("synthetic opioid potency respiratory arrest", "synthetic opioid fentanyl analogue", weight=0.75)
G.add_edge("xylazine tranq fentanyl wound necrosis", "xylazine adulterated fentanyl wound", weight=0.9)
G.add_edge("xylazine skin necrosis adulterated opioid", "xylazine adulterated fentanyl wound", weight=0.75)
G.add_edge("Cicuta virosa water hemlock convulsions", "water hemlock Cicuta poisoning", weight=0.9)
G.add_edge("water hemlock plant seizure severe poisoning", "water hemlock Cicuta poisoning", weight=0.75)
G.add_edge("aconitine monkshood cardiac arrhythmia poisoning", "aconitine monkshood poisoning cardiac", weight=0.9)
G.add_edge("aconite alkaloid bradycardia life threatening", "aconitine monkshood poisoning cardiac", weight=0.75)
G.add_edge("salt depletion heat exhaustion worker", "heat exhaustion severe salt depletion", weight=0.9)
G.add_edge("heat exhaustion electrolyte depletion sweat", "heat exhaustion severe salt depletion", weight=0.75)
G.add_edge("moderate hypothermia core 28-32 degrees", "accidental hypothermia moderate 28-32C", weight=0.9)
G.add_edge("accidental hypothermia arrhythmia risk", "accidental hypothermia moderate 28-32C", weight=0.75)
G.add_edge("severe hypothermia below 28 core VF risk", "severe hypothermia below 28C cardiac arrest", weight=0.9)
G.add_edge("profound hypothermia ECMO rewarming", "severe hypothermia below 28C cardiac arrest", weight=0.75)
G.add_edge("lightning strike cardiac arrest keraunoparalysis", "lightning strike", weight=0.9)
G.add_edge("lightning injury delayed complications paralysis", "lightning strike", weight=0.75)
G.add_edge("hymenoptera venom anaphylaxis bee wasp sting", "anaphylaxis insect sting venom", weight=0.9)
G.add_edge("venom anaphylaxis adrenaline epinephrine", "anaphylaxis insect sting venom", weight=0.75)
G.add_edge("peanut tree nut anaphylaxis food allergy", "anaphylaxis food peanut", weight=0.9)
G.add_edge("food-induced anaphylaxis adrenaline autoinjector", "anaphylaxis food peanut", weight=0.75)
G.add_edge("serum sickness delayed drug reaction urticaria arthritis", "serum sickness drug reaction 1-3 weeks", weight=0.9)
G.add_edge("immune complex disease post-drug urticaria fever joints", "serum sickness drug reaction 1-3 weeks", weight=0.75)
G.add_edge("fat embolism syndrome petechiae confusion fracture", "fat embolism syndrome long bone", weight=0.9)
G.add_edge("FES post-fracture petechiae respiratory cognitive", "fat embolism syndrome long bone", weight=0.75)
G.add_edge("acute compartment syndrome forearm 6 Ps pain passive", "compartment syndrome acute forearm", weight=0.9)
G.add_edge("forearm compartment syndrome fasciotomy required", "compartment syndrome acute forearm", weight=0.75)
G.add_edge("acute compartment syndrome leg pressure fasciotomy", "compartment syndrome acute leg", weight=0.9)
G.add_edge("lower leg compartment syndrome 4 compartment release", "compartment syndrome acute leg", weight=0.75)
G.add_edge("crush syndrome traumatic rhabdomyolysis acute kidney", "crush syndrome rhabdomyolysis renal", weight=0.9)
G.add_edge("crush injury myoglobinuria renal failure", "crush syndrome rhabdomyolysis renal", weight=0.75)
G.add_edge("acute PTSD combat trauma re-experiencing avoidance", "post-traumatic stress disorder acute combat", weight=0.9)
G.add_edge("PTSD acute onset one month trauma", "post-traumatic stress disorder acute combat", weight=0.75)
G.add_edge("acute haemolytic transfusion reaction ABO mismatch", "transfusion reaction haemolytic acute", weight=0.9)
G.add_edge("wrong blood transfusion acute haemolysis", "transfusion reaction haemolytic acute", weight=0.75)
G.add_edge("TRALI transfusion related acute lung injury", "transfusion related acute lung injury TRALI", weight=0.9)
G.add_edge("TRALI bilateral infiltrates hypoxia after blood", "transfusion related acute lung injury TRALI", weight=0.75)
G.add_edge("venous air embolism central line insertion", "air embolism venous central line", weight=0.9)
G.add_edge("VAE central venous catheter air in vein", "air embolism venous central line", weight=0.75)
G.add_edge("latex anaphylaxis intraoperative", "anaphylaxis latex surgical", weight=0.9)
G.add_edge("intraoperative anaphylaxis latex anaphylaxis theatre", "anaphylaxis latex surgical", weight=0.75)
G.add_edge("autonomic dysreflexia hypertension T6 and above", "spinal cord injury autonomic dysreflexia", weight=0.9)
G.add_edge("AD headache hypertension bradycardia SCI T6", "spinal cord injury autonomic dysreflexia", weight=0.75)
G.add_edge("postoperative pulmonary embolism VTE prophylaxis", "post-operative pulmonary embolism", weight=0.9)
G.add_edge("post-surgical PE day 3-10 after operation", "post-operative pulmonary embolism", weight=0.75)
G.add_edge("postoperative DVT calf proximal", "post-operative deep vein thrombosis", weight=0.9)
G.add_edge("postoperative leg DVT Virchow triad immobility", "post-operative deep vein thrombosis", weight=0.75)
G.add_edge("superficial SSI wound erythema discharge", "surgical site infection superficial", weight=0.9)
G.add_edge("postoperative wound infection superficial incision", "surgical site infection superficial", weight=0.75)
G.add_edge("deep organ space SSI abscess collection", "surgical site infection deep organ space", weight=0.9)
G.add_edge("deep surgical site infection re-operation drain", "surgical site infection deep organ space", weight=0.75)
G.add_edge("prosthetic joint infection PJI DAIR procedure", "implant infection prosthetic joint", weight=0.9)
G.add_edge("infected joint replacement revision surgery", "implant infection prosthetic joint", weight=0.75)
G.add_edge("POI post-operative ileus bowel sounds absent", "post-operative ileus", weight=0.9)
G.add_edge("adynamic ileus after abdominal surgery", "post-operative ileus", weight=0.75)
G.add_edge("anastomotic leak colorectal surgery peritonitis", "anastomotic leak colorectal", weight=0.9)
G.add_edge("colorectal anastomosis leak drain output faeculent", "anastomotic leak colorectal", weight=0.75)
G.add_edge("bile duct clip failure post cholecystectomy", "bile leak post cholecystectomy clip", weight=0.9)
G.add_edge("biliary leak cystic duct clip migration", "bile leak post cholecystectomy clip", weight=0.75)
G.add_edge("post-ERCP pancreatitis complication sphincterotomy", "post ERCP pancreatitis", weight=0.9)
G.add_edge("pancreatitis complicating ERCP risk", "post ERCP pancreatitis", weight=0.75)
G.add_edge("colonoscopy perforation free air peritonitis", "post-colonoscopy perforation", weight=0.9)
G.add_edge("iatrogenic colonic perforation emergency laparotomy", "post-colonoscopy perforation", weight=0.75)
G.add_edge("pedestrian struck motor vehicle road", "pedestrian struck by car road traffic accident", weight=0.9)
G.add_edge("car hit pedestrian crossing road accident", "pedestrian struck by car road traffic accident", weight=0.75)
G.add_edge("cyclist collision with car motor vehicle", "cyclist collision motor vehicle", weight=0.9)
G.add_edge("bicycle accident car MVA cyclist injury", "cyclist collision motor vehicle", weight=0.75)
G.add_edge("motorcycle collision frontal speed", "motorcycle accident frontal collision", weight=0.9)
G.add_edge("motorbike road traffic accident head-on", "motorcycle accident frontal collision", weight=0.75)
G.add_edge("car occupant road traffic accident RTA", "car occupant collision", weight=0.9)
G.add_edge("motor vehicle accident driver passenger injury", "car occupant collision", weight=0.75)
G.add_edge("car rollover occupant trapped injury", "car rollover occupant injury", weight=0.9)
G.add_edge("vehicle rollover entrapment crush injury", "car rollover occupant injury", weight=0.75)
G.add_edge("HGV lorry truck accident occupant", "heavy goods vehicle accident occupant", weight=0.9)
G.add_edge("heavy vehicle accident occupant injury", "heavy goods vehicle accident occupant", weight=0.75)
G.add_edge("bus coach accident passenger injury", "bus passenger accident", weight=0.9)
G.add_edge("public transport bus accident injury", "bus passenger accident", weight=0.75)
G.add_edge("ATV quad bike off-road accident", "all terrain vehicle ATV accident", weight=0.9)
G.add_edge("quad bike off-road vehicle accident injury", "all terrain vehicle ATV accident", weight=0.75)
G.add_edge("aircraft accident passenger airline crash", "aviation accident passenger", weight=0.9)
G.add_edge("air travel accident aviation crash injury", "aviation accident passenger", weight=0.75)
G.add_edge("water transport accident drowning boat", "water transport accident drowning", weight=0.9)
G.add_edge("boat ship accident drowning water", "water transport accident drowning", weight=0.75)
G.add_edge("railway level crossing collision car train", "railway level crossing accident", weight=0.9)
G.add_edge("train car collision level crossing", "railway level crossing accident", weight=0.75)
G.add_edge("fall from bed at night elderly", "fall from bed", weight=0.9)
G.add_edge("falling out of bed nocturnal hip fracture", "fall from bed", weight=0.75)
G.add_edge("slip on ice fall same level", "fall same level slip ice", weight=0.9)
G.add_edge("slipping icy surface fall fracture", "fall same level slip ice", weight=0.75)
G.add_edge("trip fall same level uneven surface", "fall same level trip", weight=0.9)
G.add_edge("tripping fall wrist hip fracture", "fall same level trip", weight=0.75)
G.add_edge("fall from chair elderly frailty", "fall from chair", weight=0.9)
G.add_edge("falling off chair sitting", "fall from chair", weight=0.75)
G.add_edge("fall ladder occupational workplace injury", "fall from ladder height occupational", weight=0.9)
G.add_edge("ladder fall worker height],", "fall from ladder height occupational", weight=0.75)
G.add_edge("scaffold fall construction worker", "fall from scaffold construction", weight=0.9)
G.add_edge("building site fall scaffold high", "fall from scaffold construction", weight=0.75)
G.add_edge("fall down stairs multiple injuries", "fall down stairs", weight=0.9)
G.add_edge("staircase fall head injury wrist fracture", "fall down stairs", weight=0.75)
G.add_edge("fall from roof height", "fall from roof", weight=0.9)
G.add_edge("roof fall construction domestic injury", "fall from roof", weight=0.75)
G.add_edge("fall into hole pit excavation", "fall into hole pit", weight=0.9)
G.add_edge("trench hole fall construction", "fall into hole pit", weight=0.75)
G.add_edge("fall from tree climbing child", "fall from tree", weight=0.9)
G.add_edge("tree fall fracture head injury", "fall from tree", weight=0.75)
G.add_edge("fall from horse equestrian", "fall from horse", weight=0.9)
G.add_edge("horse riding fall fracture concussion", "fall from horse", weight=0.75)
G.add_edge("sporting fall injury", "fall sporting activity", weight=0.9)
G.add_edge("sport fall fracture sprain concussion", "fall sporting activity", weight=0.75)
G.add_edge("struck by falling object construction", "struck by falling object", weight=0.9)
G.add_edge("object falling on worker head injury", "struck by falling object", weight=0.75)
G.add_edge("caught in industrial machinery crush", "caught in machinery industrial", weight=0.9)
G.add_edge("industrial machinery entrapment amputation", "caught in machinery industrial", weight=0.75)
G.add_edge("nail gun penetrating injury hand finger", "nail gun injury penetrating", weight=0.9)
G.add_edge("nail gun injury occupational", "nail gun injury penetrating", weight=0.75)
G.add_edge("cutting knife laceration hand", "cutting instrument injury hand", weight=0.9)
G.add_edge("sharp instrument cut hand tendon nerve", "cutting instrument injury hand", weight=0.75)
G.add_edge("accidental firearm discharge injury", "firearm injury accidental", weight=0.9)
G.add_edge("gun shot accidental wound", "firearm injury accidental", weight=0.75)
G.add_edge("explosion blast primary secondary tertiary injury", "explosion blast injury", weight=0.9)
G.add_edge("blast wave lung rupture IED injury", "explosion blast injury", weight=0.75)
G.add_edge("scald hot liquid burn skin", "contact with hot liquid scald", weight=0.9)
G.add_edge("hot liquid burn tea coffee child", "contact with hot liquid scald", weight=0.75)
G.add_edge("contact burn hot object iron cooker", "contact with hot object burn", weight=0.9)
G.add_edge("contact with hot surface burn", "contact with hot object burn", weight=0.75)
G.add_edge("dog bite laceration infection risk", "dog bite laceration", weight=0.9)
G.add_edge("bitten by dog wound antibiotics", "dog bite laceration", weight=0.75)
G.add_edge("cat bite puncture Pasteurella", "cat bite puncture", weight=0.9)
G.add_edge("cat puncture bite cellulitis Pasteurella", "cat bite puncture", weight=0.75)
G.add_edge("human bite fight assault infection", "human bite", weight=0.9)
G.add_edge("human teeth bite wound infection", "human bite", weight=0.75)
G.add_edge("multiple bee sting venom load", "bee sting multiple", weight=0.9)
G.add_edge("mass hymenoptera sting anaphylaxis", "bee sting multiple", weight=0.75)
G.add_edge("jellyfish sting tentacle dermatitis", "jellyfish sting", weight=0.9)
G.add_edge("sea creature sting tropical jellyfish", "jellyfish sting", weight=0.75)
G.add_edge("pit viper snakebite haemotoxic venom", "snake bite pit viper", weight=0.9)
G.add_edge("viper bite tissue necrosis coagulopathy", "snake bite pit viper", weight=0.75)
G.add_edge("black widow spider bite neurotoxic", "spider bite necrotic black widow", weight=0.9)
G.add_edge("widow spider Latrodectus lactrodectism pain", "spider bite necrotic black widow", weight=0.75)
G.add_edge("scorpion sting Tityus Leiurus neurotoxic", "scorpion sting neurotoxic", weight=0.9)
G.add_edge("scorpion envenomation paediatric severe", "scorpion sting neurotoxic", weight=0.75)
G.add_edge("tick bite deer tick Lyme prophylaxis doxycycline", "tick bite Lyme prophylaxis", weight=0.9)
G.add_edge("Ixodes tick bite Borrelia prophylaxis", "tick bite Lyme prophylaxis", weight=0.75)
G.add_edge("intentional self-cutting wrist superficial", "self-harm cutting wrist", weight=0.9)
G.add_edge("deliberate self-harm laceration wrist", "self-harm cutting wrist", weight=0.75)
G.add_edge("intentional overdose medication self-poisoning", "self-harm overdose medication", weight=0.9)
G.add_edge("deliberate drug overdose self-harm", "self-harm overdose medication", weight=0.75)
G.add_edge("near-fatal hanging asphyxia brain injury", "self-harm hanging near-fatal", weight=0.9)
G.add_edge("attempted suicide hanging hypoxic brain", "self-harm hanging near-fatal", weight=0.75)
G.add_edge("intentional submersion drowning suicide attempt", "self-harm drowning intentional", weight=0.9)
G.add_edge("deliberate drowning attempt", "self-harm drowning intentional", weight=0.75)
G.add_edge("intentional fall from height suicide attempt", "self-harm jumping from height", weight=0.9)
G.add_edge("jumping from building bridge suicide", "self-harm jumping from height", weight=0.75)
G.add_edge("suicide attempt firearm gunshot wound head", "suicide attempt firearm", weight=0.9)
G.add_edge("self-inflicted gunshot wound", "suicide attempt firearm", weight=0.75)
G.add_edge("assault blunt instrument hammer club", "assault blunt weapon", weight=0.9)
G.add_edge("attack blunt trauma weapon head", "assault blunt weapon", weight=0.75)
G.add_edge("knife stab wound assault penetrating", "assault knife stab wound", weight=0.9)
G.add_edge("stabbing assault chest abdomen", "assault knife stab wound", weight=0.75)
G.add_edge("gunshot wound assault homicide", "assault gunshot wound", weight=0.9)
G.add_edge("shooting victim gunshot wound", "assault gunshot wound", weight=0.75)
G.add_edge("domestic violence intimate partner physical", "domestic violence physical assault", weight=0.9)
G.add_edge("partner assault domestic abuse injuries", "domestic violence physical assault", weight=0.75)
G.add_edge("elder abuse physical assault caregiver", "elder abuse physical", weight=0.9)
G.add_edge("elderly person abuse injuries unexplained", "elder abuse physical", weight=0.75)
G.add_edge("NAI non-accidental injury child abuse", "non-accidental injury child", weight=0.9)
G.add_edge("child abuse unexplained injuries inconsistent history", "non-accidental injury child", weight=0.75)
G.add_edge("acid attack sulphuric acid face assault", "acid assault vitriolage", weight=0.9)
G.add_edge("chemical assault vitriolage burns face", "acid assault vitriolage", weight=0.75)
G.add_edge("taser electrocution restraint injury police", "police taser restraint injury", weight=0.9)
G.add_edge("conducted electrical weapon TASER injury", "police taser restraint injury", weight=0.75)
G.add_edge("pepper spray CS gas police injury", "police chemical spray injury", weight=0.9)
G.add_edge("PAVA oleoresin capsicum eye chemical", "police chemical spray injury", weight=0.75)
G.add_edge("wrong site surgery wrong patient procedure", "wrong site surgery", weight=0.9)
G.add_edge("surgical error wrong organ side", "wrong site surgery", weight=0.75)
G.add_edge("retained surgical sponge gossypiboma", "retained surgical instrument", weight=0.9)
G.add_edge("retained foreign body post surgery gossypiboma", "retained surgical instrument", weight=0.75)
G.add_edge("medication error wrong dose administration", "medication error wrong dose", weight=0.9)
G.add_edge("drug error ten-fold dose error", "medication error wrong dose", weight=0.75)
G.add_edge("severe contrast media allergic reaction anaphylaxis", "contrast media allergy severe", weight=0.9)
G.add_edge("iodinated contrast anaphylaxis radiological", "contrast media allergy severe", weight=0.75)
G.add_edge("incompatible blood transfusion ABO error", "blood transfusion incompatible", weight=0.9)
G.add_edge("mismatched blood wrong patient haemolytic", "blood transfusion incompatible", weight=0.75)
G.add_edge("in-hospital patient fall bed rail", "patient fall in hospital", weight=0.9)
G.add_edge("hospital fall elderly inpatient hip fracture", "patient fall in hospital", weight=0.75)
G.add_edge("moderate severe dry eye disease aqueous deficient evaporative", "dry eye disease moderate severe", weight=0.9)
G.add_edge("DED TFOS DEWS graded severity", "dry eye disease moderate severe", weight=0.75)
G.add_edge("alkali chemical burn eye lime bleach irreversible", "chemical burn eye alkali", weight=0.9)
G.add_edge("corneal chemical burn alkali emergency irrigation", "chemical burn eye alkali", weight=0.75)
G.add_edge("penetrating eye injury intraocular foreign body", "penetrating eye injury IOFB", weight=0.9)
G.add_edge("IOFB globe rupture vitreoretinal surgery", "penetrating eye injury IOFB", weight=0.75)
G.add_edge("traumatic hyphaema anterior chamber blood", "traumatic hyphema", weight=0.9)
G.add_edge("traumatic hyphema raised IOP secondary glaucoma", "traumatic hyphema", weight=0.75)
G.add_edge("horseshoe retinal tear flap tear vitreous traction", "retinal tear horseshoe", weight=0.9)
G.add_edge("operculated retinal tear flap prophylactic laser", "retinal tear horseshoe", weight=0.75)
G.add_edge("acute posterior vitreous detachment PVD floaters", "vitreous detachment posterior acute", weight=0.9)
G.add_edge("PVD flashes floaters posterior vitreous detachment", "vitreous detachment posterior acute", weight=0.75)
G.add_edge("CSCR central serous chorioretinopathy subretinal fluid", "central serous chorioretinopathy", weight=0.9)
G.add_edge("idiopathic CSCR stress corticosteroid serous detachment", "central serous chorioretinopathy", weight=0.75)
G.add_edge("raised IOP no disc damage no field loss suspect", "ocular hypertension suspect glaucoma", weight=0.9)
G.add_edge("ocular hypertension glaucoma suspect monitoring", "ocular hypertension suspect glaucoma", weight=0.75)
G.add_edge("sudden SNHL with tinnitus unilateral", "sudden hearing loss with tinnitus", weight=0.9)
G.add_edge("sudden onset hearing loss tinnitus unilateral", "sudden hearing loss with tinnitus", weight=0.75)
G.add_edge("acute acoustic trauma loud noise impulse", "noise-induced hearing loss acute acoustic trauma", weight=0.9)
G.add_edge("acoustic trauma explosion gun noise", "noise-induced hearing loss acute acoustic trauma", weight=0.75)
G.add_edge("otosclerosis stapes footplate fixation air bone gap", "otosclerosis hearing aid stage", weight=0.9)
G.add_edge("stapedial otosclerosis Carhart notch conductive", "otosclerosis hearing aid stage", weight=0.75)
G.add_edge("vestibular migraine aura vertigo headache", "vestibular migraine with aura", weight=0.9)
G.add_edge("migrainous vertigo vestibular migraine criteria", "vestibular migraine with aura", weight=0.75)
G.add_edge("round window membrane rupture perilymph fistula", "perilymph fistula round window", weight=0.9)
G.add_edge("round window fistula Valsalva straining", "perilymph fistula round window", weight=0.75)
G.add_edge("IBD Crohn UC axial spondyloarthropathy HLA-B27", "enteropathic arthritis axial spondylitis", weight=0.9)
G.add_edge("inflammatory bowel axial spondylitis", "enteropathic arthritis axial spondylitis", weight=0.75)
G.add_edge("post-Salmonella reactive arthritis lower limb", "reactive arthritis post-salmonella", weight=0.9)
G.add_edge("Salmonella triggered reactive arthritis", "reactive arthritis post-salmonella", weight=0.75)
G.add_edge("post-Campylobacter reactive arthritis", "reactive arthritis post-campylobacter", weight=0.9)
G.add_edge("Campylobacter reactive arthritis", "reactive arthritis post-campylobacter", weight=0.75)
G.add_edge("palindromic rheumatism episodic joint flare resolves", "palindromic rheumatism", weight=0.9)
G.add_edge("recurrent palindromic arthritis RA precursor", "palindromic rheumatism", weight=0.75)
G.add_edge("RS3PE bilateral pitting oedema elderly seronegative", "RS3PE syndrome bilateral pitting", weight=0.9)
G.add_edge("remitting seronegative symmetrical synovitis pitting oedema", "RS3PE syndrome bilateral pitting", weight=0.75)
G.add_edge("auricular chondritis relapsing polychondritis ear red", "relapsing polychondritis auricular chondritis", weight=0.9)
G.add_edge("ear cartilage inflammation relapsing polychondritis", "relapsing polychondritis auricular chondritis", weight=0.75)
G.add_edge("chronic CPP arthropathy pseudo-osteoarthritis CPPD", "calcium pyrophosphate arthropathy chronic", weight=0.9)
G.add_edge("chronic calcium pyrophosphate deposition pseudogout chronic", "calcium pyrophosphate arthropathy chronic", weight=0.75)
G.add_edge("calcific periarthritis shoulder hydroxyapatite acute", "hydroxyapatite periarthritis shoulder", weight=0.9)
G.add_edge("acute calcific periarthritis severe shoulder pain", "hydroxyapatite periarthritis shoulder", weight=0.75)
G.add_edge("osteitis condensans ilii young woman sacroiliac", "osteitis condensans ilii", weight=0.9)
G.add_edge("triangular sclerosis iliac SI joint benign", "osteitis condensans ilii", weight=0.75)
G.add_edge("DISH flowing anterior osteophytes dysphagia cervical", "diffuse idiopathic skeletal hyperostosis DISH", weight=0.9)
G.add_edge("Forestier disease thoracic flowing ligamentous", "diffuse idiopathic skeletal hyperostosis DISH", weight=0.75)
G.add_edge("Candida tropicalis candidaemia non-albicans", "Candida tropicalis bloodstream non-albicans", weight=0.9)
G.add_edge("non-albicans Candida tropicalis bloodstream infection", "Candida tropicalis bloodstream non-albicans", weight=0.75)
G.add_edge("Candida auris MDR outbreak hospital", "Candida auris multi-drug resistant", weight=0.9)
G.add_edge("C auris pan-resistant bloodstream nosocomial", "Candida auris multi-drug resistant", weight=0.75)
G.add_edge("Aspergillus terreus amphotericin B resistant invasive", "Aspergillus terreus amphotericin resistant", weight=0.9)
G.add_edge("A terreus IPA inherent resistance", "Aspergillus terreus amphotericin resistant", weight=0.75)
G.add_edge("wound mucormycosis post-trauma immunocompetent", "mucormycosis cutaneous wound", weight=0.9)
G.add_edge("cutaneous mucormycosis traumatic inoculation", "mucormycosis cutaneous wound", weight=0.75)
G.add_edge("disseminated MAC complex HIV AIDS CD4 <50", "disseminated Mycobacterium avium complex MAC", weight=0.9)
G.add_edge("Mycobacterium avium intracellulare disseminated AIDS", "disseminated Mycobacterium avium complex MAC", weight=0.75)
G.add_edge("type 1 reversal reaction leprosy neuritis", "leprosy reaction type 1 reversal", weight=0.9)
G.add_edge("leprosy Type 1 reaction upgrading downgrading", "leprosy reaction type 1 reversal", weight=0.75)
G.add_edge("ENL erythema nodosum leprosum type 2 systemic", "leprosy reaction type 2 ENL", weight=0.9)
G.add_edge("erythema nodosum leprosum type 2 fever nodules", "leprosy reaction type 2 ENL", weight=0.75)
G.add_edge("HTLV-1 associated myelopathy HAM TSP", "tropical spastic paraparesis HTLV-1", weight=0.9)
G.add_edge("tropical spastic paraparesis HTLV HAM", "tropical spastic paraparesis HTLV-1", weight=0.75)
G.add_edge("JC virus PML demyelinating progressive fatal", "progressive multifocal leukoencephalopathy PML", weight=0.9)
G.add_edge("PML immunocompromised progressive neurological decline", "progressive multifocal leukoencephalopathy PML", weight=0.75)
G.add_edge("Strongyloides hyperinfection immunosuppressed fatal", "Strongyloides hyperinfection disseminated", weight=0.9)
G.add_edge("disseminated strongyloidiasis steroid immunocompromised", "Strongyloides hyperinfection disseminated", weight=0.75)
G.add_edge("sickle cell acute chest syndrome ACS risky", "sickle cell vaso-occlusive crisis acute chest", weight=0.9)
G.add_edge("SCA acute chest syndrome hypoxaemia lung", "sickle cell vaso-occlusive crisis acute chest", weight=0.75)
G.add_edge("sickle cell ischaemic stroke child transfusion", "sickle cell stroke ischaemic child", weight=0.9)
G.add_edge("SCA cerebrovascular accident exchange transfusion", "sickle cell stroke ischaemic child", weight=0.75)
G.add_edge("splenic sequestration sickle cell child spleen", "sickle cell splenic sequestration crisis", weight=0.9)
G.add_edge("SCA acute splenic sequestration splenomegaly", "sickle cell splenic sequestration crisis", weight=0.75)
G.add_edge("beta thalassaemia major Cooley anaemia transfusion dependent", "thalassaemia major transfusion dependent", weight=0.9)
G.add_edge("homozygous beta thalassaemia hydrops chelation", "thalassaemia major transfusion dependent", weight=0.75)
G.add_edge("thalassaemia intermedia mild transfusion occasionally", "thalassaemia intermedia", weight=0.9)
G.add_edge("beta thalassaemia intermedia splenomegaly", "thalassaemia intermedia", weight=0.75)
G.add_edge("HbSC disease sickle haemoglobin C retinal", "haemoglobin SC disease", weight=0.9)
G.add_edge("HbSC mild sickling retinopathy avascular", "haemoglobin SC disease", weight=0.75)
G.add_edge("HbE beta thalassaemia Southeast Asia severe", "haemoglobin E thalassaemia", weight=0.9)
G.add_edge("haemoglobin E combined thalassaemia severe", "haemoglobin E thalassaemia", weight=0.75)
G.add_edge("aplastic crisis B19 parvovirus SCA haemolysis stop", "aplastic crisis parvovirus B19 sickle", weight=0.9)
G.add_edge("parvovirus B19 pure red cell aplasia sickle cell", "aplastic crisis parvovirus B19 sickle", weight=0.75)
G.add_edge("ITP newly diagnosed adult platelet <30", "immune thrombocytopenia ITP newly diagnosed", weight=0.9)
G.add_edge("immune thrombocytopenia purpura first episode", "immune thrombocytopenia ITP newly diagnosed", weight=0.75)
G.add_edge("cold agglutinin haemolysis winter acrocyanosis", "cold agglutinin haemolysis exposure", weight=0.9)
G.add_edge("cold weather haemolysis IgM agglutination", "cold agglutinin haemolysis exposure", weight=0.75)
G.add_edge("new daily persistent headache abrupt onset", "new daily persistent headache NDPH", weight=0.9)
G.add_edge("NDPH daily headache from day 1 no prior history", "new daily persistent headache NDPH", weight=0.75)
G.add_edge("persistent post-traumatic headache >3 months", "post-traumatic headache persistent", weight=0.9)
G.add_edge("post-concussion headache chronic daily", "post-traumatic headache persistent", weight=0.75)
G.add_edge("medication overuse headache rebound analgesic", "MOH medication overuse headache", weight=0.9)
G.add_edge("analgesic rebound headache paracetamol triptan overuse", "MOH medication overuse headache", weight=0.75)
G.add_edge("hypertensive headache occipital morning diastolic >120", "hypertensive headache hypertensive urgency", weight=0.9)
G.add_edge("headache hypertensive urgency posterior", "hypertensive headache hypertensive urgency", weight=0.75)
G.add_edge("IIH pseudotumor cerebri headache visual field loss", "idiopathic intracranial hypertension papilloedema", weight=0.9)
G.add_edge("raised ICP no tumour obese woman pulsatile tinnitus", "idiopathic intracranial hypertension papilloedema", weight=0.75)
G.add_edge("anterior spinal artery infarction paraplegia hypalgesia", "spinal cord infarction anterior", weight=0.9)
G.add_edge("ASCI acute flaccid paraplegia pain temperature loss", "spinal cord infarction anterior", weight=0.75)
G.add_edge("TSP HTLV-1 tropical progressive weakness spasticity", "tropical spastic paraparesis", weight=0.9)
G.add_edge("HAM progressive spastic paraparesis endemic", "tropical spastic paraparesis", weight=0.75)
G.add_edge("Susac syndrome BRAO encephalopathy sensorineural deafness", "Susac syndrome triad retina", weight=0.9)
G.add_edge("microangiopathy Susac retina brain cochlea", "Susac syndrome triad retina", weight=0.75)
G.add_edge("superior sagittal sinus thrombosis headache seizure", "cerebral venous thrombosis sagittal sinus", weight=0.9)
G.add_edge("SSS thrombosis bilateral parasagittal infarction", "cerebral venous thrombosis sagittal sinus", weight=0.75)
G.add_edge("HOCM LVOTO systolic anterior motion SAM gradient", "hypertrophic obstructive cardiomyopathy obstruction LVOTO", weight=0.9)
G.add_edge("obstructive HOCM dynamic outflow tract gradient", "hypertrophic obstructive cardiomyopathy obstruction LVOTO", weight=0.75)
G.add_edge("wild-type ATTR cardiac amyloid elderly male", "cardiac amyloidosis transthyretin wt-ATTR", weight=0.9)
G.add_edge("senile systemic amyloid cardiomyopathy wt-ATTR", "cardiac amyloidosis transthyretin wt-ATTR", weight=0.75)
G.add_edge("restrictive CMP infiltrative non-amyloid haemochromatosis", "restrictive cardiomyopathy non-amyloid", weight=0.9)
G.add_edge("non-amyloid restrictive cardiomyopathy infiltrative", "restrictive cardiomyopathy non-amyloid", weight=0.75)
G.add_edge("LVNC deep trabeculations apical spongy two-layer ratio", "LVNC left ventricular non-compaction", weight=0.9)
G.add_edge("left ventricular non-compaction spongy myocardium", "LVNC left ventricular non-compaction", weight=0.75)
G.add_edge("CAV post cardiac transplant diffuse coronary", "cardiac allograft vasculopathy post-transplant", weight=0.9)
G.add_edge("transplant vasculopathy concentric intimal thickening", "cardiac allograft vasculopathy post-transplant", weight=0.75)
G.add_edge("pacemaker syndrome retrograde conduction VVVI symptoms", "pacemaker syndrome", weight=0.9)
G.add_edge("pacemaker syndrome hypotension fatigue cannon waves", "pacemaker syndrome", weight=0.75)
G.add_edge("infected pacemaker lead extraction laser PTCA", "lead extraction pacemaker ICD", weight=0.9)
G.add_edge("transvenous lead extraction infected lead", "lead extraction pacemaker ICD", weight=0.75)
G.add_edge("achalasia type 2 panesophageal pressurization manometry", "achalasia type II manometry", weight=0.9)
G.add_edge("type II achalasia high resolution manometry treatment", "achalasia type II manometry", weight=0.75)
G.add_edge("jackhammer oesophageal spasm hypercontractile", "oesophageal spasm jackhammer", weight=0.9)
G.add_edge("hypercontractile oesophagus high DCI spasm", "oesophageal spasm jackhammer", weight=0.75)
G.add_edge("refractory diabetic gastroparesis gastric emptying slow", "gastroparesis diabetic refractory", weight=0.9)
G.add_edge("refractory gastroparesis gastric electrical stimulation", "gastroparesis diabetic refractory", weight=0.75)
G.add_edge("small bowel volvulus torsion ischaemia", "small bowel volvulus", weight=0.9)
G.add_edge("SB volvulus twisting ischaemia Ladd bands", "small bowel volvulus", weight=0.75)
G.add_edge("chylous ascites lymphatic disruption surgery", "chylous ascites post-surgical lymphatic", weight=0.9)
G.add_edge("lymphatic leakage chylous fluid abdomen", "chylous ascites post-surgical lymphatic", weight=0.75)
G.add_edge("simple hepatic cyst benign asymptomatic", "hepatic cyst simple benign", weight=0.9)
G.add_edge("liver cyst simple benign surveillance", "hepatic cyst simple benign", weight=0.75)
G.add_edge("hepatic hydatid cyst daughter cysts calcified", "hepatic echinococcal cyst hydatid liver", weight=0.9)
G.add_edge("Echinococcus granulosus liver cyst PAIR", "hepatic echinococcal cyst hydatid liver", weight=0.75)
G.add_edge("PBC stage 1 florid duct lesion AMA positive", "primary biliary cholangitis early stage 1", weight=0.9)
G.add_edge("early PBC portal tract granuloma duct", "primary biliary cholangitis early stage 1", weight=0.75)
G.add_edge("AIH type 2 anti-LKM1 young female fulminant", "autoimmune hepatitis type 2 anti-LKM", weight=0.9)
G.add_edge("anti-LKM1 anti-LC1 autoimmune hepatitis type 2", "autoimmune hepatitis type 2 anti-LKM", weight=0.75)
G.add_edge("NASH advanced fibrosis stage 3 bridging", "non-alcoholic steatohepatitis fibrosis stage 3", weight=0.9)
G.add_edge("advanced NASH bridging fibrosis cirrhosis risk", "non-alcoholic steatohepatitis fibrosis stage 3", weight=0.75)
G.add_edge("hepatic vein obstruction Budd-Chiari acute subacute chronic", "hepatic venous outflow obstruction", weight=0.9)
G.add_edge("Budd-Chiari syndrome hepatic vein occlusion", "hepatic venous outflow obstruction", weight=0.75)
G.add_edge("acute PVT non-cirrhotic portal vein thrombosis", "portal vein thrombosis acute non-cirrhotic", weight=0.9)
G.add_edge("acute portal vein thrombosis anticoagulation abdominal", "portal vein thrombosis acute non-cirrhotic", weight=0.75)
G.add_edge("pleurodesis talc chemical malignant pleural effusion", "pleurodesis malignant effusion", weight=0.9)
G.add_edge("pleurodesis for recurrent malignant effusion", "pleurodesis malignant effusion", weight=0.75)
G.add_edge("endobronchial tumour haemoptysis bronchoscopy", "endobronchial tumour haemoptysis", weight=0.9)
G.add_edge("endobronchial lesion haemoptysis obstruction", "endobronchial tumour haemoptysis", weight=0.75)
G.add_edge("post-tracheostomy tracheal stenosis stenting", "tracheal stenosis post-tracheostomy", weight=0.9)
G.add_edge("tracheal narrowing after tracheotomy", "tracheal stenosis post-tracheostomy", weight=0.75)
G.add_edge("UARS upper airway resistance snoring fatigue no apnoea", "upper airway resistance syndrome UARS", weight=0.9)
G.add_edge("upper airway resistance EEG arousals OSA negative", "upper airway resistance syndrome UARS", weight=0.75)
G.add_edge("OHS Pickwickian obesity hypoventilation type 2 respiratory failure", "obesity hypoventilation syndrome Pickwickian", weight=0.9)
G.add_edge("obesity hypoventilation NIV hypercapnia BMI", "obesity hypoventilation syndrome Pickwickian", weight=0.75)
G.add_edge("subacute EAA HP ground glass upper lobe", "hypersensitivity pneumonitis subacute", weight=0.9)
G.add_edge("subacute hypersensitivity pneumonitis recurrent febrile", "hypersensitivity pneumonitis subacute", weight=0.75)
G.add_edge("respiratory bronchiolitis smoker macrophage filled alveoli", "respiratory bronchiolitis smoker", weight=0.9)
G.add_edge("RB ILD smoking-related interstitial", "respiratory bronchiolitis smoker", weight=0.75)
G.add_edge("CIN prevention IV hydration acetylcysteine", "contrast-induced nephropathy prevention", weight=0.9)
G.add_edge("contrast nephropathy high risk CKD prevention", "contrast-induced nephropathy prevention", weight=0.75)
G.add_edge("CRS type 1 acute cardiac AKI acute", "cardiorenal syndrome type 1", weight=0.9)
G.add_edge("acute cardiorenal syndrome worsening heart failure AKI", "cardiorenal syndrome type 1", weight=0.75)
G.add_edge("CRS type 2 chronic cardiac CKD chronic", "cardiorenal syndrome type 2", weight=0.9)
G.add_edge("chronic cardiorenal syndrome heart failure CKD", "cardiorenal syndrome type 2", weight=0.75)
G.add_edge("HRS-AKI type 1 acute rapid progression cirrhosis", "hepatorenal syndrome type 1", weight=0.9)
G.add_edge("HRS type 1 doubling creatinine 2 weeks", "hepatorenal syndrome type 1", weight=0.75)
G.add_edge("HRS type 2 moderate stable CKD cirrhosis ascites", "hepatorenal syndrome type 2", weight=0.9)
G.add_edge("hepatorenal type 2 refractory ascites moderate CKD", "hepatorenal syndrome type 2", weight=0.75)
G.add_edge("IgG4-RD multiorgan systemic storiform fibrosis", "IgG4 related disease systemic", weight=0.9)
G.add_edge("IgG4 related disease pancreas bile duct orbit", "IgG4 related disease systemic", weight=0.75)
G.add_edge("retroperitoneal fibrosis Ormond disease ureteric", "retroperitoneal fibrosis idiopathic", weight=0.9)
G.add_edge("Ormond disease retroperitoneal fibrosis hydronephrosis", "retroperitoneal fibrosis idiopathic", weight=0.75)

# --- DISEASE -> TRIAGE ---

G.add_edge("Achilles tendon rupture Thompson test", "level_3", weight=0.7)  # S86.00
G.add_edge("Aspergillus terreus amphotericin resistant", "level_4", weight=0.55)  # B44.0
G.add_edge("Bennett fracture first metacarpal", "level_3", weight=0.7)  # S62.20
G.add_edge("Candida auris multi-drug resistant", "level_4", weight=0.55)  # B37.9
G.add_edge("Candida tropicalis bloodstream non-albicans", "level_4", weight=0.55)  # B37.7
G.add_edge("Chopart joint dislocation", "level_3", weight=0.7)  # S93.30
G.add_edge("GHB overdose coma recovery", "level_2", weight=0.85)  # T42.8X
G.add_edge("Hangman fracture C2", "level_2", weight=0.85)  # S12.1
G.add_edge("IgG4 related disease systemic", "level_2", weight=0.85)  # M35.08
G.add_edge("Jefferson fracture C1 burst", "level_2", weight=0.85)  # S12.0
G.add_edge("LVNC left ventricular non-compaction", "level_2", weight=0.85)  # I42.8
G.add_edge("Lisfranc tarsometatarsal fracture dislocation", "level_3", weight=0.7)  # S93.30
G.add_edge("MOH medication overuse headache", "level_3", weight=0.7)  # G44.40
G.add_edge("RS3PE syndrome bilateral pitting", "level_4", weight=0.55)  # M79.3
G.add_edge("SSRI serotonin syndrome mild", "level_3", weight=0.7)  # T43.22
G.add_edge("Strongyloides hyperinfection disseminated", "level_4", weight=0.55)  # B78.7
G.add_edge("Susac syndrome triad retina", "level_2", weight=0.85)  # I67.89
G.add_edge("accidental hypothermia moderate 28-32C", "level_2", weight=0.85)  # T68
G.add_edge("acetabular fracture posterior wall", "level_2", weight=0.85)  # S32.41
G.add_edge("achalasia type II manometry", "level_3", weight=0.7)  # K22.0
G.add_edge("acid assault vitriolage", "level_1", weight=1.0)  # Y09
G.add_edge("aconitine monkshood poisoning cardiac", "level_2", weight=0.85)  # T65.89
G.add_edge("acromioclavicular joint dislocation grade 3", "level_3", weight=0.7)  # S43.10
G.add_edge("air embolism venous central line", "level_1", weight=1.0)  # T80.0
G.add_edge("all terrain vehicle ATV accident", "level_3", weight=0.7)  # V86.0
G.add_edge("amphetamine MDMA hyperthermia", "level_2", weight=0.85)  # T43.62
G.add_edge("anaphylaxis food peanut", "level_1", weight=1.0)  # T78.1X
G.add_edge("anaphylaxis insect sting venom", "level_1", weight=1.0)  # T63.4X
G.add_edge("anaphylaxis latex surgical", "level_1", weight=1.0)  # T78.2
G.add_edge("anastomotic leak colorectal", "level_3", weight=0.7)  # K91.89
G.add_edge("ankle fracture trimalleolar", "level_3", weight=0.7)  # S82.85
G.add_edge("antepartum deep vein thrombosis", "level_3", weight=0.7)  # O22.20
G.add_edge("antepartum pulmonary embolism", "level_1", weight=1.0)  # O88.21
G.add_edge("anterior cord syndrome cervical", "level_2", weight=0.85)  # S14.1
G.add_edge("antipsychotic QTc prolongation", "level_2", weight=0.85)  # T43.59
G.add_edge("aplastic crisis parvovirus B19 sickle", "level_4", weight=0.55)  # B97.6
G.add_edge("aspirin salicylate poisoning", "level_2", weight=0.85)  # T39.01
G.add_edge("assault blunt weapon", "level_3", weight=0.7)  # Y00
G.add_edge("assault gunshot wound", "level_2", weight=0.85)  # Y24
G.add_edge("assault knife stab wound", "level_2", weight=0.85)  # Y28.0
G.add_edge("autoimmune hepatitis type 2 anti-LKM", "level_3", weight=0.7)  # K75.4
G.add_edge("aviation accident passenger", "level_3", weight=0.7)  # V95.4
G.add_edge("bee sting multiple", "level_2", weight=0.85)  # W57
G.add_edge("benzodiazepine overdose CNS depression", "level_2", weight=0.85)  # T42.4X
G.add_edge("beta blocker overdose bradycardia", "level_3", weight=0.7)  # T44.7X
G.add_edge("bile leak post cholecystectomy clip", "level_3", weight=0.7)  # K91.89
G.add_edge("birth injury brachial plexus Erb palsy", "level_2", weight=0.85)  # P14.0
G.add_edge("birth injury cephalhaematoma", "level_2", weight=0.85)  # P12.0
G.add_edge("birth injury clavicle fracture", "level_3", weight=0.7)  # P13.4
G.add_edge("birth injury peripheral nerve facial palsy", "level_2", weight=0.85)  # P11.3
G.add_edge("birth injury spinal cord", "level_2", weight=0.85)  # P11.5
G.add_edge("birth injury subgaleal haemorrhage", "level_3", weight=0.7)  # P12.3
G.add_edge("blood transfusion incompatible", "level_3", weight=0.7)  # Y65.0
G.add_edge("breast engorgement puerperal", "level_2", weight=0.85)  # O92.79
G.add_edge("burn >30 percent TBSA major", "level_1", weight=1.0)  # T31.30
G.add_edge("burn chemical acid face", "level_2", weight=0.85)  # T26.0
G.add_edge("burn electrical cardiac arrhythmia", "level_2", weight=0.85)  # T75.4
G.add_edge("burn face first degree", "level_2", weight=0.85)  # T20.10
G.add_edge("burn full thickness 20-29 percent TBSA", "level_2", weight=0.85)  # T31.20
G.add_edge("burn hand second degree partial thickness", "level_2", weight=0.85)  # T23.20
G.add_edge("burn inhalation with pulmonary damage", "level_2", weight=0.85)  # T27.0
G.add_edge("burn trunk 10-19 percent", "level_2", weight=0.85)  # T21.3
G.add_edge("bus passenger accident", "level_3", weight=0.7)  # V78.5
G.add_edge("caesarean section previous scar", "level_2", weight=0.85)  # O34.21
G.add_edge("calcaneal fracture intra-articular Sanders", "level_3", weight=0.7)  # S92.00
G.add_edge("calcium channel blocker overdose", "level_3", weight=0.7)  # T46.1X
G.add_edge("calcium pyrophosphate arthropathy chronic", "level_4", weight=0.55)  # M11.2
G.add_edge("car occupant collision", "level_3", weight=0.7)  # V49.9
G.add_edge("car rollover occupant injury", "level_3", weight=0.7)  # V48.5
G.add_edge("cardiac allograft vasculopathy post-transplant", "level_2", weight=0.85)  # I25.750
G.add_edge("cardiac amyloidosis transthyretin wt-ATTR", "level_2", weight=0.85)  # I43
G.add_edge("cardiorenal syndrome type 1", "level_3", weight=0.7)  # N18.9
G.add_edge("cardiorenal syndrome type 2", "level_3", weight=0.7)  # N18.9
G.add_edge("cat bite puncture", "level_3", weight=0.7)  # W55.01
G.add_edge("caught in machinery industrial", "level_3", weight=0.7)  # W24.0
G.add_edge("central cord syndrome elderly", "level_2", weight=0.85)  # S14.1
G.add_edge("central serous chorioretinopathy", "level_4", weight=0.55)  # H35.71
G.add_edge("cerebral oedema traumatic", "level_3", weight=0.7)  # S06.1
G.add_edge("cerebral venous thrombosis sagittal sinus", "level_2", weight=0.85)  # I67.6
G.add_edge("cervical laceration", "level_2", weight=0.85)  # O71.3
G.add_edge("cervical spinal cord injury complete", "level_1", weight=1.0)  # S14.1
G.add_edge("cervical spinal cord injury incomplete", "level_2", weight=0.85)  # S14.1
G.add_edge("chemical burn eye alkali", "level_2", weight=0.85)  # T26.1
G.add_edge("chronic hypertension complicating pregnancy", "level_2", weight=0.85)  # O10.02
G.add_edge("chylous ascites post-surgical lymphatic", "level_2", weight=0.85)  # I89.8
G.add_edge("circumvallate placenta marginal insertion", "level_2", weight=0.85)  # O43.119
G.add_edge("cocaine chest pain MI mimic", "level_2", weight=0.85)  # T40.5X
G.add_edge("cold agglutinin haemolysis exposure", "level_3", weight=0.7)  # D59.1
G.add_edge("compartment syndrome acute forearm", "level_1", weight=1.0)  # T79.A1
G.add_edge("compartment syndrome acute leg", "level_1", weight=1.0)  # T79.A2
G.add_edge("congenital pneumonia Chlamydial", "level_3", weight=0.7)  # P23.1
G.add_edge("congenital pneumonia GBS", "level_2", weight=0.85)  # P23.1
G.add_edge("congenital syphilis bone periostitis", "level_3", weight=0.7)  # A50.02
G.add_edge("contact with hot liquid scald", "level_2", weight=0.85)  # X12
G.add_edge("contact with hot object burn", "level_2", weight=0.85)  # X16
G.add_edge("contrast media allergy severe", "level_3", weight=0.7)  # Y57.5
G.add_edge("contrast-induced nephropathy prevention", "level_3", weight=0.7)  # N17.9
G.add_edge("crush syndrome rhabdomyolysis renal", "level_1", weight=1.0)  # T79.5
G.add_edge("cutting instrument injury hand", "level_3", weight=0.7)  # W25
G.add_edge("cyclist collision motor vehicle", "level_3", weight=0.7)  # V13.4
G.add_edge("dental trauma avulsion", "level_3", weight=0.7)  # S03.2
G.add_edge("depressed skull fracture", "level_3", weight=0.7)  # S02.0
G.add_edge("diffuse axonal injury DAI", "level_3", weight=0.7)  # S06.2X
G.add_edge("diffuse idiopathic skeletal hyperostosis DISH", "level_4", weight=0.55)  # M48.10
G.add_edge("digoxin toxicity", "level_3", weight=0.7)  # T46.0X
G.add_edge("disseminated Mycobacterium avium complex MAC", "level_3", weight=0.7)  # A31.2
G.add_edge("distal femur fracture supracondylar", "level_3", weight=0.7)  # S72.40
G.add_edge("distal radius fracture intra-articular Barton", "level_3", weight=0.7)  # S52.50
G.add_edge("dog bite laceration", "level_3", weight=0.7)  # W54.0
G.add_edge("domestic violence physical assault", "level_3", weight=0.7)  # Y07.01
G.add_edge("dry eye disease moderate severe", "level_4", weight=0.55)  # H04.129
G.add_edge("duodenal haematoma intramural", "level_3", weight=0.7)  # S36.490
G.add_edge("elder abuse physical", "level_3", weight=0.7)  # Y07.3
G.add_edge("endobronchial tumour haemoptysis", "level_3", weight=0.7)  # J98.09
G.add_edge("enteropathic arthritis axial spondylitis", "level_4", weight=0.55)  # M07.68
G.add_edge("erythema toxicum neonatorum", "level_2", weight=0.85)  # P83.1
G.add_edge("explosion blast injury", "level_1", weight=1.0)  # W40
G.add_edge("extensor tendon mallet finger", "level_3", weight=0.7)  # S63.2
G.add_edge("failed induction of labour", "level_2", weight=0.85)  # O61.0
G.add_edge("failure of lactation", "level_2", weight=0.85)  # O92.3
G.add_edge("fall down stairs", "level_3", weight=0.7)  # W10
G.add_edge("fall from bed", "level_3", weight=0.7)  # W06
G.add_edge("fall from chair", "level_3", weight=0.7)  # W07
G.add_edge("fall from horse", "level_3", weight=0.7)  # W15
G.add_edge("fall from ladder height occupational", "level_3", weight=0.7)  # W11
G.add_edge("fall from roof", "level_3", weight=0.7)  # W13
G.add_edge("fall from scaffold construction", "level_3", weight=0.7)  # W12
G.add_edge("fall from tree", "level_3", weight=0.7)  # W14
G.add_edge("fall into hole pit", "level_3", weight=0.7)  # W17.2
G.add_edge("fall same level slip ice", "level_3", weight=0.7)  # W01.0
G.add_edge("fall same level trip", "level_3", weight=0.7)  # W01.0
G.add_edge("fall sporting activity", "level_3", weight=0.7)  # W18.30
G.add_edge("fat embolism syndrome long bone", "level_2", weight=0.85)  # T79.1
G.add_edge("femoral shaft fracture open", "level_3", weight=0.7)  # S72.30
G.add_edge("fetal distress intrapartum", "level_2", weight=0.85)  # O68
G.add_edge("fetal macrosomia over 4500g", "level_2", weight=0.85)  # O66.0
G.add_edge("fibula fracture proximal Maisonneuve", "level_3", weight=0.7)  # S82.60
G.add_edge("firearm injury accidental", "level_2", weight=0.85)  # W34
G.add_edge("flexor tendon laceration zone 2", "level_3", weight=0.7)  # S66.0
G.add_edge("frostbite digits deep full thickness", "level_2", weight=0.85)  # T34.5
G.add_edge("frostbite digits superficial", "level_2", weight=0.85)  # T33.5
G.add_edge("gastroparesis diabetic refractory", "level_3", weight=0.7)  # K31.84
G.add_edge("gestational diabetes diet controlled", "level_2", weight=0.85)  # O24.410
G.add_edge("gestational diabetes insulin controlled", "level_2", weight=0.85)  # O24.414
G.add_edge("gestational proteinuria without hypertension", "level_2", weight=0.85)  # O12.10
G.add_edge("haemoglobin E thalassaemia", "level_1", weight=1.0)  # D56.8
G.add_edge("haemoglobin SC disease", "level_3", weight=0.7)  # D57.2
G.add_edge("haemolytic disease ABO incompatibility", "level_2", weight=0.85)  # P55.1
G.add_edge("haemorrhagic disease newborn vitamin K deficiency", "level_1", weight=1.0)  # P53
G.add_edge("heat exhaustion severe salt depletion", "level_2", weight=0.85)  # T67.4
G.add_edge("heavy goods vehicle accident occupant", "level_3", weight=0.7)  # V69.5
G.add_edge("hemorrhoids complicating pregnancy", "level_2", weight=0.85)  # O22.4
G.add_edge("hepatic cyst simple benign", "level_3", weight=0.7)  # K76.89
G.add_edge("hepatic echinococcal cyst hydatid liver", "level_4", weight=0.55)  # B67.0
G.add_edge("hepatic venous outflow obstruction", "level_3", weight=0.7)  # I82.0
G.add_edge("hepatorenal syndrome type 1", "level_3", weight=0.7)  # K76.7
G.add_edge("hepatorenal syndrome type 2", "level_3", weight=0.7)  # K76.7
G.add_edge("hip dislocation anterior", "level_3", weight=0.7)  # S73.0
G.add_edge("human bite", "level_3", weight=0.7)  # W50.3
G.add_edge("humeral shaft fracture radial nerve palsy", "level_3", weight=0.7)  # S52.30
G.add_edge("hydrops fetalis immune Rhesus", "level_1", weight=1.0)  # P56.0
G.add_edge("hydrops fetalis non-immune cardiac", "level_2", weight=0.85)  # P83.2
G.add_edge("hydroxyapatite periarthritis shoulder", "level_4", weight=0.55)  # M75.3
G.add_edge("hypersensitivity pneumonitis subacute", "level_3", weight=0.7)  # J67.9
G.add_edge("hypertensive headache hypertensive urgency", "level_3", weight=0.7)  # G44.89
G.add_edge("hypertrophic obstructive cardiomyopathy obstruction LVOTO", "level_2", weight=0.85)  # I42.1
G.add_edge("idiopathic intracranial hypertension papilloedema", "level_3", weight=0.7)  # G93.2
G.add_edge("immune thrombocytopenia ITP newly diagnosed", "level_3", weight=0.7)  # D69.31
G.add_edge("implant infection prosthetic joint", "level_2", weight=0.85)  # T84.50
G.add_edge("inversion of uterus acute", "level_1", weight=1.0)  # O71.2
G.add_edge("iron poisoning child GI phase", "level_3", weight=0.7)  # T45.4X
G.add_edge("jellyfish sting", "level_3", weight=0.7)  # W57
G.add_edge("ketamine dissociative bladder cystitis", "level_2", weight=0.85)  # T41.29
G.add_edge("knee multiligament injury", "level_3", weight=0.7)  # S83.9
G.add_edge("laryngotracheal injury blunt", "level_3", weight=0.7)  # S19.8
G.add_edge("lead extraction pacemaker ICD", "level_2", weight=0.85)  # T82.1
G.add_edge("leprosy reaction type 1 reversal", "level_3", weight=0.7)  # A30.9
G.add_edge("leprosy reaction type 2 ENL", "level_3", weight=0.7)  # A30.9
G.add_edge("lightning strike", "level_1", weight=1.0)  # T75.0X
G.add_edge("lithium toxicity chronic", "level_2", weight=0.85)  # T43.59
G.add_edge("liver disorders complicating pregnancy cholestasis", "level_2", weight=0.85)  # O26.61
G.add_edge("liver laceration grade 3", "level_2", weight=0.85)  # S36.114
G.add_edge("liver laceration grade 4-5 vascular", "level_1", weight=1.0)  # S36.116
G.add_edge("lunate dislocation Mayfield stage 4", "level_3", weight=0.7)  # S63.00
G.add_edge("malnutrition complicating pregnancy", "level_2", weight=0.85)  # O25.10
G.add_edge("mandibular fracture condylar", "level_3", weight=0.7)  # S02.61
G.add_edge("maternal anemia complicating pregnancy", "level_2", weight=0.85)  # O99.01
G.add_edge("maternal depression complicating pregnancy", "level_2", weight=0.85)  # O99.341
G.add_edge("maternal epilepsy complicating pregnancy", "level_2", weight=0.85)  # O99.341
G.add_edge("maternal obesity complicating pregnancy", "level_2", weight=0.85)  # O99.21
G.add_edge("maternal substance abuse complicating pregnancy", "level_2", weight=0.85)  # O99.311
G.add_edge("maternal systemic lupus erythematosus pregnancy", "level_2", weight=0.85)  # O98.711
G.add_edge("maternal thyroid disorder complicating pregnancy", "level_2", weight=0.85)  # O99.281
G.add_edge("medication error wrong dose", "level_3", weight=0.7)  # Y65.6
G.add_edge("mesenteric haematoma", "level_3", weight=0.7)  # S36.8
G.add_edge("methotrexate toxicity overdose", "level_3", weight=0.7)  # T45.1X
G.add_edge("motorcycle accident frontal collision", "level_3", weight=0.7)  # V29.4
G.add_edge("mucormycosis cutaneous wound", "level_4", weight=0.55)  # B46.3
G.add_edge("nail gun injury penetrating", "level_3", weight=0.7)  # W29
G.add_edge("nasal fracture displaced", "level_3", weight=0.7)  # S02.2
G.add_edge("neonatal abstinence syndrome opioid NAS", "level_2", weight=0.85)  # P96.1
G.add_edge("neonatal adrenal haemorrhage", "level_2", weight=0.85)  # P54.4
G.add_edge("neonatal anaemia early", "level_2", weight=0.85)  # P61.2
G.add_edge("neonatal arrhythmia supraventricular tachycardia", "level_2", weight=0.85)  # P29.12
G.add_edge("neonatal cardiac failure", "level_2", weight=0.85)  # P29.0
G.add_edge("neonatal cholestasis", "level_2", weight=0.85)  # P59.8
G.add_edge("neonatal encephalopathy hypoxic ischaemic", "level_1", weight=1.0)  # P91.60
G.add_edge("neonatal germinal matrix haemorrhage", "level_3", weight=0.7)  # P52.0
G.add_edge("neonatal gut failure short bowel", "level_1", weight=1.0)  # P78.3
G.add_edge("neonatal herpes HSV disseminated", "level_1", weight=1.0)  # P35.2
G.add_edge("neonatal hypernatraemia", "level_3", weight=0.7)  # P74.21
G.add_edge("neonatal hypocalcaemia early", "level_3", weight=0.7)  # P71.4
G.add_edge("neonatal hypomagnesaemia", "level_2", weight=0.85)  # P71.2
G.add_edge("neonatal intestinal obstruction meconium plug", "level_2", weight=0.85)  # P76.0
G.add_edge("neonatal intestinal obstruction milk curd", "level_2", weight=0.85)  # P76.1
G.add_edge("neonatal meconium aspiration pneumonitis", "level_2", weight=0.85)  # P24.01
G.add_edge("neonatal polycythaemia", "level_2", weight=0.85)  # P61.1
G.add_edge("neonatal pulmonary haemorrhage", "level_2", weight=0.85)  # P26.9
G.add_edge("neonatal respiratory distress syndrome premature surfactant", "level_2", weight=0.85)  # P22.0
G.add_edge("neonatal seizures non-febrile", "level_1", weight=1.0)  # P90
G.add_edge("neonatal sepsis E coli", "level_2", weight=0.85)  # P36.4
G.add_edge("neonatal sepsis GBS late onset", "level_2", weight=0.85)  # P36.0
G.add_edge("neonatal sepsis Listeria", "level_2", weight=0.85)  # P36.2
G.add_edge("neonatal sepsis coagulase negative staphylococcus", "level_2", weight=0.85)  # P36.10
G.add_edge("neonatal skin pustulosis transient", "level_2", weight=0.85)  # P83.4
G.add_edge("neonatal subcutaneous fat necrosis", "level_2", weight=0.85)  # P83.8
G.add_edge("neonatal thrombocytopaenia", "level_2", weight=0.85)  # P61.0
G.add_edge("neonatal transient tachypnoea TTN", "level_2", weight=0.85)  # P22.1
G.add_edge("new daily persistent headache NDPH", "level_3", weight=0.7)  # G44.52
G.add_edge("newborn affected by intrauterine surgery", "level_2", weight=0.85)  # P00.6
G.add_edge("newborn affected by maternal diabetes", "level_2", weight=0.85)  # P00.89
G.add_edge("newborn affected by maternal infection", "level_2", weight=0.85)  # P00.2
G.add_edge("newborn affected by maternal preeclampsia", "level_1", weight=1.0)  # P00.0
G.add_edge("noise-induced hearing loss acute acoustic trauma", "level_4", weight=0.55)  # H83.3
G.add_edge("non-accidental injury child", "level_1", weight=1.0)  # Y07.9
G.add_edge("non-alcoholic steatohepatitis fibrosis stage 3", "level_3", weight=0.7)  # K75.81
G.add_edge("obesity hypoventilation syndrome Pickwickian", "level_3", weight=0.7)  # E66.09
G.add_edge("ocular hypertension suspect glaucoma", "level_4", weight=0.55)  # H40.00
G.add_edge("odontoid fracture type 2", "level_2", weight=0.85)  # S12.1
G.add_edge("oesophageal perforation traumatic", "level_3", weight=0.7)  # S27.8
G.add_edge("oesophageal spasm jackhammer", "level_3", weight=0.7)  # K22.4
G.add_edge("oligohydramnios without rupture membranes", "level_2", weight=0.85)  # O41.00X0
G.add_edge("opioid overdose respiratory depression naloxone", "level_1", weight=1.0)  # T40.2X
G.add_edge("orbital blow-out fracture", "level_3", weight=0.7)  # S02.3
G.add_edge("osteitis condensans ilii", "level_4", weight=0.55)  # M85.38
G.add_edge("otosclerosis hearing aid stage", "level_4", weight=0.55)  # H80.09
G.add_edge("pacemaker syndrome", "level_2", weight=0.85)  # T82.1
G.add_edge("palindromic rheumatism", "level_3", weight=0.7)  # M12.30
G.add_edge("pancreatic transection traumatic", "level_3", weight=0.7)  # S36.22
G.add_edge("paracetamol poisoning late NAC", "level_2", weight=0.85)  # T39.1X
G.add_edge("patellar dislocation lateral first time", "level_3", weight=0.7)  # S83.0
G.add_edge("patient fall in hospital", "level_3", weight=0.7)  # Y93.89
G.add_edge("pedestrian struck by car road traffic accident", "level_3", weight=0.7)  # V03.10
G.add_edge("pelvic ring fracture open book type B", "level_2", weight=0.85)  # S32.8
G.add_edge("pelvic ring fracture unstable type C", "level_2", weight=0.85)  # S32.8
G.add_edge("penetrating eye injury IOFB", "level_2", weight=0.85)  # S05.5
G.add_edge("perilymph fistula round window", "level_4", weight=0.55)  # H83.09
G.add_edge("perineal laceration fourth degree", "level_2", weight=0.85)  # O70.3
G.add_edge("perineal laceration third degree", "level_2", weight=0.85)  # O70.2
G.add_edge("periventricular leukomalacia PVL", "level_3", weight=0.7)  # P91.2
G.add_edge("persistent pulmonary hypertension newborn PPHN", "level_2", weight=0.85)  # P29.3
G.add_edge("placental insufficiency chronic", "level_2", weight=0.85)  # O43.819
G.add_edge("plantar fascia rupture acute", "level_4", weight=0.55)  # M72.2
G.add_edge("pleurodesis malignant effusion", "level_3", weight=0.7)  # J91.0
G.add_edge("police chemical spray injury", "level_3", weight=0.7)  # Y35.8
G.add_edge("police taser restraint injury", "level_3", weight=0.7)  # Y35.8
G.add_edge("polyhydramnios idiopathic", "level_2", weight=0.85)  # O40.9X0
G.add_edge("porencephaly neonatal", "level_3", weight=0.7)  # Q04.6
G.add_edge("portal vein thrombosis acute non-cirrhotic", "level_3", weight=0.7)  # I81
G.add_edge("post ERCP pancreatitis", "level_3", weight=0.7)  # K86.1
G.add_edge("post-colonoscopy perforation", "level_3", weight=0.7)  # K57.8
G.add_edge("post-operative deep vein thrombosis", "level_3", weight=0.7)  # T81.72
G.add_edge("post-operative ileus", "level_3", weight=0.7)  # K56.0
G.add_edge("post-operative pulmonary embolism", "level_2", weight=0.85)  # T81.71
G.add_edge("post-traumatic headache persistent", "level_3", weight=0.7)  # G44.309
G.add_edge("post-traumatic stress disorder acute combat", "level_4", weight=0.55)  # F43.1
G.add_edge("postpartum endometritis", "level_3", weight=0.7)  # O86.12
G.add_edge("postpartum psychosis", "level_2", weight=0.85)  # F53.1
G.add_edge("postpartum pyrexia puerperal fever non-septic", "level_2", weight=0.85)  # O86.4
G.add_edge("pre-existing type 1 diabetes complicating pregnancy", "level_2", weight=0.85)  # O24.01
G.add_edge("pre-existing type 2 diabetes complicating pregnancy", "level_2", weight=0.85)  # O24.11
G.add_edge("primary biliary cholangitis early stage 1", "level_3", weight=0.7)  # K74.3
G.add_edge("progressive multifocal leukoencephalopathy PML", "level_3", weight=0.7)  # A81.2
G.add_edge("prolonged second stage labour", "level_2", weight=0.85)  # O63.1
G.add_edge("proximal humerus fracture 4-part", "level_3", weight=0.7)  # S42.20
G.add_edge("puerperal mastitis", "level_2", weight=0.85)  # O91.22
G.add_edge("pulmonary contusion bilateral", "level_3", weight=0.7)  # S27.3
G.add_edge("pyelonephritis complicating pregnancy", "level_3", weight=0.7)  # O23.00
G.add_edge("radial head fracture Mason type 3", "level_3", weight=0.7)  # S52.10
G.add_edge("railway level crossing accident", "level_3", weight=0.7)  # V87.0
G.add_edge("reactive arthritis post-campylobacter", "level_3", weight=0.7)  # M02.21
G.add_edge("reactive arthritis post-salmonella", "level_3", weight=0.7)  # M02.21
G.add_edge("relapsing polychondritis auricular chondritis", "level_4", weight=0.55)  # M94.10
G.add_edge("renal laceration grade 3-4", "level_3", weight=0.7)  # S37.063
G.add_edge("respiratory bronchiolitis smoker", "level_3", weight=0.7)  # J84.115
G.add_edge("restrictive cardiomyopathy non-amyloid", "level_2", weight=0.85)  # I42.5
G.add_edge("retained placenta no haemorrhage", "level_2", weight=0.85)  # O73.0
G.add_edge("retained products of conception", "level_3", weight=0.7)  # O72.2
G.add_edge("retained surgical instrument", "level_3", weight=0.7)  # Y65.3
G.add_edge("retinal tear horseshoe", "level_3", weight=0.7)  # H33.3
G.add_edge("retinopathy of prematurity stage 1", "level_4", weight=0.55)  # H35.141
G.add_edge("retinopathy of prematurity stage 3 plus", "level_4", weight=0.55)  # H35.163
G.add_edge("retroperitoneal fibrosis idiopathic", "level_3", weight=0.7)  # N13.5
G.add_edge("rheumatoid arthritis complicating pregnancy", "level_2", weight=0.85)  # O99.311
G.add_edge("rolando fracture comminuted", "level_3", weight=0.7)  # S62.20
G.add_edge("scalp laceration", "level_3", weight=0.7)  # S01.00
G.add_edge("scaphoid fracture non-union avascular", "level_3", weight=0.7)  # S62.00
G.add_edge("sclerema neonatorum", "level_2", weight=0.85)  # P83.0
G.add_edge("scorpion sting neurotoxic", "level_2", weight=0.85)  # X22
G.add_edge("scrotal haematoma blunt trauma", "level_3", weight=0.7)  # S30.2
G.add_edge("secondary postpartum haemorrhage", "level_2", weight=0.85)  # O72.2
G.add_edge("self-harm cutting wrist", "level_2", weight=0.85)  # X78
G.add_edge("self-harm drowning intentional", "level_1", weight=1.0)  # X71
G.add_edge("self-harm hanging near-fatal", "level_2", weight=0.85)  # X70
G.add_edge("self-harm jumping from height", "level_2", weight=0.85)  # X80
G.add_edge("self-harm overdose medication", "level_2", weight=0.85)  # X65
G.add_edge("serum sickness drug reaction 1-3 weeks", "level_2", weight=0.85)  # T80.69
G.add_edge("severe hypothermia below 28C cardiac arrest", "level_1", weight=1.0)  # T68
G.add_edge("severe preeclampsia with severe features", "level_1", weight=1.0)  # O14.12
G.add_edge("sickle cell splenic sequestration crisis", "level_3", weight=0.7)  # D57.02
G.add_edge("sickle cell stroke ischaemic child", "level_3", weight=0.7)  # D57.01
G.add_edge("sickle cell vaso-occlusive crisis acute chest", "level_3", weight=0.7)  # D57.01
G.add_edge("small bowel volvulus", "level_3", weight=0.7)  # K56.2
G.add_edge("snake bite pit viper", "level_3", weight=0.7)  # X19
G.add_edge("spider bite necrotic black widow", "level_3", weight=0.7)  # X21
G.add_edge("spinal cord infarction anterior", "level_3", weight=0.7)  # G95.11
G.add_edge("spinal cord injury autonomic dysreflexia", "level_2", weight=0.85)  # G99.0
G.add_edge("splenic laceration grade 3", "level_2", weight=0.85)  # S36.031
G.add_edge("splenic laceration grade 4-5 vascular", "level_1", weight=1.0)  # S36.032
G.add_edge("spontaneous intestinal perforation SIP premature", "level_2", weight=0.85)  # P78.1
G.add_edge("sternal fracture", "level_3", weight=0.7)  # S22.2
G.add_edge("struck by falling object", "level_3", weight=0.7)  # W20
G.add_edge("succenturiate placenta accessory lobe", "level_2", weight=0.85)  # O43.199
G.add_edge("sudden hearing loss with tinnitus", "level_4", weight=0.55)  # H91.20
G.add_edge("suicide attempt firearm", "level_2", weight=0.85)  # X74
G.add_edge("superimposed preeclampsia on chronic hypertension", "level_1", weight=1.0)  # O11.9
G.add_edge("supervision high-risk pregnancy elderly primigravida", "level_2", weight=0.85)  # O09.52
G.add_edge("supervision high-risk pregnancy grand multipara", "level_2", weight=0.85)  # O09.4
G.add_edge("supervision pregnancy with history of recurrent miscarriage", "level_2", weight=0.85)  # O09.29
G.add_edge("supervision pregnancy with infertility", "level_2", weight=0.85)  # O09.00
G.add_edge("supracondylar humerus fracture child", "level_3", weight=0.7)  # S42.40
G.add_edge("surgical site infection deep organ space", "level_2", weight=0.85)  # T81.43
G.add_edge("surgical site infection superficial", "level_2", weight=0.85)  # T81.41
G.add_edge("synthetic opioid fentanyl analogue", "level_2", weight=0.85)  # T40.4X
G.add_edge("talus fracture neck Hawkins", "level_2", weight=0.85)  # S92.10
G.add_edge("thalassaemia intermedia", "level_1", weight=1.0)  # D56.1
G.add_edge("thalassaemia major transfusion dependent", "level_1", weight=1.0)  # D56.1
G.add_edge("tibial plateau fracture Schatzker 4-6", "level_3", weight=0.7)  # S82.10
G.add_edge("tibial shaft fracture open grade 3", "level_3", weight=0.7)  # S82.20
G.add_edge("tick bite Lyme prophylaxis", "level_3", weight=0.7)  # W57
G.add_edge("tracheal stenosis post-tracheostomy", "level_3", weight=0.7)  # J95.03
G.add_edge("transfusion reaction haemolytic acute", "level_2", weight=0.85)  # T80.31
G.add_edge("transfusion related acute lung injury TRALI", "level_2", weight=0.85)  # J95.84
G.add_edge("transient neonatal diabetes mellitus", "level_2", weight=0.85)  # P70.2
G.add_edge("transient neonatal hypothyroidism", "level_2", weight=0.85)  # P72.2
G.add_edge("traumatic aortic injury grade 1-2", "level_3", weight=0.7)  # S25.0
G.add_edge("traumatic brain injury moderate", "level_3", weight=0.7)  # S06.9
G.add_edge("traumatic cardiac rupture", "level_1", weight=1.0)  # S26.0
G.add_edge("traumatic diaphragm rupture", "level_3", weight=0.7)  # S27.8
G.add_edge("traumatic haemopneumothorax", "level_3", weight=0.7)  # S27.2
G.add_edge("traumatic hyphema", "level_2", weight=0.85)  # H21.0
G.add_edge("tricyclic antidepressant overdose", "level_2", weight=0.85)  # T43.01
G.add_edge("tropical spastic paraparesis HTLV-1", "level_2", weight=0.85)  # G04.1
G.add_edge("tropical spastic paraparesis", "level_2", weight=0.85)  # G04.1
G.add_edge("twin transfusion syndrome TTTS", "level_2", weight=0.85)  # P02.3
G.add_edge("unspecified maternal hypertension complicating delivery", "level_2", weight=0.85)  # O16.9
G.add_edge("upper airway resistance syndrome UARS", "level_3", weight=0.7)  # G47.33
G.add_edge("urethral rupture bulbar", "level_2", weight=0.85)  # S37.30
G.add_edge("urethral rupture membranous pelvic", "level_2", weight=0.85)  # S37.30
G.add_edge("urinary tract infection complicating pregnancy", "level_2", weight=0.85)  # O23.40
G.add_edge("uterine rupture scar", "level_1", weight=1.0)  # O71.1
G.add_edge("varicose veins vulva perineum pregnancy", "level_2", weight=0.85)  # O22.10
G.add_edge("vestibular migraine with aura", "level_4", weight=0.55)  # H81.49
G.add_edge("vitreous detachment posterior acute", "level_4", weight=0.55)  # H43.8
G.add_edge("volar plate injury hyperextension PIP", "level_3", weight=0.7)  # S63.61
G.add_edge("warfarin overdose bleeding", "level_2", weight=0.85)  # T45.51
G.add_edge("water hemlock Cicuta poisoning", "level_2", weight=0.85)  # T62.2X
G.add_edge("water transport accident drowning", "level_1", weight=1.0)  # V92.0
G.add_edge("whiplash associated disorder grade 2", "level_3", weight=0.7)  # S13.4
G.add_edge("whiplash associated disorder grade 3", "level_3", weight=0.7)  # S13.4
G.add_edge("wound infection caesarean section", "level_3", weight=0.7)  # O86.01
G.add_edge("wrong site surgery", "level_1", weight=1.0)  # Y65.5
G.add_edge("xylazine adulterated fentanyl wound", "level_2", weight=0.85)  # T40.4X
G.add_edge("zygomatic fracture tripod", "level_3", weight=0.7)  # S02.40

# ============================================================
# v3 ADDITIONS
# ============================================================

# --- R-CHAPTER SYMPTOM NODES → TRIAGE ---

G.add_edge("abdominal pain unspecified", "level_3", weight=0.70)  # R10.9
G.add_edge("abnormal ECG", "level_3", weight=0.70)  # R94.31
G.add_edge("allodynia", "level_3", weight=0.70)  # R20.8
G.add_edge("amnesia", "level_3", weight=0.70)  # R41.3
G.add_edge("anorexia decreased appetite", "level_3", weight=0.70)  # R63.0
G.add_edge("ascites", "level_3", weight=0.70)  # R18
G.add_edge("ataxia unspecified", "level_3", weight=0.70)  # R27.0
G.add_edge("bloating", "level_3", weight=0.70)  # R14.0
G.add_edge("bradycardia", "level_3", weight=0.70)  # R00.1
G.add_edge("chest pain unspecified", "level_3", weight=0.70)  # R07.9
G.add_edge("chills", "level_3", weight=0.70)  # R68.83
G.add_edge("clubbing", "level_3", weight=0.70)  # R68.3
G.add_edge("cognitive decline", "level_3", weight=0.70)  # R41.89
G.add_edge("coma", "level_3", weight=0.70)  # R40.20
G.add_edge("cough", "level_3", weight=0.70)  # R05.9
G.add_edge("cramp and spasm", "level_3", weight=0.70)  # R25.2
G.add_edge("cyanosis", "level_3", weight=0.70)  # R23.0
G.add_edge("delusion", "level_3", weight=0.70)  # R44.3
G.add_edge("diarrhea", "level_3", weight=0.70)  # R19.7
G.add_edge("disorientation", "level_3", weight=0.70)  # R41.3
G.add_edge("dizziness vertigo", "level_3", weight=0.70)  # R42
G.add_edge("dysphagia", "level_3", weight=0.70)  # R13.1
G.add_edge("dyspnea", "level_3", weight=0.70)  # R06.0
G.add_edge("dysuria", "level_3", weight=0.70)  # R30.0
G.add_edge("edema generalized", "level_3", weight=0.70)  # R60.1
G.add_edge("elevated CRP", "level_3", weight=0.70)  # R79.82
G.add_edge("elevated ESR", "level_3", weight=0.70)  # R70.0
G.add_edge("elevated PSA", "level_3", weight=0.70)  # R97.20
G.add_edge("elevated troponin", "level_3", weight=0.70)  # R79.89
G.add_edge("epigastric pain", "level_3", weight=0.70)  # R10.13
G.add_edge("failure to thrive infant", "level_3", weight=0.70)  # R62.51
G.add_edge("falls", "level_3", weight=0.70)  # R55
G.add_edge("fasciculation", "level_3", weight=0.70)  # R25.3
G.add_edge("fatigue", "level_3", weight=0.70)  # R53.83
G.add_edge("febrile seizure complex", "level_3", weight=0.70)  # R56.01
G.add_edge("febrile seizure simple", "level_3", weight=0.70)  # R56.00
G.add_edge("fecal incontinence", "level_3", weight=0.70)  # R15
G.add_edge("fever of unknown origin", "level_3", weight=0.70)  # R50.9
G.add_edge("fever unspecified", "level_3", weight=0.70)  # R50.9
G.add_edge("flatulence", "level_3", weight=0.70)  # R14.3
G.add_edge("flushing", "level_3", weight=0.70)  # R23.2
G.add_edge("gait abnormality", "level_3", weight=0.70)  # R26.9
G.add_edge("glycosuria", "level_3", weight=0.70)  # R81
G.add_edge("hallucination", "level_3", weight=0.70)  # R44.3
G.add_edge("headache unspecified", "level_3", weight=0.70)  # R51.9
G.add_edge("heartburn", "level_3", weight=0.70)  # R12
G.add_edge("hematuria", "level_3", weight=0.70)  # R31.9
G.add_edge("hemoptysis", "level_3", weight=0.70)  # R04.2
G.add_edge("hepatomegaly", "level_3", weight=0.70)  # R16.0
G.add_edge("hepatosplenomegaly", "level_3", weight=0.70)  # R16.2
G.add_edge("hiccups", "level_3", weight=0.70)  # R06.6
G.add_edge("hyperesthesia", "level_3", weight=0.70)  # R20.3
G.add_edge("jaundice", "level_3", weight=0.70)  # R17
G.add_edge("ketonuria", "level_3", weight=0.70)  # R82.4
G.add_edge("left lower quadrant pain", "level_3", weight=0.70)  # R10.32
G.add_edge("left upper quadrant pain", "level_3", weight=0.70)  # R10.12
G.add_edge("livedo reticularis", "level_3", weight=0.70)  # R23.1
G.add_edge("livedo reticularis primary", "level_3", weight=0.70)  # R23.1
G.add_edge("lymphadenopathy", "level_3", weight=0.70)  # R59.9
G.add_edge("malaise", "level_3", weight=0.70)  # R53.81
G.add_edge("masked hypertension", "level_3", weight=0.70)  # R03.0
G.add_edge("microalbuminuria", "level_3", weight=0.70)  # R80.1
G.add_edge("nausea alone", "level_3", weight=0.70)  # R11.0
G.add_edge("nausea with vomiting", "level_3", weight=0.70)  # R11.2
G.add_edge("night sweats", "level_3", weight=0.70)  # R61
G.add_edge("nocturia", "level_3", weight=0.70)  # R35.1
G.add_edge("numbness", "level_3", weight=0.70)  # R20.0
G.add_edge("odynophagia", "level_3", weight=0.70)  # R13.10
G.add_edge("oliguria", "level_3", weight=0.70)  # R34
G.add_edge("orthopnea", "level_3", weight=0.70)  # R06.01
G.add_edge("pain unspecified", "level_3", weight=0.70)  # R52
G.add_edge("pallor", "level_3", weight=0.70)  # R23.1
G.add_edge("palpitations", "level_3", weight=0.70)  # R00.2
G.add_edge("paroxysmal nocturnal dyspnea", "level_3", weight=0.70)  # R06.09
G.add_edge("peripheral edema", "level_3", weight=0.70)  # R60.0
G.add_edge("periumbilical pain", "level_3", weight=0.70)  # R10.2
G.add_edge("petechiae", "level_3", weight=0.70)  # R23.3
G.add_edge("pleuritic chest pain", "level_3", weight=0.70)  # R07.81
G.add_edge("pneumaturia", "level_3", weight=0.70)  # R39.89
G.add_edge("polydipsia", "level_3", weight=0.70)  # R63.1
G.add_edge("polyphagia", "level_3", weight=0.70)  # R63.2
G.add_edge("polyuria", "level_3", weight=0.70)  # R35.8
G.add_edge("positive tuberculin skin test", "level_3", weight=0.70)  # R76.11
G.add_edge("precordial chest pain", "level_3", weight=0.70)  # R07.2
G.add_edge("proteinuria", "level_3", weight=0.70)  # R80.9
G.add_edge("rash", "level_3", weight=0.70)  # R21
G.add_edge("rebound tenderness peritonism", "level_3", weight=0.70)  # R10.8
G.add_edge("right lower quadrant pain", "level_3", weight=0.70)  # R10.31
G.add_edge("right upper quadrant pain", "level_3", weight=0.70)  # R10.11
G.add_edge("salt wasting cerebral", "level_3", weight=0.70)  # R63.1
G.add_edge("somnolence", "level_3", weight=0.70)  # R40.0
G.add_edge("splenomegaly", "level_3", weight=0.70)  # R16.1
G.add_edge("stridor", "level_3", weight=0.70)  # R06.1
G.add_edge("stupor", "level_3", weight=0.70)  # R40.1
G.add_edge("syncope", "level_3", weight=0.70)  # R55
G.add_edge("tachycardia unspecified", "level_3", weight=0.70)  # R00.0
G.add_edge("tenesmus", "level_3", weight=0.70)  # R19.8
G.add_edge("thunderclap headache", "level_3", weight=0.70)  # R51.9
G.add_edge("tingling paraesthesia", "level_3", weight=0.70)  # R20.2
G.add_edge("tremor", "level_3", weight=0.70)  # R25.1
G.add_edge("urinary frequency", "level_3", weight=0.70)  # R35.0
G.add_edge("urinary incontinence", "level_3", weight=0.70)  # R32
G.add_edge("urinary retention", "level_3", weight=0.70)  # R33.9
G.add_edge("urinary retention acute", "level_3", weight=0.70)  # R33.8
G.add_edge("urinary urgency", "level_3", weight=0.70)  # R39.15
G.add_edge("vasovagal syncope", "level_3", weight=0.70)  # R55
G.add_edge("weight gain", "level_3", weight=0.70)  # R63.5
G.add_edge("weight loss unintentional", "level_3", weight=0.70)  # R63.4
G.add_edge("wheezing", "level_3", weight=0.70)  # R06.2
G.add_edge("white coat hypertension", "level_3", weight=0.70)  # R03.0

# --- NEW BATCH 2 SYMPTOM→DISEASE + DISEASE→TRIAGE EDGES ---

G.add_edge("arms weaker than legs elderly hyperextension stenosic cervical", "central cord syndrome hyperextension", weight=0.9)
G.add_edge("central cord upper limb weakness", "central cord syndrome hyperextension", weight=0.75)
G.add_edge("central cord syndrome hyperextension", "level_2", weight=0.85)  # S14.128A

G.add_edge("ipsilateral motor loss contralateral pain temperature loss penetrating", "Brown-Sequard hemi-cord", weight=0.9)
G.add_edge("hemicord syndrome", "Brown-Sequard hemi-cord", weight=0.75)
G.add_edge("Brown-Sequard hemi-cord", "level_2", weight=0.85)  # S14.124A

G.add_edge("comminuted intra-articular base first metacarpal T-Y shaped", "Rolando fracture comminuted thumb", weight=0.9)
G.add_edge("Rolando comminuted Bennett variant", "Rolando fracture comminuted thumb", weight=0.75)
G.add_edge("Rolando fracture comminuted thumb", "level_3", weight=0.7)  # S62.211A

G.add_edge("posterior glenohumeral dislocation fixed internal rotation seizure electric shock missed", "posterior shoulder dislocation locked", weight=0.9)
G.add_edge("locked posterior dislocation shoulder", "posterior shoulder dislocation locked", weight=0.75)
G.add_edge("posterior shoulder dislocation locked", "level_3", weight=0.7)  # S43.022A

G.add_edge("suprapatellar tear inability extend knee palpable defect elderly CKD", "quadriceps tendon rupture", weight=0.9)
G.add_edge("quadriceps tendon complete rupture", "quadriceps tendon rupture", weight=0.75)
G.add_edge("quadriceps tendon rupture", "level_3", weight=0.7)  # S76.122A

G.add_edge("medial meniscal root tear rapid compartment collapse extrusion MRI", "meniscus root tear medial", weight=0.9)
G.add_edge("posterior medial meniscal root", "meniscus root tear medial", weight=0.75)
G.add_edge("meniscus root tear medial", "level_3", weight=0.7)  # S83.201A

G.add_edge("posterior heel pain squeeze test stress fracture calcaneus runner", "calcaneal stress fracture athlete", weight=0.9)
G.add_edge("calcaneal stress fracture compression test", "calcaneal stress fracture athlete", weight=0.75)
G.add_edge("calcaneal stress fracture athlete", "level_3", weight=0.7)  # M84.371A

G.add_edge("tarsal navicular stress fracture dorsal midfoot pain CT required N spot", "navicular stress fracture tarsal", weight=0.9)
G.add_edge("navicular stress fracture high risk", "navicular stress fracture tarsal", weight=0.75)
G.add_edge("navicular stress fracture tarsal", "level_3", weight=0.7)  # M84.371A

G.add_edge("bradycardia PVCs bidirectional VT xanthopsia nausea digoxin toxicity Fab antibody", "digoxin toxicity cardiac arrhythmia", weight=0.9)
G.add_edge("digoxin toxicity bidirectional VT", "digoxin toxicity cardiac arrhythmia", weight=0.75)
G.add_edge("digoxin toxicity cardiac arrhythmia", "level_2", weight=0.85)  # T46.0X1A

G.add_edge("wide QRS seizures hypotension sodium bicarbonate TCA amitriptyline imipramine", "tricyclic antidepressant overdose QRS", weight=0.9)
G.add_edge("TCA overdose QRS widening", "tricyclic antidepressant overdose QRS", weight=0.75)
G.add_edge("tricyclic antidepressant overdose QRS", "level_1", weight=1.0)  # T43.011A

G.add_edge("iron ingestion child vomiting bleeding 4 phases deferoxamine chelation", "iron overdose paediatric", weight=0.9)
G.add_edge("paediatric iron poisoning phases", "iron overdose paediatric", weight=0.75)
G.add_edge("iron overdose paediatric", "level_2", weight=0.85)  # T45.4X1A

G.add_edge("long bone fracture petechiae hypoxia confusion triad fat embolism 24-72h", "fat embolism syndrome fracture", weight=0.9)
G.add_edge("fat embolism syndrome Gurd criteria", "fat embolism syndrome fracture", weight=0.75)
G.add_edge("fat embolism syndrome fracture", "level_2", weight=0.85)  # T79.1XXA

G.add_edge("Bacillus anthracis spore inhalation widened mediastinum bioterrorism", "inhalation anthrax bioterrorism", weight=0.9)
G.add_edge("woolsorters disease inhalation anthrax", "inhalation anthrax bioterrorism", weight=0.75)
G.add_edge("inhalation anthrax bioterrorism", "level_1", weight=1.0)  # A22.1

G.add_edge("hypertension headache after 48h postpartum eclampsia risk late onset", "postpartum preeclampsia late onset", weight=0.9)
G.add_edge("late postpartum preeclampsia", "postpartum preeclampsia late onset", weight=0.75)
G.add_edge("postpartum preeclampsia late onset", "level_2", weight=0.85)  # O14.05

G.add_edge("uterine scar dehiscence incomplete rupture thin lower segment prior LSCS", "uterine dehiscence scar", weight=0.9)
G.add_edge("lower segment dehiscence previous caesarean", "uterine dehiscence scar", weight=0.75)
G.add_edge("uterine dehiscence scar", "level_2", weight=0.85)  # O71.81

G.add_edge("mild thrombocytopenia pregnancy benign no treatment third trimester >70", "gestational thrombocytopenia benign", weight=0.9)
G.add_edge("pregnancy thrombocytopenia benign gestational", "gestational thrombocytopenia benign", weight=0.75)
G.add_edge("gestational thrombocytopenia benign", "level_4", weight=0.55)  # O99.01

G.add_edge("placenta accreta increta percreta abnormal trophoblast invasion previous caesarean scar", "morbidly adherent placenta accreta", weight=0.9)
G.add_edge("morbidly adherent placenta massive haemorrhage", "morbidly adherent placenta accreta", weight=0.75)
G.add_edge("morbidly adherent placenta accreta", "level_1", weight=1.0)  # O43.211

G.add_edge("transverse lie shoulder presentation obstructed labour neglected", "shoulder presentation transverse lie", weight=0.9)
G.add_edge("shoulder presentation dystocia obstructed", "shoulder presentation transverse lie", weight=0.75)
G.add_edge("shoulder presentation transverse lie", "level_2", weight=0.85)  # O32.2XXX

G.add_edge("third trimester nausea jaundice coagulopathy microvesicular fat liver LCHAD", "acute fatty liver of pregnancy", weight=0.9)
G.add_edge("AFLP acute liver failure pregnancy", "acute fatty liver of pregnancy", weight=0.75)
G.add_edge("acute fatty liver of pregnancy", "level_1", weight=1.0)  # O26.61

G.add_edge("heart failure last month pregnancy or 5 months after birth dilated cardiomyopathy", "peripartum cardiomyopathy PPCM", weight=0.9)
G.add_edge("PPCM peripartum heart failure", "peripartum cardiomyopathy PPCM", weight=0.75)
G.add_edge("peripartum cardiomyopathy PPCM", "level_2", weight=0.85)  # O90.3

G.add_edge("multiple bee wasp sting venom overload haemolysis renal failure massive envenomation", "bee sting multiple systemic", weight=0.9)
G.add_edge("mass envenomation bee swarm", "bee sting multiple systemic", weight=0.75)
G.add_edge("bee sting multiple systemic", "level_2", weight=0.85)  # W57.XXXA

G.add_edge("button battery oesophagus child liquefactive necrosis 2h urgent removal", "foreign body oesophagus coin button battery", weight=0.9)
G.add_edge("disc battery oesophageal impaction child", "foreign body oesophagus coin button battery", weight=0.75)
G.add_edge("foreign body oesophagus coin button battery", "level_1", weight=1.0)  # T18.120A

G.add_edge("subdural haematoma retinal haemorrhages no explanation child abuse shaken baby", "non-accidental injury child abuse head", weight=0.9)
G.add_edge("abusive head trauma AHT shaken", "non-accidental injury child abuse head", weight=0.75)
G.add_edge("non-accidental injury child abuse head", "level_1", weight=1.0)  # T74.12XA

G.add_edge("posterior rib fractures corner fractures metaphyseal different ages suspicious", "child physical abuse fracture", weight=0.9)
G.add_edge("non-accidental fracture child", "child physical abuse fracture", weight=0.75)
G.add_edge("child physical abuse fracture", "level_2", weight=0.85)  # T74.12XA

G.add_edge("severe RSV bronchiolitis infant <6 months hypoxia apnea HFNC CPAP", "RSV bronchiolitis infant severe", weight=0.9)
G.add_edge("severe infant RSV hypoxia apnea", "RSV bronchiolitis infant severe", weight=0.75)
G.add_edge("RSV bronchiolitis infant severe", "level_2", weight=0.85)  # J21.0

G.add_edge("ileocolic intussusception toddler colicky pain drawing up legs currant jelly stool", "intussusception ileocolic toddler", weight=0.9)
G.add_edge("toddler intussusception colicky", "intussusception ileocolic toddler", weight=0.75)
G.add_edge("intussusception ileocolic toddler", "level_2", weight=0.85)  # K56.1

G.add_edge("incomplete Kawasaki fever 5 days not all criteria CRP echo coronary artery", "Kawasaki disease atypical", weight=0.9)
G.add_edge("atypical Kawasaki coronary risk", "Kawasaki disease atypical", weight=0.75)
G.add_edge("Kawasaki disease atypical", "level_2", weight=0.85)  # M30.3

G.add_edge("febrile seizure lasting >15 min complex diazepam lorazepam IV treatment", "febrile seizure prolonged over 15 min", weight=0.9)
G.add_edge("prolonged febrile seizure >15 min", "febrile seizure prolonged over 15 min", weight=0.75)
G.add_edge("febrile seizure prolonged over 15 min", "level_2", weight=0.85)  # R56.01

G.add_edge("whooping cough infant apnea cyanosis paroxysmal post-tussive vomit lymphocytosis", "pertussis infants paroxysmal cough", weight=0.9)
G.add_edge("Bordetella pertussis infant apnea", "pertussis infants paroxysmal cough", weight=0.75)
G.add_edge("pertussis infants paroxysmal cough", "level_2", weight=0.85)  # A37.01

G.add_edge("Neisseria meningitidis child neck stiffness purpuric rash photophobia LP", "meningitis child bacterial Neisseria", weight=0.9)
G.add_edge("meningococcal meningitis child purpura", "meningitis child bacterial Neisseria", weight=0.75)
G.add_edge("meningitis child bacterial Neisseria", "level_1", weight=1.0)  # A39.0

G.add_edge("GAS streptococcal toxic shock necrotizing fasciitis rapid progression surgery", "group A strep invasive necrotizing fasciitis", weight=0.9)
G.add_edge("group A strep TSS STSS necrotizing", "group A strep invasive necrotizing fasciitis", weight=0.75)
G.add_edge("group A strep invasive necrotizing fasciitis", "level_1", weight=1.0)  # A48.0

G.add_edge("SVCS facial oedema arm swelling dilated neck veins NSCLC lymphoma SVCO", "superior vena cava syndrome malignant", weight=0.9)
G.add_edge("SVC obstruction lung lymphoma malignant", "superior vena cava syndrome malignant", weight=0.75)
G.add_edge("superior vena cava syndrome malignant", "level_2", weight=0.85)  # I87.1

G.add_edge("MSCC metastatic spinal cord compression back pain paraplegia dexamethasone RT urgency", "spinal cord compression metastatic", weight=0.9)
G.add_edge("metastatic spinal cord compression", "spinal cord compression metastatic", weight=0.75)
G.add_edge("spinal cord compression metastatic", "level_1", weight=1.0)  # G99.2

G.add_edge("malignancy PTHrP hypercalcaemia polyuria polydipsia confusion zoledronic acid", "hypercalcaemia of malignancy PTHrP", weight=0.9)
G.add_edge("malignant hypercalcaemia humoral", "hypercalcaemia of malignancy PTHrP", weight=0.75)
G.add_edge("hypercalcaemia of malignancy PTHrP", "level_2", weight=0.85)  # E83.52

G.add_edge("febrile neutropenia ANC <500 broad spectrum antibiotics urgent oncology emergency", "neutropenic sepsis oncology", weight=0.9)
G.add_edge("neutropenic fever oncology broad spectrum", "neutropenic sepsis oncology", weight=0.75)
G.add_edge("neutropenic sepsis oncology", "level_1", weight=1.0)  # D70.1

G.add_edge("immune related adverse event IRAe pneumonitis PD-1 PDL-1 CTLA-4 immunotherapy", "immune checkpoint inhibitor pneumonitis", weight=0.9)
G.add_edge("ICI pneumonitis irAE", "immune checkpoint inhibitor pneumonitis", weight=0.75)
G.add_edge("immune checkpoint inhibitor pneumonitis", "level_2", weight=0.85)  # J70.2

G.add_edge("immune checkpoint colitis diarrhoea PD-1 CTLA-4 steroids infliximab irAE", "immune checkpoint colitis irAE", weight=0.9)
G.add_edge("irAE colitis immunotherapy", "immune checkpoint colitis irAE", weight=0.75)
G.add_edge("immune checkpoint colitis irAE", "level_3", weight=0.7)  # K52.2

G.add_edge("immune mediated hepatitis elevated AST ALT checkpoint steroids dose threshold", "immune checkpoint hepatitis irAE", weight=0.9)
G.add_edge("irAE hepatitis immunotherapy", "immune checkpoint hepatitis irAE", weight=0.75)
G.add_edge("immune checkpoint hepatitis irAE", "level_3", weight=0.7)  # K75.4

G.add_edge("CAR-T therapy cytokine storm CRS fever hypoxia hypotension tocilizumab grading", "CAR-T cell cytokine release syndrome", weight=0.9)
G.add_edge("CRS cytokine release CAR-T", "CAR-T cell cytokine release syndrome", weight=0.75)
G.add_edge("CAR-T cell cytokine release syndrome", "level_1", weight=1.0)  # T45.1X5A

G.add_edge("immune effector cell neurotoxicity CAR-T confusion aphasia ICANS dexamethasone", "ICANS immune effector cell neurotoxicity", weight=0.9)
G.add_edge("ICANS CAR-T neurotoxicity", "ICANS immune effector cell neurotoxicity", weight=0.75)
G.add_edge("ICANS immune effector cell neurotoxicity", "level_2", weight=0.85)  # T45.1X5A

G.add_edge("clozapine induced neutropenia ANC <500 mandatory monitoring stop drug", "clozapine agranulocytosis", weight=0.9)
G.add_edge("clozapine haematological toxicity", "clozapine agranulocytosis", weight=0.75)
G.add_edge("clozapine agranulocytosis", "level_1", weight=1.0)  # D70.2

G.add_edge("lithium level >1.5 tremor vomiting ataxia renal failure coarse tremor confusion", "lithium toxicity acute on chronic", weight=0.9)
G.add_edge("lithium toxicity acute chronic", "lithium toxicity acute on chronic", weight=0.75)
G.add_edge("lithium toxicity acute on chronic", "level_2", weight=0.85)  # T43.595A

G.add_edge("malignant catatonia hyperthermia autonomic instability stupor lorazepam ECT", "malignant catatonia life threatening", weight=0.9)
G.add_edge("malignant catatonia NMS-like", "malignant catatonia life threatening", weight=0.75)
G.add_edge("malignant catatonia life threatening", "level_1", weight=1.0)  # F06.1

G.add_edge("serious suicide attempt overdose hanging laceration medical stabilisation psychiatric", "suicide attempt serious self harm", weight=0.9)
G.add_edge("attempted suicide serious intent", "suicide attempt serious self harm", weight=0.75)
G.add_edge("suicide attempt serious self harm", "level_1", weight=1.0)  # X84.XXXA

G.add_edge("cold water immersion submersion rescue resuscitation not dead until warm", "drowning cold water submersion", weight=0.9)
G.add_edge("cold water drowning resuscitation warm", "drowning cold water submersion", weight=0.75)
G.add_edge("drowning cold water submersion", "level_2", weight=0.85)  # T75.1XXA

G.add_edge("heat exhaustion sweating weakness cool clammy skin temperature <40 IVF", "heat exhaustion dehydration", weight=0.9)
G.add_edge("heat exhaustion IV fluids cooling", "heat exhaustion dehydration", weight=0.75)
G.add_edge("heat exhaustion dehydration", "level_3", weight=0.7)  # T67.3XXA

G.add_edge("crush syndrome rhabdomyolysis myoglobinuria AKI compartment syndrome IVF bicarbonate", "crush injury reperfusion rhabdomyolysis", weight=0.9)
G.add_edge("crush syndrome rhabdo AKI", "crush injury reperfusion rhabdomyolysis", weight=0.75)
G.add_edge("crush injury reperfusion rhabdomyolysis", "level_2", weight=0.85)  # T79.6XXA

G.add_edge("open globe eye injury seidel test vitreous prolapse protective shield urgent surgery", "open globe injury eye", weight=0.9)
G.add_edge("ruptured globe penetrating eye", "open globe injury eye", weight=0.75)
G.add_edge("open globe injury eye", "level_2", weight=0.85)  # S05.5XXA

G.add_edge("alkali chemical eye burn continuous irrigation Morgan lens limbal ischaemia", "chemical eye injury alkali", weight=0.9)
G.add_edge("alkali eye burn chemical emergency", "chemical eye injury alkali", weight=0.75)
G.add_edge("chemical eye injury alkali", "level_1", weight=1.0)  # T26.0XXA

G.add_edge("penetrating abdominal wound evisceration haemodynamically unstable laparotomy", "penetrating abdominal trauma", weight=0.9)
G.add_edge("abdominal stab gunshot penetrating", "penetrating abdominal trauma", weight=0.75)
G.add_edge("penetrating abdominal trauma", "level_1", weight=1.0)  # S31.9XXA

G.add_edge(">1500ml blood pleural space chest drain surgery ATLS massive haemothorax", "massive haemothorax trauma", weight=0.9)
G.add_edge("massive haemothorax thoracotomy", "massive haemothorax trauma", weight=0.75)
G.add_edge("massive haemothorax trauma", "level_1", weight=1.0)  # J94.2

G.add_edge("bilateral multiple rib fractures pulmonary contusion ventilation pain management", "rib fractures multiple bilateral", weight=0.9)
G.add_edge("multiple bilateral ribs fracture", "rib fractures multiple bilateral", weight=0.75)
G.add_edge("rib fractures multiple bilateral", "level_2", weight=0.85)  # S22.41XA

G.add_edge("open book pelvic fracture massive haemorrhage pelvic binder resuscitation REBOA", "pelvic fracture open book", weight=0.9)
G.add_edge("pelvic ring disruption haemorrhage", "pelvic fracture open book", weight=0.75)
G.add_edge("pelvic fracture open book", "level_1", weight=1.0)  # S32.8XXA
