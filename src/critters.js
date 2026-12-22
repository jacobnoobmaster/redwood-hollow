import * as THREE from 'three';
import { createPaperCritterTexture, createSparkleTexture } from './textures.js';
import { heightAt } from './terrain.js';

export function buildCritters(scene) {
  const texButterfly = createPaperCritterTexture('butterfly');
  const texBunny = createPaperCritterTexture('bunny');
  const texBird = createPaperCritterTexture('bird');
  const texSnail = createPaperCritterTexture('snail');
  const critters = [];

  const homes = [
    [0, 0], [-20, -16], [-70, -50], [45, -148], [60, -70], [-120, -140], [-40, -250],
  ];

  // Butterflies
  for (let i = 0; i < 18; i++) {
    const [hx, hz] = homes[i % homes.length];
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.55, 0.55),
      new THREE.MeshBasicMaterial({ map: texButterfly, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })
    );
    scene.add(m);
    critters.push({ kind: 'butterfly', mesh: m, hx, hz, rad: 8 + (i % 5) * 2.5, phase: i * 1.3, spd: 0.6 + (i % 4) * 0.12 });
  }

  // Hopping bunnies
  for (let i = 0; i < 8; i++) {
    const [hx, hz] = homes[i % homes.length];
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.85, 0.85),
      new THREE.MeshBasicMaterial({ map: texBunny, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })
    );
    scene.add(m);
    critters.push({ kind: 'bunny', mesh: m, hx, hz, rad: 6 + (i % 3) * 3, phase: i * 2.1, spd: 0.32 });
  }

  // Flitting birds
  for (let i = 0; i < 10; i++) {
    const [hx, hz] = homes[i % homes.length];
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.75),
      new THREE.MeshBasicMaterial({ map: texBird, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })
    );
    scene.add(m);
    critters.push({ kind: 'bird', mesh: m, hx, hz, rad: 12 + (i % 4) * 3, phase: i * 1.7, spd: 0.48 });
  }

  // Snails
  for (let i = 0; i < 6; i++) {
    const [hx, hz] = homes[i % homes.length];
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.55, 0.55),
      new THREE.MeshBasicMaterial({ map: texSnail, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })
    );
    scene.add(m);
    critters.push({ kind: 'snail', mesh: m, hx, hz, rad: 3.5, phase: i * 0.9, spd: 0.08 });
  }

  // Paper fireflies near Lantern Hollow & Moonlit Cave
  const ffCount = 42;
  const ffPos = new Float32Array(ffCount * 3);
  for (let i = 0; i < ffCount; i++) {
    const inCave = i > 22;
    const cx = 45;
    const cz = inCave ? -195 : -156;
    ffPos[i * 3] = cx + (Math.random() - 0.5) * 28;
    ffPos[i * 3 + 1] = heightAt(cx, cz) + 1.5 + Math.random() * 5.5;
    ffPos[i * 3 + 2] = cz + (Math.random() - 0.5) * 26;
  }
  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
  const fireflies = new THREE.Points(
    ffGeo,
    new THREE.PointsMaterial({ map: createSparkleTexture(), size: 0.58, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: '#ffe57f' })
  );
  scene.add(fireflies);

  let critterSfxTimer = 2.0;
  let fairySfxTimer = 3.5;

  return {
    update(t, camera, dt = 0.016, playerPos = null, audio = null) {
      critterSfxTimer -= dt;
      fairySfxTimer -= dt;

      for (const c of critters) {
        const a = t * c.spd + c.phase;
        const x = c.hx + Math.cos(a) * c.rad;
        const z = c.hz + Math.sin(a * 0.85) * c.rad;
        const gy = heightAt(x, z);
        if (c.kind === 'butterfly') {
          c.mesh.position.set(x, gy + 1.6 + Math.sin(t * 3 + c.phase) * 0.45, z);
          c.mesh.lookAt(camera.position);
          c.mesh.scale.x = 0.45 + Math.abs(Math.sin(t * 12 + c.phase)) * 0.65;
        } else if (c.kind === 'bunny') {
          c.mesh.position.set(x, gy + 0.42 + Math.abs(Math.sin(t * 4.5 + c.phase)) * 0.45, z);
          c.mesh.rotation.set(0, Math.atan2(camera.position.x - x, camera.position.z - z), 0);
        } else if (c.kind === 'bird') {
          c.mesh.position.set(x, gy + 6.5 + Math.sin(t * 2.1 + c.phase) * 1.4, z);
          c.mesh.lookAt(camera.position);
        } else {
          c.mesh.position.set(x, gy + 0.25, z);
          c.mesh.rotation.set(0, Math.atan2(camera.position.x - x, camera.position.z - z), 0);
        }

        if (playerPos && audio && critterSfxTimer <= 0 && (c.kind === 'bunny' || c.kind === 'bird')) {
          const dist = Math.hypot(playerPos.x - x, playerPos.z - z);
          if (dist < 9.5) {
            critterSfxTimer = 4.5 + Math.random() * 5.5;
            if (c.kind === 'bunny') audio.playBunny?.();
            else audio.playCritter?.();
          }
        }
      }

      if (playerPos && audio && fairySfxTimer <= 0) {
        const nearRing = Math.hypot(playerPos.x + 120, playerPos.z + 140) < 16;
        const nearHeart = Math.hypot(playerPos.x + 40, playerPos.z + 250) < 18;
        if (nearRing || nearHeart) {
          fairySfxTimer = 6.5 + Math.random() * 7.0;
          audio.playFairy?.();
        }
      }
      fireflies.position.y = Math.sin(t * 0.9) * 0.35;
    },
  };
}
