// components/3D/ReagentBottle3D.js
import * as THREE from 'three';
import { REAGENTS_3D } from '../../lib/lab3DEngine';

/**
 * Creates 3D Chemical Reagent Bottle with printed label & cap
 */
export function createReagentBottle3D(reagentId) {
  const reagentData = REAGENTS_3D[reagentId] || REAGENTS_3D['HCl'];

  const group = new THREE.Group();
  group.userData = { reagentId, name: reagentData.name };

  // --- BOTTLE BODY ---
  const radius = 0.35;
  const bodyHeight = 0.9;
  const bodyGeo = new THREE.CylinderGeometry(radius, radius, bodyHeight, 24);

  const bottleMat = new THREE.MeshStandardMaterial({
    color: reagentData.bottleColor,
    roughness: 0.3,
    metalness: 0.1
  });

  const bodyMesh = new THREE.Mesh(bodyGeo, bottleMat);
  bodyMesh.position.y = bodyHeight / 2;
  group.add(bodyMesh);

  // --- BOTTLE NECK ---
  const neckGeo = new THREE.CylinderGeometry(0.18, 0.28, 0.3, 24);
  const neckMesh = new THREE.Mesh(neckGeo, bottleMat);
  neckMesh.position.y = bodyHeight + 0.15;
  group.add(neckMesh);

  // --- BOTTLE CAP ---
  const capGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.15, 24);
  const capMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2 });
  const capMesh = new THREE.Mesh(capGeo, capMat);
  capMesh.position.y = bodyHeight + 0.35;
  group.add(capMesh);

  // --- BOTTLE LABEL ---
  const labelGeo = new THREE.CylinderGeometry(radius + 0.005, radius + 0.005, 0.45, 24, 1, true, 0, Math.PI * 1.2);
  labelGeo.rotateY(-Math.PI * 0.6);

  // Procedural Canvas Label Texture
  const labelTexture = createBottleLabelTexture(reagentData.formula, reagentData.name);

  const labelMat = new THREE.MeshBasicMaterial({
    map: labelTexture,
    side: THREE.FrontSide
  });

  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = bodyHeight / 2;
  group.add(labelMesh);

  // Pour animation state variables
  let isPouring = false;
  let pourProgress = 0;
  let startPos = new THREE.Vector3();
  let targetPourPos = new THREE.Vector3(0, 1.9, 0); // Position above beaker mouth

  return {
    group,
    reagentId,
    reagentData,
    triggerPour: (onComplete) => {
      if (isPouring) return;
      isPouring = true;
      pourProgress = 0;
      startPos.copy(group.position);
      group.userData.onPourComplete = onComplete;
    },
    update: (delta) => {
      if (!isPouring) return;

      pourProgress += delta * 1.2; // ~1 second animation

      if (pourProgress <= 0.4) {
        // Step 1: Lift bottle to above beaker
        const t = pourProgress / 0.4;
        group.position.lerpVectors(startPos, targetPourPos, t);
      } else if (pourProgress <= 0.8) {
        // Step 2: Tilt bottle to pour liquid (rotation around Z axis)
        const t = (pourProgress - 0.4) / 0.4;
        group.rotation.z = THREE.MathUtils.lerp(0, -Math.PI * 0.65, t);
      } else if (pourProgress <= 1.2) {
        // Step 3: Tilt back upright and return home
        const t = (pourProgress - 0.8) / 0.4;
        group.rotation.z = THREE.MathUtils.lerp(-Math.PI * 0.65, 0, t);
        group.position.lerpVectors(targetPourPos, startPos, t);
      } else {
        // Animation finished
        isPouring = false;
        group.rotation.z = 0;
        group.position.copy(startPos);
        if (group.userData.onPourComplete) {
          group.userData.onPourComplete(reagentId);
        }
      }
    }
  };
}

/**
 * Creates dynamic canvas texture for chemical bottle labels
 */
function createBottleLabelTexture(formula, name) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Background card
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 256, 128);

  // Border & Header
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 256, 24);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('POLYLAB REAGENT', 12, 16);

  // Formula
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 28px monospace';
  ctx.fillText(formula, 12, 65);

  // Name
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(name, 12, 95);

  // Danger stripe
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(0, 116, 256, 12);

  return new THREE.CanvasTexture(canvas);
}
