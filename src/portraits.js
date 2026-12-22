import * as THREE from 'three';
import { chromaKeyToCanvas } from './npcs.js';
import {
  createBarnabyAndStall,
  createAldermanHootModel,
  createBriarMaskModel,
} from './characters.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function drawPaperCharacterFallback(kind) {
  const c = makeCanvas(200, 220);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 200, 220);

  if (kind === 'hoot') {
    // White sticker silhouette
    ctx.fillStyle = '#fff9ea';
    ctx.beginPath();
    ctx.ellipse(100, 118, 66, 76, 0, 0, Math.PI * 2);
    ctx.fill();
    // Yarn body
    ctx.fillStyle = '#8e6a46';
    ctx.beginPath();
    ctx.ellipse(100, 134, 54, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e9d9b8';
    ctx.beginPath();
    ctx.ellipse(100, 148, 36, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head + ear tufts
    ctx.fillStyle = '#8e6a46';
    ctx.beginPath();
    ctx.arc(100, 82, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(64, 58); ctx.lineTo(54, 24); ctx.lineTo(84, 48); ctx.closePath();
    ctx.moveTo(136, 58); ctx.lineTo(146, 24); ctx.lineTo(116, 48); ctx.closePath();
    ctx.fill();
    // Brass spectacles
    ctx.strokeStyle = '#d8aa38';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(82, 82, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(118, 82, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(98, 82); ctx.lineTo(102, 82); ctx.stroke();
    ctx.fillStyle = '#241812';
    ctx.beginPath();
    ctx.arc(82, 82, 5, 0, Math.PI * 2);
    ctx.arc(118, 82, 5, 0, Math.PI * 2);
    ctx.fill();
    // Yellow felt beak
    ctx.fillStyle = '#e5b23c';
    ctx.beginPath();
    ctx.moveTo(91, 93); ctx.lineTo(109, 93); ctx.lineTo(100, 110); ctx.closePath();
    ctx.fill();
  } else if (kind === 'barnaby') {
    ctx.fillStyle = '#fff9ea';
    ctx.beginPath();
    ctx.ellipse(100, 120, 68, 76, 0, 0, Math.PI * 2);
    ctx.fill();
    // Knitted vest shoulders
    ctx.fillStyle = '#7c4d35';
    ctx.beginPath();
    ctx.ellipse(100, 168, 60, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    // Charcoal head + white badger stripe
    ctx.fillStyle = '#3c3c3c';
    ctx.beginPath();
    ctx.arc(100, 96, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d4d4d4';
    ctx.beginPath();
    ctx.ellipse(100, 96, 15, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241812';
    ctx.beginPath();
    ctx.arc(82, 92, 6, 0, Math.PI * 2);
    ctx.arc(118, 92, 6, 0, Math.PI * 2);
    ctx.arc(100, 114, 7, 0, Math.PI * 2);
    ctx.fill();
    // Brass brooch
    ctx.strokeStyle = '#e6b84c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(124, 154, 10, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Briar-Mask
    ctx.fillStyle = '#fff9ea';
    ctx.beginPath();
    ctx.ellipse(100, 110, 56, 78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f1c1c';
    ctx.beginPath();
    ctx.ellipse(100, 162, 42, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ead9be';
    ctx.strokeStyle = '#8b4d32';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(100, 92, 40, 50, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#241812';
    ctx.beginPath();
    ctx.ellipse(84, 86, 8, 11, -0.15, 0, Math.PI * 2);
    ctx.ellipse(116, 86, 8, 11, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241812';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(82, 116);
    ctx.quadraticCurveTo(100, 130, 118, 114);
    ctx.stroke();
  }
  return c.toDataURL();
}

export function createDialogueIcon(kind) {
  const c = makeCanvas(160, 160);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 160, 160);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (kind === 'sign') {
    ctx.fillStyle = '#6b4728';
    ctx.fillRect(72, 82, 16, 62);
    ctx.fillStyle = '#9e7042';
    ctx.strokeStyle = '#4e3116';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(22, 34, 116, 56, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff5dc';
    ctx.fillRect(38, 52, 62, 6);
    ctx.fillRect(38, 68, 84, 6);
  } else if (kind === 'briar') {
    ctx.strokeStyle = '#3f562b';
    ctx.lineWidth = 10;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(24, 34 + i * 28);
      ctx.bezierCurveTo(60, 18 + i * 32, 100, 58 + i * 20, 136, 36 + i * 26);
      ctx.stroke();
    }
    ctx.fillStyle = '#5c8a3d';
    for (const [lx, ly] of [[42, 46], [88, 62], [116, 88], [58, 108]]) {
      ctx.beginPath();
      ctx.ellipse(lx, ly, 12, 7, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'lantern') {
    ctx.strokeStyle = '#4e3520';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(80, 16); ctx.lineTo(80, 38); ctx.stroke();
    ctx.fillStyle = '#e5a43e';
    ctx.strokeStyle = '#4e3520';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(48, 38, 64, 82, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff2b2';
    ctx.beginPath();
    ctx.ellipse(80, 79, 16, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4e3520';
    ctx.fillRect(54, 34, 52, 10);
    ctx.fillRect(56, 114, 48, 10);
  } else if (kind === 'camp_upgrade') {
    // Campfire logs + warm flame + bunting flags
    ctx.strokeStyle = '#6b4728';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(34, 126); ctx.lineTo(126, 104);
    ctx.moveTo(34, 104); ctx.lineTo(126, 126);
    ctx.stroke();
    ctx.fillStyle = '#ff8b24';
    ctx.beginPath();
    ctx.moveTo(80, 36);
    ctx.quadraticCurveTo(118, 84, 80, 118);
    ctx.quadraticCurveTo(42, 84, 80, 36);
    ctx.fill();
    ctx.fillStyle = '#ffe275';
    ctx.beginPath();
    ctx.moveTo(80, 62);
    ctx.quadraticCurveTo(100, 90, 80, 114);
    ctx.quadraticCurveTo(60, 90, 80, 62);
    ctx.fill();
  } else if (kind === 'fairy_ring') {
    const cols = ['#e36f6f', '#72dec0', '#e36f6f'];
    const xs = [46, 80, 114];
    const ys = [86, 62, 92];
    xs.forEach((x, i) => {
      ctx.fillStyle = '#f5ead0';
      ctx.fillRect(x - 7, ys[i] + 10, 14, 36);
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.arc(x, ys[i] + 12, 22, Math.PI, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#ffe45c';
    for (const [sx, sy] of [[32, 42], [128, 44], [80, 26]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // grove_restoration (Heart Redwood)
    ctx.fillStyle = '#7c4d2e';
    ctx.fillRect(62, 72, 36, 68);
    ctx.fillStyle = '#53823d';
    ctx.beginPath();
    ctx.arc(80, 56, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd966';
    for (const [fx, fy] of [[56, 42], [96, 36], [108, 66], [62, 72], [80, 56]]) {
      ctx.beginPath();
      ctx.arc(fx, fy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return c.toDataURL();
}

function renderCharacterPortrait(renderer, modelRoot, { camPos, lookAt, fallbackKind }) {
  try {
    const size = 256;
    const rt = new THREE.WebGLRenderTarget(size, size, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
    });
    const studioScene = new THREE.Scene();
    studioScene.add(new THREE.HemisphereLight('#fff4d6', '#6b7054', 1.35));
    const key = new THREE.DirectionalLight('#ffdf9e', 2.2);
    key.position.set(2.5, 3.2, 4.0);
    studioScene.add(key);
    const rim = new THREE.DirectionalLight('#9ad8e8', 0.9);
    rim.position.set(-2.5, 2.0, -2.5);
    studioScene.add(rim);

    // Clone so live scene hierarchy stays untouched
    const clone = modelRoot.clone(true);
    clone.position.set(0, 0, 0);
    clone.rotation.set(0, 0, 0);
    studioScene.add(clone);

    const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
    cam.position.set(camPos[0], camPos[1], camPos[2]);
    cam.lookAt(lookAt[0], lookAt[1], lookAt[2]);

    const prevTarget = renderer.getRenderTarget();
    const prevClearAlpha = renderer.getClearAlpha();
    const prevClearColor = renderer.getClearColor(new THREE.Color());
    const prevTone = renderer.toneMapping;

    renderer.setRenderTarget(rt);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, true, true);
    renderer.render(studioScene, cam);

    const buf = new Uint8Array(size * size * 4);
    renderer.readRenderTargetPixels(rt, 0, 0, size, size, buf);

    renderer.setRenderTarget(prevTarget);
    renderer.setClearColor(prevClearColor, prevClearAlpha);
    renderer.toneMapping = prevTone;
    rt.dispose();

    // Verify we actually captured non-empty pixels
    let nonEmpty = 0;
    for (let i = 3; i < buf.length; i += 16) {
      if (buf[i] > 20) nonEmpty++;
    }
    if (nonEmpty < 40) return drawPaperCharacterFallback(fallbackKind);

    const c = makeCanvas(size, size);
    const ctx = c.getContext('2d');
    const imgData = ctx.createImageData(size, size);
    // Flip Y from WebGL bottom-left origin to 2D top-left origin
    for (let y = 0; y < size; y++) {
      const srcRow = (size - 1 - y) * size * 4;
      const dstRow = y * size * 4;
      imgData.data.set(buf.subarray(srcRow, srcRow + size * 4), dstRow);
    }
    ctx.putImageData(imgData, 0, 0);
    return c.toDataURL();
  } catch {
    return drawPaperCharacterFallback(fallbackKind);
  }
}

export function buildExtraPortraits(renderer) {
  const barnabyTemp = createBarnabyAndStall().badger;
  const hootTemp = createAldermanHootModel().owl;
  const briarTemp = createBriarMaskModel().root;

  const map = {
    'Alderman Hoot': renderCharacterPortrait(renderer, hootTemp, {
      camPos: [0.35, 1.32, 2.35],
      lookAt: [0, 1.15, 0],
      fallbackKind: 'hoot',
    }),
    'Barnaby Burrow': renderCharacterPortrait(renderer, barnabyTemp, {
      camPos: [0.45, 1.85, 2.85],
      lookAt: [0, 1.55, 0],
      fallbackKind: 'barnaby',
    }),
    'Briar-Mask': renderCharacterPortrait(renderer, briarTemp, {
      camPos: [0.45, 2.95, 2.65],
      lookAt: [0, 2.65, 0],
      fallbackKind: 'briar',
    }),
    'Trail Sign': createDialogueIcon('sign'),
    'Briar Thicket': createDialogueIcon('briar'),
    'Unlit Lantern': createDialogueIcon('lantern'),
    "Outlaw's Hollow Camp Upgrades": createDialogueIcon('camp_upgrade'),
    'Fairy Ring Awakening': createDialogueIcon('fairy_ring'),
    'Grove Restoration': createDialogueIcon('grove_restoration'),
  };

  // Optional auto-upgrade if generated PNGs exist in assets/npcs/
  const slugs = {
    'Alderman Hoot': 'alderman-hoot',
    'Barnaby Burrow': 'barnaby-burrow',
    'Briar-Mask': 'briar-mask',
  };
  for (const [name, slug] of Object.entries(slugs)) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        map[name] = chromaKeyToCanvas(img).toDataURL();
      } catch { /* keep studio 3D portrait */ }
    };
    img.src = `./assets/npcs/${slug}.png`;
  }

  return map;
}
