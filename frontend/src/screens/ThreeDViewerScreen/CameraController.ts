import * as THREE from 'three';

export class CameraController {
  private camera: THREE.PerspectiveCamera;
  private target: THREE.Vector3;

  // Spherical coordinates for orbiting camera
  private radius = 5;
  private theta = 0; // Azimuthal angle (horizontal)
  private phi = Math.PI / 2; // Polar angle (vertical)

  // Zoom/Orbit boundaries
  private minRadius = 0.5;
  private maxRadius = 500;
  private minPhi = 0.05;
  private maxPhi = Math.PI - 0.05;

  constructor(camera: THREE.PerspectiveCamera, target: THREE.Vector3 = new THREE.Vector3(0, 0, 0)) {
    this.camera = camera;
    this.target = target;
    this.initSpherical();
  }

  /**
   * Initializes spherical angles based on the current camera position and target.
   */
  public initSpherical(): void {
    const offset = new THREE.Vector3().copy(this.camera.position).sub(this.target);
    this.radius = offset.length();
    this.theta = Math.atan2(offset.x, offset.z);
    this.phi = Math.acos(Math.max(-0.9999, Math.min(0.9999, offset.y / (this.radius || 1))));
    this.updateCamera();
  }

  /**
   * Updates the camera position and orientation based on current spherical angles.
   */
  public updateCamera(): void {
    this.phi = Math.max(this.minPhi, Math.min(this.maxPhi, this.phi));
    this.radius = Math.max(this.minRadius, Math.min(this.maxRadius, this.radius));

    const offset = new THREE.Vector3(
      this.radius * Math.sin(this.phi) * Math.sin(this.theta),
      this.radius * Math.cos(this.phi),
      this.radius * Math.sin(this.phi) * Math.cos(this.theta)
    );

    this.camera.position.copy(this.target).add(offset);
    this.camera.lookAt(this.target);
  }

  /**
   * Sets a new orbit target and recalibrates angles.
   */
  public setTarget(newTarget: THREE.Vector3): void {
    this.target.copy(newTarget);
    this.initSpherical();
  }

  /**
   * Retrieves the current target position.
   */
  public getTarget(): THREE.Vector3 {
    return this.target;
  }

  /**
   * Rotates camera azimuth and polar angles (Single finger drag).
   */
  public rotate(deltaX: number, deltaY: number, sensitivity = 0.005): void {
    this.theta -= deltaX * sensitivity;
    this.phi -= deltaY * sensitivity;
    this.updateCamera();
  }

  /**
   * Zooms camera in or out by scaling the spherical radius (Pinch).
   */
  public zoom(scaleMultiplier: number): void {
    this.radius *= scaleMultiplier;
    this.updateCamera();
  }

  /**
   * Pans camera parallel to the viewport (Two finger drag).
   */
  public pan(deltaX: number, deltaY: number, sensitivity = 0.005): void {
    const localX = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
    const localY = new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion);

    // Scaling factors based on distance
    const scale = this.radius * sensitivity;
    localX.multiplyScalar(-deltaX * scale);
    localY.multiplyScalar(deltaY * scale);

    this.target.add(localX).add(localY);
    this.updateCamera();
  }

  /**
   * Moves camera and target forward along look vector (Keyboard W).
   */
  public moveForward(distance: number): void {
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
    forward.y = 0; // Restrict walk-through vertical drift
    forward.normalize().multiplyScalar(distance);
    this.target.add(forward);
    this.updateCamera();
  }

  /**
   * Moves camera and target backward along look vector (Keyboard S).
   */
  public moveBackward(distance: number): void {
    this.moveForward(-distance);
  }

  /**
   * Moves camera and target left along look vector (Keyboard A).
   */
  public moveLeft(distance: number): void {
    const left = new THREE.Vector3(-1, 0, 0).applyQuaternion(this.camera.quaternion);
    left.y = 0;
    left.normalize().multiplyScalar(distance);
    this.target.add(left);
    this.updateCamera();
  }

  /**
   * Moves camera and target right along look vector (Keyboard D).
   */
  public moveRight(distance: number): void {
    this.moveLeft(-distance);
  }
}
