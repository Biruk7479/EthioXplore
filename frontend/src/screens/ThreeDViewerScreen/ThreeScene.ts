import * as THREE from 'three';
import { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { CameraController } from './CameraController';
import { disposeThreeObjects } from '../../utils/disposeThreeObjects';
import { ThreeSceneConfig, ModelInfo } from './types';
import { ExpoWebGLRenderingContext } from 'expo-gl';

export class ThreeScene {
  private gl: ExpoWebGLRenderingContext;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controller: CameraController;
  private animationFrameId: number | null = null;
  private currentModel: THREE.Object3D | null = null;

  private isDisposed = false;

  private moveState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
  };

  public updateMoveState(direction: 'forward' | 'backward' | 'left' | 'right', active: boolean): void {
    this.moveState[direction] = active;
  }

  constructor(gl: ExpoWebGLRenderingContext, config: Partial<ThreeSceneConfig> = {}) {
    this.gl = gl;

    // 1. Scene setup
    this.scene = new THREE.Scene();
    const bgColor = config.backgroundColor || '#121212';
    this.scene.background = new THREE.Color(bgColor);

    // 2. Camera setup
    const fov = config.fov || 60;
    const near = config.near || 0.1;
    const far = config.far || 1000;
    const width = gl.drawingBufferWidth;
    const height = gl.drawingBufferHeight;

    this.camera = new THREE.PerspectiveCamera(fov, width / height, near, far);
    this.camera.position.set(0, 2, 5); // Default camera position

    // 3. Camera Controller Setup
    this.controller = new CameraController(this.camera);

    // 4. WebGLRenderer instantiation with performance configurations
    this.renderer = new THREE.WebGLRenderer({
      canvas: {
        addEventListener: () => {},
        removeEventListener: () => {},
        clientWidth: width,
        clientHeight: height,
      } as unknown as HTMLCanvasElement,
      context: gl,
      antialias: true,
      powerPreference: 'high-performance',
      precision: 'mediump',
    });

    this.renderer.setPixelRatio(1); // Standard scale for optimal memory usage
    this.renderer.setSize(width, height, false);

    if (config.enableShadows) {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    // 5. Lighting Setup
    this.setupLights(config);

    // 6. Initialize render loop
    this.startRenderLoop();
  }

  /**
   * Adds ambient and directional lights configured for realistic materials.
   */
  private setupLights(config: Partial<ThreeSceneConfig>): void {
    const ambientLight = new THREE.AmbientLight(
      config.lightColor || 0xffffff,
      config.ambientIntensity ?? 1
    );
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(
      config.lightColor || 0xffffff,
      config.directionalIntensity ?? 2
    );
    directionalLight.position.set(5, 10, 5);

    if (config.enableShadows) {
      directionalLight.castShadow = true;
      directionalLight.shadow.mapSize.width = 1024;
      directionalLight.shadow.mapSize.height = 1024;
      directionalLight.shadow.camera.near = 0.5;
      directionalLight.shadow.camera.far = 25;
      directionalLight.shadow.bias = -0.0005;
    }

    this.scene.add(directionalLight);
  }

  /**
   * Resizes renderer target on device rotation or dimension updates.
   */
  public resize(width: number, height: number): void {
    if (this.isDisposed) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  /**
   * Centers the model using bounding boxes and fits the viewport dynamically.
   */
  public setModel(gltf: GLTF): ModelInfo {
    this.removeCurrentModel();

    const model = gltf.scene;
    this.currentModel = model;

    // Enable shadows on load
    model.traverse((child: THREE.Object3D) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    // Bounding box computation for viewport scaling
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    const center = new THREE.Vector3();
    box.getCenter(center);

    // Shift model center to absolute origin (0, 0, 0)
    model.position.sub(center);

    // Scale logic to prevent viewport clipping
    const maxDim = Math.max(size.x, size.y, size.z);
    const fitFactor = 3.5;
    const targetScale = fitFactor / (maxDim || 1);
    model.scale.set(targetScale, targetScale, targetScale);

    this.scene.add(model);

    // Reset camera target to origin
    this.controller.setTarget(new THREE.Vector3(0, 0, 0));

    // Calculate polycount
    let polyCount = 0;
    model.traverse((child: THREE.Object3D) => {
      if (child instanceof THREE.Mesh && child.geometry) {
        const index = child.geometry.index;
        const position = child.geometry.attributes.position;
        if (index) {
          polyCount += index.count / 3;
        } else if (position) {
          polyCount += position.count / 3;
        }
      }
    });

    return {
      uri: '',
      name: 'Gondar Heritage Site',
      boundingBoxSize: { x: size.x, y: size.y, z: size.z },
      polygonCount: Math.round(polyCount),
    };
  }

  /**
   * Removes current model and cleans up its assets from memory.
   */
  public removeCurrentModel(): void {
    if (this.currentModel) {
      this.scene.remove(this.currentModel);
      disposeThreeObjects(this.currentModel);
      this.currentModel = null;
    }
  }

  public getCameraController(): CameraController {
    return this.controller;
  }

  /**
   * Standard 60 FPS animation/rendering loop.
   */
  private startRenderLoop(): void {
    const loop = () => {
      if (this.isDisposed) return;
      this.animationFrameId = requestAnimationFrame(loop);

      // Apply continuous movement offsets based on virtual controls input
      const speed = 0.08;
      if (this.moveState.forward) {
        this.controller.moveForward(speed);
      }
      if (this.moveState.backward) {
        this.controller.moveBackward(speed);
      }
      if (this.moveState.left) {
        this.controller.moveLeft(speed);
      }
      if (this.moveState.right) {
        this.controller.moveRight(speed);
      }

      // Apply camera updates
      this.controller.updateCamera();

      // Render frame
      this.renderer.render(this.scene, this.camera);

      // Instruct Expo GL context to swap buffers
      this.gl.endFrameEXP();
    };

    loop();
  }

  /**
   * Full unmount clean-up to prevent WebGL context and GPU leaks.
   */
  public dispose(): void {
    this.isDisposed = true;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.removeCurrentModel();
    this.renderer.dispose();
    disposeThreeObjects(this.scene);
  }
}
