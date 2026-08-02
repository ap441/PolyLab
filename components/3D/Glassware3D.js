// components/3D/Glassware3D.js
import * as THREE from 'three';

/**
 * Creates 3D Beaker with transparent glass transmission and dynamic liquid inner mesh
 */
export function createBeaker3D() {
  const group = new THREE.Group();

  // --- 1. GLASSWARE OUTER CYLINDER ---
  const glassRadius = 0.85;
  const glassHeight = 1.8;
  const glassSegments = 32;

  // Open top cylinder for beaker
  const glassGeo = new THREE.CylinderGeometry(glassRadius, glassRadius, glassHeight, glassSegments, 1, true);

  // Modern transparent glass material
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.35,
    roughness: 0.1,
    metalness: 0.1,
    transmission: 0.9,  // Glass transparency & refraction
    ior: 1.52,          // Index of refraction for lab glass (borosilicate)
    thickness: 0.12,
    side: THREE.DoubleSide
  });

  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.position.y = glassHeight / 2;
  group.add(glassMesh);

  // Glass bottom disk
  const bottomGeo = new THREE.CircleGeometry(glassRadius, glassSegments);
  const bottomMesh = new THREE.Mesh(bottomGeo, glassMat);
  bottomMesh.rotation.x = -Math.PI / 2;
  group.add(bottomMesh);

  // Glass rim ring on top
  const rimGeo = new THREE.TorusGeometry(glassRadius, 0.03, 16, glassSegments);
  const rimMesh = new THREE.Mesh(rimGeo, glassMat);
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = glassHeight;
  group.add(rimMesh);

  // Beaker Volume Graduation Lines (100ml, 200ml, 300ml, 400ml marks)
  const markMat = new THREE.MeshBasicMaterial({ color: 0x475569, opacity: 0.6, transparent: true });
  for (let i = 1; i <= 4; i++) {
    const markY = (glassHeight / 5) * i;
    const markGeo = new THREE.RingGeometry(glassRadius - 0.005, glassRadius + 0.005, 32, 1, 0, Math.PI * 0.4);
    const markMesh = new THREE.Mesh(markGeo, markMat);
    markMesh.rotation.x = Math.PI / 2;
    markMesh.position.y = markY;
    group.add(markMesh);
  }

  // --- 2. INNER DYNAMIC LIQUID VOLUME MESH ---
  const liquidRadius = glassRadius - 0.04;
  const liquidGeo = new THREE.CylinderGeometry(liquidRadius, liquidRadius, 1.0, 32);

  // Translucent fluid material
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.75,
    roughness: 0.2,
    metalness: 0.05,
    transmission: 0.4,
    ior: 1.333, // Water refraction index
    depthWrite: false
  });

  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
  liquidMesh.position.y = 0.5; // Initially height is 1.0, centered at 0.5
  liquidMesh.visible = false; // Hidden until liquid is poured
  group.add(liquidMesh);

  // Liquid top meniscus surface
  const meniscusGeo = new THREE.CircleGeometry(liquidRadius, 32);
  const meniscusMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.6,
    roughness: 0.1,
    transmission: 0.6
  });
  const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
  meniscusMesh.rotation.x = -Math.PI / 2;
  meniscusMesh.position.y = 1.0;
  liquidMesh.add(meniscusMesh);

  return {
    group,
    glassMesh,
    liquidMesh,
    liquidMat,
    meniscusMesh,
    setLiquidVolume: (fillRatio, targetRGB) => {
      if (fillRatio <= 0.01) {
        liquidMesh.visible = false;
        return;
      }

      liquidMesh.visible = true;
      const targetHeight = Math.min(1.5, fillRatio * glassHeight * 0.85);

      // Smoothly update liquid cylinder geometry height & position
      liquidMesh.scale.set(1, targetHeight, 1);
      liquidMesh.position.y = targetHeight / 2;

      // Color lerp
      const currentColor = liquidMat.color;
      const targetColor = new THREE.Color(targetRGB[0], targetRGB[1], targetRGB[2]);
      currentColor.lerp(targetColor, 0.08);
      meniscusMat.color.copy(currentColor);
    }
  };
}
