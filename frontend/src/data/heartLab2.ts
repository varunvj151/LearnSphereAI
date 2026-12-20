export interface DepthExplanation {
  simple: string;
  advanced: string;
}

export const depthExplanations: Record<string, DepthExplanation> = {
  'right-atrium': {
    simple: 'The upper-right waiting room where used (oxygen-poor) blood arrives from your whole body.',
    advanced:
      'Thin-walled receiving chamber housing the sinoatrial (SA) node; collects systemic venous return from the SVC, IVC, and coronary sinus at low pressure (~2–6 mmHg).',
  },
  'right-ventricle': {
    simple: 'The lower-right pump that pushes oxygen-poor blood just a short distance to your lungs.',
    advanced:
      'Crescent-shaped anterior chamber ejecting venous blood across the pulmonary valve into the low-resistance pulmonary circuit (~25/5 mmHg).',
  },
  'left-atrium': {
    simple: 'The upper-left waiting room that catches fresh, oxygen-rich blood coming back from the lungs.',
    advanced:
      'Posterior smooth-walled chamber receiving oxygenated blood from four pulmonary veins and delivering preload across the mitral valve during diastole.',
  },
  'left-ventricle': {
    simple: 'The strongest, thickest pump in your heart — it pushes oxygen-rich blood to your entire body.',
    advanced:
      'Thick-walled conical chamber (~12–15 mm myocardium) forming the cardiac apex and generating high systemic systolic pressure (~120 mmHg) against systemic vascular resistance.',
  },
  septum: {
    simple: 'The solid muscle wall keeping oxygen-poor blood and oxygen-rich blood from mixing.',
    advanced:
      'Thick interventricular septum separating right and left ventricles, preventing shunting and housing the His-Purkinje conduction bundle branches.',
  },
  'tricuspid-valve': {
    simple: 'A three-flap one-way door between the upper and lower right rooms of the heart.',
    advanced:
      'Right atrioventricular valve with anterior, posterior, and septal cusps anchored by chordae tendineae to right ventricular papillary muscles.',
  },
  'pulmonary-valve': {
    simple: 'The one-way exit door opening from the right ventricle toward the lungs.',
    advanced:
      'Three-cusp semilunar valve preventing diastolic regurgitation from the pulmonary trunk back into the right ventricle; closure contributes to the S2 heart sound.',
  },
  'mitral-valve': {
    simple: 'A two-flap one-way door between the upper and lower left rooms of the heart.',
    advanced:
      'Left atrioventricular (bicuspid) valve withstanding high left ventricular systolic pressures; tethered by anterolateral and posteromedial papillary muscles.',
  },
  'aortic-valve': {
    simple: 'The strong exit door letting oxygen-rich blood rush out to the whole body.',
    advanced:
      'High-pressure semilunar valve separating the left ventricle from the ascending aorta; coronary ostia arise just superior to its cusps.',
  },
  'papillary-anterior': {
    simple: 'A tiny muscle anchor that keeps the right-side valve flaps from flipping backward.',
    advanced: 'Largest right ventricular papillary muscle supplying chordae tendineae to the anterior and posterior tricuspid leaflets during systole.',
  },
  'papillary-anterolateral': {
    simple: 'A strong anchor muscle inside the left pump holding the mitral valve steady.',
    advanced: 'Left ventricular papillary muscle usually receiving dual coronary perfusion (LAD and LCx), reducing vulnerability to single-vessel ischemia.',
  },
  'papillary-medial': {
    simple: 'A small muscle on the center wall helping hold the tricuspid valve in place.',
    advanced: 'Variable septal papillary muscle anchoring the septal and anterior tricuspid leaflets near the interventricular septum.',
  },
  'papillary-posterior': {
    simple: 'A lower muscle anchor keeping the tricuspid valve tight when the pump squeezes.',
    advanced: 'Inferior right ventricular papillary muscle resisting systolic prolapse of the posterior and septal tricuspid cusps.',
  },
  'papillary-posteromedial': {
    simple: 'A left-pump muscle anchor that steadies the mitral valve during strong beats.',
    advanced: 'Typically supplied by a single coronary branch (RCA/PDA), making it clinically notable in ischemic mitral regurgitation.',
  },
  aorta: {
    simple: 'The body’s main highway pipe carrying oxygen-rich blood from the heart to everywhere.',
    advanced: 'Largest elastic artery in the body; Dampens pulsatile flow (Windkessel effect) and branches into coronary, cerebral, and systemic arteries.',
  },
  'pulmonary-artery': {
    simple: 'The special outgoing pipe taking used blood from the heart to the lungs for fresh air.',
    advanced: 'Low-pressure arterial trunk carrying deoxygenated blood from the right ventricle to left and right pulmonary capillary beds for gas exchange.',
  },
  'pulmonary-veins': {
    simple: 'The return pipes bringing fresh, oxygen-rich blood back from the lungs.',
    advanced: 'Four adult veins carrying oxygenated blood (exception to the systemic vein pattern) into the posterior left atrium.',
  },
  'superior-vena-cava': {
    simple: 'The big top return pipe draining used blood from your head, neck, and arms.',
    advanced: 'Major systemic vein returning low-pressure venous blood from regions superior to the diaphragm directly into the right atrium.',
  },
  'inferior-vena-cava': {
    simple: 'The big bottom return pipe draining used blood from your stomach and legs.',
    advanced: 'Largest systemic vein by diameter; returns venous blood from lower body organs and limbs to the inferior right atrium.',
  },
};

export interface GuidedHeartLesson {
  id: string;
  order: number;
  title: string;
  objective: string;
  simpleText: string;
  advancedText: string;
  focusComponentIds: string[];
  hideMeshIds?: string[];
  interactionPrompt: string;
  checkQuestion: {
    prompt: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  };
}

export const guidedHeartLessons: GuidedHeartLesson[] = [
  {
    id: 'hl-1',
    order: 1,
    title: 'Introduction to the Human Heart',
    objective: 'Describe the heart as a dual-pump muscular organ maintaining continuous circulation.',
    simpleText: 'Your heart is a strong muscle roughly the size of your fist that pumps blood every second of your life without stopping.',
    advancedText: 'Located in the middle mediastinum, the heart acts as two pumps in series: a low-pressure right pump (pulmonary) and a high-pressure left pump (systemic).',
    focusComponentIds: ['right-atrium', 'right-ventricle', 'left-atrium', 'left-ventricle'],
    interactionPrompt: 'Rotate the 3D heart to view both blue-coded (oxygen-poor) and red-coded (oxygen-rich) sides.',
    checkQuestion: {
      prompt: 'How many main pumping circuits does the human heart power simultaneously?',
      options: ['One single circuit', 'Two circuits (pulmonary and systemic)', 'Four unrelated circuits'],
      answerIndex: 1,
      explanation: 'The right side drives pulmonary circulation to the lungs; the left side drives systemic circulation to the body.',
    },
  },
  {
    id: 'hl-2',
    order: 2,
    title: 'External Orientation',
    objective: 'Locate the base, apex, and anterior orientation of the heart.',
    simpleText: 'The pointed tip at the bottom leans slightly to the left side of your chest.',
    advancedText: 'The apex is formed predominantly by the left ventricle pointing inferolaterally, while the broad base lies posteriorly and superiorly.',
    focusComponentIds: ['left-ventricle', 'right-ventricle'],
    interactionPrompt: 'Switch between O₂ colors and uniform tissue color in the 3D viewer toolbar.',
    checkQuestion: {
      prompt: 'Which chamber forms the pointed apex of the heart?',
      options: ['Right atrium', 'Left atrium', 'Left ventricle'],
      answerIndex: 2,
      explanation: 'The thick-walled left ventricle tapers downward to form the apex.',
    },
  },
  {
    id: 'hl-3',
    order: 3,
    title: 'The Four Chambers',
    objective: 'Distinguish receiving chambers (atria) from pumping chambers (ventricles).',
    simpleText: 'Top rooms (atria) catch blood; bottom rooms (ventricles) squeeze blood out.',
    advancedText: 'Atria operate at lower filling pressures to load ventricles efficiently; ventricles generate ejection pressure, with the LV wall ~2–3× thicker than the RV.',
    focusComponentIds: ['right-atrium', 'left-atrium', 'right-ventricle', 'left-ventricle'],
    interactionPrompt: 'Click both ventricles in 3D and compare their thickness descriptions.',
    checkQuestion: {
      prompt: 'Which chambers receive blood returning to the heart?',
      options: ['Atria', 'Ventricles', 'Semilunar valves'],
      answerIndex: 0,
      explanation: 'The right and left atria are the upper receiving chambers.',
    },
  },
  {
    id: 'hl-4',
    order: 4,
    title: 'The Four Heart Valves',
    objective: 'Explain how atrioventricular and semilunar valves enforce one-way flow.',
    simpleText: 'Four one-way flaps stop blood from going backward when the heart squeezes.',
    advancedText: 'AV valves (tricuspid, mitral) prevent backflow into atria during systole; semilunar valves (pulmonary, aortic) prevent diastolic regurgitation from great arteries.',
    focusComponentIds: ['tricuspid-valve', 'pulmonary-valve', 'mitral-valve', 'aortic-valve'],
    hideMeshIds: ['right-atrium', 'left-atrium', 'right-ventricle', 'left-ventricle'],
    interactionPrompt: 'Notice the outer chambers are hidden so you can click each valve inside the heart.',
    checkQuestion: {
      prompt: 'Which valve separates the left atrium and left ventricle?',
      options: ['Tricuspid', 'Mitral (bicuspid)', 'Pulmonary'],
      answerIndex: 1,
      explanation: 'The mitral valve sits between the left atrium and left ventricle.',
    },
  },
  {
    id: 'hl-5',
    order: 5,
    title: 'Interventricular Septum',
    objective: 'Explain why the right and left ventricles must remain separated.',
    simpleText: 'This thick wall keeps used blood and fresh oxygen-rich blood apart.',
    advancedText: 'The muscular septum blocks interventricular shunting and provides the structural conduit for the right and left bundle branches.',
    focusComponentIds: ['septum'],
    hideMeshIds: ['right-ventricle'],
    interactionPrompt: 'Inspect the septum directly with the right ventricle hidden.',
    checkQuestion: {
      prompt: 'What would happen if blood leaked through the interventricular septum?',
      options: ['Oxygen-rich and oxygen-poor blood would mix', 'Blood would skip the atria', 'Valves would disappear'],
      answerIndex: 0,
      explanation: 'A septal defect permits mixing of oxygenated and deoxygenated blood.',
    },
  },
  {
    id: 'hl-6',
    order: 6,
    title: 'Major Blood Vessels (Conceptual)',
    objective: 'Differentiate arteries from veins independently of oxygen content.',
    simpleText: 'Arteries always carry blood Away from the heart; veins carry blood back to the heart.',
    advancedText: 'Note: VH_M_Heart.glb omits separate great-vessel meshes. Conceptually, the SVC/IVC feed the RA, the pulmonary artery exits the RV, pulmonary veins enter the LA, and the aorta exits the LV.',
    focusComponentIds: ['aorta', 'pulmonary-artery', 'pulmonary-veins', 'superior-vena-cava', 'inferior-vena-cava'],
    interactionPrompt: 'Review the vessels marked “Ref” in the structure explorer (not separate GLB meshes).',
    checkQuestion: {
      prompt: 'Which vessel carries oxygen-rich blood from the lungs back to the heart?',
      options: ['Pulmonary artery', 'Pulmonary veins', 'Superior vena cava'],
      answerIndex: 1,
      explanation: 'Pulmonary veins return freshly oxygenated blood to the left atrium.',
    },
  },
  {
    id: 'hl-7',
    order: 7,
    title: 'Pulmonary Circulation',
    objective: 'Trace the right-sided loop between heart and lungs.',
    simpleText: 'Used blood goes right side → lungs to drop off carbon dioxide and pick up oxygen.',
    advancedText: 'RA → tricuspid valve → RV → pulmonary valve → pulmonary trunk/arteries → alveolar capillaries (O₂/CO₂ exchange) → pulmonary veins → LA.',
    focusComponentIds: ['right-atrium', 'tricuspid-valve', 'right-ventricle', 'pulmonary-valve'],
    interactionPrompt: 'Watch the blue-coded right side in the Blood Flow tab.',
    checkQuestion: {
      prompt: 'Where does oxygen-poor blood go right after leaving the right ventricle?',
      options: ['Directly to the aorta', 'Through the pulmonary valve to the lungs', 'Back to the right atrium'],
      answerIndex: 1,
      explanation: 'The right ventricle ejects deoxygenated blood past the pulmonary valve into the pulmonary artery.',
    },
  },
  {
    id: 'hl-8',
    order: 8,
    title: 'Systemic Circulation',
    objective: 'Trace the left-sided loop delivering oxygen-rich blood to body tissues.',
    simpleText: 'Fresh blood goes left side → aorta → your brain, muscles, and organs.',
    advancedText: 'LA → mitral valve → LV → aortic valve → aorta → systemic arterial tree → capillary beds (gas/nutrient exchange) → venae cavae → RA.',
    focusComponentIds: ['left-atrium', 'mitral-valve', 'left-ventricle', 'aortic-valve'],
    interactionPrompt: 'Click the Left Ventricle and ask the AI Tutor why its wall is so thick.',
    checkQuestion: {
      prompt: 'Why is systemic pressure higher than pulmonary pressure?',
      options: [
        'Systemic vessels span the entire body with higher resistance',
        'The lungs have no blood vessels',
        'The right atrium blocks blood',
      ],
      answerIndex: 0,
      explanation: 'Systemic circulation must perfuse distant tissues throughout the body.',
    },
  },
  {
    id: 'hl-9',
    order: 9,
    title: 'Complete Cardiac Blood Flow',
    objective: 'Sequence all 15 stops of one continuous cardiac cycle.',
    simpleText: 'Every drop of blood passes through the heart twice in one full trip: once for air, once for the body.',
    advancedText: 'Because pulmonary and systemic circuits are arranged in series, equal stroke volumes (~70 mL/beat at rest) flow through both ventricles under normal physiology.',
    focusComponentIds: ['right-atrium', 'right-ventricle', 'left-atrium', 'left-ventricle', 'septum'],
    interactionPrompt: 'Open the Blood Flow tab and press Play to step through all 15 stops.',
    checkQuestion: {
      prompt: 'Which chamber receives blood straight from the pulmonary veins?',
      options: ['Right atrium', 'Left atrium', 'Left ventricle'],
      answerIndex: 1,
      explanation: 'Freshly oxygenated blood enters the left atrium first.',
    },
  },
  {
    id: 'hl-10',
    order: 10,
    title: 'Review & Readiness Check',
    objective: 'Synthesize anatomy, valve mechanics, and circulation into assessment readiness.',
    simpleText: 'Test your knowledge in the Challenges tab and compare your Pre- and Post-Test scores.',
    advancedText: 'Complete the Blood-Flow Ordering, Function Matching, and Post-Assessment to update concept-level mastery in the adaptive engine.',
    focusComponentIds: ['right-atrium', 'left-atrium', 'right-ventricle', 'left-ventricle'],
    interactionPrompt: 'Switch to the Challenges tab to complete all interactive activities.',
    checkQuestion: {
      prompt: 'Which statement is always true in adult human anatomy?',
      options: [
        'All arteries carry oxygen-rich blood',
        'Arteries carry blood away from the heart; veins return blood to it',
        'All veins carry bright blue blood',
      ],
      answerIndex: 1,
      explanation: 'Direction relative to the heart defines arteries vs. veins.',
    },
  },
];

export interface StructureComparison {
  id: string;
  title: string;
  leftTitle: string;
  rightTitle: string;
  leftComponentId?: string;
  rightComponentId?: string;
  summary: string;
  rows: Array<{ aspect: string; left: string; right: string }>;
}

export const structureComparisons: StructureComparison[] = [
  {
    id: 'cmp-atria',
    title: 'Right Atrium vs. Left Atrium',
    leftTitle: 'Right Atrium (RA)',
    rightTitle: 'Left Atrium (LA)',
    leftComponentId: 'right-atrium',
    rightComponentId: 'left-atrium',
    summary: 'Both are upper receiving chambers, but they receive opposite blood types from different circuits.',
    rows: [
      { aspect: 'Blood type', left: 'Oxygen-poor (deoxygenated)', right: 'Oxygen-rich (oxygenated)' },
      { aspect: 'Incoming vessels', left: 'Superior & Inferior Vena Cava', right: 'Four Pulmonary Veins' },
      { aspect: 'Outgoing valve', left: 'Tricuspid valve', right: 'Mitral (bicuspid) valve' },
      { aspect: 'Special feature', left: 'Contains SA node (pacemaker)', right: 'Smooth posterior wall' },
    ],
  },
  {
    id: 'cmp-ventricles',
    title: 'Right Ventricle vs. Left Ventricle',
    leftTitle: 'Right Ventricle (RV)',
    rightTitle: 'Left Ventricle (LV)',
    leftComponentId: 'right-ventricle',
    rightComponentId: 'left-ventricle',
    summary: 'The left ventricular wall is ~2–3× thicker than the right because it pumps blood throughout the entire body at much higher resistance and pressure.',
    rows: [
      { aspect: 'Wall thickness', left: 'Thinner (~3–5 mm)', right: 'Thickest (~12–15 mm)' },
      { aspect: 'Destination', left: 'Nearby lungs', right: 'Entire body' },
      { aspect: 'Pressure (approx.)', left: 'Low (~25 mmHg systolic)', right: 'High (~120 mmHg systolic)' },
      { aspect: 'Exit valve', left: 'Pulmonary valve', right: 'Aortic valve' },
    ],
  },
  {
    id: 'cmp-chambers',
    title: 'Atria vs. Ventricles',
    leftTitle: 'Atria (Upper)',
    rightTitle: 'Ventricles (Lower)',
    leftComponentId: 'right-atrium',
    rightComponentId: 'left-ventricle',
    summary: 'Atria act as low-pressure priming reservoirs; ventricles provide the main pumping force.',
    rows: [
      { aspect: 'Position', left: 'Superior (upper)', right: 'Inferior (lower)' },
      { aspect: 'Primary role', left: 'Receive returning blood', right: 'Eject blood into arteries' },
      { aspect: 'Muscle mass', left: 'Thin walls', right: 'Thick muscular walls' },
    ],
  },
  {
    id: 'cmp-valves',
    title: 'Tricuspid Valve vs. Mitral Valve',
    leftTitle: 'Tricuspid Valve',
    rightTitle: 'Mitral (Bicuspid) Valve',
    leftComponentId: 'tricuspid-valve',
    rightComponentId: 'mitral-valve',
    summary: 'Both are atrioventricular (AV) valves anchored by chordae tendineae and papillary muscles.',
    rows: [
      { aspect: 'Side', left: 'Right (RA → RV)', right: 'Left (LA → LV)' },
      { aspect: 'Number of cusps', left: '3 leaflets', right: '2 leaflets' },
      { aspect: 'Blood type', left: 'Oxygen-poor', right: 'Oxygen-rich' },
    ],
  },
  {
    id: 'cmp-circuits',
    title: 'Pulmonary vs. Systemic Circulation',
    leftTitle: 'Pulmonary Circuit',
    rightTitle: 'Systemic Circuit',
    leftComponentId: 'right-ventricle',
    rightComponentId: 'left-ventricle',
    summary: 'Both circuits run simultaneously in series — one refreshes blood with oxygen, the other delivers it to organs.',
    rows: [
      { aspect: 'Powered by', left: 'Right ventricle', right: 'Left ventricle' },
      { aspect: 'Main destination', left: 'Lungs (gas exchange)', right: 'All body organs & tissues' },
      { aspect: 'Exit vessel', left: 'Pulmonary artery', right: 'Aorta' },
      { aspect: 'Return vessel', left: 'Pulmonary veins', right: 'Superior & Inferior Vena Cava' },
    ],
  },
];

export interface ClinicalScenario {
  id: string;
  title: string;
  situation: string;
  affectedStructure: string;
  affectedComponentId?: string;
  consequence: string;
  anatomyLink: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export const clinicalScenarios: ClinicalScenario[] = [
  {
    id: 'cs-valve',
    title: 'Leaky Heart Valve (Regurgitation)',
    situation: 'A valve between an atrium and ventricle does not seal tightly when the ventricle squeezes.',
    affectedStructure: 'Mitral or Tricuspid Valve',
    affectedComponentId: 'mitral-valve',
    consequence: 'Some blood leaks backward into the atrium, lowering forward pumping efficiency and making the heart work harder.',
    anatomyLink: 'One-way AV valves depend on healthy cusps, chordae tendineae, and papillary muscles.',
    question: 'What happens to blood flow when the mitral valve fails to close completely?',
    options: ['Blood leaks back into the left atrium', 'Blood skips the lungs', 'Oxygen turns carbon dioxide'],
    answerIndex: 0,
    explanation: 'Incomplete closure lets pressurized left ventricular blood regurgitate into the left atrium.',
  },
  {
    id: 'cs-coronary',
    title: 'Blocked Coronary Artery',
    situation: 'A vessel feeding the heart muscle itself becomes severely narrowed or blocked.',
    affectedStructure: 'Myocardium (e.g., Left Ventricle wall)',
    affectedComponentId: 'left-ventricle',
    consequence: 'Heart muscle cells receive less oxygen, weakening contraction force in the affected region.',
    anatomyLink: 'Even though the chambers hold blood, the thick muscle wall needs dedicated coronary arteries branching off the aorta.',
    question: 'Why can the left ventricle still run low on oxygen even though it is full of oxygen-rich blood?',
    options: [
      'Its thick wall relies on coronary arteries, not passive soaking',
      'Oxygen-rich blood only stays in the right atrium',
      'The septum blocks oxygen',
    ],
    answerIndex: 0,
    explanation: 'Deep myocardial layers depend on coronary artery perfusion.',
  },
  {
    id: 'cs-septum',
    title: 'Septal Wall Opening',
    situation: 'A small opening exists in the wall separating the right and left ventricles.',
    affectedStructure: 'Interventricular Septum',
    affectedComponentId: 'septum',
    consequence: 'Higher-pressure oxygenated blood from the left ventricle can mix into the right ventricle, increasing workload on the lungs.',
    anatomyLink: 'The septum normally keeps the two circuits strictly isolated.',
    question: 'Which direction does blood tend to move through a small ventricular septal opening?',
    options: ['From higher-pressure LV to lower-pressure RV', 'From right atrium to aorta', 'No pressure difference exists'],
    answerIndex: 0,
    explanation: 'Fluid flows down a pressure gradient — the left ventricle has higher systolic pressure than the right.',
  },
  {
    id: 'cs-lv',
    title: 'Weakened Left Ventricular Pump',
    situation: 'The left ventricle loses part of its squeezing strength and cannot eject blood efficiently.',
    affectedStructure: 'Left Ventricle',
    affectedComponentId: 'left-ventricle',
    consequence: 'Less oxygen-rich blood reaches the body per beat, causing fatigue and potential fluid backup toward the lungs.',
    anatomyLink: 'Because the LV powers the entire systemic circuit, reduced LV output affects organs body-wide.',
    question: 'Why does weakened left ventricular pumping lead to low energy across the body?',
    options: [
      'Less oxygen-rich blood reaches tissues',
      'The tricuspid valve disappears',
      'The pulmonary artery reverses',
    ],
    answerIndex: 0,
    explanation: 'Tissues need continuous oxygenated blood flow to produce cellular energy (ATP).',
  },
  {
    id: 'cs-oxygen',
    title: 'Why Oxygen Delivery Matters',
    situation: 'During vigorous exercise, leg and arm muscles consume oxygen much faster than at rest.',
    affectedStructure: 'Systemic & Pulmonary Circuits',
    affectedComponentId: 'right-ventricle',
    consequence: 'Heart rate rises so both circuits move blood faster, delivering O₂ and clearing CO₂ more rapidly.',
    anatomyLink: 'Pulmonary circulation reloads oxygen in the lungs; systemic circulation delivers it to active muscles.',
    question: 'How do the two heart circuits respond together when you run?',
    options: [
      'Only the left side speeds up',
      'Both sides pump faster in sync',
      'Circulation stops briefly',
    ],
    answerIndex: 1,
    explanation: 'Because the circuits are in series, both ventricles increase output together.',
  },
];

export const bloodFlowOrderItems = [
  { id: 'bf-1', label: 'Right Atrium', correctOrder: 1 },
  { id: 'bf-2', label: 'Tricuspid Valve', correctOrder: 2 },
  { id: 'bf-3', label: 'Right Ventricle', correctOrder: 3 },
  { id: 'bf-4', label: 'Pulmonary Valve → Lungs', correctOrder: 4 },
  { id: 'bf-5', label: 'Left Atrium (via Pulmonary Veins)', correctOrder: 5 },
  { id: 'bf-6', label: 'Mitral Valve → Left Ventricle → Aorta', correctOrder: 6 },
];

export const functionMatchItems = [
  { id: 'fm-ra', structure: 'Right Atrium', correctFunction: 'Receives oxygen-poor blood from the body' },
  { id: 'fm-lv', structure: 'Left Ventricle', correctFunction: 'Pumps oxygen-rich blood to the entire body' },
  { id: 'fm-tv', structure: 'Tricuspid Valve', correctFunction: 'Prevents backflow from RV to RA' },
  { id: 'fm-ivs', structure: 'Interventricular Septum', correctFunction: 'Keeps right and left ventricular blood separated' },
  { id: 'fm-pv', structure: 'Pulmonary Valve', correctFunction: 'Controls exit from RV to the lungs' },
];
