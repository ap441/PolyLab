// components/3D/LabScene.js
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createBeaker3D } from './Glassware3D';
import { createReagentBottle3D } from './ReagentBottle3D';
import { LabParticleManager } from './ParticleEffects';
import { REAGENTS_3D, evaluate3DReaction } from '../../lib/lab3DEngine';

export class LabScene3D {
  constructor(container, onStateUpdate) {
    this.container = container;
    this.onStateUpdate = onStateUpdate;

    this.beakerContents = [];
    this.reactionResult = null;
    this.bottles = [];
    this.isDisposed = false;

    // --- 1. RENDERER ---
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    container.appendChild(this.renderer.domElement);

    // --- 2. SCENE & CAMERA ---
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#f5f2eb'); // Warm light homely laboratory background

    this.camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    this.camera.position.set(0, 3.2, 4.8);

    // Orbit Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0.9, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.05; // Don't clip through table
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 9.0;

    // --- 3. LIGHTING ---
    const ambientLight = new THREE.AmbientLight(0xfffaed, 0.7);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff7e6, 1.4);
    dirLight.position.set(4, 8, 5);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.bias = -0.0001;
    this.scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.5);
    fillLight.position.set(-4, 4, -3);
    this.scene.add(fillLight);

    // --- 4. WOODEN LAB BENCH TABLE ---
    this.createWoodenBench();

    // --- 5. 3D BEAKER & PARTICLES ---
    this.beaker = createBeaker3D();
    this.scene.add(this.beaker.group);

    this.particles = new LabParticleManager(this.scene);

    // Liquid Pour Stream Mesh (Active during pouring)
    this.pourStreamMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.8,
      roughness: 0.1,
      transmission: 0.6
    });
    this.pourStreamGeo = new THREE.CylinderGeometry(0.04, 0.06, 1.2, 16);
    this.pourStreamMesh = new THREE.Mesh(this.pourStreamGeo, this.pourStreamMat);
    this.pourStreamMesh.position.set(0, 1.3, 0);
    this.pourStreamMesh.visible = false;
    this.scene.add(this.pourStreamMesh);

    // --- 6. 3D REAGENT BOTTLES ARRANGEMENT ---
    const reagentIds = Object.keys(REAGENTS_3D);
    const startX = -1.8;
    const spacing = 0.9;

    reagentIds.forEach((id, index) => {
      const bottle = createReagentBottle3D(id);
      // Arrange in semicircle arc behind beaker
      const x = startX + index * spacing;
      const z = -0.8 - Math.sin((index / (reagentIds.length - 1)) * Math.PI) * 0.3;

      bottle.group.position.set(x, 0, z);
      this.scene.add(bottle.group);
      this.bottles.push(bottle);
    });

    // --- 7. RAYCASTER & INTERACTION ---
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.bindEvents();
    this.animate();
  }

  createWoodenBench() {
    // Large Wooden Table Top
    const tableGeo = new THREE.BoxGeometry(10, 0.2, 6);

    // Warm polished wood texture procedurally
    const tableCanvas = document.createElement('canvas');
    tableCanvas.width = 512;
    tableCanvas.height = 512;
    const ctx = tableCanvas.getContext('2d');

    ctx.fillStyle = '#d4be9c';
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = 'rgba(184, 150, 110, 0.15)';
    for (let i = 0; i < 50; i++) {
      ctx.fillRect(0, Math.random() * 512, 512, Math.random() * 8 + 2);
    }

    const tableTex = new THREE.CanvasTexture(tableCanvas);
    tableTex.wrapS = THREE.RepeatWrapping;
    tableTex.wrapT = THREE.RepeatWrapping;
    tableTex.repeat.set(4, 2);

    const tableMat = new THREE.MeshStandardMaterial({
      map: tableTex,
      roughness: 0.45,
      metalness: 0.05
    });

    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.position.y = -0.1;
    tableMesh.receiveShadow = true;
    this.scene.add(tableMesh);

    // Grid guide ring around beaker position
    const ringGeo = new THREE.RingGeometry(1.0, 1.05, 48);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, opacity: 0.3, transparent: true, side: THREE.DoubleSide });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.005;
    this.scene.add(ringMesh);
  }

  pourReagent(reagentId) {
    const bottle = this.bottles.find(b => b.reagentId === reagentId);
    if (!bottle) return;

    // Trigger bottle pour animation
    bottle.triggerPour((pouredId) => {
      // Pour complete callback
      this.beakerContents.push({ id: pouredId, volume: 1.0 });

      // Re-evaluate 3D reaction outcome
      this.reactionResult = evaluate3DReaction(this.beakerContents);

      if (this.onStateUpdate) {
        this.onStateUpdate({
          beakerContents: this.beakerContents,
          reactionResult: this.reactionResult
        });
      }
    });

    // Show stream midway
    setTimeout(() => {
      if (this.isDisposed) return;
      const reg = REAGENTS_3D[reagentId];
      if (reg) {
        this.pourStreamMat.color.setRGB(reg.liquidColorRGB[0], reg.liquidColorRGB[1], reg.liquidColorRGB[2]);
        this.pourStreamMesh.visible = true;
      }
    }, 450);

    setTimeout(() => {
      if (this.isDisposed) return;
      this.pourStreamMesh.visible = false;
    }, 850);
  }

  clearBeaker() {
    this.beakerContents = [];
    this.reactionResult = evaluate3DReaction([]);
    if (this.onStateUpdate) {
      this.onStateUpdate({
        beakerContents: this.beakerContents,
        reactionResult: this.reactionResult
      });
    }
  }

  bindEvents() {
    this.onWindowResize = () => {
      if (this.isDisposed) return;
      const width = this.container.clientWidth;
      const height = this.container.clientHeight;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    };

    window.addEventListener('resize', this.onWindowResize);

    this.onPointerMove = (event) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      // Raycast bottle hover
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const bottleGroups = this.bottles.map(b => b.group);
      const intersects = this.raycaster.intersectObjects(bottleGroups, true);

      this.renderer.domElement.style.cursor = intersects.length > 0 ? 'pointer' : 'default';
    };

    this.onPointerClick = (event) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);
      const bottleGroups = this.bottles.map(b => b.group);
      const intersects = this.raycaster.intersectObjects(bottleGroups, true);

      if (intersects.length > 0) {
        let root = intersects[0].object;
        while (root.parent && root.parent !== this.scene) {
          if (root.userData && root.userData.reagentId) break;
          root = root.parent;
        }

        if (root.userData && root.userData.reagentId) {
          this.pourReagent(root.userData.reagentId);
        }
      }
    };

    this.renderer.domElement.addEventListener('pointermove', this.onPointerMove);
    this.renderer.domElement.addEventListener('click', this.onPointerClick);
  }

  animate = () => {
    if (this.isDisposed) return;
    requestAnimationFrame(this.animate);

    const delta = 0.016; // ~60fps step

    this.controls.update();

    // Update bottle pour animations
    this.bottles.forEach(b => b.update(delta));

    // Calculate current liquid volume & colors
    const totalVolume = this.beakerContents.length;
    const currentResult = this.reactionResult || evaluate3DReaction(this.beakerContents);

    // Update 3D Beaker liquid mesh
    this.beaker.setLiquidVolume(totalVolume * 0.3, currentResult.targetColorRGB);

    // Update WebGL Particles
    this.particles.update(
      delta,
      currentResult.smokeRate,
      currentResult.bubblesRate,
      currentResult.precipitateDensity,
      currentResult.precipitateColorRGB
    );

    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this.isDisposed = true;
    window.removeEventListener('resize', this.onWindowResize);
    if (this.renderer && this.renderer.domElement) {
      this.renderer.domElement.removeEventListener('pointermove', this.onPointerMove);
      this.renderer.domElement.removeEventListener('click', this.onPointerClick);
      this.renderer.dispose();
    }
    if (this.particles) this.particles.dispose();
  }
}
