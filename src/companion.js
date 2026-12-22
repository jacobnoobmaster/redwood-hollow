import * as THREE from 'three';
import { createPippinModel } from './characters.js';
import { heightAt } from './terrain.js';

export function createCompanion(scene, player, itemsApi, gates, store, audio) {
  const model = createPippinModel();
  const root = model.root;
  root.position.set(player.root.position.x - 1.6, player.root.position.y, player.root.position.z + 1.2);
  scene.add(root);

  let yipCooldown = 0;
  let bubbleTimer = 0;
  const target = new THREE.Vector3();

  return {
    root,
    update(dt, t) {
      yipCooldown = Math.max(0, yipCooldown - dt);
      bubbleTimer = Math.max(0, bubbleTimer - dt);

      const px = player.root.position.x;
      const pz = player.root.position.z;

      // Default offset beside/slightly ahead-left of explorer
      let tx = px - Math.cos(player.root.rotation.y) * 1.65 + Math.sin(player.root.rotation.y) * 0.8;
      let tz = pz + Math.sin(player.root.rotation.y) * 1.65 + Math.cos(player.root.rotation.y) * 0.8;

      // Scamper toward nearest learned uncollected item within 25 units
      const nearestLearned = itemsApi.findNearestVisible(px, pz, 25);
      if (nearestLearned && nearestLearned.dist > 2.2) {
        const pull = Math.min(6.5, nearestLearned.dist * 0.45);
        tx = px + ((nearestLearned.x - px) / nearestLearned.dist) * pull;
        tz = pz + ((nearestLearned.z - pz) / nearestLearned.dist) * pull;
      }

      // Check proximity to acorn for tail wag
      const nearAcorn = itemsApi.findNearestAcorn(px, pz, 8);
      const wagSpeed = nearAcorn ? 18 : 6;
      const wagAmp = nearAcorn ? 0.55 : 0.22;

      // Yip "!" near a gate whose requirement is met
      let yipNow = false;
      if (!store.state.gates.G1 && store.state.keys.shears && Math.hypot(px - 30, pz + 20) < 10) yipNow = true;
      if (!store.state.gates.G4 && store.state.wallet >= 100 && Math.hypot(px + 70, pz + 50) < 10) yipNow = true;
      if (!store.state.gates.G3 && store.state.keys.ink && Math.hypot(px - 45, pz + 155) < 12) yipNow = true;
      if (yipNow && yipCooldown <= 0) {
        yipCooldown = 14;
        bubbleTimer = 2.6;
        audio?.playYip?.();
      }
      model.parts.bubble.visible = bubbleTimer > 0 || (nearAcorn && nearAcorn.dist < 3.5);

      // Spring-lerp position
      target.set(tx, heightAt(tx, tz), tz);
      const distToTarget = Math.hypot(target.x - root.position.x, target.z - root.position.z);
      root.position.x += (target.x - root.position.x) * Math.min(1, dt * 4.2);
      root.position.z += (target.z - root.position.z) * Math.min(1, dt * 4.2);
      const gy = heightAt(root.position.x, root.position.z);
      root.position.y += (gy - root.position.y) * Math.min(1, dt * 8);

      if (distToTarget > 0.25) {
        const face = Math.atan2(target.x - root.position.x, target.z - root.position.z);
        let diff = face - root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        root.rotation.y += diff * Math.min(1, dt * 8);
      }

      // Animate legs, tail wag, scarf flutter
      model.parts.tailPivot.rotation.y = Math.sin(t * wagSpeed) * wagAmp;
      model.parts.scarfTail.rotation.y = 0.4 + Math.sin(t * 5.2) * 0.22;
      const run = distToTarget > 0.6;
      model.parts.legs.forEach((leg, i) => {
        leg.rotation.x = run ? Math.sin(t * 14 + (i % 2) * Math.PI) * 0.55 : 0;
      });
      model.parts.body.position.y = run ? Math.abs(Math.sin(t * 14)) * 0.1 : Math.sin(t * 2.5) * 0.02;
    },
  };
}
