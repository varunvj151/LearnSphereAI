declare module 'three' {
  export class Vector3 {
    x: number;
    y: number;
    z: number;
    constructor(x?: number, y?: number, z?: number);
    set(x: number, y: number, z: number): this;
    setScalar(s: number): this;
    copy(v: Vector3): this;
    clone(): Vector3;
    add(v: Vector3): this;
    sub(v: Vector3): this;
    multiplyScalar(s: number): this;
    normalize(): this;
    length(): number;
    distanceTo(v: Vector3): number;
    project(camera: Camera): this;
  }

  export class Vector2 {
    x: number;
    y: number;
    constructor(x?: number, y?: number);
    set(x: number, y: number): this;
  }

  export class Color {
    constructor(color?: number | string);
    set(color: number | string): this;
    setHex(hex: number): this;
    copy(c: Color): this;
  }

  export class Box3 {
    min: Vector3;
    max: Vector3;
    setFromObject(object: Object3D): this;
    getCenter(target: Vector3): Vector3;
    getSize(target: Vector3): Vector3;
  }

  export class Object3D {
    name: string;
    visible: boolean;
    position: Vector3;
    scale: Vector3;
    children: Object3D[];
    parent: Object3D | null;
    add(...object: Object3D[]): this;
    traverse(callback: (object: Object3D) => void): void;
  }

  export class Scene extends Object3D {
    background: Color | null;
  }

  export class Camera extends Object3D {}

  export class PerspectiveCamera extends Camera {
    fov: number;
    aspect: number;
    near: number;
    far: number;
    constructor(fov?: number, aspect?: number, near?: number, far?: number);
    updateProjectionMatrix(): void;
    lookAt(vector: Vector3): void;
  }

  export class Material {
    transparent: boolean;
    opacity: number;
    depthWrite: boolean;
    clone(): this;
    dispose(): void;
  }

  export class MeshStandardMaterial extends Material {
    color: Color;
    emissive: Color;
    emissiveIntensity: number;
    roughness: number;
    metalness: number;
    wireframe?: boolean;
    constructor(params?: {
      color?: number | string;
      emissive?: number | string;
      emissiveIntensity?: number;
      roughness?: number;
      metalness?: number;
      wireframe?: boolean;
    });
  }

  export class Mesh extends Object3D {
    isMesh: boolean;
    geometry: { dispose(): void };
    material: Material | Material[];
    constructor(geometry?: unknown, material?: Material | Material[]);
  }

  export class SphereGeometry {
    constructor(radius?: number, widthSegments?: number, heightSegments?: number);
    dispose(): void;
  }

  export class BoxGeometry {
    constructor(width?: number, height?: number, depth?: number);
    dispose(): void;
  }

  export class CylinderGeometry {
    constructor(radiusTop?: number, radiusBottom?: number, height?: number, radialSegments?: number);
    dispose(): void;
  }

  export class ConeGeometry {
    constructor(radius?: number, height?: number, radialSegments?: number);
    dispose(): void;
  }

  export class TorusGeometry {
    constructor(radius?: number, tube?: number, radialSegments?: number, tubularSegments?: number);
    dispose(): void;
  }

  export class OctahedronGeometry {
    constructor(radius?: number, detail?: number);
    dispose(): void;
  }

  export class RingGeometry {
    constructor(innerRadius?: number, outerRadius?: number, thetaSegments?: number);
    dispose(): void;
  }

  export class MeshBasicMaterial extends Material {
    color: Color;
    side?: number;
    constructor(params?: { color?: number | string; side?: number; transparent?: boolean; opacity?: number });
  }

  export class PointLight extends Object3D {
    constructor(color?: number | string, intensity?: number, distance?: number);
  }

  export const DoubleSide: number;

  export class WebGLRenderer {
    domElement: HTMLCanvasElement;
    toneMapping: number;
    toneMappingExposure: number;
    constructor(parameters?: { antialias?: boolean; alpha?: boolean });
    setPixelRatio(value: number): void;
    setSize(width: number, height: number, updateStyle?: boolean): void;
    render(scene: Scene, camera: Camera): void;
    dispose(): void;
  }

  export class AmbientLight extends Object3D {
    constructor(color?: number | string, intensity?: number);
  }

  export class HemisphereLight extends Object3D {
    constructor(skyColor?: number | string, groundColor?: number | string, intensity?: number);
  }

  export class DirectionalLight extends Object3D {
    constructor(color?: number | string, intensity?: number);
  }

  export class Raycaster {
    setFromCamera(coords: Vector2, camera: Camera): void;
    intersectObjects(objects: Object3D[], recursive?: boolean): Array<{ object: Object3D }>;
  }

  export const ACESFilmicToneMapping: number;
  export const SRGBColorSpace: string;
}

declare module 'three/examples/jsm/loaders/GLTFLoader.js' {
  import type { Object3D } from 'three';
  export class GLTFLoader {
    load(
      url: string,
      onLoad: (gltf: { scene: Object3D }) => void,
      onProgress?: (event: ProgressEvent) => void,
      onError?: (error: unknown) => void,
    ): void;
  }
}

declare module 'three/examples/jsm/controls/OrbitControls.js' {
  import type { Camera, Vector3 } from 'three';
  export class OrbitControls {
    target: Vector3;
    enableDamping: boolean;
    dampingFactor: number;
    enablePan: boolean;
    minDistance: number;
    maxDistance: number;
    constructor(object: Camera, domElement: HTMLElement);
    update(): void;
    dispose(): void;
  }
}
