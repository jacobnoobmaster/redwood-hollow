import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function toTex(c, { repeat = [1, 1], srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createBarkTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = seededRand(101);
  // Warm redwood corrugated cardboard / woodgrain ridges
  ctx.fillStyle = '#5c3621';
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 8) {
    const shade = Math.floor(rand() * 18) - 9;
    ctx.fillStyle = `rgb(${82 + shade},${48 + Math.floor(shade * 0.6)},${30 + Math.floor(shade * 0.4)})`;
    ctx.fillRect(x, 0, 4, 256);
    ctx.fillStyle = `rgb(${112 + shade},${67 + Math.floor(shade * 0.6)},${42 + Math.floor(shade * 0.4)})`;
    ctx.fillRect(x + 4, 0, 4, 256);
  }
  // Subtle woodgrain knots & paper fibers
  for (let i = 0; i < 60; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const w = 2 + rand() * 5;
    const h = 20 + rand() * 60;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(35,18,10,0.32)' : 'rgba(165,105,68,0.22)';
    ctx.fillRect(x, y, w, h);
  }
  return toTex(c, { repeat: [2, 6] });
}

export function createCardboardTexture(base = '#b89060') {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = seededRand(202);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  // Corrugated flutes
  for (let y = 0; y < 256; y += 6) {
    ctx.fillStyle = 'rgba(70,45,20,0.14)';
    ctx.fillRect(0, y, 256, 2);
    ctx.fillStyle = 'rgba(255,235,200,0.12)';
    ctx.fillRect(0, y + 2, 256, 2);
  }
  // Kraft speckles
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(60,38,18,0.18)' : 'rgba(255,245,220,0.16)';
    ctx.fillRect(rand() * 256, rand() * 256, 1 + rand() * 2, 1 + rand() * 2);
  }
  return toTex(c, { repeat: [1, 1] });
}

export function createCerealBoxTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e7c15a';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#c84b31';
  ctx.fillRect(0, 0, 256, 74);
  ctx.fillStyle = '#fff5da';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUNNY', 128, 36);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('OAT CRUNCH', 128, 64);
  // Drawn cereal bowl
  ctx.fillStyle = '#3f6d73';
  ctx.beginPath();
  ctx.arc(128, 165, 58, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#f6eed8';
  ctx.beginPath();
  ctx.ellipse(128, 165, 56, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9893d';
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(128 + Math.cos(a) * (15 + (i % 3) * 12), 163 + Math.sin(a) * 8, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cardboard wear
  ctx.strokeStyle = 'rgba(110,70,35,0.45)';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 248);
  return toTex(c, { repeat: [1, 1] });
}

export function createKnitTexture(colA = '#4e7a44', colB = '#629156') {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = colA;
  ctx.fillRect(0, 0, 128, 128);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let y = 0; y < 128; y += 16) {
    for (let x = 0; x < 128; x += 16) {
      ctx.strokeStyle = colB;
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 2);
      ctx.lineTo(x + 8, y + 13);
      ctx.lineTo(x + 14, y + 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 13);
      ctx.lineTo(x + 8, y + 16);
      ctx.stroke();
    }
  }
  return toTex(c, { repeat: [2, 2] });
}

export function createFeltTexture(base = '#5c7c48', seed = 303) {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const rand = seededRand(seed);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 650; i++) {
    const x = rand() * 128;
    const y = rand() * 128;
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(255,255,245,0.12)' : 'rgba(25,20,15,0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 6, y + (rand() - 0.5) * 6);
    ctx.stroke();
  }
  return toTex(c, { repeat: [1, 1] });
}

export function createStoneTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const rand = seededRand(404);
  ctx.fillStyle = '#8b8a80';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 320; i++) {
    const v = 105 + Math.floor(rand() * 55);
    ctx.fillStyle = `rgba(${v},${v},${v - 8},0.35)`;
    ctx.fillRect(rand() * 128, rand() * 128, 3 + rand() * 8, 3 + rand() * 8);
  }
  return toTex(c, { repeat: [1, 1] });
}

export function createLeafClusterTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  const rand = seededRand(505);
  const colors = ['#3f6b32', '#52823e', '#659448', '#7ba14e', '#457135'];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + rand() * 0.25;
    const d = 25 + rand() * 64;
    const cx = 128 + Math.cos(a) * d;
    const cy = 128 + Math.sin(a) * d;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a + Math.PI * 0.5);
    // White paper-cut edge
    ctx.fillStyle = '#f2ead0';
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,250,220,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(0, 30);
    ctx.stroke();
    ctx.restore();
  }
  // Center tuft
  ctx.fillStyle = '#4e7d3a';
  ctx.beginPath();
  ctx.arc(128, 128, 36, 0, Math.PI * 2);
  ctx.fill();
  return toTex(c, { repeat: [1, 1] });
}

export function createFernTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.lineCap = 'round';
  // Paper stem
  ctx.strokeStyle = '#3b642d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 124);
  ctx.quadraticCurveTo(60, 68, 66, 12);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const t = i / 8;
    const y = 110 - t * 92;
    const len = 42 * (1 - t * 0.72);
    ctx.fillStyle = i % 2 === 0 ? '#5c8c42' : '#4a7a36';
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(64, y);
      ctx.rotate(s * (0.9 - t * 0.25));
      ctx.beginPath();
      ctx.ellipse(0, -len * 0.5, 6, len * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  return toTex(c, { repeat: [1, 1] });
}

export function createRuneStoneTexture(count) {
  const c = makeCanvas(128, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#7e7d75';
  ctx.fillRect(0, 0, 128, 256);
  const rand = seededRand(600 + count);
  for (let i = 0; i < 250; i++) {
    const v = 90 + Math.floor(rand() * 60);
    ctx.fillStyle = `rgba(${v},${v},${v - 6},0.35)`;
    ctx.fillRect(rand() * 128, rand() * 256, 4 + rand() * 10, 4 + rand() * 8);
  }
  // Carved border
  ctx.strokeStyle = '#53524c';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 104, 232);
  // Rune dots
  const positions = {
    1: [[64, 128]],
    2: [[64, 88], [64, 168]],
    3: [[64, 74], [64, 128], [64, 182]],
    4: [[44, 92], [84, 92], [44, 164], [84, 164]],
    5: [[44, 78], [84, 78], [64, 128], [44, 178], [84, 178]],
  };
  for (const [dx, dy] of positions[count] || positions[1]) {
    ctx.fillStyle = '#7be6cf';
    ctx.beginPath();
    ctx.arc(dx, dy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eafffa';
    ctx.beginPath();
    ctx.arc(dx, dy, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTex(c, { repeat: [1, 1] });
}

export function createMaskTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ead9be';
  ctx.fillRect(0, 0, 256, 256);
  // Painted wood swirls
  ctx.strokeStyle = '#8b4d32';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#4c6d42';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(64, 86);
  ctx.quadraticCurveTo(96, 62, 128, 86);
  ctx.quadraticCurveTo(160, 62, 192, 86);
  ctx.stroke();
  // Hollow eyes
  ctx.fillStyle = '#241812';
  ctx.beginPath();
  ctx.ellipse(90, 122, 18, 22, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(166, 122, 18, 22, 0.15, 0, Math.PI * 2);
  ctx.fill();
  // Painted wry smile
  ctx.strokeStyle = '#241812';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(92, 178);
  ctx.quadraticCurveTo(128, 200, 164, 174);
  ctx.stroke();
  return toTex(c, { repeat: [1, 1] });
}

export function createShadowBlobTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(20,14,8,0.52)');
  g.addColorStop(0.6, 'rgba(20,14,8,0.22)');
  g.addColorStop(1, 'rgba(20,14,8,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return toTex(c, { repeat: [1, 1] });
}

export function createThimbleTexture() {
  const c = makeCanvas(64, 64);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#cfd7df';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 6; y < 64; y += 10) {
    for (let x = 6; x < 64; x += 10) {
      ctx.fillStyle = '#7e8a96';
      ctx.beginPath();
      ctx.arc(x + ((y / 10) % 2) * 4, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return toTex(c, { repeat: [1, 1] });
}

export function createPaperCritterTexture(kind) {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (kind === 'butterfly') {
    ctx.fillStyle = '#fff8e7';
    ctx.beginPath();
    ctx.ellipse(42, 48, 28, 22, -0.4, 0, Math.PI * 2);
    ctx.ellipse(86, 48, 28, 22, 0.4, 0, Math.PI * 2);
    ctx.ellipse(46, 82, 20, 16, 0.3, 0, Math.PI * 2);
    ctx.ellipse(82, 82, 20, 16, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f0a63a';
    ctx.beginPath();
    ctx.ellipse(42, 48, 23, 17, -0.4, 0, Math.PI * 2);
    ctx.ellipse(86, 48, 23, 17, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e56f42';
    ctx.beginPath();
    ctx.ellipse(46, 82, 15, 11, 0.3, 0, Math.PI * 2);
    ctx.ellipse(82, 82, 15, 11, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3c2919';
    ctx.beginPath();
    ctx.ellipse(64, 66, 6, 28, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'bunny') {
    ctx.fillStyle = '#fff9ee';
    ctx.beginPath();
    ctx.ellipse(64, 82, 26, 24, 0, 0, Math.PI * 2);
    ctx.ellipse(64, 52, 20, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(52, 26, 8, 20, -0.15, 0, Math.PI * 2);
    ctx.ellipse(76, 26, 8, 20, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8ccb4';
    ctx.beginPath();
    ctx.ellipse(64, 82, 21, 19, 0, 0, Math.PI * 2);
    ctx.ellipse(64, 52, 16, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(52, 27, 5, 16, -0.15, 0, Math.PI * 2);
    ctx.ellipse(76, 27, 5, 16, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d1e12';
    ctx.beginPath();
    ctx.arc(58, 50, 3, 0, Math.PI * 2);
    ctx.arc(70, 50, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'bird') {
    ctx.fillStyle = '#fff8e7';
    ctx.beginPath();
    ctx.ellipse(64, 66, 30, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4e8896';
    ctx.beginPath();
    ctx.ellipse(64, 66, 25, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f0a63a';
    ctx.beginPath();
    ctx.moveTo(88, 60);
    ctx.lineTo(106, 66);
    ctx.lineTo(88, 72);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2b1b10';
    ctx.beginPath();
    ctx.arc(76, 60, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // snail
    ctx.fillStyle = '#fff8e7';
    ctx.beginPath();
    ctx.ellipse(66, 86, 34, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c89b6e';
    ctx.beginPath();
    ctx.arc(56, 66, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6c4523';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(56, 66, 13, 0, Math.PI * 1.6);
    ctx.stroke();
    ctx.fillStyle = '#d9c598';
    ctx.beginPath();
    ctx.ellipse(68, 86, 28, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTex(c, { repeat: [1, 1] });
}

export function createSparkleTexture() {
  const c = makeCanvas(64, 64);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,245,195,1)');
  g.addColorStop(0.4, 'rgba(255,214,120,0.55)');
  g.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return toTex(c, { repeat: [1, 1] });
}

export function createSignboardTexture(title, subtitle = '') {
  const c = makeCanvas(256, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9e7042';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#533519';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 120);
  ctx.fillStyle = '#fff5dc';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, subtitle ? 56 : 72);
  if (subtitle) {
    ctx.font = '22px Georgia, serif';
    ctx.fillStyle = '#f3d896';
    ctx.fillText(subtitle, 128, 92);
  }
  return toTex(c, { repeat: [1, 1] });
}

export function createWaterTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = seededRand(818);
  ctx.fillStyle = '#3b95a6';
  ctx.fillRect(0, 0, 256, 256);
  // Layered aqua flow streaks (tileable vertically along V)
  for (let i = 0; i < 48; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const w = 4 + rand() * 14;
    const h = 42 + rand() * 72;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(130, 224, 232, 0.28)' : 'rgba(26, 98, 114, 0.24)';
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wrap vertically so scrolling stays seamless
    if (y - h * 0.5 < 0) {
      ctx.beginPath();
      ctx.ellipse(x, y + 256, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (y + h * 0.5 > 256) {
      ctx.beginPath();
      ctx.ellipse(x, y - 256, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Soft paper-cut white foam crests
  for (let i = 0; i < 24; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.fillStyle = 'rgba(240, 252, 255, 0.36)';
    ctx.beginPath();
    ctx.ellipse(x, y, 2 + rand() * 4, 8 + rand() * 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTex(c, { repeat: [1, 8] });
}

export function createMushroomCapTexture(baseHex = '#c64434', spotHex = '#fff3d6') {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = seededRand(baseHex.charCodeAt(1) * 31 + 17);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  // Subtle paper-felt fibers
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,245,0.08)' : 'rgba(25,15,10,0.09)';
    ctx.fillRect(rand() * 256, rand() * 256, 2 + rand() * 4, 1 + rand() * 3);
  }
  // Hand-cut cream spots with faint paper shadow ring
  for (let i = 0; i < 28; i++) {
    const x = rand() * 256;
    const y = 18 + rand() * 210;
    const rx = 8 + rand() * 14;
    const ry = 6 + rand() * 11;
    ctx.fillStyle = 'rgba(30,18,12,0.16)';
    ctx.beginPath();
    ctx.ellipse(x + 2, y + 2, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = spotHex;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTex(c, { repeat: [1, 1] });
}

export function createIconDataUrl(itemId) {
  const c = makeCanvas(64, 64);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 64, 64);
  if (itemId === 'acorn') {
    ctx.fillStyle = '#c9893d';
    ctx.beginPath();
    ctx.ellipse(32, 38, 14, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6e4020';
    ctx.beginPath();
    ctx.ellipse(32, 24, 17, 10, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(15, 22, 34, 6);
  } else if (itemId === 'feather') {
    ctx.save();
    ctx.translate(32, 32);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#c44b3b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff2d8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(0, 26);
    ctx.stroke();
    ctx.restore();
  } else if (itemId === 'pinecone') {
    ctx.fillStyle = '#7d502b';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(32, 18 + i * 9, 9 + (i === 1 || i === 2 ? 4 : 0), 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (itemId === 'thimble') {
    ctx.fillStyle = '#cfd7df';
    ctx.fillRect(18, 22, 28, 28);
    ctx.beginPath();
    ctx.arc(32, 22, 14, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#68737f';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 22, 28, 28);
  } else if (itemId === 'moss') {
    ctx.fillStyle = '#53d6b8';
    ctx.beginPath();
    ctx.arc(24, 36, 12, 0, Math.PI * 2);
    ctx.arc(40, 38, 11, 0, Math.PI * 2);
    ctx.arc(32, 26, 13, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'compass') {
    ctx.fillStyle = '#e6b23c';
    ctx.beginPath();
    ctx.arc(32, 34, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6dc';
    ctx.beginPath();
    ctx.arc(32, 34, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c44b3b';
    ctx.beginPath();
    ctx.moveTo(32, 23);
    ctx.lineTo(36, 34);
    ctx.lineTo(28, 34);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#a08c70';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', 32, 44);
  }
  return c.toDataURL();
}
