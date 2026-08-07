import * as THREE from 'three';

/**
 * Traverses a THREE.Object3D recursively and disposes all geometries,
 * materials, and textures to prevent memory leaks in the Mobile 3D environment.
 */
export function disposeThreeObjects(object: THREE.Object3D | null): void {
  if (!object) return;

  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      if (child.geometry) {
        child.geometry.dispose();
      }

      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((mat) => disposeMaterial(mat));
        } else {
          disposeMaterial(child.material);
        }
      }
    }
  });
}

/**
 * Disposes a material and any associated textures.
 */
function disposeMaterial(material: THREE.Material): void {
  material.dispose();

  // Dispose texture maps on the material to free GPU memory
  const potentialTextureKeys = [
    'map',
    'lightMap',
    'aoMap',
    'emissiveMap',
    'bumpMap',
    'normalMap',
    'displacementMap',
    'roughnessMap',
    'metalnessMap',
    'alphaMap',
    'envMap',
  ];

  const materialRecord = material as unknown as Record<string, unknown>;
  for (const key of potentialTextureKeys) {
    if (key in materialRecord) {
      const texture = materialRecord[key];
      if (texture instanceof THREE.Texture) {
        texture.dispose();
      }
    }
  }
}
