import * as THREE from 'three';
import {
  REGIONS,
  barnabyDialogue,
  getHootSpot,
  hootDialogue,
  getBriarMaskSpot,
  briarMaskDialogue,
} from './data.js';
import { store } from './state.js';
import { ColliderGrid, buildTerrain, heightAt, getRegionAt, distToAnyPath, distToAnyRiver, distToNearestRegion } from './terrain.js';
import { buildForest } from './forest.js';
import { buildLandmarks } from './landmarks.js';
import { createBarnabyAndStall, createAldermanHootModel, createBriarMaskModel } from './characters.js';
import { createPlayer } from './player.js';
import { createCompanion } from './companion.js';
import { buildNpcs } from './npcs.js';
import { buildItems } from './items.js';
import { buildCritters } from './critters.js';
import { createAudio } from './audio.js';
import { createDialogue } from './dialogue.js';
import { createUI } from './ui.js';
import { createPost } from './post.js';
import { buildExtraPortraits } from './portraits.js';

const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
const warmFogColor = new THREE.Color('#d2c59c');
const caveFogColor = new THREE.Color('#273540');
const groveFogColor = new THREE.Color('#dfcf9c');
scene.background = warmFogColor.clone();
scene.fog = new THREE.FogExp2(warmFogColor.getHex(), 0.0115);

const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.2, 560);

// Golden-hour lighting
const hemi = new THREE.HemisphereLight('#ffeec2', '#4c663c', 0.95);
scene.add(hemi);

const sun = new THREE.DirectionalLight('#ffda96', 2.0);
sun.position.set(36, 48, 22);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 5;
sun.shadow.camera.far = 160;
const d = 48;
sun.shadow.camera.left = -d;
sun.shadow.camera.right = d;
sun.shadow.camera.top = d;
sun.shadow.camera.bottom = -d;
sun.shadow.bias = -0.0005;
scene.add(sun);
scene.add(sun.target);

// Build world
const colliders = new ColliderGrid(12);
const terrain = buildTerrain(scene);
const forest = buildForest(scene, colliders);
const landmarks = buildLandmarks(scene, colliders, store);
const npcsApi = buildNpcs(scene, colliders);
const audio = createAudio(store);
const itemsApi = buildItems(scene, store, audio);
const critters = buildCritters(scene);

// Major 3D Craft Characters
const barnaby = createBarnabyAndStall();
barnaby.root.position.set(-78, heightAt(-78, -56), -56);
barnaby.root.rotation.y = 0.72;
scene.add(barnaby.root);
colliders.add({ x: -78, z: -56, r: 2.3, kind: 'stall' });

const hoot = createAldermanHootModel();
scene.add(hoot.root);
function placeHoot() {
  const s = getHootSpot(store.state);
  hoot.root.position.set(s.x, heightAt(s.x, s.z), s.z);
  return s;
}
let hootSpot = placeHoot();

const briarMask = createBriarMaskModel();
scene.add(briarMask.root);
let briarHiddenTimer = 0;
function placeBriarMask() {
  const s = getBriarMaskSpot(store.state);
  briarMask.root.position.set(s.x, heightAt(s.x, s.z), s.z);
  return s;
}
let briarSpot = placeBriarMask();

// Player & Pippin
const player = createPlayer(scene, camera, colliders, store, {
  onPointerUnlock() {
    if (!ui.isTitleVisible() && !dialogue.isOpen() && !ui.isAnyModalOpen()) {
      ui.togglePause();
    }
  },
});
const pippin = createCompanion(scene, player, itemsApi, landmarks.gates, store, audio);
const post = createPost(renderer, scene, camera);
const extraPortraits = buildExtraPortraits(renderer);

// Dialogue & UI
let currentInteractable = null;
const dialogue = createDialogue(audio, (action, speaker) => {
  if (action.type === 'learn') {
    store.learnItem(action.item, speaker);
    itemsApi.refreshVisibility();
    audio.playFairy();
  } else if (action.type === 'learnMany') {
    for (const id of action.items) store.learnItem(id, speaker);
    itemsApi.refreshVisibility();
    audio.playFairy();
  } else if (action.type === 'openShop') {
    dialogue.close();
    ui.openShop();
  } else if (action.type === 'solveRiddle') {
    store.state.flags.riddleSolved = true;
    itemsApi.revealBonusMoss();
    audio.playUnlock();
    ui.toast('Bonus Moonlit Moss-Clump revealed by the pool!', 'learn');
    store.save();
  } else if (action.type === 'confirmUnlock') {
    attemptGoalUnlock(action.goal);
  }
});

function attemptGoalUnlock(goal) {
  const s = store.state;
  if (s.goals[goal.goalId]) {
    ui.toast('Already completed!');
    return;
  }
  if (goal.reqMoss && (s.collected.moss < goal.reqMoss || s.collected.thimble < goal.reqThimble)) {
    audio.playBuzz();
    ui.toast(`Need ${goal.reqMoss} Moss-Clumps & ${goal.reqThimble} Pixie Thimbles first.`);
    return;
  }
  if (s.wallet < goal.value) {
    audio.playBuzz();
    ui.toast(`Need ${goal.value} Acorn Points (you have ${s.wallet}).`);
    return;
  }
  store.completeGoal(goal.goalId, { name: goal.name, value: goal.value, isCost: true });
  audio.playUnlock();
  if (goal.goalId === 'camp_upgrade') {
    store.unlockGate('G4');
    landmarks.gates.G4.open(false);
    ui.toast('Camp upgraded & Ravine Bridge rebuilt!', 'goal');
    hootSpot = placeHoot();
  } else if (goal.goalId === 'fairy_ring') {
    store.unlockGate('G5');
    landmarks.gates.G5.open(false);
    audio.playFairy();
    ui.toast('Root gate opened to the Ancient Grove!', 'goal');
  } else if (goal.goalId === 'grove_restoration') {
    audio.playFairy();
    triggerEnding();
  }
}

function triggerEnding() {
  store.state.flags.groveRestored = true;
  forest.blossomGroup.visible = true;
  landmarks.heartFairies.visible = true;
  npcsApi.gatherAtGrove();
  barnaby.root.position.set(-51, heightAt(-51, -252), -252);
  hootSpot = placeHoot();
  briarSpot = placeBriarMask();
  store.save();
  ui.showEnding();
}

if (store.state.flags.groveRestored) {
  forest.blossomGroup.visible = true;
  landmarks.heartFairies.visible = true;
}

const ui = createUI(store, {
  portraits: npcsApi.portraits,
  getGateStates: () =>
    Object.entries(landmarks.gates).map(([id, g]) => ({ id, x: g.x, z: g.z, open: !!store.state.gates[id] })),
  getCompassDots: () => itemsApi.getCompassDots(),
  onBegin() {
    audio.unlock();
    if (store.isDebug) {
      store.state.wallet = 999;
      store.state.renown = 999;
      store.state.keys.shears = true;
      store.state.keys.ink = true;
      store.state.keys.map = true;
    }
    store.emit('change');
    setTimeout(() => player.requestLockIfEnabled(), 50);
  },
  onContinue() {
    audio.unlock();
    store.loadSave();
    itemsApi.refreshVisibility();
    player.teleport(store.state.playerPos.x, store.state.playerPos.z);
    for (const id of Object.keys(landmarks.gates)) {
      if (store.state.gates[id]) landmarks.gates[id].open(true);
    }
    hootSpot = placeHoot();
    briarSpot = placeBriarMask();
    setTimeout(() => player.requestLockIfEnabled(), 50);
  },
  onReset() {
    store.reset(store.isDebug);
    window.location.reload();
  },
  onBuy(item) {
    if (store.state.keys[item.id]) return false;
    if (!store.spendPoints(item.cost)) {
      audio.playBuzz();
      return false;
    }
    store.state.keys[item.id] = true;
    store.emit('change');
    store.save();
    audio.playPickup(item.cost);
    ui.toast(`Bought ${item.name}!`, 'learn');
    hootSpot = placeHoot();
    return true;
  },
  onToggleQuality() {
    store.state.flags.lowQuality = !store.state.flags.lowQuality;
    renderer.shadowMap.enabled = !store.state.flags.lowQuality;
    store.emit('change');
  },
  onToggleMute() {
    audio.setMuted(!audio.isMuted());
    store.emit('change');
  },
  onMusicVolume(v) {
    audio.setMusicVolume(v);
  },
  getMusicVolume: () => audio.getMusicVolume(),
  onAmbienceVolume(v) {
    audio.setAmbienceVolume(v);
  },
  getAmbienceVolume: () => audio.getAmbienceVolume(),
  onSfxVolume(v) {
    audio.setSfxVolume(v);
  },
  getSfxVolume: () => audio.getSfxVolume(),
  onVoiceVolume(v) {
    audio.setVoiceVolume(v);
  },
  getVoiceVolume: () => audio.getVoiceVolume(),
  onToggleMouseLock(v) {
    store.state.flags.autoMouseLock = !!v;
    store.save();
    if (!v) player.exitLockIfActive();
  },
  onResume() {
    setTimeout(() => player.requestLockIfEnabled(), 40);
  },
  onUiSound(kind) {
    if (kind === 'page') audio.playPageFlip();
    else if (kind === 'back') audio.playUiBack();
    else audio.playUiClick();
  },
});

store.on('gate', ({ gateId }) => {
  if (gateId === 'G1') audio.playCut();
  landmarks.gates[gateId]?.open(false);
  hootSpot = placeHoot();
  briarSpot = placeBriarMask();
});

// Find closest interactable (NPC, major toy character, landmark, gate, stone, lantern)
function findNearestInteractable() {
  const px = player.root.position.x;
  const pz = player.root.position.z;
  let best = null;
  let bestD = Infinity;

  const consider = (x, z, rad, obj) => {
    const d = Math.hypot(x - px, z - pz);
    if (d < rad && d < bestD) {
      bestD = d;
      best = obj;
    }
  };

  for (const n of npcsApi.npcs) {
    consider(n.def.x, n.def.z, 3.9, {
      prompt: `Talk to ${n.def.name}`,
      interact() {
        store.markMet(n.def.id);
        dialogue.open({
          speaker: n.def.name,
          graph: n.def.dialogue(store.state),
          portraitUrl: npcsApi.portraits[n.def.id],
          pitch: n.def.pitch,
        });
      },
    });
  }

  consider(barnaby.root.position.x, barnaby.root.position.z, 4.6, {
    prompt: 'Talk to Barnaby Burrow',
    interact() {
      dialogue.open({
        speaker: 'Barnaby Burrow',
        graph: barnabyDialogue(store.state),
        portraitUrl: extraPortraits['Barnaby Burrow'],
        pitch: 190,
      });
    },
  });

  consider(hoot.root.position.x, hoot.root.position.z, 4.0, {
    prompt: 'Talk to Alderman Hoot',
    interact() {
      dialogue.open({
        speaker: 'Alderman Hoot',
        graph: hootDialogue(store.state),
        portraitUrl: extraPortraits['Alderman Hoot'],
        pitch: 165,
      });
    },
  });

  if (briarHiddenTimer <= 0) {
    consider(briarMask.root.position.x, briarMask.root.position.z, 4.8, {
      prompt: 'Speak to Briar-Mask',
      interact() {
        dialogue.open({
          speaker: 'Briar-Mask',
          graph: briarMaskDialogue(store.state),
          portraitUrl: extraPortraits['Briar-Mask'],
          pitch: 380,
        });
      },
    });
  }

  for (const it of landmarks.interactables) {
    if (it.active && !it.active()) continue;
    consider(it.x, it.z, it.radius, {
      prompt: it.getPrompt(),
      interact() {
        const res = it.interact();
        if (!res) return;
        if (res.note) audio.playNote(res.note);
        if (res.lantern) audio.playLantern(res.lantern);
        if (res.buzz) audio.playBuzz();
        if (res.sfx === 'unlock') audio.playUnlock();
        if (res.toast) ui.toast(res.toast, res.sfx === 'unlock' ? 'goal' : '');
        if (res.goalPrompt) {
          const gp = res.goalPrompt;
          dialogue.open({
            speaker: gp.name,
            portraitUrl: extraPortraits[gp.name],
            pitch: 240,
            graph: {
              start: {
                text: gp.text,
                choices: [
                  { label: `Yes (${gp.value} Acorns)`, action: { type: 'confirmUnlock', goal: gp } },
                  { label: 'Not yet', next: null },
                ],
              },
            },
          });
        } else if (res.text) {
          dialogue.open({
            speaker: res.speaker,
            portraitUrl: extraPortraits[res.speaker],
            pitch: 220,
            graph: { start: { text: res.text, choices: [{ label: 'Okay', next: null }] } },
          });
        }
      },
    });
  }

  return best;
}

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (ui.isTitleVisible()) return;
  if (dialogue.isOpen()) return;
  if (e.code === 'KeyE' && !ui.isAnyModalOpen() && currentInteractable) {
    e.preventDefault();
    currentInteractable.interact();
  } else if (e.code === 'KeyJ') {
    ui.toggleJournal();
  } else if (e.code === 'KeyM') {
    ui.toggleMap();
  } else if (e.code === 'KeyG') {
    store.state.flags.lowQuality = !store.state.flags.lowQuality;
    renderer.shadowMap.enabled = !store.state.flags.lowQuality;
    store.emit('change');
  } else if (e.code === 'KeyN') {
    audio.setMuted(!audio.isMuted());
    store.emit('change');
  } else if (e.code === 'Escape') {
    ui.togglePause();
  } else if (store.isDebug && /^F[1-7]$/.test(e.code)) {
    e.preventDefault();
    const idx = parseInt(e.code.slice(1), 10) - 1;
    const reg = REGIONS[idx];
    if (reg) {
      player.teleport(reg.spawn[0], reg.spawn[1]);
      ui.toast(`Debug teleport → ${reg.name}`);
    }
  }
});

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  post.resize(w, h);
});

// Lost-Woods deep-forest teleport state
let lostActive = false;
let deepForestWarned = false;
function triggerLost() {
  if (lostActive) return;
  lostActive = true;
  audio.playWhoop();
  ui.playIrisTeleport(
    () => {
      // Return player & Pippin to nearest discovered clearing spawn
      const px = player.root.position.x;
      const pz = player.root.position.z;
      let targetReg = REGIONS[0];
      let bestD = Infinity;
      for (const r of REGIONS) {
        if (!store.state.discoveredRegions.includes(r.id)) continue;
        const d = Math.hypot(px - r.x, pz - r.z);
        if (d < bestD) { bestD = d; targetReg = r; }
      }
      player.teleport(targetReg.spawn[0], targetReg.spawn[1]);
      pippin.root.position.set(targetReg.spawn[0] - 1.6, heightAt(targetReg.spawn[0] - 1.6, targetReg.spawn[1] + 1.2), targetReg.spawn[1] + 1.2);
      deepForestWarned = false;
      ui.toast('Lost in the deep woods! Back to the trail…');
    },
    () => {
      lostActive = false;
    }
  );
}

// Expose debug handle
window.game = { store, player, itemsApi, landmarks, npcsApi, audio, extraPortraits, triggerLost };

// Periodic save
setInterval(() => {
  if (!ui.isTitleVisible()) store.save();
}, 10000);

// Animation loop
let lastTime = performance.now();
let elapsed = 0;
let fpsAccum = 0;
let fpsFrames = 0;
let lowFpsTime = 0;
let minimapTimer = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  elapsed += dt;

  // FPS tracking + auto-drop to Low quality if < 25 FPS for 5s
  fpsAccum += dt;
  fpsFrames++;
  if (fpsAccum >= 0.5) {
    const fps = fpsFrames / fpsAccum;
    ui.setFps(fps);
    if (!store.state.flags.lowQuality && !ui.isTitleVisible() && fps < 25) {
      lowFpsTime += fpsAccum;
      if (lowFpsTime >= 5) {
        store.state.flags.lowQuality = true;
        renderer.shadowMap.enabled = false;
        ui.toast('Switched to Low graphics for smoother FPS.');
        store.emit('change');
      }
    } else {
      lowFpsTime = 0;
    }
    fpsAccum = 0;
    fpsFrames = 0;
  }

  const paused = ui.isTitleVisible() || dialogue.isOpen() || ui.isAnyModalOpen() || lostActive;
  player.setInputLocked(paused);

  if (!ui.isTitleVisible()) {
    player.update(dt, elapsed, (surface) => audio.playStep(surface));
    pippin.update(dt, elapsed);
    itemsApi.update(dt, elapsed, player.root.position);
    const reg = getRegionAt(player.root.position.x, player.root.position.z);
    store.discoverRegion(reg.id);
    currentInteractable = !paused ? findNearestInteractable() : null;
    ui.setPrompt(currentInteractable?.prompt || '');

    // Deep-forest thickening mist & cartoon Lost-Woods teleport
    if (!lostActive && !paused) {
      const px = player.root.position.x;
      const pz = player.root.position.z;
      const pd = distToAnyPath(px, pz);
      const nr = distToNearestRegion(px, pz);
      if (pd > 24 && nr.edge > 16) {
        if (!deepForestWarned) {
          deepForestWarned = true;
          ui.toast('The deep redwoods grow thick around you…');
        }
      } else if (pd < 15 || nr.edge < 10) {
        deepForestWarned = false;
      }
      if ((pd > 42 && nr.edge > 34) || px < -195 || px > 155 || pz > 58 || pz < -305) {
        triggerLost();
      }
    }
  } else {
    // Gentle hero view of Trailhead Glade behind title card
    camera.position.set(Math.sin(elapsed * 0.18) * 5, heightAt(0, 12) + 4.4, 17);
    camera.lookAt(0, heightAt(0, 0) + 1.8, -2);
    ui.setPrompt('');
  }

  // Sun shadow follows player
  sun.position.set(player.root.position.x + 36, player.root.position.y + 48, player.root.position.z + 22);
  sun.target.position.copy(player.root.position);

  // Region fog color blend (cool dim blue in Moonlit Cave)
  const targetFog =
    store.state.currentRegion === 'E'
      ? caveFogColor
      : store.state.flags.groveRestored
      ? groveFogColor
      : warmFogColor;
  scene.fog.color.lerp(targetFog, Math.min(1, dt * 1.6));
  scene.background.lerp(targetFog, Math.min(1, dt * 1.6));
  const deepPd = distToAnyPath(player.root.position.x, player.root.position.z);
  const deepNr = distToNearestRegion(player.root.position.x, player.root.position.z);
  const inDeep = deepPd > 24 && deepNr.edge > 16 && store.state.currentRegion !== 'E';
  const targetDensity = store.state.currentRegion === 'E' ? 0.016 : inDeep ? 0.022 : 0.010;
  scene.fog.density += (targetDensity - scene.fog.density) * Math.min(1, dt * 1.4);

  // Major character idle motions
  hoot.head.rotation.z = Math.sin(elapsed * 1.2) * 0.16;
  hoot.root.lookAt(player.root.position.x, hoot.root.position.y, player.root.position.z);
  briarMask.head.rotation.y = Math.sin(elapsed * 3.8) * 0.25;
  if (briarHiddenTimer > 0) {
    briarHiddenTimer -= dt;
    briarMask.root.visible = briarHiddenTimer <= 0;
  }

  terrain.update(dt);
  forest.update(elapsed, player.root.position, store.state.flags.lowQuality);
  landmarks.update(dt, elapsed);
  npcsApi.update(elapsed, camera, player.root.position);
  critters.update(elapsed, camera, dt, player.root.position, audio);
  dialogue.update(dt);
  audio.update(dt, store.state.currentRegion, player.root.position, distToAnyRiver(player.root.position.x, player.root.position.z).dist);

  minimapTimer -= dt;
  if (minimapTimer <= 0 && !ui.isTitleVisible()) {
    minimapTimer = 0.12;
    ui.updateMinimap();
  }

  const focusDist = camera.position.distanceTo(player.root.position);
  post.render(store.state.flags.lowQuality, focusDist);
}

requestAnimationFrame(animate);
