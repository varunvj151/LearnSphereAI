export type ARTargetType = 'marker' | 'image-target' | 'surface-ar';

export interface ARExperience {
  id: string;
  title: string;
  subject: string;
  lessonId: string;
  lessonRoute: string;
  tutorRoute: string;
  targetType: ARTargetType;
  /** Encoded marker payload detected by the live camera scanner */
  markerPayload: string;
  /** Path to printable marker sheet asset in public/markers/ */
  markerAsset: string;
  /** Optional MindAR .mind descriptor path (when compiled) */
  imageTargetAsset?: string;
  modelAsset: string;
  modelScale: number;
  modelPosition: [number, number, number];
  description: string;
  status: 'ready' | 'planned';
  attribution: string;
  licence: string;
}

export const arExperiences: ARExperience[] = [
  {
    id: 'ar-human-heart',
    title: 'Human Heart Anatomy AR',
    subject: 'Anatomy',
    lessonId: 'human-heart',
    lessonRoute: '/lesson/human-heart',
    tutorRoute: '/lesson/human-heart#tutor',
    targetType: 'marker',
    markerPayload: 'learnsphere:human-heart',
    markerAsset: '/markers/heart-marker.svg',
    modelAsset: '/models/human-heart.glb',
    modelScale: 1.55,
    modelPosition: [0, 0, 0],
    description:
      'Point your camera at the Human Heart marker to load the real NIH HRA 3D heart model, then jump straight into guided anatomy, circulation simulation, or the AI tutor.',
    status: 'ready',
    attribution: 'NIH Human Reference Atlas (3DPX-021000, VH_M_Heart v1.2)',
    licence: 'CC BY 4.0',
  },
  {
    id: 'ar-planet-earth',
    title: 'Planet Earth Globe AR',
    subject: 'Planets',
    lessonId: 'planet-earth',
    lessonRoute: '/lesson/planet-earth',
    tutorRoute: '/lesson/planet-earth#tutor',
    targetType: 'marker',
    markerPayload: 'learnsphere:planet-earth',
    markerAsset: '/markers/earth-marker.svg',
    modelAsset: '/models/earth.glb',
    modelScale: 1.1,
    modelPosition: [0, 0, 0],
    description:
      'Scan the Planet Earth marker to inspect the stylised 3D globe and open the beginner Earth lesson.',
    status: 'ready',
    attribution: 'Original project procedural asset (scripts/make_earth.py)',
    licence: 'MIT-compatible',
  },
  {
    id: 'ar-solar-system',
    title: 'Solar System AR',
    subject: 'Astronomy',
    lessonId: 'solar-system',
    lessonRoute: '/explore',
    tutorRoute: '/explore',
    targetType: 'image-target',
    markerPayload: 'learnsphere:solar-system',
    markerAsset: '/markers/heart-marker.svg',
    modelAsset: '',
    modelScale: 1,
    modelPosition: [0, 0, 0],
    description: 'Planned future MindAR image-target experience for orbital exploration.',
    status: 'planned',
    attribution: 'TBD',
    licence: 'TBD',
  },
];

export function findARExperienceByPayload(rawValue: string): ARExperience | undefined {
  const normalized = rawValue.trim().toLowerCase();
  return arExperiences.find(
    (exp) => exp.status === 'ready' && exp.markerPayload.toLowerCase() === normalized,
  );
}

export function getARExperienceById(id: string): ARExperience | undefined {
  return arExperiences.find((exp) => exp.id === id);
}

export interface CameraSupportStatus {
  supported: boolean;
  isSecureContext: boolean;
  hasBarcodeDetector: boolean;
  reason?: string;
}

export function checkARCameraSupport(): CameraSupportStatus {
  const isSecure =
    typeof window !== 'undefined' &&
    (window.isSecureContext ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1');
  const hasMediaDevices =
    typeof navigator !== 'undefined' &&
    typeof navigator.mediaDevices?.getUserMedia === 'function';
  const hasBarcodeDetector = typeof window !== 'undefined' && 'BarcodeDetector' in window;

  if (!isSecure) {
    return {
      supported: false,
      isSecureContext: false,
      hasBarcodeDetector,
      reason: 'Camera access requires HTTPS or http://localhost.',
    };
  }
  if (!hasMediaDevices) {
    return {
      supported: false,
      isSecureContext: true,
      hasBarcodeDetector,
      reason: 'This browser does not expose camera access (navigator.mediaDevices.getUserMedia).',
    };
  }
  return {
    supported: true,
    isSecureContext: true,
    hasBarcodeDetector,
  };
}
