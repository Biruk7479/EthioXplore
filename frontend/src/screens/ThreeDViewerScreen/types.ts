export interface ModelInfo {
  uri: string;
  name: string;
  description?: string;
  boundingBoxSize?: { x: number; y: number; z: number };
  polygonCount?: number;
}

export interface CameraState {
  position: { x: number; y: number; z: number };
  target: { x: number; y: number; z: number };
  fov: number;
  near: number;
  far: number;
}

export interface ThreeSceneConfig {
  backgroundColor: string;
  fov?: number;
  near?: number;
  far?: number;
  lightColor?: number;
  ambientIntensity?: number;
  directionalIntensity?: number;
  enableShadows?: boolean;
}

export interface ViewerProps {
  modelUri: string;
  onLoadStart?: () => void;
  onLoadProgress?: (progress: number) => void;
  onLoadSuccess?: (modelInfo: ModelInfo) => void;
  onLoadError?: (error: Error) => void;
  config?: Partial<ThreeSceneConfig>;
}
