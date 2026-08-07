import { GLTFLoader, GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Asset } from 'expo-asset';

export class ModelLoader {
  private loader: GLTFLoader;

  constructor() {
    this.loader = new GLTFLoader();
  }

  /**
   * Loads a GLB/GLTF model from a remote URL or local resource ID.
   * Resolves local resources via expo-asset.
   * Supports retry logic and progress tracking.
   */
  public async loadModel(
    uri: string | number,
    onProgress?: (progress: number) => void,
    onSuccess?: (gltf: GLTF) => void,
    onError?: (error: Error) => void,
    retries = 3
  ): Promise<void> {
    try {
      let finalUri = '';
      if (typeof uri === 'number') {
        // Resolve local packager assets (require) using Expo Asset
        const asset = Asset.fromModule(uri);
        await asset.downloadAsync();
        finalUri = asset.localUri || asset.uri;
      } else {
        finalUri = uri;
      }

      this.loader.load(
        finalUri,
        (gltf: GLTF) => {
          if (onSuccess) {
            onSuccess(gltf);
          }
        },
        (xhr: ProgressEvent) => {
          if (onProgress && xhr.total > 0) {
            const percent = Math.round((xhr.loaded / xhr.total) * 100);
            onProgress(percent);
          } else if (onProgress) {
            // Fallback progress if total is not available (mock progressive steps)
            onProgress(50);
          }
        },
        (error: ErrorEvent | unknown) => {
          let errMsg = 'Unknown loading error';
          if (error instanceof Error) {
            errMsg = error.message;
          } else if (error && typeof error === 'object' && 'message' in error) {
            errMsg = String((error as Record<string, unknown>).message);
          }
          if (retries > 0) {
            console.warn(`GLB loading failed, retrying... (${retries} retries left). Error: ${errMsg}`);
            setTimeout(() => {
              this.loadModel(uri, onProgress, onSuccess, onError, retries - 1);
            }, 1000);
          } else {
            if (onError) {
              onError(new Error(errMsg));
            }
          }
        }
      );
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : String(e);
      if (retries > 0) {
        console.warn(`GLB loading failed in resolution, retrying... (${retries} retries left). Error: ${errMsg}`);
        setTimeout(() => {
          this.loadModel(uri, onProgress, onSuccess, onError, retries - 1);
        }, 1000);
      } else {
        if (onError) {
          onError(new Error(errMsg));
        }
      }
    }
  }
}
