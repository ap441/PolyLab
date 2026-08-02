// components/3D/ParticleEffects.js
import * as THREE from 'three';

/**
 * Creates custom procedural particle systems for Smoke, Bubbles, and Precipitate
 */
export class LabParticleManager {
  constructor(scene) {
    this.scene = scene;

    // --- 1. SMOKE SYSTEM ---
    this.smokeCount = 200;
    this.smokeGeo = new THREE.BufferGeometry();
    this.smokePos = new Float32Array(this.smokeCount * 3);
    this.smokeVel = new Float32Array(this.smokeCount * 3);
    this.smokeScales = new Float32Array(this.smokeCount);
    this.smokeAlphas = new Float32Array(this.smokeCount);

    for (let i = 0; i < this.smokeCount; i++) {
      this.resetSmokeParticle(i);
    }

    this.smokeGeo.setAttribute('position', new THREE.BufferAttribute(this.smokePos, 3));

    // Custom Canvas Texture for smooth smoke particle puff
    const smokeTexture = createParticleTexture('#ffffff');

    this.smokeMat = new THREE.PointsMaterial({
      size: 0.35,
      map: smokeTexture,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.NormalBlending,
      color: 0xf0f4f8
    });

    this.smokePoints = new THREE.Points(this.smokeGeo, this.smokeMat);
    this.smokePoints.position.set(0, 1.2, 0); // Above beaker top
    this.scene.add(this.smokePoints);

    // --- 2. BUBBLES SYSTEM (Inside liquid) ---
    this.bubbleCount = 300;
    this.bubbleGeo = new THREE.BufferGeometry();
    this.bubblePos = new Float32Array(this.bubbleCount * 3);
    this.bubbleVel = new Float32Array(this.bubbleCount * 3);

    for (let i = 0; i < this.bubbleCount; i++) {
      this.resetBubbleParticle(i);
    }

    this.bubbleGeo.setAttribute('position', new THREE.BufferAttribute(this.bubblePos, 3));

    const bubbleTexture = createBubbleTexture();

    this.bubbleMat = new THREE.PointsMaterial({
      size: 0.08,
      map: bubbleTexture,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xffffff
    });

    this.bubblePoints = new THREE.Points(this.bubbleGeo, this.bubbleMat);
    this.scene.add(this.bubblePoints);

    // --- 3. PRECIPITATE SYSTEM (Solid sinking sediment) ---
    this.precipCount = 400;
    this.precipGeo = new THREE.BufferGeometry();
    this.precipPos = new Float32Array(this.precipCount * 3);
    this.precipVel = new Float32Array(this.precipCount * 3);

    for (let i = 0; i < this.precipCount; i++) {
      this.resetPrecipParticle(i);
    }

    this.precipGeo.setAttribute('position', new THREE.BufferAttribute(this.precipPos, 3));

    this.precipMat = new THREE.PointsMaterial({
      size: 0.06,
      transparent: true,
      opacity: 0.9,
      depthWrite: true,
      color: 0x0088ff
    });

    this.precipPoints = new THREE.Points(this.precipGeo, this.precipMat);
    this.scene.add(this.precipPoints);
  }

  resetSmokeParticle(i) {
    const idx = i * 3;
    // Radial distribution around beaker mouth (radius ~0.4)
    const angle = Math.random() * Math.PI * 2;
    const r = Math.random() * 0.35;
    this.smokePos[idx] = Math.cos(angle) * r;
    this.smokePos[idx + 1] = Math.random() * 0.1;
    this.smokePos[idx + 2] = Math.sin(angle) * r;

    // Upward velocity with horizontal turbulence drift
    this.smokeVel[idx] = (Math.random() - 0.5) * 0.015;
    this.smokeVel[idx + 1] = 0.012 + Math.random() * 0.02;
    this.smokeVel[idx + 2] = (Math.random() - 0.5) * 0.015;
  }

  resetBubbleParticle(i) {
    const idx = i * 3;
    const angle = Math.random() * Math.PI * 2;
    const r = Math.random() * 0.65;
    this.bubblePos[idx] = Math.cos(angle) * r;
    this.bubblePos[idx + 1] = 0.1 + Math.random() * 0.2; // Near bottom
    this.bubblePos[idx + 2] = Math.sin(angle) * r;

    this.bubbleVel[idx] = (Math.random() - 0.5) * 0.005;
    this.bubbleVel[idx + 1] = 0.01 + Math.random() * 0.025; // Rising
    this.bubbleVel[idx + 2] = (Math.random() - 0.5) * 0.005;
  }

  resetPrecipParticle(i) {
    const idx = i * 3;
    const angle = Math.random() * Math.PI * 2;
    const r = Math.random() * 0.68;
    this.precipPos[idx] = Math.cos(angle) * r;
    this.precipPos[idx + 1] = 0.3 + Math.random() * 0.7; // Top of liquid volume
    this.precipPos[idx + 2] = Math.sin(angle) * r;

    this.precipVel[idx] = (Math.random() - 0.5) * 0.003;
    this.precipVel[idx + 1] = -0.004 - Math.random() * 0.006; // Sinking
    this.precipVel[idx + 2] = (Math.random() - 0.5) * 0.003;
  }

  update(delta, smokeRate = 0, bubbleRate = 0, precipDensity = 0, precipColorRGB = [0, 0.5, 1.0]) {
    // --- Update Smoke Particles ---
    this.smokeMat.opacity = smokeRate * 0.7;
    this.smokePoints.visible = smokeRate > 0.01;

    if (this.smokePoints.visible) {
      for (let i = 0; i < this.smokeCount; i++) {
        const idx = i * 3;
        this.smokePos[idx] += this.smokeVel[idx];
        this.smokePos[idx + 1] += this.smokeVel[idx + 1];
        this.smokePos[idx + 2] += this.smokeVel[idx + 2];

        // Expansion as smoke rises
        this.smokePos[idx] *= 1.008;
        this.smokePos[idx + 2] *= 1.008;

        // Reset particle if it rises above max height (height ~ 2.5)
        if (this.smokePos[idx + 1] > 2.2) {
          this.resetSmokeParticle(i);
        }
      }
      this.smokeGeo.attributes.position.needsUpdate = true;
    }

    // --- Update Bubble Particles ---
    this.bubbleMat.opacity = Math.min(1.0, bubbleRate * 0.9);
    this.bubblePoints.visible = bubbleRate > 0.01;

    if (this.bubblePoints.visible) {
      for (let i = 0; i < this.bubbleCount; i++) {
        const idx = i * 3;
        this.bubblePos[idx] += this.bubbleVel[idx] + Math.sin(Date.now() * 0.005 + i) * 0.001;
        this.bubblePos[idx + 1] += this.bubbleVel[idx + 1] * (0.5 + bubbleRate);
        this.bubblePos[idx + 2] += this.bubbleVel[idx + 2];

        // Reset if bubble reaches liquid surface (y ~ 1.0)
        if (this.bubblePos[idx + 1] > 1.05) {
          this.resetBubbleParticle(i);
        }
      }
      this.bubbleGeo.attributes.position.needsUpdate = true;
    }

    // --- Update Precipitate Particles ---
    this.precipPoints.visible = precipDensity > 0.01;
    if (this.precipPoints.visible) {
      this.precipMat.color.setRGB(precipColorRGB[0], precipColorRGB[1], precipColorRGB[2]);

      for (let i = 0; i < this.precipCount; i++) {
        const idx = i * 3;
        this.precipPos[idx] += this.precipVel[idx];
        this.precipPos[idx + 1] += this.precipVel[idx + 1];
        this.precipPos[idx + 2] += this.precipVel[idx + 2];

        // Stop/settle near bottom of glass (y ~ 0.1)
        if (this.precipPos[idx + 1] < 0.12) {
          if (Math.random() < 0.05) {
            this.resetPrecipParticle(i);
          } else {
            this.precipPos[idx + 1] = 0.12 + Math.random() * 0.04; // Sediment layer
          }
        }
      }
      this.precipGeo.attributes.position.needsUpdate = true;
    }
  }

  dispose() {
    this.scene.remove(this.smokePoints);
    this.scene.remove(this.bubblePoints);
    this.scene.remove(this.precipPoints);
    this.smokeGeo.dispose();
    this.smokeMat.dispose();
    this.bubbleGeo.dispose();
    this.bubbleMat.dispose();
    this.precipGeo.dispose();
    this.precipMat.dispose();
  }
}

/**
 * Creates soft canvas texture for smoke puffs
 */
function createParticleTexture(colorHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.5, 'rgba(240, 245, 250, 0.5)');
  grad.addColorStop(1, 'rgba(240, 245, 250, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  return new THREE.CanvasTexture(canvas);
}

/**
 * Creates canvas texture for shiny air bubbles
 */
function createBubbleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');

  ctx.beginPath();
  ctx.arc(16, 16, 13, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.fill();

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.stroke();

  // Highlight dot
  ctx.beginPath();
  ctx.arc(11, 11, 3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.fill();

  return new THREE.CanvasTexture(canvas);
}
