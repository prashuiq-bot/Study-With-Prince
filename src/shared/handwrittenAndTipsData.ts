export type DiagramKind =
  | 'cardiac-cycle'
  | 'nephron'
  | 'adpie'
  | 'infection-chain'
  | 'adme'
  | 'shock-triage'
  | 'anc-timeline'
  | 'immunization';

export interface HandwrittenNoteSection {
  heading: string;
  tag: string;
  points: string[];
  highlight?: string;
}

export interface FlowchartStep {
  label: string;
  detail: string;
  tone: 'blue' | 'teal' | 'amber' | 'rose';
}

export interface HandwrittenNote {
  id: string;
  title: string;
  subject: string;
  semesterId: number;
  unit: string;
  examWeight: string;
  readMinutes: number;
  pdfSizeEstimate: string;
  diagramType: DiagramKind;
  diagramCaption: string;
  summary: string;
  sections: HandwrittenNoteSection[];
  flowchartTitle: string;
  flowchartSteps: FlowchartStep[];
  mnemonic: {
    title: string;
    code: string;
    breakdown: Array<{ letter: string; meaning: string }>;
  };
  clinicalPearls: string[];
  examTips: string[];
}

export interface StudyTipItem {
  id: string;
  title: string;
  tagline: string;
  howToSteps: string[];
  nursingExample: string;
  timeImpact: string;
}

export interface MnemonicCard {
  id: string;
  code: string;
  topic: string;
  subject: string;
  items: Array<{ letter: string; text: string }>;
}

export interface ChecklistDay {
  id: string;
  day: string;
  focus: string;
  tasks: Array<{ id: string; label: string }>;
}

export const HANDWRITTEN_NOTES: HandwrittenNote[] = [
  {
    id: 'hw-cardiac-cycle',
    title: 'Human Heart & Cardiac Cycle',
    subject: 'Anatomy & Physiology',
    semesterId: 1,
    unit: 'Unit 4 · Cardiovascular System',
    examWeight: '10 Marks · Long Answer',
    readMinutes: 9,
    pdfSizeEstimate: '420 KB',
    diagramType: 'cardiac-cycle',
    diagramCaption: 'Labelled schematic showing 4 chambers, valves, and dual circulation arrows.',
    summary:
      'Complete handwritten-style breakdown of heart chambers, valves, blood flow pathway, and the 0.8-second cardiac cycle with heart sounds S1 and S2.',
    sections: [
      {
        heading: '1. Four Chambers & Heart Valves',
        tag: 'Must Draw',
        points: [
          'Right Atrium (RA): Receives deoxygenated blood from SVC, IVC, and coronary sinus.',
          'Right Ventricle (RV): Pumps blood to lungs via pulmonary artery through the pulmonary valve.',
          'Left Atrium (LA): Receives oxygenated blood from 4 pulmonary veins.',
          'Left Ventricle (LV): Thickest muscular wall; pumps blood into the aorta for systemic flow.',
          'AV Valves: Tricuspid (right, 3 cusps) & Bicuspid/Mitral (left, 2 cusps) prevent backflow.',
          'Semilunar Valves: Pulmonary & Aortic valves prevent blood from returning to ventricles.',
        ],
        highlight: 'Normal adult weight: ~250 g (female) to 300 g (male). Cardiac Output = HR x SV (~5 L/min).',
      },
      {
        heading: '2. Cardiac Cycle Phases (Total: 0.8 sec at 75 bpm)',
        tag: 'High Yield',
        points: [
          'Atrial Systole (0.1 sec): SA node fires; atria contract to push the final 20% blood into ventricles.',
          'Ventricular Systole (0.3 sec): AV valves close → S1 ("Lub") sound; ventricles eject blood through semilunar valves.',
          'Complete Cardiac Diastole (0.4 sec): Semilunar valves close → S2 ("Dub") sound; all chambers relax and refill.',
        ],
      },
      {
        heading: '3. Electrical Conduction Pathway',
        tag: 'Exam Classic',
        points: [
          'SA Node (Pacemaker, 60–100 bpm) → AV Node (0.1 sec delay) → Bundle of His → Right & Left Bundle Branches → Purkinje Fibers.',
          'AV node delay allows complete atrial emptying before ventricular contraction begins.',
        ],
      },
    ],
    flowchartTitle: 'Pulmonary & Systemic Blood Flow Pathway',
    flowchartSteps: [
      { label: 'Body Tissues', detail: 'Deoxygenated blood returns via SVC & IVC', tone: 'blue' },
      { label: 'RA → Tricuspid → RV', detail: 'Right side pumps low-O₂ blood', tone: 'blue' },
      { label: 'Pulmonary Artery → Lungs', detail: 'CO₂ released, O₂ picked up at alveoli', tone: 'teal' },
      { label: 'Pulmonary Veins → LA', detail: 'Oxygen-rich blood returns to heart', tone: 'rose' },
      { label: 'Mitral → LV → Aorta', detail: 'High-pressure systemic ejection to body', tone: 'amber' },
    ],
    mnemonic: {
      title: 'Heart Valve Sequence (Flow Order)',
      code: 'TPMA',
      breakdown: [
        { letter: 'T', meaning: 'Tricuspid valve (RA → RV)' },
        { letter: 'P', meaning: 'Pulmonary semilunar valve (RV → Lungs)' },
        { letter: 'M', meaning: 'Mitral / Bicuspid valve (LA → LV)' },
        { letter: 'A', meaning: 'Aortic semilunar valve (LV → Body)' },
      ],
    },
    clinicalPearls: [
      'Always auscultate apex beat (Point of Maximal Impulse) at the 5th intercostal space, left midclavicular line.',
      'Left ventricular wall is 3x thicker than RV because systemic vascular resistance is much higher.',
    ],
    examTips: [
      'Draw blue arrows for deoxygenated blood and red arrows for oxygenated blood to score full diagram marks.',
      'Write the equation CO = HR × SV clearly inside a box near the top of your long answer.',
    ],
  },
  {
    id: 'hw-nephron',
    title: 'Nephron Structure & Urine Formation',
    subject: 'Anatomy & Physiology',
    semesterId: 1,
    unit: 'Unit 6 · Renal System',
    examWeight: '10 Marks · Long Answer',
    readMinutes: 8,
    pdfSizeEstimate: '390 KB',
    diagramType: 'nephron',
    diagramCaption: 'Functional unit of the kidney showing filtration, reabsorption, and secretion zones.',
    summary:
      'Clear notes covering the 3 steps of urine formation, Glomerular Filtration Rate (GFR), PCT vs Loop of Henle vs DCT, and hormone control.',
    sections: [
      {
        heading: '1. Parts of a Nephron (~1 Million per Kidney)',
        tag: 'Core Concept',
        points: [
          'Renal Corpuscle: Glomerulus (tuft of capillaries) + Bowman’s capsule (double-walled cup).',
          'Proximal Convoluted Tubule (PCT): Lined with microvilli; reabsorbs ~65–70% water & 100% glucose/amino acids.',
          'Loop of Henle: Descending limb permeable to water; ascending limb actively pumps Na⁺ & Cl⁻.',
          'Distal Convoluted Tubule (DCT) & Collecting Duct: Fine-tunes pH, K⁺, and water balance under hormones.',
        ],
      },
      {
        heading: '2. Three Processes of Urine Formation',
        tag: 'Very Important',
        points: [
          'Glomerular Filtration: ~125 mL/min (180 L/day) plasma filtered across filtration membrane.',
          'Tubular Reabsorption: Useful substances (glucose, water, Na⁺, HCO₃⁻) return into peritubular capillaries.',
          'Tubular Secretion: Excess H⁺, K⁺, urea, creatinine, and drug metabolites move from blood into tubule.',
        ],
        highlight: 'Normal daily urine output: 1,000 to 2,000 mL/day (minimum safe adult output: ≥ 30 mL/hr).',
      },
      {
        heading: '3. Hormonal Regulation',
        tag: 'Short Note',
        points: [
          'ADH (Vasopressin): Increases aquaporin channels in collecting duct → saves water, concentrates urine.',
          'Aldosterone: Acts on DCT → retains Na⁺ & water, excretes K⁺.',
          'ANP (Atrial Natriuretic Peptide): Opposes aldosterone → increases Na⁺ & water excretion.',
        ],
      },
    ],
    flowchartTitle: 'Urine Formation Step-by-Step Flow',
    flowchartSteps: [
      { label: 'Glomerulus Filtration', detail: 'GFR ≈ 125 mL/min (180 L/day filtrate)', tone: 'blue' },
      { label: 'PCT Reabsorption', detail: '65% water, 100% glucose & amino acids saved', tone: 'teal' },
      { label: 'Loop of Henle', detail: 'Countercurrent multiplier concentrates medulla', tone: 'amber' },
      { label: 'DCT & Collecting Duct', detail: 'ADH & aldosterone adjust final volume/pH', tone: 'rose' },
      { label: 'Final Urine Output', detail: '1.5 L/day excreted via renal pelvis → ureter', tone: 'blue' },
    ],
    mnemonic: {
      title: 'Tubular Flow Order',
      code: 'G-P-L-D-C',
      breakdown: [
        { letter: 'G', meaning: 'Glomerulus & Bowman’s capsule' },
        { letter: 'P', meaning: 'Proximal Convoluted Tubule (PCT)' },
        { letter: 'L', meaning: 'Loop of Henle (descending → ascending)' },
        { letter: 'D', meaning: 'Distal Convoluted Tubule (DCT)' },
        { letter: 'C', meaning: 'Collecting Duct → Renal Pelvis' },
      ],
    },
    clinicalPearls: [
      'Oliguria is urine output < 400 mL/day; Anuria is < 100 mL/day — report urgently in shock or renal injury.',
      'Presence of glucose in urine (glycosuria) happens when blood glucose exceeds ~180 mg/dL (renal threshold).',
    ],
    examTips: [
      'Split your 10-mark answer into Structure (3m) + Diagram (2m) + 3 Processes (4m) + Hormones (1m).',
    ],
  },
  {
    id: 'hw-adpie',
    title: 'Nursing Process (ADPIE Framework)',
    subject: 'Nursing Foundation',
    semesterId: 2,
    unit: 'Unit 3 · Clinical Reasoning',
    examWeight: '10 Marks · Long Answer',
    readMinutes: 7,
    pdfSizeEstimate: '360 KB',
    diagramType: 'adpie',
    diagramCaption: 'Continuous 5-phase nursing care cycle showing feedback from Evaluation back to Assessment.',
    summary:
      'Step-by-step guide to writing crisp nursing care plans (NCPs) using Subjective vs Objective data, NANDA-style diagnosis, SMART goals, and evaluation.',
    sections: [
      {
        heading: '1. Assessment: Collecting Data',
        tag: 'Foundation',
        points: [
          'Subjective Data (Symptoms): What the patient tells you — e.g., "My pain is 7/10".',
          'Objective Data (Signs): What you observe or measure — e.g., BP 150/94 mmHg, SpO₂ 94%, grimacing.',
          'Validate & organize data using head-to-toe or Gordon’s Functional Health Patterns.',
        ],
      },
      {
        heading: '2. Diagnosis & SMART Planning',
        tag: 'Care Plan Core',
        points: [
          'PES Format: Problem + Etiology ("related to") + Signs/Symptoms ("as evidenced by").',
          'Prioritize using Maslow’s Hierarchy & ABC (Airway → Breathing → Circulation).',
          'SMART Goals: Specific, Measurable, Achievable, Relevant, Time-bound.',
        ],
        highlight: 'Example Goal: "Patient’s pain score will decrease from 7/10 to ≤ 3/10 within 30 minutes of analgesia."',
      },
      {
        heading: '3. Implementation & Evaluation',
        tag: 'Bedside Action',
        points: [
          'Independent (repositioning, teaching), Dependent (meds ordered), Collaborative (physio, dietitian).',
          'Evaluation compares actual outcome vs expected SMART goal: Met / Partially Met / Not Met.',
        ],
      },
    ],
    flowchartTitle: 'Cyclic ADPIE Nursing Care Loop',
    flowchartSteps: [
      { label: '1. Assessment', detail: 'Subjective & objective patient data', tone: 'blue' },
      { label: '2. Diagnosis', detail: 'PES statement & ABC priority', tone: 'teal' },
      { label: '3. Planning', detail: 'Set measurable SMART outcomes', tone: 'amber' },
      { label: '4. Implementation', detail: 'Perform & document nursing care', tone: 'rose' },
      { label: '5. Evaluation', detail: 'Goal met? Modify plan if needed', tone: 'blue' },
    ],
    mnemonic: {
      title: 'The 5 Nursing Process Steps',
      code: 'ADPIE',
      breakdown: [
        { letter: 'A', meaning: 'Assess — gather complete cues' },
        { letter: 'D', meaning: 'Diagnose — identify patient response' },
        { letter: 'P', meaning: 'Plan — set priorities & SMART goals' },
        { letter: 'I', meaning: 'Implement — execute safe interventions' },
        { letter: 'E', meaning: 'Evaluate — review outcome & revise' },
      ],
    },
    clinicalPearls: [
      'A nursing diagnosis describes human response to illness — never copy a medical diagnosis word-for-word.',
      'Re-assess before giving any intervention that changes hemodynamic status or pain.',
    ],
    examTips: [
      'Include one complete sample 5-column NCP table (Assessment, Diagnosis, Goal, Intervention, Evaluation) for extra marks.',
    ],
  },
  {
    id: 'hw-infection-chain',
    title: 'Chain of Infection & Hand Hygiene',
    subject: 'Microbiology',
    semesterId: 3,
    unit: 'Unit 5 · Infection Control',
    examWeight: '5–10 Marks · Repeated',
    readMinutes: 7,
    pdfSizeEstimate: '380 KB',
    diagramType: 'infection-chain',
    diagramCaption: 'Six interconnected links of infection transmission and where nursing breaks the chain.',
    summary:
      'High-scoring Microbiology & Fundamentals note explaining the 6 links of infection, standard precautions, PPE donning/doffing, and WHO 5 Moments.',
    sections: [
      {
        heading: '1. Breaking the 6 Links',
        tag: 'Must Know',
        points: [
          'Infectious Agent → Sterilization, disinfection, targeted antibiotics.',
          'Reservoir → Hand hygiene, environmental cleaning, dry dressings.',
          'Portal of Exit → Cover cough, sealed drainage bags, proper sharps disposal.',
          'Mode of Transmission → Contact, droplet, airborne precautions & PPE.',
          'Portal of Entry → Aseptic technique, intact skin care, catheter care.',
          'Susceptible Host → Vaccination, nutrition, glycemic control, early mobility.',
        ],
      },
      {
        heading: '2. WHO 5 Moments for Hand Hygiene',
        tag: 'OSCE Favorite',
        points: [
          '1. Before touching a patient · 2. Before clean/aseptic procedure.',
          '3. After body fluid exposure risk · 4. After touching a patient.',
          '5. After touching patient surroundings.',
        ],
        highlight: 'Hand rub: 20–30 sec (alcohol) · Hand wash: 40–60 sec (soap & water; mandatory for C. diff).',
      },
      {
        heading: '3. PPE Order (Quick Reference)',
        tag: 'Practical',
        points: [
          'Donning (On): Gown → Mask/Respirator → Goggles/Face Shield → Gloves.',
          'Doffing (Off): Gloves → Goggles → Gown → Mask (cleanest last).',
        ],
      },
    ],
    flowchartTitle: 'How to Interrupt Infection Spread',
    flowchartSteps: [
      { label: 'Agent', detail: 'Bacteria, virus, fungi, parasite', tone: 'rose' },
      { label: 'Reservoir', detail: 'Patient, equipment, water, soil', tone: 'amber' },
      { label: 'Portal of Exit', detail: 'Respiratory tract, blood, urine', tone: 'teal' },
      { label: 'Transmission', detail: 'Hands, droplets, aerosols, fomites', tone: 'blue' },
      { label: 'Portal & Host', detail: 'Broken skin, mucosa, low immunity', tone: 'rose' },
    ],
    mnemonic: {
      title: 'PPE Donning Sequence',
      code: 'G-M-E-G',
      breakdown: [
        { letter: 'G', meaning: 'Gown tied securely at neck & waist' },
        { letter: 'M', meaning: 'Mask / N95 seal-checked over nose' },
        { letter: 'E', meaning: 'Eye protection / goggles or visor' },
        { letter: 'G', meaning: 'Gloves pulled over gown cuffs' },
      ],
    },
    clinicalPearls: [
      'Hand hygiene is the single most effective measure to prevent Hospital-Acquired Infections (HAIs).',
      'Always use soap and water — not alcohol rub — for visibly soiled hands or spore-forming bacteria.',
    ],
    examTips: [
      'Draw the 6-link circular chain with small red scissors icons showing exact nursing interventions.',
    ],
  },
  {
    id: 'hw-adme',
    title: 'Pharmacokinetics (ADME) & Drug Routes',
    subject: 'Pharmacology',
    semesterId: 4,
    unit: 'Unit 1 · General Pharmacology',
    examWeight: '5–10 Marks · Long/Short',
    readMinutes: 8,
    pdfSizeEstimate: '405 KB',
    diagramType: 'adme',
    diagramCaption: 'Drug movement pathway from administration site through liver metabolism to renal clearance.',
    summary:
      'Easy visual summary of Absorption, Distribution, Metabolism (First-Pass Effect), Excretion, bioavailability, half-life, and the 10 Rights of Medication.',
    sections: [
      {
        heading: '1. Four Pillars of ADME',
        tag: 'Core Concept',
        points: [
          'Absorption: Drug moves from administration site into bloodstream (IV = 100% bioavailable).',
          'Distribution: Carried via plasma proteins (albumin) to target organs; BBB limits polar drugs.',
          'Metabolism (Biotransformation): Mainly liver CYP450 enzymes convert drugs into water-soluble forms.',
          'Excretion: Primarily via kidneys (urine), plus bile/feces, lungs, and breast milk.',
        ],
      },
      {
        heading: '2. First-Pass Metabolism & Half-Life',
        tag: 'High Yield',
        points: [
          'First-Pass Effect: Oral drugs travel through portal vein → liver before systemic circulation, lowering bioavailability.',
          'Bypass routes: IV, Sublingual (GTN), Buccal, Transdermal, Inhalation.',
          'Half-life (t½): Time for plasma drug concentration to drop by 50%. Steady state ≈ 4–5 half-lives.',
        ],
        highlight: 'Always check serum albumin & renal function (eGFR/creatinine) before adjusting doses in elderly patients.',
      },
    ],
    flowchartTitle: 'Drug Journey Inside the Body (ADME)',
    flowchartSteps: [
      { label: 'Administration', detail: 'PO, IV, IM, SC, SL, or Inhaled', tone: 'blue' },
      { label: 'A · Absorption', detail: 'Crosses membrane into plasma', tone: 'teal' },
      { label: 'D · Distribution', detail: 'Bound to albumin → target tissue', tone: 'amber' },
      { label: 'M · Metabolism', detail: 'Liver CYP450 makes polar form', tone: 'rose' },
      { label: 'E · Excretion', detail: 'Kidneys filter drug out in urine', tone: 'blue' },
    ],
    mnemonic: {
      title: 'What the Body Does to the Drug',
      code: 'ADME',
      breakdown: [
        { letter: 'A', meaning: 'Absorption — enters blood' },
        { letter: 'D', meaning: 'Distribution — travels to tissues' },
        { letter: 'M', meaning: 'Metabolism — changed by liver' },
        { letter: 'E', meaning: 'Excretion — exits via kidney/bile' },
      ],
    },
    clinicalPearls: [
      'Low serum albumin causes more free (active) drug → higher risk of toxicity with phenytoin or warfarin.',
      'Oral nitroglycerin loses potency via first-pass effect, so always administer sublingually.',
    ],
    examTips: [
      'Contrast Pharmacokinetics ("what body does to drug") vs Pharmacodynamics ("what drug does to body") in the intro line.',
    ],
  },
  {
    id: 'hw-shock',
    title: 'Shock Types & Emergency Nursing Flow',
    subject: 'Medical-Surgical Nursing',
    semesterId: 5,
    unit: 'Unit 2 · Critical Care',
    examWeight: '10 Marks · Long Answer',
    readMinutes: 9,
    pdfSizeEstimate: '435 KB',
    diagramType: 'shock-triage',
    diagramCaption: 'Rapid classification of 4 major shock types with first-line bedside stabilization actions.',
    summary:
      'Life-saving emergency nursing reference comparing Hypovolemic, Cardiogenic, Distributive (Septic/Anaphylactic), and Obstructive shock with triage actions.',
    sections: [
      {
        heading: '1. Four Major Shock Classifications',
        tag: 'Must Memorize',
        points: [
          'Hypovolemic: Severe fluid/blood loss (trauma, GI bleed, burns) → Low preload, cold clammy skin.',
          'Cardiogenic: Pump failure (MI, arrhythmia) → Low CO, pulmonary edema, raised JVP.',
          'Distributive: Massive vasodilation — Septic (warm early), Anaphylactic (wheeze/hives), Neurogenic (bradycardia).',
          'Obstructive: Physical block — Cardiac tamponade, tension pneumothorax, massive PE.',
        ],
      },
      {
        heading: '2. Stages of Shock & Early Red Flags',
        tag: 'Exam Classic',
        points: [
          'Compensatory: Tachycardia, mild anxiety, cool skin, BP still near normal.',
          'Progressive: Hypotension (SBP < 90), oliguria (< 30 mL/hr), confusion, rising lactate.',
          'Irreversible: Multi-organ dysfunction (MODS), refractory acidosis.',
        ],
        highlight: 'Golden rule: Early shock shows TACHYCARDIA first — do NOT wait for BP to drop to call for help.',
      },
    ],
    flowchartTitle: 'Bedside Emergency Shock Action Flow',
    flowchartSteps: [
      { label: 'Recognize Red Flags', detail: 'HR > 100, SBP < 90, UO < 30 mL/hr', tone: 'rose' },
      { label: 'Airway & High-Flow O₂', detail: 'Maintain SpO₂ ≥ 94%; supine/modified trendelenburg', tone: 'blue' },
      { label: '2 Large-Bore IV Lines', detail: '16G–18G access; draw lactate & blood group', tone: 'teal' },
      { label: 'Targeted Therapy', detail: 'Fluids (hypovolemic), Epinephrine (anaphylaxis)', tone: 'amber' },
      { label: 'Monitor Hourly', detail: 'Urine output, ABG, mental status, skin perfusion', tone: 'blue' },
    ],
    mnemonic: {
      title: 'Shock First-Aid Priorities',
      code: 'O-I-F-M',
      breakdown: [
        { letter: 'O', meaning: 'Oxygen high-flow & Airway protection' },
        { letter: 'I', meaning: 'IV access (2 large-bore cannulas)' },
        { letter: 'F', meaning: 'Fluids / Epinephrine / Blood as indicated' },
        { letter: 'M', meaning: 'Monitor vitals, UO, lactate & mental status' },
      ],
    },
    clinicalPearls: [
      'Neurogenic shock is the classic exception: hypotension WITH bradycardia and warm, dry skin.',
      'In anaphylactic shock, IM Epinephrine (0.3–0.5 mg, 1:1000) in lateral thigh is the immediate priority.',
    ],
    examTips: [
      'Present the 4 types in a crisp comparison table (Cause · Key Sign · Skin · First-line Drug) for maximum marks.',
    ],
  },
  {
    id: 'hw-anc',
    title: 'Antenatal Care & Obstetric Schedule',
    subject: 'Midwifery & OBG Nursing',
    semesterId: 6,
    unit: 'Unit 4 · Normal Pregnancy',
    examWeight: '10 Marks · Long Answer',
    readMinutes: 8,
    pdfSizeEstimate: '400 KB',
    diagramType: 'anc-timeline',
    diagramCaption: 'Recommended ANC visit cadence from confirmation through 40 weeks with key checks.',
    summary:
      'Complete OBG note covering WHO & Indian ANC visit schedule, Naegele’s Rule for EDD, fundal height milestones, TT/Td vaccines, and danger signs.',
    sections: [
      {
        heading: '1. Naegele’s Rule & Visit Schedule',
        tag: 'Formula Box',
        points: [
          'EDD = First day of LMP + 9 months + 7 days (assuming regular 28-day cycle).',
          'Standard Visits: Monthly up to 28 wks → Every 2 wks (28–36 wks) → Weekly (36 wks to delivery).',
          'Minimum 4 ANC Visits (MoHFW): 1st (<12 wks), 2nd (14–26 wks), 3rd (28–34 wks), 4th (36 wks–term).',
        ],
      },
      {
        heading: '2. Essential Supplements & Immunization',
        tag: 'Repeated MCQ',
        points: [
          'Folic Acid: 400 mcg/day ideally preconception through 12 wks to prevent neural tube defects.',
          'IFA Tablets: 60 mg elemental iron + 500 mcg folic acid daily from 14–16 wks onward (≥180 days).',
          'Calcium: 500 mg twice daily (take separately from iron by ≥2 hrs!).',
          'Td-1 at registration, Td-2 four weeks later (or single Td-Booster if immunized within 3 years).',
        ],
      },
    ],
    flowchartTitle: '4-Visit Focused ANC Timeline',
    flowchartSteps: [
      { label: 'Visit 1 (< 12 wks)', detail: 'Confirm pregnancy, Hb, HIV, VDRL, Td-1', tone: 'blue' },
      { label: 'Visit 2 (14–26 wks)', detail: 'Start IFA + Calcium, Td-2, anomaly scan', tone: 'teal' },
      { label: 'Visit 3 (28–34 wks)', detail: 'Fundal height, FHR, BP, GDM screening', tone: 'amber' },
      { label: 'Visit 4 (36 wks–Term)', detail: 'Fetal lie/presentation, birth plan & danger signs', tone: 'rose' },
    ],
    mnemonic: {
      title: 'Obstetric Danger Signs',
      code: 'B-B-F-H-S',
      breakdown: [
        { letter: 'B', meaning: 'Bleeding per vagina at any trimester' },
        { letter: 'B', meaning: 'Blurred vision / severe headache (pre-eclampsia)' },
        { letter: 'F', meaning: 'Fever with chills or foul discharge' },
        { letter: 'H', meaning: 'High BP / sudden face & hand swelling' },
        { letter: 'S', meaning: 'Stopped or sharply reduced fetal movements' },
      ],
    },
    clinicalPearls: [
      'Fundal height reaches the umbilicus at ~20–22 weeks and xiphisternum around 36 weeks.',
      'Teach mothers to count ≥ 10 fetal movements in 2 hours (daily kick count after 28 weeks).',
    ],
    examTips: [
      'Solve one sample EDD problem using Naegele’s Rule at the bottom of your note to impress examiners.',
    ],
  },
  {
    id: 'hw-immunization',
    title: 'National Immunization Schedule (India)',
    subject: 'Community Health Nursing',
    semesterId: 7,
    unit: 'Unit 3 · Child & MCH Care',
    examWeight: '10 Marks · Guaranteed',
    readMinutes: 8,
    pdfSizeEstimate: '410 KB',
    diagramType: 'immunization',
    diagramCaption: 'Age-wise vaccine timeline from Birth through 16 years with route and site reminders.',
    summary:
      'Easy-to-memorize chart of India’s Universal Immunization Programme (UIP) covering birth doses, 6/10/14 week visits, 9 months, boosters, and cold chain.',
    sections: [
      {
        heading: '1. Birth & Primary Series',
        tag: 'Exam Guarantee',
        points: [
          'At Birth: BCG (ID, left upper arm), OPV-0 (Oral), Hep-B birth dose (IM, anterolateral thigh).',
          '6, 10, 14 Weeks: Pentavalent 1-2-3, OPV 1-2-3, Rotavirus 1-2-3; fIPV at 6 & 14 wks; PCV at 6 & 14 wks.',
          '9–12 Months: MR-1 (SC, right upper arm), Vitamin A (1 lakh IU oral), JE-1 (endemic), PCV booster.',
        ],
      },
      {
        heading: '2. Boosters & Cold Chain Essentials',
        tag: 'Very Important',
        points: [
          '16–24 Months: DPT Booster-1, OPV Booster, MR-2, JE-2, Vitamin A (2 lakh IU every 6 mo till 5 yrs).',
          '5–6 Years: DPT Booster-2 · 10 & 16 Years: Td single dose.',
          'ILR Temperature: Always maintain +2°C to +8°C; check VVM square daily before every session.',
        ],
        highlight: 'Open-Vial Policy applies to Pentavalent, OPV, Hep-B, DPT, Td — NOT to reconstituted BCG, MR, or JE.',
      },
    ],
    flowchartTitle: 'UIP Milestone Immunization Timeline',
    flowchartSteps: [
      { label: 'At Birth', detail: 'BCG · OPV-0 · Hep-B (0)', tone: 'blue' },
      { label: '6, 10 & 14 Weeks', detail: 'Penta · OPV · Rota · fIPV · PCV', tone: 'teal' },
      { label: '9–12 Months', detail: 'MR-1 · Vit A (1L) · JE-1 · PCV-B', tone: 'amber' },
      { label: '16–24 Months', detail: 'DPT-B1 · OPV-B · MR-2 · JE-2', tone: 'rose' },
      { label: '5, 10 & 16 Years', detail: 'DPT-B2 (5y) · Td (10y & 16y)', tone: 'blue' },
    ],
    mnemonic: {
      title: 'Vaccines Given at Birth',
      code: 'B-O-H',
      breakdown: [
        { letter: 'B', meaning: 'BCG — 0.05 mL ID (<1 mo) / 0.1 mL (>1 mo)' },
        { letter: 'O', meaning: 'OPV-0 — 2 drops oral (within 15 days)' },
        { letter: 'H', meaning: 'Hepatitis-B birth dose — 0.5 mL IM (<24 hrs)' },
      ],
    },
    clinicalPearls: [
      'Always observe child for 30 minutes post-vaccination for rare AEFI / anaphylaxis.',
      'Reconstituted BCG & MR vaccines must be discarded after 4 hours even if vials look half-full.',
    ],
    examTips: [
      'Write Vaccine + Age + Dose + Route + Site in a neat 5-column table — examiners award near-full marks.',
    ],
  },
];

export const LEARNING_TECHNIQUES: StudyTipItem[] = [
  {
    id: 'lt-active-recall',
    title: 'Active Recall (Close the Book Test)',
    tagline: 'Pulling answers out of memory builds 3x stronger recall than re-reading.',
    howToSteps: [
      'Read one short topic (e.g., Heart Valves) for 10 minutes.',
      'Close the PDF and write every key point on a blank sheet from memory.',
      'Re-open notes and fill only the missed lines using a different ink color.',
    ],
    nursingExample: 'After reading Shock Types, close notes and draw the 4-row table without peeking.',
    timeImpact: 'Saves ~40% total revision hours',
  },
  {
    id: 'lt-feynman',
    title: 'Feynman Technique (Teach It Simply)',
    tagline: 'If you can explain a disease to a 10-year-old, you truly understand it.',
    howToSteps: [
      'Pick a tough concept such as Pre-eclampsia or ABG interpretation.',
      'Speak or write an explanation using simple words — zero textbook jargon.',
      'Whenever you get stuck, return directly to that weak sub-topic and simplify again.',
    ],
    nursingExample: 'Explain "First-Pass Metabolism" aloud as a security checkpoint at the liver gate.',
    timeImpact: 'Eliminates exam-day blanking',
  },
  {
    id: 'lt-pomodoro',
    title: 'Pomodoro 50/10 Nursing Blocks',
    tagline: 'Sustained focus sprints matched with physical eye & stretch breaks.',
    howToSteps: [
      'Set a timer for 50 minutes — phone on Do Not Disturb, one subject only.',
      'Take a strict 10-minute break: walk, drink water, look 20 ft away.',
      'After 3 blocks (~3 hrs), take a 30-minute meal or power-nap reset.',
    ],
    nursingExample: 'Block 1: Anatomy diagram practice · Block 2: VVI answers · Block 3: 30 MCQs.',
    timeImpact: 'Stops burnout during long posting days',
  },
  {
    id: 'lt-case-map',
    title: 'Clinical Case Linking',
    tagline: 'Connect theory pages to real ward patients you cared for.',
    howToSteps: [
      'When you see a patient with COPD, heart failure, or anemia on duty, note 3 cues.',
      'That evening, map their drugs, lab values, and nursing diagnosis back to theory.',
      'Story-linked facts stay locked in memory far better than isolated bullet lists.',
    ],
    nursingExample: 'Tie "Normal Potassium 3.5–5.0 mEq/L" to the ward patient receiving Furosemide.',
    timeImpact: 'Boosts both theory & practical viva',
  },
];

export const MEMORY_STRATEGIES: StudyTipItem[] = [
  {
    id: 'mem-spaced',
    title: '1-3-7-21 Spaced Repetition',
    tagline: 'Beat the forgetting curve by reviewing just before memory fades.',
    howToSteps: [
      'Day 1: Learn the topic and build your 1-page handwritten summary.',
      'Day 3: Quick 5-minute active recall quiz without reading the text first.',
      'Day 7 & Day 21: Final rapid scan of diagrams, mnemonics, and missed errors.',
    ],
    nursingExample: 'Review the Immunization Schedule on Days 1, 3, 7, and 21 — you will never forget doses.',
    timeImpact: '90%+ retention after 1 month',
  },
  {
    id: 'mem-dual-code',
    title: 'Visual Dual-Coding (Words + Sketch)',
    tagline: 'Pair every written list with a simple stick diagram or arrow flowchart.',
    howToSteps: [
      'Use 2 colors only: dark blue for structure/text, red or amber for danger signs/values.',
      'Turn every process (digestion, urine flow, coagulation) into 4–5 connected boxes.',
      'Practice redrawing each diagram cleanly in under 3 minutes.',
    ],
    nursingExample: 'Pair Cardiac Cycle timings (0.1 / 0.3 / 0.4 s) with a tiny pie chart sketch.',
    timeImpact: 'Doubles visual recall & earns +2 diagram marks',
  },
  {
    id: 'mem-sleep',
    title: 'Sleep-Anchored Memory Consolidation',
    tagline: 'All-nighters erase facts; 7 hours of sleep cements them into long-term storage.',
    howToSteps: [
      'Review flashcards, lab values, or mnemonics for 15 minutes right before sleep.',
      'Avoid doom-scrolling bright social feeds directly after revising.',
      'Do a 10-minute morning recall check before checking phone messages.',
    ],
    nursingExample: 'Read normal ABG & vital-sign ranges before sleeping; recite them over morning tea.',
    timeImpact: 'Up to 35% higher next-day recall',
  },
];

export const REVISION_STRATEGIES: StudyTipItem[] = [
  {
    id: 'rev-three-pass',
    title: '3-Pass Revision Plan',
    tagline: 'Compress an entire 400-page syllabus into a calm 1-day final scan.',
    howToSteps: [
      'Pass 1 (Detailed): Read chapter, highlight core keywords, solve VVI questions.',
      'Pass 2 (Condensed): Rewrite only headings, diagrams, tables & mnemonics onto 1 page.',
      'Pass 3 (Speed): On exam eve, review only your 1-page master sheets & error log.',
    ],
    nursingExample: 'Med-Surg Unit 1 shrinks from 28 textbook pages to 2 crisp handwritten sheets.',
    timeImpact: 'Removes last-night panic completely',
  },
  {
    id: 'rev-pyq',
    title: 'PYQ 5-Year Pattern Drilling',
    tagline: '60–70% of B.Sc. Nursing university questions repeat concepts from prior years.',
    howToSteps: [
      'Open the PYQ section and group past 5 years of questions by chapter.',
      'Star every question asked 2+ times — master those first before rare topics.',
      'Write full timed answers for at least 2 repeated 10-mark questions weekly.',
    ],
    nursingExample: 'Topics like ADPIE, Immunization, Heart, and Shock appear across almost every batch.',
    timeImpact: 'Maximum score per hour invested',
  },
  {
    id: 'rev-error-log',
    title: 'Personal Mistake & Weak-Spot Log',
    tagline: 'Every quiz question you miss today is a mark saved in the final exam.',
    howToSteps: [
      'Keep the last 4 pages of your notebook strictly for wrong MCQs & forgotten values.',
      'Write the question stem + one-line correct reason (no long paragraphs).',
      'Read only those 4 pages twice every Sunday morning.',
    ],
    nursingExample: 'Log "Antidote for Heparin = Protamine sulfate; Warfarin = Vitamin K."',
    timeImpact: 'Turns weak chapters into guaranteed scores',
  },
];

export const EXAM_PREP_TIPS: StudyTipItem[] = [
  {
    id: 'ex-10mark',
    title: '10-Mark Long Answer Blueprint',
    tagline: 'Structure beats length — examiners scan headings in 15 seconds.',
    howToSteps: [
      'Start with a crisp Definition (1 mark) + Classification/Types list (1.5 marks).',
      'Add a neat labelled Diagram or Flowchart (2 marks) right in the center.',
      'Write Pathophysiology / Signs / Steps in bullet points (3 marks) + Nursing Management (2.5 marks).',
    ],
    nursingExample: 'Use subheadings like Etiology, Clinical Features, Investigations, Medical & Nursing Care.',
    timeImpact: 'Consistently lifts answers from 6/10 to 8.5/10',
  },
  {
    id: 'ex-diagram',
    title: 'Diagram Scoring Rules',
    tagline: 'A clean pencil diagram earns effortless bonus marks in Anatomy & MSN.',
    howToSteps: [
      'Draw with a sharp HB pencil inside a neat border box; label on the right side neatly.',
      'Keep label lines straight and horizontal — never cross arrow lines over each other.',
      'Always write a clear underlined title underneath (e.g., "Fig 1: Structure of Nephron").',
    ],
    nursingExample: 'Spend 3 minutes on a neat labelled figure instead of writing 1 extra filler page.',
    timeImpact: '+8 to +12 marks across a single theory paper',
  },
  {
    id: 'ex-osce',
    title: 'OSCE & Practical Viva Confidence',
    tagline: 'Greet, wash hands, explain the procedure, and keep patient safety first.',
    howToSteps: [
      'Start every procedure station with Hand Hygiene + Patient Identification + Consent.',
      'Narrate your steps calmly aloud so the examiner clearly sees your clinical reasoning.',
      'If stuck on a viva question, pause 3 seconds, state the core safety principle, never guess wildly.',
    ],
    nursingExample: 'For IM injection: mention site landmarks, 90° angle, aspiration per policy & sharps disposal.',
    timeImpact: 'Builds calm, high-scoring practical poise',
  },
];

export const NURSING_MNEMONICS_BANK: MnemonicCard[] = [
  {
    id: 'mn-adpie',
    code: 'ADPIE',
    topic: 'Nursing Process',
    subject: 'Fundamentals',
    items: [
      { letter: 'A', text: 'Assessment (subjective + objective cues)' },
      { letter: 'D', text: 'Diagnosis (PES nursing statement)' },
      { letter: 'P', text: 'Planning (SMART goals & priorities)' },
      { letter: 'I', text: 'Implementation (safe bedside care)' },
      { letter: 'E', text: 'Evaluation (met / partial / revise)' },
    ],
  },
  {
    id: 'mn-mona',
    code: 'MONA',
    topic: 'Acute MI Initial Care',
    subject: 'Med-Surg',
    items: [
      { letter: 'M', text: 'Morphine (pain & preload relief, if ordered)' },
      { letter: 'O', text: 'Oxygen (if SpO₂ < 94% or breathless)' },
      { letter: 'N', text: 'Nitroglycerin (sublingual vasodilation)' },
      { letter: 'A', text: 'Aspirin (antiplatelet chewable loading)' },
    ],
  },
  {
    id: 'mn-fast',
    code: 'FAST',
    topic: 'Stroke Recognition',
    subject: 'Neurology',
    items: [
      { letter: 'F', text: 'Face drooping on one side' },
      { letter: 'A', text: 'Arm weakness or drift' },
      { letter: 'S', text: 'Speech slurred or confused' },
      { letter: 'T', text: 'Time to call emergency / CT immediately' },
    ],
  },
  {
    id: 'mn-sample',
    code: 'SAMPLE',
    topic: 'Focused Emergency History',
    subject: 'Emergency',
    items: [
      { letter: 'S', text: 'Signs & symptoms' },
      { letter: 'A', text: 'Allergies' },
      { letter: 'M', text: 'Medications currently taken' },
      { letter: 'P', text: 'Past medical / surgical history' },
      { letter: 'L', text: 'Last oral intake / meal' },
      { letter: 'E', text: 'Events leading up to illness/injury' },
    ],
  },
  {
    id: 'mn-rice',
    code: 'RICE',
    topic: 'Soft-Tissue Sprain Care',
    subject: 'Orthopedics',
    items: [
      { letter: 'R', text: 'Rest the injured joint' },
      { letter: 'I', text: 'Ice pack (15–20 min wrapped)' },
      { letter: 'C', text: 'Compression elastic bandage' },
      { letter: 'E', text: 'Elevation above heart level' },
    ],
  },
  {
    id: 'mn-perrla',
    code: 'PERRLA',
    topic: 'Pupil Neuro Exam',
    subject: 'Nursing Assessment',
    items: [
      { letter: 'P', text: 'Pupils' },
      { letter: 'E', text: 'Equal' },
      { letter: 'R', text: 'Round' },
      { letter: 'R', text: 'Reactive to' },
      { letter: 'L', text: 'Light and' },
      { letter: 'A', text: 'Accommodation' },
    ],
  },
];

export const SEVEN_DAY_EXAM_CHECKLIST: ChecklistDay[] = [
  {
    id: 'd1',
    day: 'Day 1',
    focus: 'PYQ Audit & Weak Topic Triage',
    tasks: [
      { id: 'd1-1', label: 'Sort past 5 years of PYQs into high-repeat vs rare topics' },
      { id: 'd1-2', label: 'Revise Unit 1 & 2 handwritten notes + sketch key diagrams' },
    ],
  },
  {
    id: 'd2',
    day: 'Day 2',
    focus: 'Core Long-Answer Chapters',
    tasks: [
      { id: 'd2-1', label: 'Write 2 timed 10-mark answers using the Definition → Diagram → Care blueprint' },
      { id: 'd2-2', label: 'Active recall normal lab values & key drug doses' },
    ],
  },
  {
    id: 'd3',
    day: 'Day 3',
    focus: 'Diagrams, Flowcharts & Mnemonics',
    tasks: [
      { id: 'd3-1', label: 'Redraw all 5 expected diagrams from memory in under 3 min each' },
      { id: 'd3-2', label: 'Test yourself aloud on ADPIE, MONA, FAST, and immunization ages' },
    ],
  },
  {
    id: 'd4',
    day: 'Day 4',
    focus: 'Remaining Units & Short Notes',
    tasks: [
      { id: 'd4-1', label: 'Complete all 5-mark & 2-mark definitions across weak chapters' },
      { id: 'd4-2', label: 'Attempt 1 subject quiz and log every missed question' },
    ],
  },
  {
    id: 'd5',
    day: 'Day 5',
    focus: 'Full Timed Mock Examination',
    tasks: [
      { id: 'd5-1', label: 'Sit one uninterrupted 3-hour mock paper using your time plan' },
      { id: 'd5-2', label: 'Grade structure, headings, and diagram clarity honestly' },
    ],
  },
  {
    id: 'd6',
    day: 'Day 6',
    focus: 'Error Log & Master-Sheet Pass',
    tasks: [
      { id: 'd6-1', label: 'Review only starred VVI questions & personal mistake log' },
      { id: 'd6-2', label: 'Pack hall ticket, blue/black pens, HB pencil, scale & watch' },
    ],
  },
  {
    id: 'd7',
    day: 'Day 7',
    focus: 'Calm Exam-Morning Readiness',
    tasks: [
      { id: 'd7-1', label: '20-minute rapid scan of 1-page handwritten PDFs only (no new topics)' },
      { id: 'd7-2', label: 'Hydrate, eat a light balanced meal, arrive 30 minutes early' },
    ],
  },
];
