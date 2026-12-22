import * as THREE from 'three';
import { REGIONS, RIVERS, HOLLOW_LOG_ENTRANCES } from './data.js';
import {
  createBarkTexture,
  createLeafClusterTexture,
  createFernTexture,
  createSparkleTexture,
  createStoneTexture,
  createMushroomCapTexture,
} from './textures.js';
import { heightAt, distToAnyPath, distToAnyRiver, distToNearestRegion } from './terrain.js';

function randFactory(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildForest(scene, colliders) {
  const rand = randFactory(777);
  const barkTex = createBarkTexture();
  const leafTex = createLeafClusterTexture();
  const fernTex = createFernTexture();

  const trunkPositions = [];
  const elderPositions = [];
  const isNearHollowLog = (x, z, pad = 9.5) =>
    HOLLOW_LOG_ENTRANCES.some((l) => Math.hypot(x - l.x, z - l.z) < pad);

  const canPlaceTree = (x, z, clearPad = 2, pathPad = 6.2) => {
    if (distToAnyPath(x, z) < pathPad) return false;
    const nr = distToNearestRegion(x, z);
    if (nr.edge < clearPad) return false;
    const rv = distToAnyRiver(x, z);
    if (rv.dist < rv.halfWidth + 3.4) return false; // keep trunks out of rivers
    if (Math.hypot(x - 45, z + 195) < 33) return false; // enlarged cave footprint
    if (isNearHollowLog(x, z, 9.8)) return false;
    return true;
  };

  const tryAddTree = (x, z, isElder = false) => {
    if (!canPlaceTree(x, z, isElder ? 3.5 : 2, isElder ? 7.5 : 6.2)) return false;
    if (isElder) {
      const r = 3.8 + rand() * 2.6;
      const h = 82 + rand() * 42;
      elderPositions.push({ x, z, r, h, y: heightAt(x, z) - 1.2 });
      colliders.add({ x, z, r: r * 0.92, kind: 'tree' });
    } else {
      const r = 1.4 + rand() * 1.8;
      const h = 48 + rand() * 36;
      trunkPositions.push({ x, z, r, h, y: heightAt(x, z) - 0.8 });
      colliders.add({ x, z, r: r * 0.92, kind: 'tree' });
    }
    return true;
  };

  // Sentinel Colossal Elder Redwoods ringing each key clearing (grand natural framing)
  for (const reg of REGIONS) {
    if (reg.id === 'E') continue; // Cave has rock walls
    const count = reg.id === 'G' ? 14 : 9;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rand() * 0.25;
      const dist = reg.r + 5 + rand() * 7;
      const x = reg.x + Math.cos(a) * dist;
      const z = reg.z + Math.sin(a) * dist;
      if (distToAnyPath(x, z) < 9.5 || isNearHollowLog(x, z, 11.5)) continue;
      if (Math.hypot(x - 45, z + 195) < 34) continue;
      const r = 3.9 + rand() * 2.3;
      const h = 86 + rand() * 38;
      elderPositions.push({ x, z, r, h, y: heightAt(x, z) - 1.2 });
      colliders.add({ x, z, r: r * 0.9, kind: 'tree' });
    }
  }

  // Endless deep forest stretching far into fog (no invisible boundary ring!)
  for (let i = 0; i < 2400 && trunkPositions.length < 720; i++) {
    const x = (rand() - 0.5) * 630;
    const z = -430 + rand() * 610;
    tryAddTree(x, z, false);
  }
  for (let i = 0; i < 650 && elderPositions.length < 165; i++) {
    const x = (rand() - 0.5) * 610;
    const z = -420 + rand() * 590;
    tryAddTree(x, z, true);
  }

  // Standard tall redwoods
  const trunkGeo = new THREE.CylinderGeometry(0.48, 1.08, 1, 9);
  trunkGeo.translate(0, 0.5, 0);
  const trunkMat = new THREE.MeshStandardMaterial({
    map: barkTex,
    roughness: 0.95,
    color: '#9b6b4a',
  });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, trunkPositions.length);
  trunks.castShadow = true;
  trunks.receiveShadow = true;

  const dummy = new THREE.Object3D();
  trunkPositions.forEach((t, i) => {
    dummy.position.set(t.x, t.y, t.z);
    dummy.rotation.set((rand() - 0.5) * 0.03, rand() * Math.PI * 2, (rand() - 0.5) * 0.03);
    dummy.scale.set(t.r, t.h, t.r);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
  });
  trunks.instanceMatrix.needsUpdate = true;
  scene.add(trunks);

  // Colossal buttressed Elder Redwoods
  const elderGeo = new THREE.CylinderGeometry(0.42, 1.22, 1, 10);
  elderGeo.translate(0, 0.5, 0);
  const elderMat = new THREE.MeshStandardMaterial({
    map: barkTex,
    roughness: 0.96,
    color: '#825236',
  });
  const elders = new THREE.InstancedMesh(elderGeo, elderMat, elderPositions.length);
  elders.castShadow = true;
  elders.receiveShadow = true;
  elderPositions.forEach((t, i) => {
    dummy.position.set(t.x, t.y, t.z);
    dummy.rotation.set((rand() - 0.5) * 0.025, rand() * Math.PI * 2, (rand() - 0.5) * 0.025);
    dummy.scale.set(t.r, t.h, t.r);
    dummy.updateMatrix();
    elders.setMatrixAt(i, dummy.matrix);
  });
  elders.instanceMatrix.needsUpdate = true;
  scene.add(elders);

  // Handcrafted faceted cardboard/stone mountain ridges & cliffs framing key scenic areas
  const stoneTex = createStoneTexture();
  const ridgeStoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: '#6b6d66', roughness: 0.96 });
  const ridgeMossMat = new THREE.MeshStandardMaterial({ color: '#455c3c', roughness: 0.97 });
  const addRidgePeak = (x, z, r, h, mossy = false) => {
    const peak = new THREE.Mesh(
      new THREE.ConeGeometry(r, h, 7),
      mossy ? ridgeMossMat : ridgeStoneMat
    );
    peak.position.set(x, heightAt(x, z) + h * 0.44 - 2, z);
    peak.rotation.y = rand() * Math.PI;
    peak.castShadow = true;
    peak.receiveShadow = true;
    scene.add(peak);
  };
  // Backdrop massif cradling Lantern Hollow & Moonlit Cave
  [[10, -210, 22, 38], [26, -228, 26, 48], [48, -236, 30, 56], [70, -226, 25, 44], [84, -206, 22, 36]]
    .forEach(([x, z, r, h], i) => addRidgePeak(x, z, r, h, i % 2 === 1));
  // Western ravine & Fairy Ring escarpment
  [[-166, -98, 24, 34], [-170, -124, 28, 42], [-168, -152, 26, 46], [-162, -180, 24, 38]]
    .forEach(([x, z, r, h], i) => addRidgePeak(x, z, r, h, i % 2 === 0));
  // Towering Ancient Grove northern mountain range
  [[-126, -304, 34, 52], [-90, -320, 40, 64], [-48, -330, 44, 68], [-8, -322, 38, 58], [28, -310, 34, 48], [58, -298, 28, 40]]
    .forEach(([x, z, r, h], i) => addRidgePeak(x, z, r, h, i % 2 === 1));
  // Eastern horizon ridges
  [[136, -48, 24, 34], [146, -80, 28, 42], [142, -116, 26, 38]]
    .forEach(([x, z, r, h]) => addRidgePeak(x, z, r, h, true));

  // ===== Giant Mushroom Obstacle Trees (3 storybook spotted varieties) =====
  const mushStemMat = new THREE.MeshStandardMaterial({ color: '#efe3c6', roughness: 0.92 });
  const mushGillMat = new THREE.MeshStandardMaterial({ color: '#d8c39b', roughness: 0.95, side: THREE.DoubleSide });
  const mushCapMats = [
    new THREE.MeshStandardMaterial({ map: createMushroomCapTexture('#c64434', '#fff3d6'), roughness: 0.78 }), // Crimson Toadstool
    new THREE.MeshStandardMaterial({ map: createMushroomCapTexture('#d68c32', '#fff1cc'), roughness: 0.80 }), // Golden Ochre
    new THREE.MeshStandardMaterial({ map: createMushroomCapTexture('#3aa696', '#e6fff7'), emissive: '#174f48', emissiveIntensity: 0.25, roughness: 0.75 }), // Fairy Teal
  ];
  const gStemGeo = new THREE.CylinderGeometry(0.65, 1.25, 1, 9);
  gStemGeo.translate(0, 0.5, 0);
  const gCapGeo = new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const gGillGeo = new THREE.CircleGeometry(0.95, 12);
  gGillGeo.rotateX(Math.PI / 2);

  function addGiantMushroom(x, z, variety) {
    const stemR = 1.05 + rand() * 0.85;
    const stemH = 7.5 + rand() * 8.0;
    const capR = 3.4 + rand() * 2.8;
    const capH = 2.2 + rand() * 1.8;
    const mg = new THREE.Group();
    mg.position.set(x, heightAt(x, z) - 0.3, z);
    const stem = new THREE.Mesh(gStemGeo, mushStemMat);
    stem.scale.set(stemR, stemH, stemR);
    stem.castShadow = true;
    stem.receiveShadow = true;
    const cap = new THREE.Mesh(gCapGeo, mushCapMats[variety % 3]);
    cap.position.y = stemH - 0.5;
    cap.scale.set(capR, capH, capR);
    cap.castShadow = true;
    cap.receiveShadow = true;
    const gill = new THREE.Mesh(gGillGeo, mushGillMat);
    gill.position.y = stemH - 0.48;
    gill.scale.setScalar(capR);
    mg.rotation.set((rand() - 0.5) * 0.08, rand() * Math.PI * 2, (rand() - 0.5) * 0.08);
    mg.add(stem, cap, gill);
    scene.add(mg);
    colliders.add({ x, z, r: stemR * 1.05, kind: 'tree' });
  }

  let giantMushPlaced = 0;
  for (let i = 0; i < 600 && giantMushPlaced < 58; i++) {
    const x = (rand() - 0.5) * 320;
    const z = -290 + rand() * 340;
    if (!canPlaceTree(x, z, 2.5, 6.2)) continue;
    // Prefer Fairy Teal near Fairy Ring / Lantern Hollow / rivers
    const nearFairy = Math.hypot(x + 120, z + 140) < 75;
    const nearRiver = distToAnyRiver(x, z).dist < 18;
    const variety = nearFairy || nearRiver ? (rand() < 0.65 ? 2 : Math.floor(rand() * 3)) : Math.floor(rand() * 3);
    addGiantMushroom(x, z, variety);
    giantMushPlaced++;
  }

  // Handcrafted boulders & paper reeds lining riverbanks
  const bankRockMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: '#828279', roughness: 0.94 });
  const reedMat = new THREE.MeshStandardMaterial({ color: '#4f7f42', roughness: 0.9 });
  const bankRockGeo = new THREE.DodecahedronGeometry(1, 0);
  const reedGeo = new THREE.CylinderGeometry(0.05, 0.08, 1.8, 5);
  reedGeo.translate(0, 0.9, 0);
  for (const r of RIVERS) {
    const pts = r.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      const dx = bx - ax;
      const dz = bz - az;
      const len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len;
      const nz = dx / len;
      const count = Math.max(2, Math.floor(len / 9));
      for (let k = 0; k < count; k++) {
        const t = (k + rand() * 0.6) / count;
        const side = rand() > 0.5 ? 1 : -1;
        const off = r.halfWidth + 1.2 + rand() * 2.2;
        const px = ax + dx * t + nx * side * off;
        const pz = az + dz * t + nz * side * off;
        if (distToAnyPath(px, pz) < 4.5) continue;
        const py = heightAt(px, pz);
        if (rand() < 0.55) {
          const rock = new THREE.Mesh(bankRockGeo, bankRockMat);
          const s = 0.65 + rand() * 0.85;
          rock.position.set(px, py + s * 0.2, pz);
          rock.scale.set(s * 1.3, s * 0.7, s);
          rock.rotation.set(rand(), rand(), rand());
          rock.receiveShadow = true;
          scene.add(rock);
        } else {
          for (let j = 0; j < 3; j++) {
            const reed = new THREE.Mesh(reedGeo, reedMat);
            reed.position.set(px + (rand() - 0.5) * 0.9, py, pz + (rand() - 0.5) * 0.9);
            reed.rotation.z = (rand() - 0.5) * 0.2;
            reed.scale.y = 0.7 + rand() * 0.7;
            scene.add(reed);
          }
        }
      }
    }
  }

  // Paper-cut canopy planes (proportionally larger crowns for Elder Redwoods)
  const canopyCount = trunkPositions.length + elderPositions.length * 2;
  const canopyGeo = new THREE.PlaneGeometry(16, 16);
  canopyGeo.rotateX(-Math.PI / 2);
  const canopyMat = new THREE.MeshStandardMaterial({
    map: leafTex,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.88,
  });
  const canopy = new THREE.InstancedMesh(canopyGeo, canopyMat, canopyCount);
  canopy.castShadow = true;
  let cIdx = 0;
  for (const t of trunkPositions) {
    dummy.position.set(t.x + (rand() - 0.5) * 4, t.y + t.h * 0.55 + rand() * 8, t.z + (rand() - 0.5) * 4);
    dummy.rotation.set((rand() - 0.5) * 0.25, rand() * Math.PI * 2, (rand() - 0.5) * 0.25);
    const s = 0.95 + rand() * 0.75;
    dummy.scale.set(s, 1, s);
    dummy.updateMatrix();
    canopy.setMatrixAt(cIdx++, dummy.matrix);
  }
  for (const t of elderPositions) {
    for (let k = 0; k < 2; k++) {
      dummy.position.set(
        t.x + (rand() - 0.5) * 6,
        t.y + 28 + k * 14 + rand() * 8,
        t.z + (rand() - 0.5) * 6
      );
      dummy.rotation.set((rand() - 0.5) * 0.25, rand() * Math.PI * 2, (rand() - 0.5) * 0.25);
      const s = 1.65 + rand() * 0.95;
      dummy.scale.set(s, 1, s);
      dummy.updateMatrix();
      canopy.setMatrixAt(cIdx++, dummy.matrix);
    }
  }
  canopy.instanceMatrix.needsUpdate = true;
  scene.add(canopy);

  // Understory paper ferns (crossed planes)
  const fernPositions = [];
  for (let i = 0; i < 650; i++) {
    const x = (rand() - 0.5) * 320;
    const z = -275 + rand() * 310;
    if (distToAnyPath(x, z) < 3.4) continue;
    if (Math.hypot(x - 45, z + 195) < 20) continue;
    fernPositions.push({ x, z, y: heightAt(x, z), s: 0.8 + rand() * 0.9, r: rand() * Math.PI });
  }
  const fernGeo = new THREE.PlaneGeometry(2.2, 1.8);
  fernGeo.translate(0, 0.85, 0);
  const fernMat = new THREE.MeshStandardMaterial({
    map: fernTex,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.9,
  });
  const ferns = new THREE.InstancedMesh(fernGeo, fernMat, fernPositions.length * 2);
  let fIdx = 0;
  fernPositions.forEach((f) => {
    for (let k = 0; k < 2; k++) {
      dummy.position.set(f.x, f.y, f.z);
      dummy.rotation.set(0, f.r + k * (Math.PI / 2), 0);
      dummy.scale.set(f.s, f.s, f.s);
      dummy.updateMatrix();
      ferns.setMatrixAt(fIdx++, dummy.matrix);
    }
  });
  ferns.instanceMatrix.needsUpdate = true;
  scene.add(ferns);

  // Decorative paper-cap mushrooms
  const mushCount = 110;
  const stemGeo = new THREE.CylinderGeometry(0.08, 0.12, 0.45, 6);
  stemGeo.translate(0, 0.22, 0);
  const capGeo = new THREE.ConeGeometry(0.38, 0.28, 7);
  capGeo.translate(0, 0.5, 0);
  const stems = new THREE.InstancedMesh(stemGeo, new THREE.MeshStandardMaterial({ color: '#efe5c8', roughness: 0.9 }), mushCount);
  const caps = new THREE.InstancedMesh(capGeo, new THREE.MeshStandardMaterial({ color: '#c4513d', roughness: 0.8 }), mushCount);
  for (let i = 0; i < mushCount; i++) {
    const x = (rand() - 0.5) * 280;
    const z = -270 + rand() * 300;
    const y = heightAt(x, z);
    const s = 0.7 + rand() * 0.9;
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    stems.setMatrixAt(i, dummy.matrix);
    caps.setMatrixAt(i, dummy.matrix);
  }
  stems.instanceMatrix.needsUpdate = true;
  caps.instanceMatrix.needsUpdate = true;
  scene.add(stems, caps);

  // Rocks
  const rockCount = 90;
  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: '#78776e', roughness: 0.96 });
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  rocks.castShadow = true;
  rocks.receiveShadow = true;
  for (let i = 0; i < rockCount; i++) {
    const x = (rand() - 0.5) * 300;
    const z = -270 + rand() * 300;
    if (distToAnyPath(x, z) < 4.5) {
      dummy.scale.set(0, 0, 0);
    } else {
      const s = 0.5 + rand() * 1.1;
      dummy.position.set(x, heightAt(x, z) + s * 0.2, z);
      dummy.rotation.set(rand(), rand(), rand());
      dummy.scale.set(s * 1.2, s * 0.75, s);
    }
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.instanceMatrix.needsUpdate = true;
  scene.add(rocks);

  // Golden-hour swaying god rays
  const rays = [];
  const rayGeo = new THREE.ConeGeometry(7, 42, 12, 1, true);
  const rayMat = new THREE.MeshBasicMaterial({
    color: '#ffe4a3',
    transparent: true,
    opacity: 0.055,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const raySpots = [
    [0, 0],
    [-70, -50],
    [45, -146],
    [-120, -140],
    [-40, -250],
    [58, -68],
    [16, -24],
    [-35, -35],
  ];
  for (const [rx, rz] of raySpots) {
    const m = new THREE.Mesh(rayGeo, rayMat);
    m.position.set(rx, heightAt(rx, rz) + 18, rz);
    m.rotation.z = 0.22;
    m.rotation.x = 0.1;
    scene.add(m);
    rays.push({ mesh: m, baseRot: 0.22, phase: rand() * Math.PI * 2 });
  }

  // Drifting golden dust & pollen motes around the player
  const moteCount = 1400;
  const motePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = (rand() - 0.5) * 90;
    motePositions[i * 3 + 1] = rand() * 18;
    motePositions[i * 3 + 2] = (rand() - 0.5) * 90;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    map: createSparkleTexture(),
    size: 0.42,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    color: '#ffe79e',
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  // Gradient sky dome
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 4;
  skyCanvas.height = 256;
  const sctx = skyCanvas.getContext('2d');
  const g = sctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#6c959b');
  g.addColorStop(0.45, '#d5c79e');
  g.addColorStop(0.75, '#f0d494');
  g.addColorStop(1, '#586942');
  sctx.fillStyle = g;
  sctx.fillRect(0, 0, 4, 256);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(480, 16, 12),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
  );
  sky.position.set(0, 0, -125);
  scene.add(sky);

  // Subtle restoration blossoms (hidden until grove restoration)
  const blossomGroup = new THREE.Group();
  blossomGroup.visible = false;
  const blossomGeo = new THREE.CircleGeometry(0.48, 6);
  const blossomColors = ['#ffd966', '#ff9e9e', '#fff3d1', '#9fe0c9'];
  for (let i = 0; i < 4; i++) {
    const bMat = new THREE.MeshBasicMaterial({ color: blossomColors[i], side: THREE.DoubleSide });
    const inst = new THREE.InstancedMesh(blossomGeo, bMat, 55);
    for (let j = 0; j < 55; j++) {
      const x = (rand() - 0.5) * 260;
      const z = -275 + rand() * 300;
      dummy.position.set(x, heightAt(x, z) + 0.18 + rand() * 0.6, z);
      dummy.rotation.set(-Math.PI / 2 + (rand() - 0.5) * 0.4, rand() * Math.PI, 0);
      const s = 0.7 + rand() * 0.9;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      inst.setMatrixAt(j, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    blossomGroup.add(inst);
  }
  scene.add(blossomGroup);

  return {
    trunks,
    canopy,
    ferns,
    blossomGroup,
    motes,
    update(t, playerPos, lowQuality) {
      motes.position.set(playerPos.x, 0, playerPos.z);
      motes.rotation.y = t * 0.018;
      motes.position.y = Math.sin(t * 0.4) * 0.5;
      for (const r of rays) {
        r.mesh.rotation.z = r.baseRot + Math.sin(t * 0.35 + r.phase) * 0.04;
      }
      ferns.visible = true;
      canopy.castShadow = !lowQuality;
    },
  };
}
