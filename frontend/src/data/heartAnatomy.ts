export type HeartCategory = 'chambers' | 'valves' | 'septum' | 'papillary' | 'vessels';
export type BloodType = 'oxygen-poor' | 'oxygen-rich' | 'mixed' | 'structural';

export interface HeartComponent {
  id: string;
  name: string;
  shortLabel: string;
  category: HeartCategory;
  bloodType: BloodType;
  /** Exact GLB mesh/node name if present in VH_M_Heart.glb; undefined for conceptual-only vessels */
  meshName?: string;
  /** True only when the GLB genuinely contains this separate mesh */
  hasMesh: boolean;
  /** Default anatomical display color (hex) when coloring mode is enabled */
  colorHex: number;
  location: string;
  function: string;
  relationship: string;
  fact: string;
  relatedIds: string[];
  questionIds: string[];
}

export interface GuidedStep {
  id: string;
  stepNumber: number;
  title: string;
  summary: string;
  instruction: string;
  focusComponentIds: string[];
  /** Optional meshes to temporarily fade out so interior structures are visible */
  hideMeshIds?: string[];
  keyTakeaway: string;
}

export interface CirculationStop {
  id: string;
  order: number;
  title: string;
  bloodType: 'oxygen-poor' | 'oxygen-rich';
  circuit: 'systemic-return' | 'pulmonary' | 'systemic-output';
  componentId?: string;
  explanation: string;
}

export interface HeartQuizQuestion {
  id: string;
  componentId: string;
  concept: string;
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export const HEART_MODEL_INFO = {
  src: '/models/human-heart.glb',
  title: 'Human Reference Atlas — Heart, Male (v1.2)',
  sourceUrl: 'https://3d.nih.gov/entries/3DPX-021000',
  licence: 'CC BY 4.0',
  attribution:
    'Kristen Browne & Heidi Schlehlein, HuBMAP / NIH 3D (3DPX-021000), derived from the NLM Visible Human Male dataset.',
  meshCount: 14,
  triangleCount: 164119,
  fileSizeMB: '3.88 MB',
};

export const heartComponents: HeartComponent[] = [
  // --- CHAMBERS (4 genuine GLB meshes) ---
  {
    id: 'right-atrium',
    name: 'Right Atrium',
    shortLabel: 'RA',
    category: 'chambers',
    bloodType: 'oxygen-poor',
    meshName: 'VH_M_right_cardiac_atrium',
    hasMesh: true,
    colorHex: 0x3b82f6,
    location: 'Upper right side of the heart, receiving systemic venous blood.',
    function:
      'Receives oxygen-poor blood returning from the body via the superior and inferior vena cava and passes it into the right ventricle.',
    relationship:
      'Connects inferiorly to the right ventricle through the tricuspid valve and receives blood from the venae cavae and coronary sinus.',
    fact: 'The right atrium houses the sinoatrial (SA) node — the heart’s natural pacemaker that starts every electrical heartbeat.',
    relatedIds: ['superior-vena-cava', 'inferior-vena-cava', 'tricuspid-valve', 'right-ventricle'],
    questionIds: ['hq-ra'],
  },
  {
    id: 'right-ventricle',
    name: 'Right Ventricle',
    shortLabel: 'RV',
    category: 'chambers',
    bloodType: 'oxygen-poor',
    meshName: 'VH_M_heart_right_ventricle',
    hasMesh: true,
    colorHex: 0x2563eb,
    location: 'Lower right anterior portion of the heart.',
    function:
      'Pumps oxygen-poor blood through the pulmonary valve into the pulmonary artery toward the lungs for gas exchange.',
    relationship:
      'Receives blood from the right atrium via the tricuspid valve and is separated from the left ventricle by the interventricular septum.',
    fact: 'Its muscular wall is thinner than the left ventricle’s because it only pumps blood to the nearby lungs at lower pressure.',
    relatedIds: ['right-atrium', 'tricuspid-valve', 'pulmonary-valve', 'pulmonary-artery', 'septum'],
    questionIds: ['hq-rv'],
  },
  {
    id: 'left-atrium',
    name: 'Left Atrium',
    shortLabel: 'LA',
    category: 'chambers',
    bloodType: 'oxygen-rich',
    meshName: 'VH_M_left_cardiac_atrium',
    hasMesh: true,
    colorHex: 0xef4444,
    location: 'Upper left posterior chamber of the heart.',
    function:
      'Receives freshly oxygenated blood from the lungs through the four pulmonary veins and delivers it to the left ventricle.',
    relationship:
      'Empties downward into the left ventricle through the mitral (bicuspid) valve.',
    fact: 'Unlike systemic veins, the pulmonary veins emptying into the left atrium carry oxygen-rich blood.',
    relatedIds: ['pulmonary-veins', 'mitral-valve', 'left-ventricle'],
    questionIds: ['hq-la'],
  },
  {
    id: 'left-ventricle',
    name: 'Left Ventricle',
    shortLabel: 'LV',
    category: 'chambers',
    bloodType: 'oxygen-rich',
    meshName: 'VH_M_heart_left_ventricle',
    hasMesh: true,
    colorHex: 0xdc2626,
    location: 'Lower left portion forming the apex (pointed tip) of the heart.',
    function:
      'Pumps oxygen-rich blood through the aortic valve into the aorta to supply the entire body (systemic circulation).',
    relationship:
      'Receives blood from the left atrium via the mitral valve and borders the right ventricle across the interventricular septum.',
    fact: 'The left ventricle has the thickest muscular wall of any chamber (roughly 2–3× thicker than the right ventricle) to generate high systemic blood pressure.',
    relatedIds: ['left-atrium', 'mitral-valve', 'aortic-valve', 'aorta', 'septum'],
    questionIds: ['hq-lv'],
  },

  // --- SEPTUM (1 genuine GLB mesh) ---
  {
    id: 'septum',
    name: 'Interventricular Septum',
    shortLabel: 'IVS',
    category: 'septum',
    bloodType: 'structural',
    meshName: 'VH_M_interventricular_septum',
    hasMesh: true,
    colorHex: 0xc2415a,
    location: 'Thick muscular wall positioned between the right and left ventricles.',
    function:
      'Prevents oxygen-poor blood in the right ventricle from mixing with oxygen-rich blood in the left ventricle.',
    relationship:
      'Forms the shared medial wall between both ventricles and carries part of the heart’s electrical conduction bundle.',
    fact: 'Tip: hide the right or left ventricle in the viewer to inspect the septum directly.',
    relatedIds: ['right-ventricle', 'left-ventricle'],
    questionIds: ['hq-ivs'],
  },

  // --- VALVES (4 genuine GLB meshes) ---
  {
    id: 'tricuspid-valve',
    name: 'Tricuspid Valve',
    shortLabel: 'TV',
    category: 'valves',
    bloodType: 'oxygen-poor',
    meshName: 'VH_M_tricuspid_valve',
    hasMesh: true,
    colorHex: 0xe5d5b5,
    location: 'Between the right atrium and the right ventricle.',
    function:
      'Prevents oxygen-poor blood from flowing backward into the right atrium when the right ventricle contracts.',
    relationship:
      'Anchored to the right ventricular papillary muscles by chordae tendineae (“heart strings”).',
    fact: 'Named “tricuspid” because it typically has three distinct leaflets (cusps).',
    relatedIds: ['right-atrium', 'right-ventricle', 'papillary-anterior'],
    questionIds: ['hq-tv'],
  },
  {
    id: 'pulmonary-valve',
    name: 'Pulmonary Valve',
    shortLabel: 'PV',
    category: 'valves',
    bloodType: 'oxygen-poor',
    meshName: 'VH_M_pulmonary_valve',
    hasMesh: true,
    colorHex: 0xd8c8aa,
    location: 'Exit of the right ventricle leading into the pulmonary artery.',
    function:
      'Opens during ventricular contraction to let deoxygenated blood leave for the lungs, then closes to prevent backflow.',
    relationship:
      'One of two semilunar valves (alongside the aortic valve), separating the right ventricle from the pulmonary trunk.',
    fact: 'It closes right as the right ventricle relaxes, contributing to the “dub” (S2) heart sound.',
    relatedIds: ['right-ventricle', 'pulmonary-artery'],
    questionIds: ['hq-pv'],
  },
  {
    id: 'mitral-valve',
    name: 'Mitral (Bicuspid) Valve',
    shortLabel: 'MV',
    category: 'valves',
    bloodType: 'oxygen-rich',
    meshName: 'VH_M_mitral_valve',
    hasMesh: true,
    colorHex: 0xf3e5ab,
    location: 'Between the left atrium and the left ventricle.',
    function:
      'Ensures one-way flow of oxygen-rich blood from the left atrium into the left ventricle and prevents regurgitation.',
    relationship:
      'Stabilized by the anterolateral and posteromedial papillary muscles of the left ventricle.',
    fact: 'Called “mitral” because its two leaflets resemble a bishop’s mitre hat.',
    relatedIds: ['left-atrium', 'left-ventricle', 'papillary-anterolateral', 'papillary-posteromedial'],
    questionIds: ['hq-mv'],
  },
  {
    id: 'aortic-valve',
    name: 'Aortic Valve',
    shortLabel: 'AV',
    category: 'valves',
    bloodType: 'oxygen-rich',
    meshName: 'VH_M_aortic_valve',
    hasMesh: true,
    colorHex: 0xebd9b4,
    location: 'Exit of the left ventricle leading into the aorta.',
    function:
      'Opens to allow oxygen-rich blood into systemic circulation and snaps shut to prevent blood returning into the left ventricle.',
    relationship:
      'Separates the high-pressure left ventricle from the aorta; coronary arteries branch just beyond its leaflets.',
    fact: 'The aortic valve endures the highest pressure gradient of any valve in the human heart.',
    relatedIds: ['left-ventricle', 'aorta'],
    questionIds: ['hq-av'],
  },

  // --- PAPILLARY MUSCLES (5 genuine GLB meshes) ---
  {
    id: 'papillary-anterior',
    name: 'Anterior Papillary Muscle',
    shortLabel: 'APM',
    category: 'papillary',
    bloodType: 'structural',
    meshName: 'VH_M_papillary_muscle_of_heart_anterior',
    hasMesh: true,
    colorHex: 0x9f4a54,
    location: 'Inside the right ventricle (anterior wall).',
    function: 'Contracts with the ventricle to tether valve leaflets via chordae tendineae and stop valve prolapse.',
    relationship: 'Supports the tricuspid valve inside the right ventricle.',
    fact: 'Papillary muscles do NOT open valves — they keep leaflets from flipping backward under pressure.',
    relatedIds: ['tricuspid-valve', 'right-ventricle'],
    questionIds: [],
  },
  {
    id: 'papillary-anterolateral',
    name: 'Anterolateral Papillary Muscle',
    shortLabel: 'ALPM',
    category: 'papillary',
    bloodType: 'structural',
    meshName: 'VH_M_papillary_muscle_of_heart_anterolateral',
    hasMesh: true,
    colorHex: 0xb44c57,
    location: 'Inside the left ventricle (anterolateral wall).',
    function: 'Anchors mitral valve leaflets during high-pressure left ventricular contraction.',
    relationship: 'Supports both cusps of the mitral valve.',
    fact: 'Typically has a dual blood supply, making it more resilient than the posteromedial papillary muscle.',
    relatedIds: ['mitral-valve', 'left-ventricle'],
    questionIds: [],
  },
  {
    id: 'papillary-medial',
    name: 'Medial (Septal) Papillary Muscle',
    shortLabel: 'MPM',
    category: 'papillary',
    bloodType: 'structural',
    meshName: 'VH_M_papillary_muscle_of_heart_medial',
    hasMesh: true,
    colorHex: 0x8d4450,
    location: 'Small muscle along the septal wall of the right ventricle.',
    function: 'Assists in anchoring the septal and anterior leaflets of the tricuspid valve.',
    relationship: 'Connects to the interventricular septum and tricuspid valve.',
    fact: 'This is the smallest and most anatomically variable papillary muscle in the right ventricle.',
    relatedIds: ['tricuspid-valve', 'septum'],
    questionIds: [],
  },
  {
    id: 'papillary-posterior',
    name: 'Posterior Papillary Muscle',
    shortLabel: 'PPM',
    category: 'papillary',
    bloodType: 'structural',
    meshName: 'VH_M_papillary_muscle_of_heart_posterior',
    hasMesh: true,
    colorHex: 0x99424f,
    location: 'Inferior/posterior wall of the right ventricle.',
    function: 'Helps anchor the posterior and septal leaflets of the tricuspid valve.',
    relationship: 'Works together with the anterior and medial papillary muscles.',
    fact: 'Together, these muscles prevent backflow into the right atrium during systole.',
    relatedIds: ['tricuspid-valve', 'right-ventricle'],
    questionIds: [],
  },
  {
    id: 'papillary-posteromedial',
    name: 'Posteromedial Papillary Muscle',
    shortLabel: 'PMPM',
    category: 'papillary',
    bloodType: 'structural',
    meshName: 'VH_M_papillary_muscle_of_heart_posteromedial',
    hasMesh: true,
    colorHex: 0xa84352,
    location: 'Inside the left ventricle (posteromedial wall).',
    function: 'Tethers mitral valve leaflets during left ventricular contraction to maintain one-way flow.',
    relationship: 'Pairs with the anterolateral papillary muscle inside the left ventricle.',
    fact: 'Usually supplied by a single coronary artery branch, so clinicians monitor it closely in heart injury.',
    relatedIds: ['mitral-valve', 'left-ventricle'],
    questionIds: [],
  },

  // --- MAJOR BLOOD VESSELS (Conceptual — NOT separate meshes in VH_M_Heart.glb) ---
  {
    id: 'aorta',
    name: 'Aorta',
    shortLabel: 'Ao',
    category: 'vessels',
    bloodType: 'oxygen-rich',
    hasMesh: false,
    colorHex: 0xb91c1c,
    location: 'Arches upward from the left ventricle above the aortic valve (not a separate mesh in this GLB).',
    function: 'Main artery of the body; distributes oxygen-rich blood from the left ventricle to systemic tissues.',
    relationship: 'Receives blood directly from the left ventricle past the aortic valve.',
    fact: 'The aorta is the largest artery in the human body and branches immediately to feed the heart muscle itself (coronary arteries).',
    relatedIds: ['left-ventricle', 'aortic-valve'],
    questionIds: ['hq-aorta'],
  },
  {
    id: 'pulmonary-artery',
    name: 'Pulmonary Artery',
    shortLabel: 'PA',
    category: 'vessels',
    bloodType: 'oxygen-poor',
    hasMesh: false,
    colorHex: 0x1d4ed8,
    location: 'Exits the right ventricle past the pulmonary valve toward both lungs (conceptual — no mesh in this GLB).',
    function: 'Carries oxygen-poor blood from the right ventricle to the lungs so it can pick up oxygen and release CO₂.',
    relationship: 'Connected to the right ventricle via the pulmonary valve.',
    fact: 'Common misconception: not all arteries carry oxygen-rich blood! The pulmonary artery carries oxygen-poor blood.',
    relatedIds: ['right-ventricle', 'pulmonary-valve'],
    questionIds: ['hq-pa'],
  },
  {
    id: 'pulmonary-veins',
    name: 'Pulmonary Veins',
    shortLabel: 'PVn',
    category: 'vessels',
    bloodType: 'oxygen-rich',
    hasMesh: false,
    colorHex: 0xf87171,
    location: 'Four vessels returning from the left and right lungs to the left atrium (conceptual — no mesh in this GLB).',
    function: 'Deliver freshly oxygenated blood from the lungs directly into the left atrium.',
    relationship: 'Empty into the posterior wall of the left atrium.',
    fact: 'The pulmonary veins are the only veins in adults that carry oxygen-rich blood.',
    relatedIds: ['left-atrium'],
    questionIds: [],
  },
  {
    id: 'superior-vena-cava',
    name: 'Superior Vena Cava',
    shortLabel: 'SVC',
    category: 'vessels',
    bloodType: 'oxygen-poor',
    hasMesh: false,
    colorHex: 0x1e40af,
    location: 'Large vein entering the upper right atrium (conceptual — no mesh in this GLB).',
    function: 'Returns oxygen-poor blood from the head, neck, arms, and upper chest to the right atrium.',
    relationship: 'Empties directly into the superior aspect of the right atrium.',
    fact: 'Works alongside the inferior vena cava to complete systemic venous return.',
    relatedIds: ['right-atrium', 'inferior-vena-cava'],
    questionIds: [],
  },
  {
    id: 'inferior-vena-cava',
    name: 'Inferior Vena Cava',
    shortLabel: 'IVC',
    category: 'vessels',
    bloodType: 'oxygen-poor',
    hasMesh: false,
    colorHex: 0x1e3a8a,
    location: 'Large vein entering the lower right atrium (conceptual — no mesh in this GLB).',
    function: 'Returns oxygen-poor blood from the abdomen, pelvis, and legs back to the right atrium.',
    relationship: 'Empties into the inferior portion of the right atrium.',
    fact: 'It is the largest vein in the human body by diameter.',
    relatedIds: ['right-atrium', 'superior-vena-cava'],
    questionIds: [],
  },
];

export const guidedSteps: GuidedStep[] = [
  {
    id: 'step-overview',
    stepNumber: 1,
    title: 'Overall Structure',
    summary: 'Orient yourself with the real 3D Visible Human Male heart model.',
    instruction:
      'Rotate and zoom the model. Notice how the heart sits divided into a right side (blue: oxygen-poor blood) and a left side (red: oxygen-rich blood).',
    focusComponentIds: ['right-atrium', 'right-ventricle', 'left-atrium', 'left-ventricle', 'septum'],
    keyTakeaway: 'The heart is a muscular dual-pump organ roughly the size of a clenched fist.',
  },
  {
    id: 'step-chambers',
    stepNumber: 2,
    title: 'The Four Chambers',
    summary: 'Upper atria receive blood; lower ventricles pump blood outward.',
    instruction:
      'Select each chamber in the model or sidebar to compare the thin-walled right ventricle with the thick, high-pressure left ventricle.',
    focusComponentIds: ['right-atrium', 'left-atrium', 'right-ventricle', 'left-ventricle'],
    keyTakeaway: 'Atria receive blood; ventricles eject blood into pulmonary or systemic arteries.',
  },
  {
    id: 'step-valves',
    stepNumber: 3,
    title: 'The Four Valves',
    summary: 'Reveal the interior valves that enforce strict one-way blood flow.',
    instruction:
      'We have faded the outer chambers so you can see the four valves inside. Select Tricuspid, Pulmonary, Mitral, or Aortic valve to inspect each.',
    focusComponentIds: ['tricuspid-valve', 'pulmonary-valve', 'mitral-valve', 'aortic-valve'],
    hideMeshIds: ['right-atrium', 'left-atrium', 'right-ventricle', 'left-ventricle'],
    keyTakeaway: 'Valves prevent backflow and create the classic “lub-dub” heart sounds when closing.',
  },
  {
    id: 'step-vessels',
    stepNumber: 4,
    title: 'Major Blood Vessels',
    summary: 'Connect the chambers to the great vessels (conceptual reference).',
    instruction:
      'Review the aorta, pulmonary artery, pulmonary veins, and venae cavae in the component list. Note: this NIH HRA GLB focuses on internal heart meshes and does not include separate vessel meshes.',
    focusComponentIds: ['aorta', 'pulmonary-artery', 'pulmonary-veins', 'superior-vena-cava', 'inferior-vena-cava'],
    keyTakeaway: 'Arteries carry blood AWAY from the heart; veins return blood TO the heart — regardless of oxygen level.',
  },
  {
    id: 'step-pulmonary',
    stepNumber: 5,
    title: 'Pulmonary Circulation',
    summary: 'The right side sends oxygen-poor blood to the lungs.',
    instruction:
      'Trace the blue right-side pathway: Right Atrium → Tricuspid Valve → Right Ventricle → Pulmonary Valve → Pulmonary Artery → Lungs.',
    focusComponentIds: ['right-atrium', 'tricuspid-valve', 'right-ventricle', 'pulmonary-valve'],
    keyTakeaway: 'Gas exchange happens in the lungs: CO₂ leaves and O₂ enters the blood.',
  },
  {
    id: 'step-systemic',
    stepNumber: 6,
    title: 'Systemic Circulation',
    summary: 'The left side delivers oxygen-rich blood to the entire body.',
    instruction:
      'Trace the red left-side pathway: Pulmonary Veins → Left Atrium → Mitral Valve → Left Ventricle → Aortic Valve → Aorta → Body.',
    focusComponentIds: ['left-atrium', 'mitral-valve', 'left-ventricle', 'aortic-valve'],
    keyTakeaway: 'The left ventricle generates the highest pressure to push blood throughout the entire body.',
  },
  {
    id: 'step-complete',
    stepNumber: 7,
    title: 'Complete Blood-Flow Loop',
    summary: 'Use the interactive simulator below to play the entire 15-step cycle.',
    instruction:
      'Scroll to the Blood Circulation Simulator and press Play to walk through every structure from body tissues back to body tissues.',
    focusComponentIds: ['right-atrium', 'right-ventricle', 'left-atrium', 'left-ventricle', 'septum'],
    keyTakeaway: 'Pulmonary and systemic circuits operate simultaneously in a continuous double loop.',
  },
];

export const circulationSequence: CirculationStop[] = [
  { id: 'c1', order: 1, title: 'Body tissues', bloodType: 'oxygen-poor', circuit: 'systemic-return', explanation: 'Body cells consume oxygen and release carbon dioxide, turning blood oxygen-poor.' },
  { id: 'c2', order: 2, title: 'Superior / Inferior Vena Cava', bloodType: 'oxygen-poor', circuit: 'systemic-return', componentId: 'superior-vena-cava', explanation: 'Deoxygenated blood returns from the upper and lower body via these two large veins.' },
  { id: 'c3', order: 3, title: 'Right Atrium', bloodType: 'oxygen-poor', circuit: 'systemic-return', componentId: 'right-atrium', explanation: 'The right atrium collects returning oxygen-poor blood before passing it downward.' },
  { id: 'c4', order: 4, title: 'Tricuspid Valve', bloodType: 'oxygen-poor', circuit: 'pulmonary', componentId: 'tricuspid-valve', explanation: 'Opens to let blood flow into the right ventricle and prevents backflow.' },
  { id: 'c5', order: 5, title: 'Right Ventricle', bloodType: 'oxygen-poor', circuit: 'pulmonary', componentId: 'right-ventricle', explanation: 'Contracts to eject oxygen-poor blood upward toward the lungs.' },
  { id: 'c6', order: 6, title: 'Pulmonary Valve', bloodType: 'oxygen-poor', circuit: 'pulmonary', componentId: 'pulmonary-valve', explanation: 'Semilunar valve preventing backflow from the pulmonary artery.' },
  { id: 'c7', order: 7, title: 'Pulmonary Artery', bloodType: 'oxygen-poor', circuit: 'pulmonary', componentId: 'pulmonary-artery', explanation: 'Carries oxygen-poor blood away from the heart to both lungs.' },
  { id: 'c8', order: 8, title: 'Lungs', bloodType: 'oxygen-rich', circuit: 'pulmonary', explanation: 'CO₂ is exhaled and fresh O₂ binds to red blood cells, making blood oxygen-rich.' },
  { id: 'c9', order: 9, title: 'Pulmonary Veins', bloodType: 'oxygen-rich', circuit: 'systemic-output', componentId: 'pulmonary-veins', explanation: 'Four veins carry newly oxygenated blood back to the heart.' },
  { id: 'c10', order: 10, title: 'Left Atrium', bloodType: 'oxygen-rich', circuit: 'systemic-output', componentId: 'left-atrium', explanation: 'Receives oxygen-rich blood from the pulmonary veins.' },
  { id: 'c11', order: 11, title: 'Mitral Valve', bloodType: 'oxygen-rich', circuit: 'systemic-output', componentId: 'mitral-valve', explanation: 'Bicuspid valve ensuring one-way flow into the left ventricle.' },
  { id: 'c12', order: 12, title: 'Left Ventricle', bloodType: 'oxygen-rich', circuit: 'systemic-output', componentId: 'left-ventricle', explanation: 'The thickest chamber contracts forcefully to power systemic circulation.' },
  { id: 'c13', order: 13, title: 'Aortic Valve', bloodType: 'oxygen-rich', circuit: 'systemic-output', componentId: 'aortic-valve', explanation: 'Opens under high pressure to send blood into the aorta.' },
  { id: 'c14', order: 14, title: 'Aorta', bloodType: 'oxygen-rich', circuit: 'systemic-output', componentId: 'aorta', explanation: 'Distributes oxygen-rich blood through branching arteries to the entire body.' },
  { id: 'c15', order: 15, title: 'Body tissues (cycle repeats)', bloodType: 'oxygen-rich', circuit: 'systemic-output', explanation: 'Delivers oxygen and nutrients to organs, then returns via veins to repeat the loop.' },
];

export const heartQuizQuestions: HeartQuizQuestion[] = [
  {
    id: 'hq-lv',
    componentId: 'left-ventricle',
    concept: 'Chamber function',
    q: 'What is the main function of the left ventricle?',
    options: [
      'Pump oxygen-poor blood to the lungs',
      'Pump oxygen-rich blood to the entire body',
      'Receive blood from the venae cavae',
      'Separate the two atria',
    ],
    answer: 1,
    why: 'The left ventricle has the thickest muscular wall so it can push oxygen-rich blood through the aorta into systemic circulation.',
  },
  {
    id: 'hq-mv',
    componentId: 'mitral-valve',
    concept: 'Valve identification',
    q: 'Which valve separates the left atrium and left ventricle?',
    options: ['Tricuspid valve', 'Pulmonary valve', 'Mitral (bicuspid) valve', 'Aortic valve'],
    answer: 2,
    why: 'The mitral (bicuspid) valve sits between the left atrium and left ventricle to prevent backflow.',
  },
  {
    id: 'hq-aorta',
    componentId: 'aorta',
    concept: 'Major blood vessels',
    q: 'Which blood vessel carries oxygen-rich blood away from the heart to the body?',
    options: ['Superior vena cava', 'Pulmonary artery', 'Aorta', 'Inferior vena cava'],
    answer: 2,
    why: 'The aorta receives oxygen-rich blood from the left ventricle and distributes it through systemic circulation.',
  },
  {
    id: 'hq-ra',
    componentId: 'right-atrium',
    concept: 'Chamber function',
    q: 'What is the primary role of the right atrium?',
    options: [
      'Receive oxygen-poor blood from the body',
      'Receive oxygen-rich blood from the lungs',
      'Pump blood directly into the aorta',
      'Prevent mixing of ventricles',
    ],
    answer: 0,
    why: 'Oxygen-poor blood from systemic circulation enters the right atrium via the superior and inferior vena cava.',
  },
  {
    id: 'hq-pa',
    componentId: 'pulmonary-artery',
    concept: 'Pulmonary circulation',
    q: 'Why is the pulmonary artery considered an exception among arteries?',
    options: [
      'It carries oxygen-poor blood',
      'It returns blood to the atria',
      'It connects directly to the left ventricle',
      'It contains no valves nearby',
    ],
    answer: 0,
    why: 'Arteries carry blood away from the heart; the pulmonary artery carries oxygen-poor blood from the right ventricle to the lungs.',
  },
  {
    id: 'hq-ivs',
    componentId: 'septum',
    concept: 'Heart structure',
    q: 'What is the purpose of the interventricular septum?',
    options: [
      'Pump blood to the coronary arteries',
      'Prevent oxygen-poor and oxygen-rich blood from mixing',
      'Store extra blood between beats',
      'Generate the heart’s oxygen',
    ],
    answer: 1,
    why: 'The muscular septum separates the right and left ventricles so deoxygenated and oxygenated blood stay distinct.',
  },
];

export const heartMisconceptions = [
  {
    myth: '“All arteries carry oxygen-rich blood and all veins carry oxygen-poor blood.”',
    fact: 'Actually, arteries carry blood AWAY from the heart and veins carry blood TO the heart. The pulmonary artery carries oxygen-poor blood, and pulmonary veins carry oxygen-rich blood.',
  },
  {
    myth: '“Deoxygenated blood inside the body is actually bright blue.”',
    fact: 'Blue and red are standard educational color codes. Real oxygen-poor blood is dark maroon-red, while oxygen-rich blood is bright scarlet.',
  },
  {
    myth: '“The heart sits completely on the left side of the chest.”',
    fact: 'The heart sits near the center of the chest (mediastinum), slightly tilted so its pointed apex extends toward the left.',
  },
];

export function getHeartComponentById(id: string | null): HeartComponent | undefined {
  if (!id) return undefined;
  return heartComponents.find((c) => c.id === id);
}

export function getHeartComponentByMeshName(meshName: string): HeartComponent | undefined {
  return heartComponents.find((c) => c.meshName === meshName);
}
