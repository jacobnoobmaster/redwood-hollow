import * as THREE from 'three';
import { createExplorerModel } from './characters.js';
import { heightAt, getSurfaceAt } from './terrain.js';

export function createPlayer(scene, camera, colliders, store, { onPointerUnlock } = {}) {
  const model = createExplorerModel();
  const root = model.root;
  const start = store.state.playerPos || { x: 0, z: 10 };
  root.position.set(start.x, heightAt(start.x, start.z), start.z);
  root.rotation.y = Math.PI; // face north (-z)
  scene.add(root);

  const keys = new Set();
  let yaw = 0; // camera orbit angle: 0 looks north (-z) from south (+z)
  let pitch = 0.28;
  let camDist = 6.2;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  let vy = 0;
  let grounded = true;
  let walkCycle = 0;
  let stepTimer = 0;
  let inputLocked = false;
  const speed = 7.4;
  const runMult = 1.55;

  const canvasEl = document.getElementById('game-canvas');
  let hadPointerLock = false;

  const isAutoLock = () => !!store.state.flags.autoMouseLock;

  const requestLockIfEnabled = () => {
    if (!isAutoLock() || inputLocked) return;
    if (document.pointerLockElement !== canvasEl && canvasEl?.requestPointerLock) {
      try {
        const p = canvasEl.requestPointerLock();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch {
        // ignore pointer lock rejections
      }
    }
  };

  const exitLockIfActive = () => {
    if (document.pointerLockElement === canvasEl && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch { /* ignore */ }
    }
  };

  const onPointerLockChange = () => {
    const locked = document.pointerLockElement === canvasEl;
    if (hadPointerLock && !locked && isAutoLock() && !inputLocked) {
      onPointerUnlock?.();
    }
    hadPointerLock = locked;
  };

  const onKeyDown = (e) => {
    keys.add(e.code);
  };
  const onKeyUp = (e) => {
    keys.delete(e.code);
  };
  const onPointerDown = (e) => {
    if (e.target.id !== 'game-canvas') return;
    if (isAutoLock()) {
      requestLockIfEnabled();
      return;
    }
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const onPointerMove = (e) => {
    if (inputLocked) return;
    if (isAutoLock() && document.pointerLockElement === canvasEl) {
      yaw -= (e.movementX || 0) * 0.0038;
      pitch = Math.max(0.08, Math.min(0.75, pitch + (e.movementY || 0) * 0.0028));
      return;
    }
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    yaw -= dx * 0.0065;
    pitch = Math.max(0.08, Math.min(0.75, pitch + dy * 0.0045));
  };
  const onPointerUp = () => {
    dragging = false;
  };
  const onWheel = (e) => {
    if (e.target.id !== 'game-canvas') return;
    camDist = Math.max(4.0, Math.min(12.5, camDist + e.deltaY * 0.005));
  };

  document.addEventListener('pointerlockchange', onPointerLockChange);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('mousemove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('wheel', onWheel, { passive: true });

  const camTarget = new THREE.Vector3();
  const desiredCamPos = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();

  return {
    root,
    requestLockIfEnabled,
    exitLockIfActive,
    setInputLocked(v) {
      inputLocked = v;
      if (v) {
        keys.clear();
        dragging = false;
        exitLockIfActive();
      }
    },
    getYaw() {
      return yaw;
    },
    teleport(x, z) {
      const y = heightAt(x, z);
      root.position.set(x, y, z);
      vy = 0;
      grounded = true;
      store.state.playerPos = { x, z };
    },
    update(dt, t, onStep) {
      let ix = 0;
      let iz = 0;
      if (!inputLocked) {
        if (keys.has('KeyW') || keys.has('ArrowUp')) iz -= 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) iz += 1;
        if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
      }

      const moving = ix !== 0 || iz !== 0;
      const running = keys.has('ShiftLeft') || keys.has('ShiftRight');
      const curSpeed = moving ? speed * (running ? runMult : 1) : 0;

      if (moving) {
        const len = Math.hypot(ix, iz);
        ix /= len;
        iz /= len;
        // Move relative to camera yaw
        const sinY = Math.sin(yaw);
        const cosY = Math.cos(yaw);
        const mx = ix * cosY + iz * sinY;
        const mz = -ix * sinY + iz * cosY;

        let nx = root.position.x + mx * curSpeed * dt;
        let nz = root.position.z + mz * curSpeed * dt;
        const res = colliders.resolveCircle(nx, nz, 0.55);
        root.position.x = res.x;
        root.position.z = res.z;

        const targetRot = Math.atan2(mx, mz);
        let diff = targetRot - root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        root.rotation.y += diff * Math.min(1, dt * 11);

        walkCycle += dt * (running ? 13 : 9);
        stepTimer -= dt;
        if (grounded && stepTimer <= 0) {
          stepTimer = running ? 0.28 : 0.4;
          if (onStep) onStep(getSurfaceAt(root.position.x, root.position.z, store.state.gates));
        }
      }

      // Jump & gravity
      if (!inputLocked && keys.has('Space') && grounded) {
        vy = 8.4;
        grounded = false;
      }
      vy -= 21 * dt;
      root.position.y += vy * dt;

      // Ground height (or bridge height when crossing rebuilt bridge)
      let groundY = heightAt(root.position.x, root.position.z);
      if (store.state.gates.G4) {
        // Keep player atop the bridge deck spanning (-84,-76) -> (-106,-116)
        const dx = root.position.x - -95;
        const dz = root.position.z - -96;
        if (Math.hypot(dx, dz) < 23) {
          const deckY = Math.max(heightAt(-84, -76), heightAt(-106, -116)) + 0.12;
          const bDist = Math.abs((root.position.x + 84) * -40 - (root.position.z + 76) * -22) / 45.65;
          if (bDist < 2.2) groundY = Math.max(groundY, deckY);
        }
      }

      if (root.position.y <= groundY) {
        root.position.y = groundY;
        vy = 0;
        grounded = true;
      }

      // Animation (doll limbs, cloak sway, idle breathing)
      const { body, legL, legR, armL, armR, cloak, head } = model.parts;
      if (moving && grounded) {
        const swing = Math.sin(walkCycle) * (running ? 0.72 : 0.5);
        legL.rotation.x = swing;
        legR.rotation.x = -swing;
        armL.rotation.x = -swing * 0.85;
        armR.rotation.x = swing * 0.65;
        body.position.y = Math.abs(Math.sin(walkCycle * 2)) * 0.08;
        cloak.rotation.x = 0.22 + (running ? 0.24 : 0.1) + Math.sin(t * 7) * 0.06;
      } else {
        legL.rotation.x *= 0.82;
        legR.rotation.x *= 0.82;
        armL.rotation.x *= 0.82;
        armR.rotation.x *= 0.82;
        body.position.y = Math.sin(t * 2.2) * 0.03;
        cloak.rotation.x = 0.06 + Math.sin(t * 1.8) * 0.03;
        head.rotation.z = Math.sin(t * 1.3) * 0.03;
      }

      store.state.playerPos.x = root.position.x;
      store.state.playerPos.z = root.position.z;

      // Third-person camera matching reference framing (~6 back, 2.8 up)
      const offX = Math.sin(yaw) * Math.cos(pitch) * camDist;
      const offY = Math.sin(pitch) * camDist + 1.9;
      const offZ = Math.cos(yaw) * Math.cos(pitch) * camDist;
      desiredCamPos.set(root.position.x + offX, root.position.y + offY, root.position.z + offZ);
      lookTarget.set(root.position.x, root.position.y + 1.65, root.position.z);

      // Pull camera gently closer if a tree trunk or cliff sits right behind (ignore hollow log walls)
      const nearby = colliders.queryNearby(desiredCamPos.x, desiredCamPos.z, 2.2);
      for (const c of nearby) {
        if (c.kind === 'tree' || c.kind === 'cliff') {
          desiredCamPos.lerp(lookTarget, 0.25);
          break;
        }
      }

      camera.position.lerp(desiredCamPos, Math.min(1, dt * 8));
      camTarget.lerp(lookTarget, Math.min(1, dt * 10));
      camera.lookAt(camTarget);
    },
  };
}
