import type {
  AppSettings,
  DoubtItem,
  Flashcard,
  MindMap,
  NotificationItem,
  NursingDiagram,
  PyqPaper,
  QuizSet,
  Semester,
  StudyNote,
  VviQuestion,
} from './types.ts';

export const DEFAULT_SETTINGS: AppSettings = {
  appName: 'Study With Prince',
  tagline: 'Learn Smart. Prepare Better. Succeed Together.',
  founder: 'Prince',
  whatsappNumber: '918709472235',
  whatsappMessage:
    'Hello Prince! I am interested in purchasing Study With Prince Premium B.Sc. Nursing Notes. Please share the available plans and details.',
  announcementBanner:
    'Sample INC-aligned B.Sc. Nursing syllabus for Semesters 1–8 is loaded. Admin can customize all content and plans.',
  dailyMotivation:
    'Consistent daily revision builds clinical confidence. Complete 15 minutes of flashcards and one short quiz today.',
  featuredNoteId: 'note-sem1-anat-1',
  homeSections: {
    vvi: true,
    pyq: true,
    freeNotes: true,
    premiumNotes: true,
    quizzes: true,
    mockTests: true,
    mindMaps: true,
    diagrams: true,
    flashcards: true,
    doubts: true,
  },
  premiumPlans: [
    {
      id: 'plan-basic',
      name: 'Basic Premium',
      durationLabel: '30 Days',
      durationDays: 30,
      priceInr: 49,
      originalPriceInr: 99,
      features: [
        'Premium Notes & Chapter Summaries',
        'Important VVI Short & Long Questions',
        'Selected Nursing Diagrams & Definitions',
        'Instant Automatic Activation',
      ],
    },
    {
      id: 'plan-standard',
      name: 'Standard Premium',
      durationLabel: '90 Days',
      durationDays: 90,
      priceInr: 69,
      originalPriceInr: 199,
      isPopular: true,
      features: [
        'Everything in Basic Premium',
        'All Premium Notes & Handwritten PDFs',
        'Complete VVI Bank & Exam Tips',
        'Advanced Mind Maps & Mock Tests',
        'Offline Reading Access',
      ],
    },
    {
      id: 'plan-advanced',
      name: 'Advanced Premium',
      durationLabel: '180 Days',
      durationDays: 180,
      priceInr: 99,
      originalPriceInr: 299,
      features: [
        'Everything in Standard Premium',
        'All 20 Interactive 3D Anatomy Models',
        'Premium Nursing Procedures & Diagrams',
        'Special Revision Material & PYQ Solutions',
        'Priority Doubt Resolution Support',
      ],
    },
  ],
};

// Configurable INC-based B.Sc. Nursing 8-semester structure (Sample curriculum — Admin editable)
export const SEED_SEMESTERS: Semester[] = [
  {
    id: 1,
    name: 'Semester 1',
    tagline: 'Applied Anatomy, Physiology, Sociology & Psychology',
    universityNote: 'Sample INC B.Sc. Nursing Semester I structure (editable by Admin).',
    subjects: [
      {
        id: 'sem1-anat',
        semesterId: 1,
        code: 'ANAT 105',
        name: 'Applied Anatomy',
        introduction:
          'Foundational structure of human organ systems, anatomical terminology, tissues, and clinical landmarks essential for nursing assessment.',
        credits: '3 Credits',
        chapters: [
          {
            id: 'ch-anat-1',
            title: 'Cardiovascular System & Heart Chambers',
            summary: 'External and internal heart anatomy, valves, coronary circulation, and major vessels.',
            durationMinutes: 45,
            topics: ['Pericardium & Layers', 'Four Chambers & Valves', 'Coronary Blood Supply'],
          },
          {
            id: 'ch-anat-2',
            title: 'Respiratory Tract & Alveoli',
            summary: 'Upper and lower respiratory tract structures, pleura, and conducting vs. respiratory zones.',
            durationMinutes: 40,
            topics: ['Trachea & Bronchial Tree', 'Lung Lobes & Pleura', 'Alveolar Capillary Membrane'],
          },
          {
            id: 'ch-anat-3',
            title: 'Anatomical Planes & Cell Organization',
            summary: 'Standard anatomical position, planes, body cavities, and epithelial/connective tissues.',
            durationMinutes: 35,
            topics: ['Anatomical Planes', 'Primary Tissue Types', 'Body Cavities'],
          },
        ],
      },
      {
        id: 'sem1-phys',
        semesterId: 1,
        code: 'PHYS 110',
        name: 'Applied Physiology',
        introduction:
          'Normal physiological mechanisms of respiration, circulation, renal filtration, homeostasis, and neural regulation.',
        credits: '3 Credits',
        chapters: [
          {
            id: 'ch-phys-1',
            title: 'Cardiac Cycle & Blood Pressure Regulation',
            summary: 'Systole, diastole, heart sounds, cardiac output, and baroreceptor reflexes.',
            durationMinutes: 50,
            topics: ['Cardiac Output Formula', 'Conduction System (SA/AV)', 'Baroreceptor Reflex'],
          },
          {
            id: 'ch-phys-2',
            title: 'Renal Physiology & Nephron Filtration',
            summary: 'GFR, tubular reabsorption, secretion, and acid-base balance.',
            durationMinutes: 45,
            topics: ['Glomerular Filtration', 'RAAS Pathway', 'Urine Formation Steps'],
          },
        ],
      },
      {
        id: 'sem1-soc',
        semesterId: 1,
        code: 'SOCI 115',
        name: 'Applied Sociology',
        introduction:
          'Social structures, family health dynamics, culture, and social factors influencing health-seeking behavior.',
        credits: '3 Credits',
        chapters: [
          {
            id: 'ch-soc-1',
            title: 'Culture, Family & Health Beliefs',
            summary: 'Impact of family organization and cultural customs on illness and nursing care.',
            durationMinutes: 30,
            topics: ['Types of Family', 'Cultural Competence', 'Social Determinants'],
          },
        ],
      },
      {
        id: 'sem1-psy',
        semesterId: 1,
        code: 'PSYC 120',
        name: 'Applied Psychology',
        introduction:
          'Human behavior, motivation, defense mechanisms, learning theories, and therapeutic communication.',
        credits: '3 Credits',
        chapters: [
          {
            id: 'ch-psy-1',
            title: 'Defense Mechanisms & Stress Adaptation',
            summary: 'Ego defense mechanisms, general adaptation syndrome, and coping strategies in patients.',
            durationMinutes: 40,
            topics: ['Hans Selye GAS Model', 'Common Defense Mechanisms', 'Nursing Support'],
          },
        ],
      },
    ],
  },
  {
    id: 2,
    name: 'Semester 2',
    tagline: 'Biochemistry, Nutrition, Nursing Foundation I & Health Informatics',
    universityNote: 'Sample INC B.Sc. Nursing Semester II structure (editable by Admin).',
    subjects: [
      {
        id: 'sem2-nfd',
        semesterId: 2,
        code: 'N-NF (I) 125',
        name: 'Nursing Foundation I',
        introduction:
          'Core bedside skills, vital signs monitoring, infection prevention, therapeutic positioning, and nursing process.',
        credits: '6 Credits',
        chapters: [
          {
            id: 'ch-nfd-1',
            title: 'Vital Signs & Clinical Observation',
            summary: 'Normal ranges, measurement sites, documentation, and recognizing early deterioration.',
            durationMinutes: 55,
            topics: ['Temperature & Fever Patterns', 'Pulse & Blood Pressure', 'Respiration & SpO2'],
          },
          {
            id: 'ch-nfd-2',
            title: 'Infection Control & Hand Hygiene',
            summary: 'WHO 5 moments of hand hygiene, aseptic technique, biomedical waste segregation.',
            durationMinutes: 45,
            topics: ['WHO Hand Hygiene Steps', 'PPE Donning & Doffing', 'BMW Color Coding'],
          },
        ],
      },
      {
        id: 'sem2-bio',
        semesterId: 2,
        code: 'BIOC 135',
        name: 'Applied Biochemistry',
        introduction:
          'Metabolism of carbohydrates, lipids, proteins, enzymes, and clinical laboratory interpretation.',
        credits: '2 Credits',
        chapters: [
          {
            id: 'ch-bio-1',
            title: 'Carbohydrate Metabolism & Blood Glucose',
            summary: 'Glycolysis, gluconeogenesis, insulin-glucagon balance, and HbA1c basics.',
            durationMinutes: 40,
            topics: ['Glycolysis Overview', 'Insulin & Glucagon', 'Diabetes Lab Markers'],
          },
        ],
      },
      {
        id: 'sem2-nutr',
        semesterId: 2,
        code: 'NUTR 140',
        name: 'Applied Nutrition & Dietetics',
        introduction:
          'Macronutrients, micronutrients, deficiency disorders, and therapeutic hospital diets.',
        credits: '3 Credits',
        chapters: [
          {
            id: 'ch-nutr-1',
            title: 'Vitamins & Deficiency Disorders',
            summary: 'Fat-soluble and water-soluble vitamins, clinical signs, and dietary nursing guidance.',
            durationMinutes: 35,
            topics: ['Vitamin A, D, E, K', 'B-Complex & Vitamin C', 'Balanced Diet Planning'],
          },
        ],
      },
    ],
  },
  {
    id: 3,
    name: 'Semester 3',
    tagline: 'Microbiology, Infection Control & Nursing Foundation II',
    universityNote: 'Sample INC B.Sc. Nursing Semester III structure (editable by Admin).',
    subjects: [
      {
        id: 'sem3-micro',
        semesterId: 3,
        code: 'MICR 201',
        name: 'Applied Microbiology & Infection Control',
        introduction:
          'Pathogenic microorganisms, sterilization, immunity, and hospital-acquired infection prevention.',
        credits: '3 Credits',
        chapters: [
          {
            id: 'ch-micro-1',
            title: 'Sterilization & Disinfection Methods',
            summary: 'Autoclaving, dry heat, ethylene oxide, and chemical disinfectants used in wards.',
            durationMinutes: 45,
            topics: ['Autoclave Parameters', 'Spaulding Classification', 'Cold Sterilization'],
          },
        ],
      },
      {
        id: 'sem3-nfd2',
        semesterId: 3,
        code: 'N-NF (II) 205',
        name: 'Nursing Foundation II',
        introduction:
          'Medication administration, parenteral therapy, wound care, and perioperative nursing basics.',
        credits: '6 Credits',
        chapters: [
          {
            id: 'ch-nfd2-1',
            title: 'Parenteral Medication & Safe Injections',
            summary: 'Rights of medication administration, IM/SC/ID/IV sites, needle angles, and prevention of needle-stick injury.',
            durationMinutes: 50,
            topics: ['Ten Rights of Medication', 'IM Injection Landmarks', 'IV Cannulation Care'],
          },
        ],
      },
    ],
  },
  {
    id: 4,
    name: 'Semester 4',
    tagline: 'Pharmacology, Pathology & Adult Health Nursing I',
    universityNote: 'Sample INC B.Sc. Nursing Semester IV structure (editable by Admin).',
    subjects: [
      {
        id: 'sem4-pharm',
        semesterId: 4,
        code: 'PHAR (I) 205',
        name: 'Pharmacology I',
        introduction:
          'Pharmacokinetics, pharmacodynamics, antimicrobials, analgesics, and nursing drug monitoring.',
        credits: '3 Credits',
        chapters: [
          {
            id: 'ch-pharm-1',
            title: 'Autonomic & Cardiovascular Drugs',
            summary: 'Antihypertensives, diuretics, beta-blockers, nitrates, and side-effect surveillance.',
            durationMinutes: 50,
            topics: ['ACE Inhibitors & ARBs', 'Loop vs. Thiazide Diuretics', 'Digoxin Toxicity Signs'],
          },
        ],
      },
      {
        id: 'sem4-ahn1',
        semesterId: 4,
        code: 'N-AHN (I) 215',
        name: 'Adult Health Nursing I',
        introduction:
          'Comprehensive medical-surgical care for respiratory, cardiovascular, gastrointestinal, and endocrine disorders.',
        credits: '7 Credits',
        chapters: [
          {
            id: 'ch-ahn1-1',
            title: 'Myocardial Infarction & ECG Basics',
            summary: 'Pathophysiology, clinical presentation, acute nursing management, and rhythm interpretation.',
            durationMinutes: 60,
            topics: ['MONA Protocol Review', 'Normal ECG Waves', 'Cardiac Rehabilitation'],
          },
        ],
      },
    ],
  },
  {
    id: 5,
    name: 'Semester 5',
    tagline: 'Child Health Nursing I, Mental Health Nursing I & Community Health',
    universityNote: 'Sample INC B.Sc. Nursing Semester V structure (editable by Admin).',
    subjects: [
      {
        id: 'sem5-chn1',
        semesterId: 5,
        code: 'N-CHN (I) 301',
        name: 'Child Health Nursing I',
        introduction:
          'Growth and development milestones, immunization schedules, IMNCI approach, and pediatric nursing care.',
        credits: '3 Credits',
        chapters: [
          {
            id: 'ch-chn1-1',
            title: 'National Immunization Schedule',
            summary: 'Birth to adolescent vaccine schedule, cold chain maintenance, and AEFI management.',
            durationMinutes: 45,
            topics: ['BCG, OPV, Pentavalent', 'Cold Chain Equipment', 'Parent Counseling'],
          },
        ],
      },
      {
        id: 'sem5-mhn1',
        semesterId: 5,
        code: 'N-MHN (I) 305',
        name: 'Mental Health Nursing I',
        introduction:
          'Therapeutic nurse-patient relationship, mental status examination, anxiety, and mood disorders.',
        credits: '3 Credits',
        chapters: [
          {
            id: 'ch-mhn1-1',
            title: 'Mental Status Examination (MSE)',
            summary: 'Structured clinical evaluation of appearance, mood, thought process, perception, and insight.',
            durationMinutes: 40,
            topics: ['Appearance & Behavior', 'Thought & Perception', 'Judgment & Insight'],
          },
        ],
      },
    ],
  },
  {
    id: 6,
    name: 'Semester 6',
    tagline: 'Child Health Nursing II, Mental Health II & Midwifery I',
    universityNote: 'Sample INC B.Sc. Nursing Semester VI structure (editable by Admin).',
    subjects: [
      {
        id: 'sem6-obg1',
        semesterId: 6,
        code: 'N-MIDW (I) 335',
        name: 'Midwifery & Obstetrical Nursing I',
        introduction:
          'Antenatal assessment, fetal physiology, normal labor stages, and respectful maternity care.',
        credits: '3 Credits',
        chapters: [
          {
            id: 'ch-obg1-1',
            title: 'Stages of Normal Labor & Partograph',
            summary: 'True vs. false labor, four stages of labor, and WHO partograph monitoring.',
            durationMinutes: 55,
            topics: ['First to Fourth Stages', 'Active Management (AMTSL)', 'Alert & Action Lines'],
          },
        ],
      },
    ],
  },
  {
    id: 7,
    name: 'Semester 7',
    tagline: 'Community Health Nursing II, Nursing Research & Midwifery II',
    universityNote: 'Sample INC B.Sc. Nursing Semester VII structure (editable by Admin).',
    subjects: [
      {
        id: 'sem7-res',
        semesterId: 7,
        code: 'NRST 405',
        name: 'Nursing Research & Statistics',
        introduction:
          'Evidence-based practice, research designs, sampling techniques, and biostatistical interpretation.',
        credits: '3 Credits',
        chapters: [
          {
            id: 'ch-res-1',
            title: 'Quantitative vs. Qualitative Designs',
            summary: 'RCT, cohort, case-control, descriptive designs, and ethical approval principles.',
            durationMinutes: 45,
            topics: ['Probability Sampling', 'Validity & Reliability', 'Measures of Central Tendency'],
          },
        ],
      },
    ],
  },
  {
    id: 8,
    name: 'Semester 8',
    tagline: 'Internship, Clinical Practicum & Nursing Management',
    universityNote: 'Sample INC B.Sc. Nursing Semester VIII internship & leadership module.',
    subjects: [
      {
        id: 'sem8-mgmt',
        semesterId: 8,
        code: 'NMLE 430',
        name: 'Nursing Management & Leadership',
        introduction:
          'Ward supervision, staffing ratios, quality assurance, patient safety, and professional ethics.',
        credits: '3 Credits',
        chapters: [
          {
            id: 'ch-mgmt-1',
            title: 'Leadership Styles & Ward Staffing',
            summary: 'Democratic, transformational, and situational leadership in hospital nursing units.',
            durationMinutes: 40,
            topics: ['POSDCORB Principles', 'Inventory & Crash Carts', 'Clinical Audit'],
          },
        ],
      },
    ],
  },
];

export const SEED_VVI_QUESTIONS: VviQuestion[] = [
  {
    id: 'vvi-1',
    semesterId: 1,
    subjectId: 'sem1-anat',
    chapterId: 'ch-anat-1',
    category: 'Long Answer',
    title: 'Describe the internal structure of the human heart with neat labelled diagram and explain coronary circulation.',
    answer:
      '1. Four Chambers: Right atrium receives deoxygenated blood from SVC/IVC; right ventricle pumps to pulmonary trunk; left atrium receives oxygenated blood from four pulmonary veins; left ventricle (thickest wall, ~12–15 mm) pumps into the aorta.\n\n2. Valves: Tricuspid (RA–RV), Pulmonary semilunar (RV–Pulmonary trunk), Mitral/Bicuspid (LA–LV), and Aortic semilunar (LV–Aorta).\n\n3. Coronary Circulation: Right and left coronary arteries arise from the aortic sinuses immediately above the aortic valve. Left coronary divides into LAD and LCX; right supplies SA node (60%), AV node (90%), and inferior wall. Venous blood drains via coronary sinus into the right atrium.',
    marks: 10,
    isImportant: true,
    isPremium: false,
    isSample: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'vvi-2',
    semesterId: 1,
    subjectId: 'sem1-phys',
    chapterId: 'ch-phys-1',
    category: 'Short Answer',
    title: 'Define Cardiac Output. List its determinants and write its normal resting value.',
    answer:
      'Cardiac Output (CO) is the volume of blood pumped by each ventricle per minute.\n\nFormula: CO = Heart Rate (HR) × Stroke Volume (SV)\nNormal Resting Value: ~72 bpm × 70 mL ≈ 5 L/min.\n\nDeterminants of Stroke Volume:\n• Preload (Frank-Starling law: end-diastolic volume)\n• Afterload (systemic vascular resistance)\n• Contractility (myocardial inotropic state)',
    marks: 5,
    isImportant: true,
    isPremium: false,
    isSample: true,
    updatedAt: '2026-12-03',
  },
  {
    id: 'vvi-3',
    semesterId: 1,
    subjectId: 'sem1-phys',
    chapterId: 'ch-phys-2',
    category: 'Expected',
    title: 'Explain the three processes of urine formation in a nephron with clinical relevance to nursing.',
    answer:
      '1. Glomerular Filtration: Non-selective passive filtration across glomerulus (~125 mL/min GFR, 180 L/day).\n2. Tubular Reabsorption: Selective recovery of water, glucose (100%), amino acids, and electrolytes—primarily in Proximal Convoluted Tubule (PCT).\n3. Tubular Secretion: Active transport of H⁺, K⁺, urea, creatinine, and drug metabolites into the lumen to regulate blood pH.\n\nNursing Relevance: Monitor hourly urine output (minimum 0.5 mL/kg/hr), BUN/creatinine, and fluid balance.',
    marks: 10,
    isImportant: true,
    isPremium: true,
    isSample: true,
    updatedAt: '2026-12-05',
  },
  {
    id: 'vvi-4',
    semesterId: 2,
    subjectId: 'sem2-nfd',
    chapterId: 'ch-nfd-2',
    category: 'Very Short Answer',
    title: 'List the WHO 5 Moments for Hand Hygiene.',
    answer:
      '1. Before touching a patient\n2. Before a clean/aseptic procedure\n3. After body fluid exposure risk\n4. After touching a patient\n5. After touching patient surroundings',
    marks: 3,
    isImportant: true,
    isPremium: false,
    isSample: true,
    updatedAt: '2026-12-06',
  },
  {
    id: 'vvi-5',
    semesterId: 2,
    subjectId: 'sem2-nfd',
    chapterId: 'ch-nfd-1',
    category: 'Definition',
    title: 'Define Hyperpyrexia, Bradycardia, Tachypnea, and Orthostatic Hypotension.',
    answer:
      '• Hyperpyrexia: Core body temperature ≥ 41.1°C (106°F).\n• Bradycardia: Resting adult heart rate below 60 beats per minute.\n• Tachypnea: Abnormally rapid respiratory rate above 20 breaths per minute in adults.\n• Orthostatic Hypotension: Drop in systolic BP ≥ 20 mmHg or diastolic BP ≥ 10 mmHg within 3 minutes of standing.',
    marks: 4,
    isImportant: false,
    isPremium: false,
    isSample: true,
    updatedAt: '2026-12-07',
  },
  {
    id: 'vvi-6',
    semesterId: 4,
    subjectId: 'sem4-ahn1',
    chapterId: 'ch-ahn1-1',
    category: 'Expected',
    title: 'Outline priority nursing management for a patient admitted with Acute Myocardial Infarction.',
    answer:
      '• Immediate ABCs assessment, continuous ECG telemetry, SpO2 monitoring, and IV access.\n• Oxygen only if SpO2 < 90% or respiratory distress per current guidelines.\n• Administer prescribed antiplatelets (aspirin), nitrates (avoid in hypotension/RV infarct), anticoagulants, and analgesics.\n• Obtain 12-lead ECG within 10 minutes and serial troponin levels.\n• Prepare for rapid reperfusion (PCI or fibrinolysis) and monitor for arrhythmias, cardiogenic shock, and bleeding.',
    marks: 10,
    isImportant: true,
    isPremium: true,
    isSample: true,
    updatedAt: '2026-12-08',
  },
  {
    id: 'vvi-7',
    semesterId: 5,
    subjectId: 'sem5-chn1',
    chapterId: 'ch-chn1-1',
    category: 'Diagram',
    title: 'Draw the Cold Chain temperature range chart for vaccines from State Store to Sub-Centre.',
    answer:
      'Walk-in Freezer / Deep Freezer: −15°C to −25°C (OPV long-term, ice pack freezing).\nILR (Ice Lined Refrigerator) at PHC/CHC: +2°C to +8°C (all routine vaccines; heat-sensitive near top, freeze-sensitive away from evaporator).\nVaccine Carrier during outreach: +2°C to +8°C using 4 conditioned ice packs.',
    marks: 5,
    isImportant: true,
    isPremium: false,
    isSample: true,
    updatedAt: '2026-12-10',
  },
];

export const SEED_PYQ_PAPERS: PyqPaper[] = [
  {
    id: 'pyq-1',
    title: 'Applied Anatomy & Physiology — Practice Paper (Sample)',
    semesterId: 1,
    subjectId: 'sem1-anat',
    year: 2025,
    university: 'Sample Practice Set (INC Pattern)',
    paperType: 'Unofficial Practice',
    repeatedTopics: ['Internal structure of heart', 'Nephron & GFR', 'Respiratory membrane'],
    pdfContent:
      'STUDY WITH PRINCE — UNOFFICIAL SAMPLE PRACTICE PAPER\nCourse: B.Sc. Nursing Semester I\nSubject: Applied Anatomy & Physiology\nTime: 3 Hours | Maximum Marks: 75\n\nNote: This is clearly labeled sample practice content based on standard INC patterns. Admin can upload verified university papers from the Admin Panel.\n\nSECTION A — LONG ESSAYS (Answer any 2 × 10 = 20 marks)\n1. Describe the anatomy of the human heart, its four chambers, valves, and coronary blood supply with a neat labelled diagram.\n2. Explain the physiology of respiration focusing on lung volumes, capacities, and gaseous exchange.\n3. Describe the structure of a nephron and explain the mechanism of urine formation.\n\nSECTION B — SHORT NOTES (Answer any 5 × 5 = 25 marks)\n1. Types of epithelial tissue with examples.\n2. Cardiac cycle phases.\n3. Conducting system of the heart.\n4. Regulation of blood pressure by baroreceptors.\n5. Differences between right and left bronchus.\n6. Blood grouping and Rh incompatibility.\n\nSECTION C — VERY SHORT ANSWERS (10 × 3 = 30 marks)\nDefine: Homeostasis, Stroke Volume, Vital Capacity, Sarcomere, Anatomical Position, Synovial Joint, Tidal Volume, Erythropoiesis, Cranial Nerve X, Renal Threshold.',
    isSample: true,
    uploadedAt: '2026-11-28',
  },
  {
    id: 'pyq-2',
    title: 'Nursing Foundation I — Model Revision Paper (Sample)',
    semesterId: 2,
    subjectId: 'sem2-nfd',
    year: 2024,
    university: 'Sample Practice Set (INC Pattern)',
    paperType: 'Unofficial Practice',
    repeatedTopics: ['WHO Hand Hygiene', 'Vital Signs', 'Biomedical Waste Rules'],
    pdfContent:
      'STUDY WITH PRINCE — UNOFFICIAL SAMPLE PRACTICE PAPER\nCourse: B.Sc. Nursing Semester II\nSubject: Nursing Foundation I\nTime: 3 Hours | Maximum Marks: 75\n\nSECTION A — LONG ESSAYS (2 × 10 = 20 marks)\n1. Define Nursing Process. Explain each step (ADPIE) with a sample nursing care plan for a patient with fever.\n2. Discuss infection control protocols in a hospital ward including PPE use and biomedical waste color coding.\n\nSECTION B — SHORT NOTES (5 × 5 = 25 marks)\n1. Fever types and nursing management.\n2. Sites for pulse and blood pressure measurement.\n3. Therapeutic communication barriers.\n4. Bed making principles and comfort devices.\n5. Documentation and legal safeguards in nursing.',
    isSample: true,
    uploadedAt: '2026-11-30',
  },
  {
    id: 'pyq-3',
    title: 'Adult Health Nursing I — University Prep Paper (Sample)',
    semesterId: 4,
    subjectId: 'sem4-ahn1',
    year: 2025,
    university: 'Sample Practice Set (INC Pattern)',
    paperType: 'Unofficial Practice',
    repeatedTopics: ['Myocardial Infarction', 'COPD Management', 'Peptic Ulcer Care'],
    pdfContent:
      'STUDY WITH PRINCE — UNOFFICIAL SAMPLE PRACTICE PAPER\nCourse: B.Sc. Nursing Semester IV\nSubject: Adult Health Nursing I\nTime: 3 Hours | Maximum Marks: 75\n\nSECTION A — LONG ESSAYS (2 × 10 = 20 marks)\n1. Explain the etiology, pathophysiology, clinical manifestations, and emergency nursing care of Acute Myocardial Infarction.\n2. Define COPD. Differentiate between chronic bronchitis and emphysema and outline nursing interventions.\n\nSECTION B — SHORT NOTES (5 × 5 = 25 marks)\n1. Nursing care for patients receiving loop diuretics.\n2. Complications of blood transfusion.\n3. Diagnostic evaluation for peptic ulcer disease.\n4. Perioperative nursing checklist.\n5. Pain assessment scales.',
    isSample: true,
    uploadedAt: '2026-12-02',
  },
];

export const SEED_NOTES: StudyNote[] = [
  {
    id: 'note-sem1-anat-1',
    title: 'Heart Anatomy & Coronary Supply — Complete Chapter Notes',
    semesterId: 1,
    subjectId: 'sem1-anat',
    chapterId: 'ch-anat-1',
    category: 'Chapter Notes',
    isPremium: false,
    noteType: 'PDF',
    summary: 'Concise INC-aligned overview of heart chambers, pericardium, valves, and coronary arteries with exam tips.',
    body: `Heart Anatomy & Coronary Circulation (Sample Free Note)

1. Surface & Location
Located in the middle mediastinum between the 2nd and 5th intercostal spaces, with approximately two-thirds of its mass left of the midline. Apex sits at the 5th left intercostal space, midclavicular line (point of maximal impulse).

2. Pericardium & Heart Wall
• Fibrous pericardium: tough inelastic outer sac preventing overstretching.
• Serous pericardium: parietal and visceral layers separated by pericardial fluid (15–30 mL).
• Wall layers: Epicardium (outer), Myocardium (thick muscular contractile layer), Endocardium (smooth endothelial lining).

3. Four Chambers & Valves
• Right Atrium receives SVC, IVC, and coronary sinus.
• Tricuspid valve (3 cusps) separates RA from RV.
• Pulmonary semilunar valve prevents backflow into RV.
• Left Atrium receives 4 oxygenated pulmonary veins.
• Mitral (bicuspid) valve prevents backflow into LA.
• Aortic semilunar valve regulates ejection into the aorta.

4. Nursing Exam Tip
Remember: Left ventricular myocardium is 3× thicker than the right ventricle because it pumps against high systemic vascular resistance (~120 mmHg vs. ~25 mmHg).`,
    author: 'Prince — Study With Prince',
    readMinutes: 12,
    sizeLabel: '1.2 MB',
    isSample: true,
    updatedAt: '2026-12-04',
  },
  {
    id: 'note-sem1-phys-1',
    title: 'Cardiac Cycle & Blood Pressure Regulation',
    semesterId: 1,
    subjectId: 'sem1-phys',
    chapterId: 'ch-phys-1',
    category: 'Chapter Notes',
    isPremium: false,
    noteType: 'Text',
    summary: 'Step-by-step timing of atrial/ventricular systole, S1/S2 heart sounds, and short-term BP regulation.',
    body: `Cardiac Cycle & Blood Pressure (Sample Free Note)

Total duration at 72 bpm: 0.8 seconds.
• Atrial systole: 0.1 s (completes last 20–30% of ventricular filling).
• Ventricular systole: 0.3 s (isovolumetric contraction + ejection). Closure of AV valves produces S1 ("Lub").
• Ventricular diastole: 0.4 s (isovolumetric relaxation + passive filling). Closure of semilunar valves produces S2 ("Dub").

Short-Term BP Regulation
Carotid sinus and aortic arch baroreceptors detect stretch and relay signals via CN IX (glossopharyngeal) and CN X (vagus) to the medulla oblongata. Drop in BP triggers sympathetic activation (↑ HR, ↑ contractility, vasoconstriction).`,
    author: 'Prince — Study With Prince',
    readMinutes: 9,
    sizeLabel: '640 KB',
    isSample: true,
    updatedAt: '2026-12-06',
  },
  {
    id: 'note-sem2-nfd-1',
    title: 'Vital Signs, Fever Patterns & Nursing Documentation',
    semesterId: 2,
    subjectId: 'sem2-nfd',
    chapterId: 'ch-nfd-1',
    category: 'Chapter Notes',
    isPremium: false,
    noteType: 'PDF',
    summary: 'Normal adult reference ranges, fever curves, pulse sites, and common bedside charting mistakes.',
    body: `Vital Signs Clinical Reference (Sample Free Note)

Normal Adult Ranges:
• Oral Temperature: 36.5°C – 37.5°C (97.7°F – 99.5°F)
• Pulse Rate: 60 – 100 beats/min
• Respiratory Rate: 12 – 20 breaths/min
• Blood Pressure: < 120 / 80 mmHg (normal)
• SpO2: 95% – 100%

Common Fever Patterns:
• Continuous: Remains elevated, fluctuates < 1°C in 24 hrs.
• Remittent: Fluctuates > 1°C without touching baseline.
• Intermittent: Returns to normal at least once in 24 hrs.
• Relapsing: Short febrile episodes separated by afebrile days.`,
    author: 'Prince — Study With Prince',
    readMinutes: 8,
    sizeLabel: '920 KB',
    isSample: true,
    updatedAt: '2026-12-07',
  },
  {
    id: 'note-prem-sem1-handwritten',
    title: 'Handwritten Revision: Heart, Lungs & Nephron High-Yield Sheet',
    semesterId: 1,
    subjectId: 'sem1-anat',
    chapterId: 'ch-anat-1',
    category: 'Handwritten Notes',
    isPremium: true,
    noteType: 'PDF',
    summary: 'Color-coded high-yield revision sheets covering top repeated university diagrams and 10-mark answer templates.',
    body: `PREMIUM HANDWRITTEN REVISION SUMMARY (Sample Premium Content)

How to Score Full Marks in Anatomy & Physiology 10-Mark Questions:
1. Definition & Location (1 mark) — Always state exact anatomical landmark.
2. Neat Labelled Diagram (3 marks) — Pencil outline, right-side parallel labels, arrowed blood flow.
3. Structured Headings (4 marks) — Use bulleted subsections for Layers, Chambers, Supply, Relations.
4. Clinical / Nursing Correlation (2 marks) — Mention MI, auscultation sites, or vital monitoring.

Rapid Recall Points:
• Auscultation Areas (APTM): Aortic (2nd RICS), Pulmonic (2nd LICS), Tricuspid (4th LICS), Mitral (5th LICS, MCL).
• Right lung: 3 lobes, 2 fissures (horizontal & oblique). Left lung: 2 lobes, 1 fissure, cardiac notch.
• Nephron total: ~1 million per kidney. PCT absorbs ~65% of filtered sodium and water.`,
    author: 'Prince — Study With Prince',
    readMinutes: 14,
    sizeLabel: '4.8 MB',
    isSample: true,
    updatedAt: '2026-12-09',
  },
  {
    id: 'note-prem-strategy',
    title: 'Last-Minute Exam Strategy & Answer Writing Techniques',
    semesterId: 2,
    subjectId: 'sem2-nfd',
    chapterId: 'ch-nfd-1',
    category: 'Exam Strategy',
    isPremium: true,
    noteType: 'PDF',
    summary: '3-hour time management grid, presentation blueprint, and high-impact phrasing for B.Sc. Nursing university papers.',
    body: `PREMIUM EXAM STRATEGY PLAYBOOK (Sample Premium Content)

3-Hour University Paper Time Allocation:
• First 5 min: Read full question paper, underline action verbs (Enumerate, Describe, Differentiate).
• Long Essays (2 × 10 marks): 40 minutes each (80 min total). Write 4–5 structured pages with 1 diagram/flowchart.
• Short Notes (5 × 5 marks): 12 minutes each (60 min total). Use boxes/tables for comparisons.
• Very Short Answers (10 × 3 marks): 3 minutes each (30 min total). Direct definitions & exact values.
• Final 5 min: Underline keywords, double-check question numbering and diagram labels.

Nursing Care Plan Bonus:
Whenever asked for "Nursing Management", present at least 3 prioritized NANDA diagnoses using: Assessment → Goal → Interventions (with rationales) → Evaluation.`,
    author: 'Prince — Study With Prince',
    readMinutes: 10,
    sizeLabel: '2.1 MB',
    isSample: true,
    updatedAt: '2026-12-10',
  },
  {
    id: 'note-prem-ahn-rapid',
    title: 'Rapid Revision Pack: Cardiovascular & Respiratory Drugs',
    semesterId: 4,
    subjectId: 'sem4-pharm',
    chapterId: 'ch-pharm-1',
    category: 'Quick Revision PDF',
    isPremium: true,
    noteType: 'PDF',
    summary: 'High-yield drug classes, suffix memory tricks, toxicity alerts, and bedside monitoring checklists.',
    body: `PREMIUM PHARMACOLOGY QUICK REVISION (Sample Premium Content)

Drug Class Suffix Cheat-Sheet:
• -pril (ACE Inhibitors: Enalapril, Ramipril): Watch dry cough, hyperkalemia, hypotension.
• -sartan (ARBs: Losartan): Lower cough risk, monitor K+ & creatinine.
• -olol (Beta Blockers: Metoprolol, Atenolol): Hold if HR < 60 bpm or SBP < 90 mmHg; caution in asthma.
• -pine (Calcium Channel Blockers: Amlodipine): Monitor ankle edema and blood pressure.

Digoxin Safety Check:
• Normal therapeutic range: 0.5 – 2.0 ng/mL.
• Always count apical pulse for 1 full minute before administration; hold if < 60 bpm.
• Toxicity clues: Nausea, yellow-green visual halos, bradycardia. Hypokalemia precipitates toxicity.`,
    author: 'Prince — Study With Prince',
    readMinutes: 11,
    sizeLabel: '3.2 MB',
    isSample: true,
    updatedAt: '2026-12-11',
  },
];

export const SEED_QUIZZES: QuizSet[] = [
  {
    id: 'quiz-daily-1',
    title: 'Daily Nursing Quick Drill',
    description: 'High-yield mixed MCQs on Anatomy, Vital Signs & Infection Control.',
    quizType: 'Daily Quiz',
    semesterId: 1,
    subjectId: 'sem1-anat',
    durationMinutes: 5,
    isPublished: true,
    isSample: true,
    createdAt: '2026-12-08',
    questions: [
      {
        id: 'q1',
        question: 'Which heart valve separates the left atrium from the left ventricle?',
        options: ['Tricuspid valve', 'Mitral (Bicuspid) valve', 'Pulmonary semilunar valve', 'Aortic valve'],
        correctIndex: 1,
        explanation: 'The mitral (bicuspid) valve has two cusps and guards the left atrioventricular opening.',
      },
      {
        id: 'q2',
        question: 'What is the normal resting adult cardiac output?',
        options: ['2.5 L/min', '5.0 L/min', '8.5 L/min', '10.0 L/min'],
        correctIndex: 1,
        explanation: 'Cardiac Output = HR (72 bpm) × SV (70 mL) ≈ 5.0 L/min at rest.',
      },
      {
        id: 'q3',
        question: 'Which cranial nerve carries parasympathetic supply to slow the heart rate?',
        options: ['Trigeminal (V)', 'Facial (VII)', 'Glossopharyngeal (IX)', 'Vagus (X)'],
        correctIndex: 3,
        explanation: 'The vagus nerve (CN X) provides primary parasympathetic inhibition to the SA and AV nodes.',
      },
      {
        id: 'q4',
        question: 'The normal adult respiratory rate range is:',
        options: ['8–12 breaths/min', '12–20 breaths/min', '20–28 breaths/min', '24–32 breaths/min'],
        correctIndex: 1,
        explanation: 'Eupnea (normal quiet breathing) in healthy adults is 12 to 20 breaths per minute.',
      },
      {
        id: 'q5',
        question: 'Which functional unit of the kidney is responsible for urine formation?',
        options: ['Alveolus', 'Hepatocyte', 'Nephron', 'Sarcomere'],
        correctIndex: 2,
        explanation: 'Each kidney contains roughly 1 million nephrons performing filtration, reabsorption, and secretion.',
      },
    ],
  },
  {
    id: 'quiz-mock-1',
    title: 'Semester 1 & 2 Full Mock Test (Sample)',
    description: 'Timed exam simulation across Applied Anatomy, Physiology & Nursing Foundation.',
    quizType: 'Mock Examination',
    semesterId: 1,
    subjectId: 'sem1-phys',
    durationMinutes: 15,
    isPublished: true,
    isSample: true,
    createdAt: '2026-12-09',
    questions: [
      {
        id: 'mq1',
        question: 'Which layer of the heart wall is responsible for forceful pumping?',
        options: ['Endocardium', 'Myocardium', 'Visceral pericardium', 'Fibrous pericardium'],
        correctIndex: 1,
        explanation: 'The myocardium consists of thick cardiac muscle tissue driving ventricular contraction.',
      },
      {
        id: 'mq2',
        question: 'Closure of the atrioventricular (AV) valves produces which heart sound?',
        options: ['S1 ("Lub")', 'S2 ("Dub")', 'S3 gallop', 'S4 gallop'],
        correctIndex: 0,
        explanation: 'S1 occurs at the onset of ventricular systole due to closure of mitral and tricuspid valves.',
      },
      {
        id: 'mq3',
        question: 'What is the minimum safe adult urine output target for adequate renal perfusion?',
        options: ['10 mL/hr', '0.5 mL/kg/hr', '5 mL/kg/hr', '100 mL/hr'],
        correctIndex: 1,
        explanation: 'Clinical guideline threshold is at least 0.5 mL/kg/hr (~30 mL/hr in a 60 kg adult).',
      },
      {
        id: 'mq4',
        question: 'Before administering Digoxin, the nurse must hold the dose and notify if apical pulse is below:',
        options: ['80 bpm', '72 bpm', '60 bpm', '50 bpm'],
        correctIndex: 2,
        explanation: 'Standard adult nursing rule: assess apical pulse for 1 full minute and hold Digoxin if < 60 bpm.',
      },
      {
        id: 'mq5',
        question: 'How many lobes does the right human lung typically have?',
        options: ['1 lobe', '2 lobes', '3 lobes', '4 lobes'],
        correctIndex: 2,
        explanation: 'The right lung has 3 lobes (superior, middle, inferior) separated by horizontal and oblique fissures.',
      },
      {
        id: 'mq6',
        question: 'Autoclaving (moist heat sterilization) is commonly performed at:',
        options: ['100°C for 10 min', '121°C at 15 psi for 15–20 min', '60°C for 30 min', '180°C for 2 min'],
        correctIndex: 1,
        explanation: '121°C (250°F) at 15 psi saturated steam pressure for 15–20 minutes destroys bacterial spores.',
      },
    ],
  },
  {
    id: 'quiz-sem4-pharm',
    title: 'Pharmacology & Adult Health MCQs',
    description: 'Practice drug safety, suffix recognition, and acute cardiac care.',
    quizType: 'Subject MCQ',
    semesterId: 4,
    subjectId: 'sem4-pharm',
    durationMinutes: 8,
    isPublished: true,
    isSample: true,
    createdAt: '2026-12-10',
    questions: [
      {
        id: 'pq1',
        question: 'A classic adverse effect of ACE inhibitors (e.g., Enalapril) is:',
        options: ['Persistent dry cough', 'Profound hypoglycemia', 'Hair loss', 'Blue urine'],
        correctIndex: 0,
        explanation: 'Accumulation of bradykinin leads to a dry, hacking cough; patients are often switched to an ARB.',
      },
      {
        id: 'pq2',
        question: 'Which electrolyte imbalance increases the risk of Digoxin toxicity?',
        options: ['Hypernatremia', 'Hypokalemia', 'Hypercalcemia only', 'Hypermagnesemia'],
        correctIndex: 1,
        explanation: 'Low serum potassium allows greater digoxin binding to Na+/K+-ATPase, precipitating arrhythmia.',
      },
      {
        id: 'pq3',
        question: 'Within how many minutes should a 12-lead ECG be obtained for suspected acute MI?',
        options: ['60 minutes', '30 minutes', '10 minutes', '45 minutes'],
        correctIndex: 2,
        explanation: 'Guidelines recommend completing and interpreting a 12-lead ECG within 10 minutes of arrival.',
      },
    ],
  },
];

export const SEED_FLASHCARDS: Flashcard[] = [
  {
    id: 'fc-1',
    semesterId: 1,
    subjectId: 'sem1-phys',
    category: 'Normal Value',
    front: 'Normal Serum Potassium (K⁺)',
    back: '3.5 – 5.0 mEq/L. Critical for cardiac rhythm stability; monitor closely with diuretics and Digoxin.',
    isSample: true,
  },
  {
    id: 'fc-2',
    semesterId: 1,
    subjectId: 'sem1-phys',
    category: 'Normal Value',
    front: 'Normal Arterial Blood pH',
    back: '7.35 – 7.45. Below 7.35 = Acidemia; above 7.45 = Alkalemia.',
    isSample: true,
  },
  {
    id: 'fc-3',
    semesterId: 2,
    subjectId: 'sem2-nfd',
    category: 'Terminology',
    front: 'Dyspnea vs. Orthopnea',
    back: 'Dyspnea: subjective difficulty breathing. Orthopnea: shortness of breath specifically when lying flat.',
    isSample: true,
  },
  {
    id: 'fc-4',
    semesterId: 2,
    subjectId: 'sem2-nfd',
    category: 'Nursing Concept',
    front: 'ADPIE — The 5 Steps of Nursing Process',
    back: 'Assessment → Diagnosis → Planning → Implementation → Evaluation.',
    isSample: true,
  },
  {
    id: 'fc-5',
    semesterId: 3,
    subjectId: 'sem3-micro',
    category: 'Definition',
    front: 'Nosocomial (Hospital-Acquired) Infection',
    back: 'An infection appearing ≥ 48 hours after hospital admission that was neither present nor incubating at admission.',
    isSample: true,
  },
  {
    id: 'fc-6',
    semesterId: 4,
    subjectId: 'sem4-pharm',
    category: 'Normal Value',
    front: 'Therapeutic Digoxin Level',
    back: '0.5 – 2.0 ng/mL. Always check apical pulse (1 full min) before giving.',
    isSample: true,
  },
];

export const SEED_DIAGRAMS: NursingDiagram[] = [
  {
    id: 'diag-heart',
    title: 'Human Heart Cross-Section & Valves',
    semesterId: 1,
    subjectId: 'sem1-anat',
    category: 'Anatomy',
    imageUrl: '/src/assets/images/diagram_human_heart_1797686562629.jpg',
    description: 'Four-chambered heart illustrating blood flow direction, great vessels, and cardiac valves.',
    clinicalNotes:
      'Tap numbered pins to inspect anatomical landmarks and auscultation tips for university viva exams.',
    isPremium: false,
    isSample: true,
    pins: [
      { id: 'hp1', label: 'Aorta', detail: 'Largest artery receiving oxygenated blood from the left ventricle to systemic circulation.', xPercent: 49, yPercent: 18 },
      { id: 'hp2', label: 'Right Atrium', detail: 'Receives venous blood from SVC, IVC, and coronary sinus; houses the SA node.', xPercent: 34, yPercent: 47 },
      { id: 'hp3', label: 'Left Ventricle', detail: 'Thickest muscular chamber pumping against high systemic pressure (~120 mmHg).', xPercent: 60, yPercent: 66 },
      { id: 'hp4', label: 'Mitral Valve', detail: 'Bicuspid valve preventing backflow into the left atrium during ventricular systole.', xPercent: 59, yPercent: 47 },
      { id: 'hp5', label: 'Tricuspid Valve', detail: 'Three-cusp AV valve guarding flow between right atrium and right ventricle.', xPercent: 41, yPercent: 62 },
    ],
  },
  {
    id: 'diag-lungs',
    title: 'Respiratory Tract & Alveolar Unit',
    semesterId: 1,
    subjectId: 'sem1-anat',
    category: 'Anatomy',
    imageUrl: '/src/assets/images/diagram_respiratory_system_1797686562953.jpg',
    description: 'Trachea, bronchial tree, lung lobes, and magnified alveolar sacs for gas exchange.',
    clinicalNotes:
      'The right main bronchus is wider, shorter, and more vertical—making aspiration more frequent on the right side.',
    isPremium: false,
    isSample: true,
    pins: [
      { id: 'lp1', label: 'Trachea', detail: 'Windpipe supported by C-shaped hyaline cartilage rings directing air into bronchi.', xPercent: 49, yPercent: 25 },
      { id: 'lp2', label: 'Bronchial Tree', detail: 'Primary, secondary, and tertiary bronchi branching down to terminal bronchioles.', xPercent: 35, yPercent: 48 },
      { id: 'lp3', label: 'Alveolar Cluster', detail: 'Thin-walled air sacs surrounded by pulmonary capillaries where O2/CO2 diffusion occurs.', xPercent: 77, yPercent: 76 },
    ],
  },
  {
    id: 'diag-kidney',
    title: 'Kidney Longitudinal Section',
    semesterId: 1,
    subjectId: 'sem1-anat',
    category: 'Physiology',
    imageUrl: '/src/assets/images/diagram_nephron_kidney_1797686566026.jpg',
    description: 'Macroscopic kidney anatomy showing renal cortex, medullary pyramids, pelvis, and ureter.',
    clinicalNotes:
      'Glomeruli reside in the outer cortex; loops of Henle descend into the medulla to concentrate urine.',
    isPremium: true,
    isSample: true,
    pins: [
      { id: 'kp1', label: 'Renal Cortex', detail: 'Outer granular region housing renal corpuscles and convoluted tubules.', xPercent: 31, yPercent: 28 },
      { id: 'kp2', label: 'Renal Pyramid (Medulla)', detail: 'Cone-shaped tissue containing loops of Henle and collecting ducts.', xPercent: 41, yPercent: 42 },
      { id: 'kp3', label: 'Renal Pelvis & Ureter', detail: 'Funnel collecting formed urine from calyces and draining to urinary bladder.', xPercent: 54, yPercent: 63 },
      { id: 'kp4', label: 'Renal Artery', detail: 'Delivers ~20–25% of total cardiac output directly to the kidneys.', xPercent: 69, yPercent: 43 },
    ],
  },
  {
    id: 'diag-injection',
    title: 'Parenteral Injection Angles & Sites',
    semesterId: 3,
    subjectId: 'sem3-nfd2',
    category: 'Nursing Procedure',
    svgKey: 'injection-sites',
    description: 'Standard needle insertion angles for Intramuscular, Subcutaneous, Intravenous, and Intradermal injections.',
    clinicalNotes:
      'Always verify the Ten Rights of Medication Administration and dispose sharps immediately in puncture-proof white container.',
    isPremium: false,
    isSample: true,
    pins: [
      { id: 'ip1', label: 'IM (90°)', detail: 'Deep into muscle (e.g., ventrogluteal, deltoid, vastus lateralis).', xPercent: 20, yPercent: 35 },
      { id: 'ip2', label: 'SC (45° / 90°)', detail: 'Subcutaneous adipose tissue (insulin, heparin).', xPercent: 44, yPercent: 48 },
      { id: 'ip3', label: 'IV (25°)', detail: 'Direct venous access for rapid therapy and fluids.', xPercent: 66, yPercent: 58 },
      { id: 'ip4', label: 'ID (10°–15°)', detail: 'Superficial dermis bleb (BCG, Mantoux test).', xPercent: 85, yPercent: 68 },
    ],
  },
];

export const SEED_MINDMAPS: MindMap[] = [
  {
    id: 'mm-1',
    title: 'Cardiac Cycle & Failure Overview',
    centerTopic: 'Heart Function',
    semesterId: 1,
    subjectId: 'sem1-phys',
    description: 'Rapid visual summary linking chambers, valves, cardiac output, and common failure clues.',
    isPremium: false,
    isSample: true,
    branches: [
      {
        id: 'b1',
        label: 'Chambers & Flow',
        color: '#1565C0',
        items: ['RA → Tricuspid → RV', 'RV → Pulmonary Artery', 'LA → Mitral → LV', 'LV → Aorta'],
      },
      {
        id: 'b2',
        label: 'Cardiac Output',
        color: '#0D9488',
        items: ['CO = HR × SV (~5 L/min)', 'Preload (Starling Law)', 'Afterload (SVR)', 'Contractility'],
      },
      {
        id: 'b3',
        label: 'Conduction System',
        color: '#D97706',
        items: ['SA Node (60–100 bpm)', 'AV Node Delay (0.1 s)', 'Bundle of His', 'Purkinje Fibers'],
      },
      {
        id: 'b4',
        label: 'Bedside Alerts',
        color: '#DC2626',
        items: ['Crackles / Edema', 'BP < 90/60 mmHg', 'Chest Pain Radiation', 'Apical Pulse < 60'],
      },
    ],
  },
  {
    id: 'mm-2',
    title: 'Hospital Infection Control & BMW',
    centerTopic: 'Infection Control',
    semesterId: 2,
    subjectId: 'sem2-nfd',
    description: 'Visual map for WHO hand hygiene moments, PPE order, and Indian BMW color bins.',
    isPremium: true,
    isSample: true,
    branches: [
      {
        id: 'mb1',
        label: 'Yellow Bin',
        color: '#CA8A04',
        items: ['Anatomical Waste', 'Soiled Cotton/Dressings', 'Expired Medicines'],
      },
      {
        id: 'mb2',
        label: 'Red Bin',
        color: '#DC2626',
        items: ['IV Tubes & Catheters', 'Plastic Syringes (no needle)', 'Urine Bags & Gloves'],
      },
      {
        id: 'mb3',
        label: 'White Container',
        color: '#475569',
        items: ['Needles & Scalpel Blades', 'Lancets & Sharps', 'Puncture-Proof Box'],
      },
      {
        id: 'mb4',
        label: 'Blue Container',
        color: '#1565C0',
        items: ['Glass Vials & Ampoules', 'Broken Slides', 'Metallic Body Implants'],
      },
    ],
  },
];

export const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Welcome to Study With Prince',
    message: 'Explore Semesters 1–8, sample VVI questions, flashcards, and offline study tools.',
    category: 'Announcement',
    createdAt: '2026-12-12T08:00:00Z',
    isPinned: true,
  },
  {
    id: 'notif-2',
    title: 'New Semester 1 Revision Notes Added',
    message: 'Heart Anatomy & Coronary Supply complete notes are now available for offline reading.',
    category: 'New Notes',
    createdAt: '2026-12-11T14:30:00Z',
  },
  {
    id: 'notif-3',
    title: 'Daily Nursing Quick Drill Live',
    message: 'Attempt today’s 5-minute timed quiz to maintain your study streak.',
    category: 'New Quiz',
    createdAt: '2026-12-10T09:15:00Z',
  },
  {
    id: 'notif-4',
    title: 'Premium Revision Pack Updated',
    message: 'Pharmacology drug suffix sheet and exam writing strategy PDFs added under Premium Notes.',
    category: 'Premium',
    createdAt: '2026-12-09T18:00:00Z',
  },
];

export const SEED_DOUBTS: DoubtItem[] = [
  {
    id: 'doubt-1',
    studentId: 'sample-student',
    studentName: 'Ananya Verma (Sample)',
    semesterId: 1,
    subjectName: 'Applied Physiology',
    question: 'What is the easiest way to remember the difference between preload and afterload during viva?',
    status: 'Answered',
    adminReply:
      'Think of Preload as the "stretch" of blood filling the ventricle right before it contracts (volume load), and Afterload as the "resistance" the ventricle must push against to open the aortic/pulmonary valve (pressure load).',
    repliedAt: '2026-12-11T16:40:00Z',
    createdAt: '2026-12-11T10:12:00Z',
  },
];
