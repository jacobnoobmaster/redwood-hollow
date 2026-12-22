import * as THREE from 'three';
import { HOLLOW_LOG_ENTRANCES } from './data.js';
import {
  createCardboardTexture,
  createBarkTexture,
  createStoneTexture,
  createRuneStoneTexture,
  createSignboardTexture,
  createSparkleTexture,
} from './textures.js';
import { heightAt } from './terrain.js';

export function buildLandmarks(scene, colliders, store) {
  const cardboard = createCardboardTexture('#b58b5c');
  const bark = createBarkTexture();
  const stone = createStoneTexture();

  const interactables = [];
  const gates = {};
  const animations = [];

  // Helper: signpost
  function makeSignpost(x, z, title, sub, id, onInteract) {
    const g = new THREE.Group();
    const y = heightAt(x, z);
    g.position.set(x, y, z);
    const woodMat = new THREE.MeshStandardMaterial({ map: bark, roughness: 0.9 });
    // Shorten post so it terminates cleanly beneath the board without covering text
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.17, 1.5, 6),
      woodMat
    );
    post.position.y = 0.75;
    post.castShadow = true;
    const collar = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.14, 0.24),
      woodMat
    );
    collar.position.y = 1.48;
    collar.castShadow = true;
    const faceMat = new THREE.MeshStandardMaterial({ map: createSignboardTexture(title, sub), roughness: 0.85 });
    const edgeMat = new THREE.MeshStandardMaterial({ color: '#6b4728', roughness: 0.92 });
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 1.05, 0.14),
      [edgeMat, edgeMat, edgeMat, edgeMat, faceMat, faceMat]
    );
    board.position.y = 2.0;
    board.castShadow = true;
    g.add(post, collar, board);
    scene.add(g);
    colliders.add({ x, z, r: 0.6, kind: 'sign' });
    interactables.push({
      id,
      x,
      z,
      radius: 3.4,
      getPrompt: () => onInteract.prompt(store.state),
      interact: () => onInteract.use(),
    });
    return g;
  }

  // ===== Directional wooden sign at Trailhead (like the reference image) =====
  makeSignpost(3, -5, '← Camp', 'East: Trail', 'trailhead_sign', {
    prompt: () => 'Read Trail Sign',
    use: () => ({
      speaker: 'Trail Sign',
      text: 'West: Outlaw’s Hollow (Barnaby’s Stall & Camp). East: Whispering Trail (Bramble Shears required). North beyond the trail lies Lantern Hollow.',
    }),
  });

  // ===== G1: Briar Thicket (30, -20), A -> C =====
  const g1Group = new THREE.Group();
  const g1y = heightAt(30, -20);
  g1Group.position.set(30, g1y, -20);
  const brambleMat = new THREE.MeshStandardMaterial({ color: '#455931', roughness: 0.95 });
  for (let i = 0; i < 12; i++) {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 + (i % 3) * 0.25, 0), brambleMat);
    b.position.set(((i % 4) - 1.5) * 1.45, 0.8 + Math.floor(i / 4) * 0.85, (i % 2) * 0.6 - 0.3);
    b.castShadow = true;
    g1Group.add(b);
  }
  g1Group.rotation.y = -0.65;
  scene.add(g1Group);
  const g1Cols = [
    colliders.add({ x: 28, z: -18, r: 1.8, kind: 'gate', id: 'G1' }),
    colliders.add({ x: 30, z: -20, r: 1.9, kind: 'gate', id: 'G1' }),
    colliders.add({ x: 32, z: -22, r: 1.8, kind: 'gate', id: 'G1' }),
  ];
  gates.G1 = {
    group: g1Group,
    cols: g1Cols,
    x: 30,
    z: -20,
    open(instant) {
      for (const c of g1Cols) c.active = false;
      if (instant) {
        g1Group.visible = false;
      } else {
        animations.push({ t: 0, dur: 0.7, step: (p) => { g1Group.rotation.x = p * 1.45; g1Group.scale.setScalar(1 - p * 0.5); if (p >= 1) g1Group.visible = false; } });
      }
    },
  };
  interactables.push({
    id: 'gate_g1',
    x: 30,
    z: -20,
    radius: 4.5,
    active: () => !store.state.gates.G1,
    getPrompt: () => (store.state.keys.shears ? 'Cut Briar Thicket' : 'Briar Thicket (Need Bramble Shears)'),
    interact: () => {
      if (!store.state.keys.shears) {
        return { speaker: 'Briar Thicket', text: "Thick paper thorns block the trail. Barnaby in Outlaw's Hollow sells Bramble Shears for 40 Acorns." };
      }
      store.unlockGate('G1');
      return { toast: 'Snipped open the Whispering Trail!', sfx: 'unlock' };
    },
  });

  // ===== Outlaw's Hollow Campfire + Upgrade Signpost =====
  const campGroup = new THREE.Group();
  const campY = heightAt(-70, -50);
  campGroup.position.set(-70, campY, -50);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), new THREE.MeshStandardMaterial({ color: '#78776e', roughness: 0.9 }));
    r.position.set(Math.cos(a) * 1.5, 0.25, Math.sin(a) * 1.5);
    campGroup.add(r);
  }
  const logMat = new THREE.MeshStandardMaterial({ map: bark, roughness: 0.9 });
  for (let i = 0; i < 3; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 2.0, 6), logMat);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = (i / 3) * Math.PI;
    log.position.y = 0.25;
    campGroup.add(log);
  }
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.65, 1.55, 6),
    new THREE.MeshStandardMaterial({ color: '#ff942e', emissive: '#ff6f14', emissiveIntensity: 1.5 })
  );
  flame.position.y = 0.95;
  campGroup.add(flame);
  const fireLight = new THREE.PointLight('#ff9a3c', 12, 18);
  fireLight.position.y = 1.6;
  campGroup.add(fireLight);
  scene.add(campGroup);
  colliders.add({ x: -70, z: -50, r: 1.4, kind: 'camp' });

  // Camp Upgrade decorations (hidden until unlocked)
  const campUpgradeDecor = new THREE.Group();
  campUpgradeDecor.position.set(-70, campY, -50);
  // Bunting flags & cardboard tent
  const tent = new THREE.Mesh(
    new THREE.ConeGeometry(3.1, 3.6, 4),
    new THREE.MeshStandardMaterial({ map: cardboard, color: '#d7a872', roughness: 0.9 })
  );
  tent.position.set(-7, 1.8, -8);
  tent.rotation.y = 0.45;
  tent.castShadow = true;
  campUpgradeDecor.add(tent);
  const flagColors = ['#c44b3b', '#e8bd4c', '#5c8c42', '#528fa0'];
  for (let i = 0; i < 10; i++) {
    const f = new THREE.Mesh(
      new THREE.ConeGeometry(0.4, 0.7, 3),
      new THREE.MeshStandardMaterial({ color: flagColors[i % 4], side: THREE.DoubleSide })
    );
    f.position.set(-5 + i * 1.1, 4.2 - Math.sin((i / 9) * Math.PI) * 0.7, -4 + i * 0.3);
    f.rotation.x = Math.PI;
    campUpgradeDecor.add(f);
  }
  campUpgradeDecor.visible = false;
  scene.add(campUpgradeDecor);

  makeSignpost(-67, -54, 'Camp Upgrade', '100 Acorns', 'sign_camp', {
    prompt: (s) => (s.goals.camp_upgrade ? 'Camp Upgraded!' : 'Upgrade Outlaw’s Hollow (100 Acorns)'),
    use: () => ({
      goalPrompt: {
        goalId: 'camp_upgrade',
        name: "Outlaw's Hollow Camp Upgrades",
        value: 100,
        text: "Spend 100 Acorn Points to spruce up Outlaw's Hollow and let the Tinker rebuild the ravine bridge to the Fairy Ring?",
      },
    }),
  });

  // ===== G4: Ravine Rope Bridge (-94, -94) B -> F =====
  const bridgeGroup = new THREE.Group();
  const bStart = new THREE.Vector3(-84, heightAt(-84, -76), -76);
  const bEnd = new THREE.Vector3(-106, heightAt(-106, -116), -116);
  const bDir = new THREE.Vector3().subVectors(bEnd, bStart);
  const bLen = bDir.length();
  const bYaw = Math.atan2(bDir.x, bDir.z);
  const bridgeDeck = new THREE.Group();
  bridgeDeck.position.copy(bStart).add(bEnd).multiplyScalar(0.5);
  bridgeDeck.position.y = Math.max(bStart.y, bEnd.y) + 0.1;
  bridgeDeck.rotation.y = bYaw;
  const plankMat = new THREE.MeshStandardMaterial({ map: cardboard, roughness: 0.92 });
  for (let i = 0; i < 20; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.25, 1.3), plankMat);
    p.position.set(0, 0, -bLen / 2 + (i + 0.5) * (bLen / 20));
    p.castShadow = true;
    p.receiveShadow = true;
    bridgeDeck.add(p);
  }
  const ropeMat = new THREE.MeshStandardMaterial({ color: '#d8bc82', roughness: 0.95 });
  for (const side of [-1.85, 1.85]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, bLen, 6), ropeMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(side, 1.0, 0);
    bridgeDeck.add(rail);
  }
  bridgeGroup.add(bridgeDeck);
  bridgeGroup.visible = false;
  scene.add(bridgeGroup);

  const g4Cols = [
    colliders.add({ x: -91, z: -90, r: 2.5, kind: 'gate', id: 'G4' }),
    colliders.add({ x: -94, z: -94, r: 2.8, kind: 'gate', id: 'G4' }),
    colliders.add({ x: -98, z: -98, r: 2.5, kind: 'gate', id: 'G4' }),
  ];
  gates.G4 = {
    group: bridgeGroup,
    cols: g4Cols,
    x: -94,
    z: -94,
    open() {
      for (const c of g4Cols) c.active = false;
      bridgeGroup.visible = true;
      campUpgradeDecor.visible = true;
    },
  };

  // ===== Whispering Trail: 5 Rune Stones + Hollow Log =====
  const stoneCoords = [
    [52, -48],
    [60, -62],
    [68, -76],
    [78, -90],
    [86, -104],
  ];
  let chainProgress = 0;
  const stoneMeshes = [];
  stoneCoords.forEach(([sx, sz], idx) => {
    const num = idx + 1;
    const g = new THREE.Group();
    const y = heightAt(sx, sz);
    g.position.set(sx, y, sz);
    const mat = new THREE.MeshStandardMaterial({
      map: createRuneStoneTexture(num),
      emissive: '#358e7e',
      emissiveIntensity: 0.2,
      roughness: 0.9,
    });
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.0, 0.75), mat);
    m.position.y = 1.4;
    m.castShadow = true;
    g.add(m);
    scene.add(g);
    colliders.add({ x: sx, z: sz, r: 1.0, kind: 'rune' });
    stoneMeshes.push(mat);

    interactables.push({
      id: `rune_${num}`,
      x: sx,
      z: sz,
      radius: 3.4,
      active: () => !store.state.goals.whispering_chain,
      getPrompt: () => `Touch Rune Stone (${num})`,
      interact: () => {
        if (num === chainProgress + 1) {
          chainProgress++;
          mat.emissiveIntensity = 1.4;
          if (chainProgress === 5) {
            store.completeGoal('whispering_chain', { name: 'Whispering Trail Chains', value: 40, isCost: false });
            store.unlockGate('G2');
            return { note: num, toast: 'All 5 stones sing! Stone door opened (+40 Acorns)', sfx: 'unlock' };
          }
          return { note: num, toast: `Stone ${num} chimes brightly!` };
        }
        chainProgress = 0;
        for (const sm of stoneMeshes) sm.emissiveIntensity = 0.2;
        return { buzz: true, toast: 'Wrong order — stones reset to 1.' };
      },
    });
  });

  // Hollow log on Whispering Trail (holds compass charm)
  const logGroup = new THREE.Group();
  logGroup.position.set(74, heightAt(74, -80), -80);
  const logOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(1.35, 1.45, 5.2, 10, 1, true),
    new THREE.MeshStandardMaterial({ map: bark, side: THREE.DoubleSide, roughness: 0.95 })
  );
  logOuter.rotation.z = Math.PI / 2;
  logOuter.rotation.y = 0.5;
  logOuter.position.y = 1.1;
  logOuter.castShadow = true;
  logGroup.add(logOuter);
  scene.add(logGroup);
  colliders.add({ x: 74, z: -80, r: 1.5, kind: 'log' });

  // ===== G2: Stone Door between C & D (72, -126) =====
  const g2Group = new THREE.Group();
  g2Group.position.set(72, heightAt(72, -126), -126);
  g2Group.rotation.y = 0.72;
  const doorSlab = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 5.2, 1.5),
    new THREE.MeshStandardMaterial({ map: stone, roughness: 0.92 })
  );
  doorSlab.position.y = 2.6;
  doorSlab.castShadow = true;
  g2Group.add(doorSlab);
  scene.add(g2Group);
  const g2Cols = [
    colliders.add({ x: 70, z: -124, r: 1.8, kind: 'gate', id: 'G2' }),
    colliders.add({ x: 72, z: -126, r: 1.8, kind: 'gate', id: 'G2' }),
    colliders.add({ x: 74, z: -128, r: 1.8, kind: 'gate', id: 'G2' }),
  ];
  gates.G2 = {
    group: g2Group,
    cols: g2Cols,
    x: 72,
    z: -126,
    open(instant) {
      for (const c of g2Cols) c.active = false;
      if (instant) {
        g2Group.position.y -= 6;
        g2Group.visible = false;
      } else {
        const startY = g2Group.position.y;
        animations.push({ t: 0, dur: 1.2, step: (p) => { g2Group.position.y = startY - p * 5.8; if (p >= 1) g2Group.visible = false; } });
      }
    },
  };

  // ===== Lantern Hollow (D): Mossy Cave Archway (recreating the reference image!) =====
  const archGroup = new THREE.Group();
  const ay = heightAt(45, -172);
  archGroup.position.set(45, ay, -172);
  // Cliffside wall around archway
  const cliffMat = new THREE.MeshStandardMaterial({ map: stone, color: '#6b6d61', roughness: 0.98 });
  const leftCliff = new THREE.Mesh(new THREE.BoxGeometry(16, 16, 8), cliffMat);
  leftCliff.position.set(-12.5, 7.5, -1);
  leftCliff.castShadow = true;
  leftCliff.receiveShadow = true;
  const rightCliff = new THREE.Mesh(new THREE.BoxGeometry(16, 16, 8), cliffMat);
  rightCliff.position.set(12.5, 7.5, -1);
  rightCliff.castShadow = true;
  rightCliff.receiveShadow = true;
  const topCliff = new THREE.Mesh(new THREE.BoxGeometry(16, 7, 8), cliffMat);
  topCliff.position.set(0, 12.2, -1);
  topCliff.castShadow = true;
  // Stone arch torus framing the opening
  const archRing = new THREE.Mesh(
    new THREE.TorusGeometry(5.6, 1.35, 8, 22, Math.PI),
    new THREE.MeshStandardMaterial({ map: stone, color: '#8f8b7d', roughness: 0.92 })
  );
  archRing.position.set(0, 3.6, 2.2);
  archRing.castShadow = true;
  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.2, 3.0), cliffMat);
  pillarL.position.set(-5.6, 1.8, 2.2);
  const pillarR = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.2, 3.0), cliffMat);
  pillarR.position.set(5.6, 1.8, 2.2);
  // Moss drape over the archway
  const mossDrapeMat = new THREE.MeshStandardMaterial({ color: '#4d733e', roughness: 0.95 });
  for (let i = 0; i < 11; i++) {
    const a = (i / 10) * Math.PI;
    const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15 + (i % 2) * 0.35, 0), mossDrapeMat);
    tuft.position.set(Math.cos(a) * 5.8, 3.8 + Math.sin(a) * 5.8, 2.9);
    archGroup.add(tuft);
  }
  archGroup.add(leftCliff, rightCliff, topCliff, archRing, pillarL, pillarR);
  scene.add(archGroup);
  colliders.add({ x: 32, z: -172, r: 7.5, kind: 'cliff' });
  colliders.add({ x: 58, z: -172, r: 7.5, kind: 'cliff' });

  // G3: Mist curtain inside the cave archway
  const mistMat = new THREE.MeshBasicMaterial({
    color: '#cfe3e6',
    transparent: true,
    opacity: 0.68,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mistPlane = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 9.6), mistMat);
  mistPlane.position.set(45, ay + 4.4, -171);
  scene.add(mistPlane);
  const g3Cols = [
    colliders.add({ x: 43, z: -171, r: 2.2, kind: 'gate', id: 'G3' }),
    colliders.add({ x: 45, z: -171, r: 2.2, kind: 'gate', id: 'G3' }),
    colliders.add({ x: 47, z: -171, r: 2.2, kind: 'gate', id: 'G3' }),
  ];
  gates.G3 = {
    group: mistPlane,
    cols: g3Cols,
    x: 45,
    z: -171,
    open(instant) {
      for (const c of g3Cols) c.active = false;
      if (instant) {
        mistPlane.visible = false;
      } else {
        animations.push({ t: 0, dur: 1.1, step: (p) => { mistMat.opacity = 0.68 * (1 - p); if (p >= 1) mistPlane.visible = false; } });
      }
    },
  };

  // 6 Hanging Lanterns leading up to the archway
  const lanternCoords = [
    [40, -142],
    [50, -142],
    [40, -153],
    [50, -153],
    [41, -165],
    [49, -165],
  ];
  const lanternGlowMats = [];
  lanternCoords.forEach(([lx, lz], idx) => {
    const g = new THREE.Group();
    const ly = heightAt(lx, lz);
    g.position.set(lx, ly, lz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.0, 6), new THREE.MeshStandardMaterial({ map: bark }));
    pole.position.y = 2.0;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 0.12), new THREE.MeshStandardMaterial({ map: bark }));
    arm.position.set(lx < 45 ? 0.35 : -0.35, 3.85, 0);
    const isLit = store.state.litLanterns.includes(idx);
    const glowMat = new THREE.MeshStandardMaterial({
      color: isLit ? '#ffca66' : '#857d6a',
      emissive: '#ff8e1a',
      emissiveIntensity: isLit ? 1.8 : 0.0,
      roughness: 0.5,
    });
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.68, 6), glowMat);
    bulb.position.set(lx < 45 ? 0.68 : -0.68, 3.3, 0);
    g.add(pole, arm, bulb);
    scene.add(g);
    lanternGlowMats.push(glowMat);
    colliders.add({ x: lx, z: lz, r: 0.55, kind: 'lantern' });

    interactables.push({
      id: `lantern_${idx}`,
      x: lx,
      z: lz,
      radius: 3.8,
      active: () => !store.state.litLanterns.includes(idx),
      getPrompt: () => (store.state.keys.ink ? `Light Lantern (${store.state.litLanterns.length}/6)` : 'Unlit Lantern (Need Lantern Ink)'),
      interact: () => {
        if (!store.state.keys.ink) {
          return { speaker: 'Unlit Lantern', text: "The wick is dry. Barnaby in Outlaw's Hollow trades Lantern Ink for 40 Acorns." };
        }
        store.state.litLanterns.push(idx);
        glowMat.color.set('#ffca66');
        glowMat.emissiveIntensity = 1.8;
        store.save();
        const count = store.state.litLanterns.length;
        if (count >= 6) {
          store.completeGoal('lantern_lightup', { name: 'Lantern-to-Lantern Light-Up', value: 60, isCost: false });
          store.unlockGate('G3');
          return { lantern: count, toast: 'All 6 lanterns glow! Cave mist cleared (+60 Acorns)', sfx: 'unlock' };
        }
        return { lantern: count, toast: `Lantern lit! (${count}/6)` };
      },
    });
  });

  // ===== Walk-Through Giant Hollow Log Entrances framing each region =====
  const innerBarkMat = new THREE.MeshStandardMaterial({ map: bark, color: '#3b2416', side: THREE.BackSide, roughness: 0.98 });
  const endWoodMat = new THREE.MeshStandardMaterial({ color: '#b88b5a', side: THREE.DoubleSide, roughness: 0.92 });
  const logMossMat = new THREE.MeshStandardMaterial({ color: '#4c753a', roughness: 0.95 });
  const logLanternMat = new THREE.MeshStandardMaterial({ color: '#ffd978', emissive: '#ff9d24', emissiveIntensity: 1.5, roughness: 0.4 });

  function makeHollowLogTunnel({ x, z, tx, tz, length = 11, radius = 3.7 }) {
    const g = new THREE.Group();
    const y = heightAt(x, z);
    const yaw = Math.atan2(tx - x, tz - z);
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const cy = radius * 0.72; // embed bottom slightly so interior floor feels flat & walkable
    const outer = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 1.08, length, 14, 1, true),
      new THREE.MeshStandardMaterial({ map: bark, color: '#825134', roughness: 0.96, side: THREE.FrontSide })
    );
    outer.rotation.x = Math.PI / 2;
    outer.position.y = cy;
    outer.castShadow = true;
    outer.receiveShadow = true;

    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(radius - 0.55, radius - 0.52, length + 0.04, 14, 1, true),
      innerBarkMat
    );
    inner.rotation.x = Math.PI / 2;
    inner.position.y = cy;

    const capGeo = new THREE.RingGeometry(radius - 0.55, radius, 14);
    const capF = new THREE.Mesh(capGeo, endWoodMat);
    capF.position.set(0, cy, length / 2);
    const capB = new THREE.Mesh(capGeo, endWoodMat);
    capB.position.set(0, cy, -length / 2);

    g.add(outer, inner, capF, capB);

    // Moss tufts draping along the top outer arch
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9 + (i % 3) * 0.25, 0), logMossMat);
      m.position.set(Math.sin(i * 1.7) * (radius * 0.45), cy + radius * 0.92, -length * 0.38 + (i / 7) * length * 0.76);
      m.scale.set(1.3, 0.55, 1.1);
      g.add(m);
    }

    // Two cozy glowing paper lanterns hung inside the entrance & exit top rims
    for (const lz of [-length * 0.38, length * 0.38]) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.52, 6), logLanternMat);
      l.position.set(0, cy + radius - 1.05, lz);
      g.add(l);
    }

    scene.add(g);

    // Side-wall colliders ONLY — leaving the wide center completely open & walkable!
    const sinY = Math.sin(yaw);
    const cosY = Math.cos(yaw);
    const steps = 4;
    for (let s = 0; s < steps; s++) {
      const along = -length * 0.4 + (s / (steps - 1)) * length * 0.8;
      for (const side of [-1, 1]) {
        const perp = side * (radius - 0.15);
        const wx = x + sinY * along + cosY * perp;
        const wz = z + cosY * along - sinY * perp;
        colliders.add({ x: wx, z: wz, r: 0.85, kind: 'logwall' });
      }
    }
  }

  for (const def of HOLLOW_LOG_ENTRANCES) makeHollowLogTunnel(def);

  // ===== Moonlit Cave (E): Enlarged Walls & Underground Pool =====
  const caveWallMat = new THREE.MeshStandardMaterial({ map: stone, color: '#39464d', roughness: 0.96 });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const cx = 45 + Math.cos(a) * 29;
    const cz = -195 + Math.sin(a) * 29;
    // Leave south entrance open
    if (cz > -172 && Math.abs(cx - 45) < 9.5) continue;
    const w = new THREE.Mesh(new THREE.DodecahedronGeometry(8.2, 0), caveWallMat);
    w.position.set(cx, heightAt(cx, cz) + 5.5, cz);
    w.scale.set(1.25, 1.9, 1.15);
    scene.add(w);
    colliders.add({ x: cx, z: cz, r: 6.4, kind: 'cavewall' });
  }
  // Pool
  const pool = new THREE.Mesh(
    new THREE.CircleGeometry(6.5, 24),
    new THREE.MeshStandardMaterial({ color: '#3ca3b0', emissive: '#1e6e7a', emissiveIntensity: 0.55, roughness: 0.15, metalness: 0.3 })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(45, heightAt(45, -195) + 0.12, -197);
  scene.add(pool);
  const caveLight = new THREE.PointLight('#7ce2ff', 24, 42);
  caveLight.position.set(45, heightAt(45, -195) + 7, -196);
  scene.add(caveLight);

  // ===== Fairy Ring Clearing (F): Enlarged Mushroom Ring + G5 Root Gate =====
  const ringY = heightAt(-120, -140);
  const ringGroup = new THREE.Group();
  ringGroup.position.set(-120, ringY, -140);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.05, 6), new THREE.MeshStandardMaterial({ color: '#f5ead0' }));
    stem.position.set(Math.cos(a) * 12.5, 0.5, Math.sin(a) * 12.5);
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.95, 0.68, 8),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#e36f6f' : '#85dfc5', emissive: i % 2 === 0 ? '#702020' : '#266b5b', emissiveIntensity: 0.58 })
    );
    cap.position.set(Math.cos(a) * 12.5, 1.15, Math.sin(a) * 12.5);
    ringGroup.add(stem, cap);
  }
  scene.add(ringGroup);

  makeSignpost(-114, -146, 'Fairy Ring', '120 + 3M + 3T', 'sign_fairy', {
    prompt: (s) => (s.goals.fairy_ring ? 'Fairy Ring Awakened!' : 'Awaken Fairy Ring (120 Acorns, 3 Moss, 3 Thimbles)'),
    use: () => ({
      goalPrompt: {
        goalId: 'fairy_ring',
        name: 'Fairy Ring Awakening',
        value: 120,
        reqMoss: 3,
        reqThimble: 3,
        text: 'Spend 120 Acorns (with 3 Moonlit Moss-Clumps and 3 Pixie Thimbles collected) to open the root gate to the Ancient Grove?',
      },
    }),
  });

  // G5: Woven Root Gate F -> G (-92, -188)
  const g5Group = new THREE.Group();
  g5Group.position.set(-92, heightAt(-92, -188), -188);
  g5Group.rotation.y = -0.68;
  const rootMat = new THREE.MeshStandardMaterial({ map: bark, color: '#6b4f34', roughness: 0.95 });
  for (let i = 0; i < 9; i++) {
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 7.5, 6), rootMat);
    root.position.set((i - 4) * 0.95, 3.2, (i % 2) * 0.4);
    root.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.18;
    root.castShadow = true;
    g5Group.add(root);
  }
  scene.add(g5Group);
  const g5Cols = [
    colliders.add({ x: -94, z: -186, r: 2.0, kind: 'gate', id: 'G5' }),
    colliders.add({ x: -92, z: -188, r: 2.0, kind: 'gate', id: 'G5' }),
    colliders.add({ x: -90, z: -190, r: 2.0, kind: 'gate', id: 'G5' }),
  ];
  gates.G5 = {
    group: g5Group,
    cols: g5Cols,
    x: -92,
    z: -188,
    open(instant) {
      for (const c of g5Cols) c.active = false;
      if (instant) {
        g5Group.visible = false;
      } else {
        animations.push({ t: 0, dur: 1.2, step: (p) => { g5Group.scale.y = 1 - p; g5Group.position.y -= 0.03; if (p >= 1) g5Group.visible = false; } });
      }
    },
  };

  // ===== Ancient Grove (G): Heart Redwood =====
  const heartGroup = new THREE.Group();
  const hy = heightAt(-40, -250);
  heartGroup.position.set(-40, hy, -250);
  const heartTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 6.8, 84, 12),
    new THREE.MeshStandardMaterial({ map: bark, color: '#9c5f3f', roughness: 0.92 })
  );
  heartTrunk.position.y = 40;
  heartTrunk.castShadow = true;
  const heartGlowMat = new THREE.MeshStandardMaterial({
    color: '#ffe38f',
    emissive: '#f5a93b',
    emissiveIntensity: 0.95,
  });
  const heartCore = new THREE.Mesh(new THREE.OctahedronGeometry(1.35, 0), heartGlowMat);
  heartCore.position.set(0, 3.2, 6.2);
  heartGroup.add(heartTrunk, heartCore);
  scene.add(heartGroup);
  colliders.add({ x: -40, z: -250, r: 6.6, kind: 'heart' });

  // Spiraling fairy motes around Heart Redwood
  const fairyPts = new Float32Array(90 * 3);
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 6;
    fairyPts[i * 3] = Math.cos(a) * (6 + (i % 4) * 1.4);
    fairyPts[i * 3 + 1] = 1.5 + (i / 90) * 16;
    fairyPts[i * 3 + 2] = Math.sin(a) * (6 + (i % 4) * 1.4);
  }
  const fGeo = new THREE.BufferGeometry();
  fGeo.setAttribute('position', new THREE.BufferAttribute(fairyPts, 3));
  const heartFairies = new THREE.Points(
    fGeo,
    new THREE.PointsMaterial({ map: createSparkleTexture(), size: 0.9, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: '#fff0a6' })
  );
  heartFairies.position.set(-40, hy, -250);
  heartFairies.visible = false;
  scene.add(heartFairies);

  makeSignpost(-40, -242, 'Heart Redwood', '250 Acorns', 'sign_grove', {
    prompt: (s) => (s.goals.grove_restoration ? 'The Grove Blooms!' : 'Restore the Grove (250 Acorns)'),
    use: () => ({
      goalPrompt: {
        goalId: 'grove_restoration',
        name: 'Grove Restoration',
        value: 250,
        text: 'Offer 250 Acorn Points at the Heart Redwood to awaken the entire woodland diorama?',
      },
    }),
  });

  // Sync already-unlocked gates on load
  for (const id of Object.keys(gates)) {
    if (store.state.gates[id]) gates[id].open(true);
  }

  return {
    interactables,
    gates,
    heartFairies,
    campUpgradeDecor,
    update(dt, t) {
      flame.scale.set(1, 0.9 + Math.sin(t * 9) * 0.14, 1);
      fireLight.intensity = 11 + Math.sin(t * 7.5) * 2.2;
      heartCore.rotation.y = t * 0.9;
      heartCore.position.y = 3.2 + Math.sin(t * 2) * 0.25;
      heartFairies.rotation.y = t * 0.35;
      mistPlane.position.y = ay + 4.4 + Math.sin(t * 1.1) * 0.25;
      for (let i = animations.length - 1; i >= 0; i--) {
        const a = animations[i];
        a.t += dt;
        const p = Math.min(1, a.t / a.dur);
        a.step(p);
        if (p >= 1) animations.splice(i, 1);
      }
    },
  };
}
