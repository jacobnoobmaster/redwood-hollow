import * as THREE from 'three';
import { ITEM_DEFS } from './data.js';
import { createThimbleTexture, createSparkleTexture } from './textures.js';
import { heightAt } from './terrain.js';

const RARITY_GLOW = {
  acorn:    { color: '#f2c14e', scale: 1.35 },
  feather:  { color: '#ff6b57', scale: 1.50 },
  pinecone: { color: '#ff9d42', scale: 1.65 },
  thimble:  { color: '#c8b6ff', scale: 1.85 },
  moss:     { color: '#5cf2d6', scale: 1.95 },
  compass:  { color: '#ffe45c', scale: 2.25 },
};

function randFactory(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeItemMesh(type, thimbleTex) {
  const g = new THREE.Group();
  if (type === 'acorn') {
    const nut = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 8),
      new THREE.MeshStandardMaterial({ color: '#d4943f', emissive: '#6e4010', emissiveIntensity: 0.45, roughness: 0.45 })
    );
    nut.scale.set(0.95, 1.15, 0.95);
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshStandardMaterial({ color: '#6b3e20', roughness: 0.95 })
    );
    cap.position.y = 0.08;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.04, 0.18, 5),
      new THREE.MeshStandardMaterial({ color: '#4d2b15' })
    );
    stem.position.y = 0.4;
    g.add(nut, cap, stem);
  } else if (type === 'feather') {
    const blade = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.72),
      new THREE.MeshStandardMaterial({ color: '#cf4838', emissive: '#591610', emissiveIntensity: 0.45, side: THREE.DoubleSide, roughness: 0.8 })
    );
    blade.rotation.z = 0.35;
    const quill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.025, 0.82, 5),
      new THREE.MeshStandardMaterial({ color: '#fff3d6' })
    );
    quill.rotation.z = 0.35;
    g.add(blade, quill);
  } else if (type === 'pinecone') {
    const mat = new THREE.MeshStandardMaterial({ color: '#9c6638', emissive: '#543012', emissiveIntensity: 0.5, roughness: 0.85 });
    for (let i = 0; i < 3; i++) {
      const tier = new THREE.Mesh(new THREE.ConeGeometry(0.28 - i * 0.05, 0.3, 6), mat);
      tier.position.y = -0.15 + i * 0.18;
      g.add(tier);
    }
  } else if (type === 'thimble') {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.27, 0.42, 10),
      new THREE.MeshStandardMaterial({ map: thimbleTex, color: '#e5ecf2', emissive: '#6e8399', emissiveIntensity: 0.65, metalness: 0.8, roughness: 0.25 })
    );
    g.add(m);
  } else if (type === 'moss') {
    const mat = new THREE.MeshStandardMaterial({ color: '#78f0d0', emissive: '#3ad4b4', emissiveIntensity: 1.25, roughness: 0.8 });
    const a = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mat);
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), mat);
    b.position.set(0.2, -0.06, 0.12);
    const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), mat);
    c.position.set(-0.18, -0.05, -0.1);
    g.add(a, b, c);
  } else {
    // compass charm
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.12, 14),
      new THREE.MeshStandardMaterial({ color: '#f0c048', emissive: '#8c6112', emissiveIntensity: 0.9, metalness: 0.85, roughness: 0.2 })
    );
    ring.rotation.x = Math.PI / 2;
    const face = new THREE.Mesh(
      new THREE.CircleGeometry(0.26, 12),
      new THREE.MeshStandardMaterial({ color: '#fff5d8', roughness: 0.4 })
    );
    face.position.z = 0.07;
    const needle = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.3, 4),
      new THREE.MeshStandardMaterial({ color: '#c83f2e' })
    );
    needle.position.set(0, 0.04, 0.09);
    g.add(ring, face, needle);
  }
  return g;
}

export function buildItems(scene, store, audio) {
  const rand = randFactory(909);
  const thimbleTex = createThimbleTexture();
  const sparkleTex = createSparkleTexture();
  const defMap = Object.fromEntries(ITEM_DEFS.map((d) => [d.id, d]));
  const items = [];
  let seq = 0;

  function addItem(type, x, z, opts = {}) {
    const id = `${type}_${seq++}`;
    const def = defMap[type];
    const y = heightAt(x, z) + (opts.yOff ?? 0.85);
    const mesh = makeItemMesh(type, thimbleTex);
    mesh.position.set(x, y, z);

    // Distance-scaled rarity glow halo sprite
    const glowInfo = RARITY_GLOW[type] || { color: '#ffe4a0', scale: 1.4 };
    const glowMat = new THREE.SpriteMaterial({
      map: sparkleTex,
      color: glowInfo.color,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glowSprite = new THREE.Sprite(glowMat);
    glowSprite.scale.setScalar(glowInfo.scale);
    mesh.add(glowSprite);

    const collected = store.state.collectedIds.includes(id);
    const visible = !collected && (def.alwaysVisible || store.state.learned[type]) && !opts.bonusLocked;
    mesh.visible = visible;
    scene.add(mesh);
    items.push({
      id,
      type,
      def,
      x,
      z,
      baseY: y,
      mesh,
      glowSprite,
      glowMat,
      glowBaseScale: glowInfo.scale,
      collected,
      bonusLocked: !!opts.bonusLocked,
      phase: rand() * Math.PI * 2,
      chimeTimer: 0,
    });
  }

  // 40 Dewdrop Acorns scattered across trails & clearings
  const acornClusters = [
    [0, 0, 12, 8],
    [-40, -30, 14, 6],
    [-70, -50, 15, 7],
    [52, -56, 16, 6],
    [45, -148, 16, 6],
    [-120, -140, 16, 7],
  ];
  let acornCount = 0;
  for (const [cx, cz, rad, n] of acornClusters) {
    for (let i = 0; i < n && acornCount < 40; i++) {
      const a = (i / n) * Math.PI * 2 + rand() * 0.5;
      const d = 3 + rand() * rad;
      addItem('acorn', cx + Math.cos(a) * d, cz + Math.sin(a) * d);
      acornCount++;
    }
  }

  // 12 Outlaw's Feathers
  const featherSpots = [
    [-12, -10], [-28, -22], [-52, -38], [-62, -58], [-80, -44], [-76, -62],
    [12, -8], [38, -32], [62, -70], [40, -138], [-108, -128], [-128, -148],
  ];
  featherSpots.forEach(([x, z]) => addItem('feather', x, z));

  // 10 Echoing Pine-Cones (hidden until learned from Dew-Song Bard)
  const coneSpots = [
    [-8, 6], [-24, -14], [-60, -40], [-78, -56], [48, -42],
    [76, -92], [54, -144], [-114, -130], [-124, -152], [-48, -238],
  ];
  coneSpots.forEach(([x, z]) => addItem('pinecone', x, z));

  // 6 Pixie Thimbles (hidden until learned from Star-Dust Dryad)
  const thimbleSpots = [
    [-112, -136], [-128, -142], [-120, -154], [-106, -158], [-68, -62], [38, -158],
  ];
  thimbleSpots.forEach(([x, z]) => addItem('thimble', x, z));

  // 8 Moonlit Moss-Clumps (5 in cave, 3 in forest; hidden until learned from Reed-Pipe Watcher)
  const mossSpots = [
    [36, -190], [54, -190], [45, -206], [34, -202], [56, -200],
    [-116, -148], [-126, -132], [-56, -242],
  ];
  mossSpots.forEach(([x, z]) => addItem('moss', x, z));

  // Bonus riddle moss-clump in cave (unlocked by Briar-Mask riddle)
  addItem('moss', 45, -192, { bonusLocked: !store.state.flags.riddleSolved });

  // 1 Lost Compass Charm inside the hollow log on Whispering Trail
  addItem('compass', 74, -80, { yOff: 1.05 });

  function refreshVisibility() {
    for (const it of items) {
      if (it.collected) {
        it.mesh.visible = false;
        continue;
      }
      it.mesh.visible = (it.def.alwaysVisible || store.state.learned[it.type]) && !it.bonusLocked;
    }
  }

  return {
    items,
    refreshVisibility,
    revealBonusMoss() {
      for (const it of items) {
        if (it.bonusLocked) {
          it.bonusLocked = false;
          it.mesh.visible = true;
        }
      }
    },
    getCompassDots() {
      if (!store.state.keys.compass) return [];
      return items
        .filter((it) => !it.collected && it.mesh.visible)
        .map((it) => ({ x: it.x, z: it.z, color: it.def.color }));
    },
    findNearestVisible(x, z, maxDist) {
      let best = null;
      for (const it of items) {
        if (it.collected || !it.mesh.visible) continue;
        const d = Math.hypot(it.x - x, it.z - z);
        if (d < maxDist && (!best || d < best.dist)) best = { x: it.x, z: it.z, dist: d, it };
      }
      return best;
    },
    findNearestAcorn(x, z, maxDist) {
      let best = null;
      for (const it of items) {
        if (it.collected || it.type !== 'acorn') continue;
        const d = Math.hypot(it.x - x, it.z - z);
        if (d < maxDist && (!best || d < best.dist)) best = { x: it.x, z: it.z, dist: d };
      }
      return best;
    },
    update(dt, t, playerPos) {
      for (const it of items) {
        if (it.collected || !it.mesh.visible) continue;
        it.mesh.rotation.y = t * 1.4 + it.phase;
        it.mesh.position.y = it.baseY + Math.sin(t * 2.5 + it.phase) * 0.16;

        const d = Math.hypot(it.x - playerPos.x, it.z - playerPos.z);

        // Scale & brighten rarity glow halo as player moves farther away
        const farFactor = Math.max(0, Math.min(1, (d - 3.5) / 14));
        const distFade = d > 65 ? Math.max(0.2, 1 - (d - 65) / 55) : 1;
        const pulse = 0.9 + Math.sin(t * 3.0 + it.phase) * 0.12;
        it.glowSprite.scale.setScalar(it.glowBaseScale * (0.45 + farFactor * 1.35) * pulse);
        it.glowMat.opacity = (0.18 + farFactor * 0.72) * distFade;

        if (it.type === 'pinecone' && d < 6.5) {
          it.chimeTimer -= dt;
          if (it.chimeTimer <= 0) {
            it.chimeTimer = 2.6;
            audio?.playPickup?.(120);
          }
        }
        if (d < (it.type === 'compass' ? 2.2 : 1.45)) {
          it.collected = true;
          it.mesh.visible = false;
          store.collectItem(it.id, it.type, it.def.value);
          audio?.playPickup?.(it.def.value);
        }
      }
    },
  };
}
