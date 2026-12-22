import * as THREE from 'three';
import { NPC_DEFS } from './data.js';
import { createCardboardTexture } from './textures.js';
import { heightAt } from './terrain.js';

export function chromaKeyToCanvas(img) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth || img.width;
  c.height = img.naturalHeight || img.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, c.width, c.height);
  const d = data.data;

  // Sample corner color as chroma-key background (handles JPEG compression variations around #FF00FF)
  const kr = d[0];
  const kg = d[1];
  const kb = d[2];

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const dist = Math.hypot(r - kr, g - kg, b - kb);
    // Also detect strongly magenta pixels anywhere near the edge
    const isMag = r > 155 && b > 140 && g < 110 && r - g > 65 && b - g > 55;
    if (dist < 95 || (isMag && dist < 145)) {
      d[i + 3] = 0;
    } else if (dist < 145) {
      const alpha = (dist - 95) / 50;
      d[i + 3] = Math.round(d[i + 3] * alpha);
      // Despill slight magenta tint on border pixels
      if (d[i] > d[i + 1] + 20 && d[i + 2] > d[i + 1] + 20) {
        const avg = (d[i] + d[i + 2]) * 0.5;
        const m = Math.max(d[i + 1], avg - 35);
        d[i] = Math.min(d[i], m);
        d[i + 2] = Math.min(d[i + 2], m);
      }
    }
  }
  ctx.putImageData(data, 0, 0);
  return c;
}

function makePlaceholderPaperCanvas(def) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 384);

  // White sticker cutout border
  ctx.fillStyle = '#fff9ea';
  ctx.beginPath();
  ctx.ellipse(128, 224, 76, 118, 0, 0, Math.PI * 2);
  ctx.ellipse(128, 108, 58, 58, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cloak / body paper layer
  ctx.fillStyle = def.color || '#4d7341';
  ctx.beginPath();
  ctx.moveTo(64, 326);
  ctx.quadraticCurveTo(72, 165, 128, 148);
  ctx.quadraticCurveTo(184, 165, 192, 326);
  ctx.closePath();
  ctx.fill();

  // Accent sash
  ctx.fillStyle = def.accent || '#e6b23c';
  ctx.fillRect(92, 226, 72, 24);

  // Head
  ctx.fillStyle = '#f0d2b1';
  ctx.beginPath();
  ctx.arc(128, 110, 44, 0, Math.PI * 2);
  ctx.fill();

  // Hood/hat
  ctx.fillStyle = def.color || '#4d7341';
  ctx.beginPath();
  ctx.arc(128, 96, 46, Math.PI, Math.PI * 2);
  ctx.fill();

  // Friendly button eyes & smile
  ctx.fillStyle = '#2a1d13';
  ctx.beginPath();
  ctx.arc(112, 112, 5, 0, Math.PI * 2);
  ctx.arc(144, 112, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5c3b24';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(128, 120, 13, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // Name banner
  ctx.fillStyle = '#f6eed8';
  ctx.strokeStyle = '#6c4928';
  ctx.lineWidth = 3;
  ctx.fillRect(28, 332, 200, 38);
  ctx.strokeRect(28, 332, 200, 38);
  ctx.fillStyle = '#3c2919';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(def.name, 128, 356);
  return c;
}

function makeNameTagTexture(text) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 56;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(246, 238, 216, 0.92)';
  ctx.strokeStyle = '#7c5630';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(8, 8, 240, 40, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3c2919';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 128, 35);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function buildNpcs(scene, colliders) {
  const cardboard = createCardboardTexture('#b58b5c');
  const baseMat = new THREE.MeshStandardMaterial({ map: cardboard, roughness: 0.95 });
  const npcs = [];
  const portraits = {};

  for (const def of NPC_DEFS) {
    const group = new THREE.Group();
    const y = heightAt(def.x, def.z);
    group.position.set(def.x, y, def.z);

    // Corrugated cardboard disc stand base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.14, 14), baseMat);
    base.position.y = 0.07;
    base.receiveShadow = true;
    base.castShadow = true;
    group.add(base);

    // Start immediately with placeholder paper canvas so the game never blocks
    const placeholder = makePlaceholderPaperCanvas(def);
    portraits[def.id] = placeholder.toDataURL();
    const initTex = new THREE.CanvasTexture(placeholder);
    initTex.colorSpace = THREE.SRGBColorSpace;

    const planeMat = new THREE.MeshStandardMaterial({
      map: initTex,
      alphaTest: 0.3,
      transparent: true,
      side: THREE.DoubleSide,
      roughness: 0.9,
    });
    const figure = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.45), planeMat);
    figure.position.y = 1.3;
    figure.castShadow = true;
    group.add(figure);

    // Floating name tag (visible within 8 units)
    const tag = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: makeNameTagTexture(def.name), transparent: true })
    );
    tag.position.set(0, 2.85, 0);
    tag.scale.set(2.1, 0.46, 1);
    tag.visible = false;
    group.add(tag);

    scene.add(group);
    colliders.add({ x: def.x, z: def.z, r: 0.72, kind: 'npc' });

    // Asynchronously load generated PNG portrait and chroma-key it
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const keyed = chromaKeyToCanvas(img);
        const tex = new THREE.CanvasTexture(keyed);
        tex.colorSpace = THREE.SRGBColorSpace;
        planeMat.map = tex;
        planeMat.needsUpdate = true;
        // Adjust aspect ratio cleanly
        const aspect = keyed.width / Math.max(1, keyed.height);
        figure.scale.set(Math.min(1.35, Math.max(0.7, aspect / 0.71)), 1, 1);
        portraits[def.id] = keyed.toDataURL();
      } catch {
        // fallback stays visible
      }
    };
    img.src = `./assets/npcs/${def.id}.png`;

    npcs.push({
      def,
      group,
      figure,
      tag,
      home: { x: def.x, z: def.z },
      phase: Math.random() * Math.PI * 2,
    });
  }

  return {
    npcs,
    portraits,
    gatherAtGrove() {
      npcs.forEach((n, i) => {
        const a = (i / npcs.length) * Math.PI * 2;
        const gx = -40 + Math.cos(a) * 10.5;
        const gz = -250 + Math.sin(a) * 10.5;
        n.group.position.set(gx, heightAt(gx, gz), gz);
        n.def.x = gx;
        n.def.z = gz;
      });
    },
    update(t, camera, playerPos) {
      for (const n of npcs) {
        // Y-axis billboard facing camera
        const dx = camera.position.x - n.group.position.x;
        const dz = camera.position.z - n.group.position.z;
        n.figure.rotation.y = Math.atan2(dx, dz);
        // Gentle paper sway/bob
        n.figure.rotation.z = Math.sin(t * 1.6 + n.phase) * 0.03;
        n.figure.position.y = 1.3 + Math.sin(t * 2.1 + n.phase) * 0.04;
        // Show tag within 8 units
        const dist = Math.hypot(playerPos.x - n.group.position.x, playerPos.z - n.group.position.z);
        n.tag.visible = dist < 8.5;
      }
    },
  };
}
