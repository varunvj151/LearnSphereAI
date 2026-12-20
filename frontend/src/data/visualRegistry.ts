import type { PathwayId } from '../types.ts';

export type VisualKind = 'glb-3d' | 'procedural-3d' | 'simulation';

export interface VisualExperience {
  id: string;
  title: string;
  subject: string;
  pathway: PathwayId;
  lessonId: string;
  kind: VisualKind;
  route: string;
  shortDescription: string;
  durationMinutes: number;
  level: string;
  /** Only true when a real GLB model + marker registration + camera loading path exist */
  arSupported: boolean;
  arMarkerAsset?: string;
  modelAsset?: string;
  attribution: string;
  licence: string;
  /** True for non-to-scale or illustrative educational visuals */
  illustrative?: boolean;
}

export const visualExperiences: VisualExperience[] = [
  {
    id: 'vis-human-heart',
    title: 'Human Heart Anatomy Lab 2.0',
    subject: 'Anatomy',
    pathway: 'college',
    lessonId: 'human-heart',
    kind: 'glb-3d',
    route: '/lesson/human-heart',
    shortDescription:
      '14 individually selectable NIH HRA meshes, 10 guided lessons, 15-stop blood-flow simulator, comparisons, clinical cases, and AI tutor.',
    durationMinutes: 18,
    level: 'Flagship · College',
    arSupported: true,
    arMarkerAsset: '/markers/heart-marker.svg',
    modelAsset: '/models/human-heart.glb',
    attribution: 'NIH Human Reference Atlas (3DPX-021000, VH_M_Heart v1.2)',
    licence: 'CC BY 4.0',
  },
  {
    id: 'vis-planet-earth',
    title: 'Planet Earth 3D Globe',
    subject: 'Planets',
    pathway: 'children',
    lessonId: 'planet-earth',
    kind: 'glb-3d',
    route: '/lesson/planet-earth',
    shortDescription:
      'Interactive stylised 3D globe with native model-viewer AR placement and printable marker tracking.',
    durationMinutes: 6,
    level: 'Beginner · Kids',
    arSupported: true,
    arMarkerAsset: '/markers/earth-marker.svg',
    modelAsset: '/models/earth.glb',
    attribution: 'Project procedural asset (scripts/make_earth.py)',
    licence: 'MIT-compatible',
    illustrative: true,
  },
  {
    id: 'vis-solar-system',
    title: 'Solar System 3D Orrery',
    subject: 'Space Science',
    pathway: 'children',
    lessonId: 'planet-earth',
    kind: 'procedural-3d',
    route: '/lab/solar-system',
    shortDescription:
      'Orbiting Sun and 8 planets in Three.js with speed controls, pause/play, and click-to-inspect planet facts (not to physical scale).',
    durationMinutes: 10,
    level: 'All levels',
    arSupported: false,
    attribution: 'LearnSphere AI procedural Three.js scene',
    licence: 'Project original',
    illustrative: true,
  },
  {
    id: 'vis-cs-algorithms',
    title: 'CS Algorithms Visualizer',
    subject: 'Technology',
    pathway: 'college',
    lessonId: 'binary-search',
    kind: 'simulation',
    route: '/lab/algorithms',
    shortDescription:
      'Step-by-step animated Binary Search, Linear Search, and Bubble Sort with custom target input, comparison counts, and play/pause.',
    durationMinutes: 12,
    level: 'Undergraduate',
    arSupported: false,
    attribution: 'LearnSphere AI interactive lab',
    licence: 'Project original',
  },
  {
    id: 'vis-finance-growth',
    title: 'Compound vs. Simple Interest Lab',
    subject: 'Finance',
    pathway: 'adults',
    lessonId: 'compound-interest',
    kind: 'simulation',
    route: '/lab/finance',
    shortDescription:
      'Adjust principal, annual rate, and time horizon to compare compound and simple growth visually (illustrative, not financial advice).',
    durationMinutes: 8,
    level: 'Practical',
    arSupported: false,
    attribution: 'LearnSphere AI interactive lab',
    licence: 'Project original',
    illustrative: true,
  },
  {
    id: 'vis-geometry-3d',
    title: '3D Geometric Solids Explorer',
    subject: 'Mathematics',
    pathway: 'school',
    lessonId: 'photosynthesis',
    kind: 'procedural-3d',
    route: '/lab/geometry',
    shortDescription:
      'Rotate and inspect Cube, Sphere, Cylinder, Cone, Torus, and Octahedron in Three.js with live volume and surface-area formulas.',
    durationMinutes: 8,
    level: 'School / College',
    arSupported: false,
    attribution: 'LearnSphere AI procedural Three.js scene',
    licence: 'Project original',
  },
  {
    id: 'vis-photosynthesis',
    title: 'Photosynthesis Light Simulator',
    subject: 'Biology',
    pathway: 'school',
    lessonId: 'photosynthesis',
    kind: 'simulation',
    route: '/lab/photosynthesis',
    shortDescription:
      'Control sunlight intensity and CO₂ availability to observe illustrative glucose and oxygen output inside leaf chloroplasts.',
    durationMinutes: 7,
    level: 'Middle / High School',
    arSupported: false,
    attribution: 'LearnSphere AI interactive lab',
    licence: 'Project original',
    illustrative: true,
  },
  {
    id: 'vis-spaced-repetition',
    title: 'Spaced Repetition Curve Lab',
    subject: 'Cognitive Science',
    pathway: 'lifelong',
    lessonId: 'learning-habits',
    kind: 'simulation',
    route: '/lab/memory',
    shortDescription:
      'Explore an illustrative forgetting curve comparing single rereading vs. spaced active-recall reviews across 14 days.',
    durationMinutes: 6,
    level: 'Lifelong',
    arSupported: false,
    attribution: 'LearnSphere AI interactive lab',
    licence: 'Project original',
    illustrative: true,
  },
];

export function getVisualByRouteId(labId: string | undefined): VisualExperience | undefined {
  if (!labId) return undefined;
  return visualExperiences.find((v) => v.route === `/lab/${labId}`);
}
