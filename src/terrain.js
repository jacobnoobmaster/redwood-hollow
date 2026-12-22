import * as THREE from 'three';
import { REGIONS, PATHS, RIVERS, HOLLOW_LOG_ENTRANCES } from './data.js';
import { createStoneTexture, createWaterTexture } from './textures.js';

export function distToSegment(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lenSq));
  const cx = ax + dx * t;
  const cz = az + dz * t;
  return Math.hypot(px - cx, pz - cz);
}

export function distToAnyPath(x, z) {
  let min = Infinity;
  for (const poly of PATHS) {
    for (let i = 0; i < poly.length - 1; i++) {
      const d = distToSegment(x, z, poly[i][0], poly[i][1], poly[i + 1][0], poly[i + 1][1]);
      if (d < min) min = d;
    }
  }
  return min;
}

export function distToNearestRegion(x, z) {
  let best = { region: REGIONS[0], dist: Infinity, edge: Infinity };
  for (const r of REGIONS) {
    const d = Math.hypot(x - r.x, z - r.z);
    const e = d - r.r;
    if (e < best.edge) best = { region: r, dist: d, edge: e };
  }
  return best;
}

export function getRegionAt(x, z) {
  let best = REGIONS[0];
  let bestScore = Infinity;
  for (const r of REGIONS) {
    const d = Math.hypot(x - r.x, z - r.z) / r.r;
    if (d < bestScore) {
      bestScore = d;
      best = r;
    }
  }
  return best;
}

export function distToAnyRiver(x, z) {
  let best = { dist: Infinity, halfWidth: 4, depth: 0, river: null };
  for (const r of RIVERS) {
    const pts = r.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = distToSegment(x, z, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
      if (d < best.dist) {
        best = { dist: d, halfWidth: r.halfWidth, depth: r.depth, river: r };
      }
    }
  }
  return best;
}

export function getSurfaceAt(x, z, gates) {
  // Rebuilt ravine rope bridge (check before river so deck plays wood footsteps!)
  if (gates?.G4) {
    const dx = x + 95;
    const dz = z + 96;
    if (Math.hypot(dx, dz) < 23) {
      const bDist = Math.abs((x + 84) * -40 - (z + 76) * -22) / 45.65;
      if (bDist < 2.4) return 'wood';
    }
  }
  // Moonlit Cave underground pool or wading in any river/brook
  if (Math.hypot(x - 45, z + 197) < 6.6) return 'water';
  const rv = distToAnyRiver(x, z);
  if (rv.dist < rv.halfWidth + 0.5) return 'water';
  // Stone tiles & cave rock floor
  if (distToAnyPath(x, z) < 1.9 || Math.hypot(x - 45, z + 195) < 22) return 'stone';
  // Dirt trail edges
  if (distToAnyPath(x, z) < 4.5) return 'dirt';
  // Redwood forest floor / moss
  return 'grass';
}

// Ravine groove along the rope bridge between B (-70,-50) and F (-120,-140)
export function bridgeFactor(x, z) {
  // Perpendicular strip crossing (-94, -94)
  const d = distToSegment(x, z, -125, -75, -60, -112);
  if (d > 8) return 0;
  return Math.max(0, 1 - d / 8);
}

function uncarvedHeightAt(x, z) {
  const n =
    Math.sin(x * 0.035) * Math.cos(z * 0.031) * 1.6 +
    Math.sin(x * 0.08 + z * 0.06) * 0.55 +
    Math.cos(z * 0.045 - x * 0.02) * 0.65;

  let flat = 1;
  for (const r of REGIONS) {
    const d = Math.hypot(x - r.x, z - r.z);
    if (d < r.r + 10) {
      const f = Math.max(0, Math.min(1, (d - r.r + 4) / 14));
      flat = Math.min(flat, f * f);
    }
  }
  const pd = distToAnyPath(x, z);
  if (pd < 8) {
    const f = Math.max(0, Math.min(1, (pd - 2.5) / 5.5));
    flat = Math.min(flat, f * f);
  }
  for (const log of HOLLOW_LOG_ENTRANCES) {
    const ld = Math.hypot(x - log.x, z - log.z);
    if (ld < log.length * 0.9) {
      flat = Math.min(flat, Math.max(0, (ld - log.length * 0.55) / (log.length * 0.35)));
    }
  }

  let h = (n + 1.1) * 0.72 * flat;

  // Gently elevate northern regions so the world climbs like a diorama
  if (z < -20) h += Math.min(3.8, (-z - 20) * 0.015);
  return h;
}

export function heightAt(x, z) {
  let h = uncarvedHeightAt(x, z);
  // Smooth riverbed carve + ravine dip under rope bridge (use max carve so no double-dig)
  const bf = bridgeFactor(x, z);
  let carve = bf > 0 ? bf * bf * 3.8 : 0;
  const rv = distToAnyRiver(x, z);
  const bankR = rv.halfWidth * 1.65;
  if (rv.dist < bankR) {
    const t = Math.max(0, Math.min(1, 1 - rv.dist / bankR));
    const smooth = t * t * (3 - 2 * t);
    carve = Math.max(carve, smooth * rv.depth);
  }
  return h - carve;
}

// Spatial hash grid for circle colliders (trees, rocks, gates, NPCs)
export class ColliderGrid {
  constructor(cellSize = 12) {
    this.cellSize = cellSize;
    this.cells = new Map();
    this.all = [];
  }

  _key(cx, cz) {
    return `${cx},${cz}`;
  }

  add(collider) {
    // collider: { id?, x, z, r, active: true, kind? }
    collider.active = collider.active ?? true;
    this.all.push(collider);
    const minX = Math.floor((collider.x - collider.r) / this.cellSize);
    const maxX = Math.floor((collider.x + collider.r) / this.cellSize);
    const minZ = Math.floor((collider.z - collider.r) / this.cellSize);
    const maxZ = Math.floor((collider.z + collider.r) / this.cellSize);
    for (let cx = minX; cx <= maxX; cx++) {
      for (let cz = minZ; cz <= maxZ; cz++) {
        const k = this._key(cx, cz);
        if (!this.cells.has(k)) this.cells.set(k, []);
        this.cells.get(k).push(collider);
      }
    }
    return collider;
  }

  resolveCircle(x, z, radius) {
    let nx = x;
    let nz = z;
    const minX = Math.floor((nx - radius - 3) / this.cellSize);
    const maxX = Math.floor((nx + radius + 3) / this.cellSize);
    const minZ = Math.floor((nz - radius - 3) / this.cellSize);
    const maxZ = Math.floor((nz + radius + 3) / this.cellSize);
    const checked = new Set();
    for (let cx = minX; cx <= maxX; cx++) {
      for (let cz = minZ; cz <= maxZ; cz++) {
        const list = this.cells.get(this._key(cx, cz));
        if (!list) continue;
        for (const c of list) {
          if (!c.active || checked.has(c)) continue;
          checked.add(c);
          const dx = nx - c.x;
          const dz = nz - c.z;
          const minDist = radius + c.r;
          const d2 = dx * dx + dz * dz;
          if (d2 < minDist * minDist) {
            const d = Math.sqrt(d2) || 0.001;
            const push = minDist - d;
            nx += (dx / d) * push;
            nz += (dz / d) * push;
          }
        }
      }
    }
    return { x: nx, z: nz };
  }

  queryNearby(x, z, range) {
    const out = [];
    const seen = new Set();
    const minX = Math.floor((x - range) / this.cellSize);
    const maxX = Math.floor((x + range) / this.cellSize);
    const minZ = Math.floor((z - range) / this.cellSize);
    const maxZ = Math.floor((z + range) / this.cellSize);
    for (let cx = minX; cx <= maxX; cx++) {
      for (let cz = minZ; cz <= maxZ; cz++) {
        const list = this.cells.get(this._key(cx, cz));
        if (!list) continue;
        for (const c of list) {
          if (!c.active || seen.has(c)) continue;
          seen.add(c);
          if (Math.hypot(c.x - x, c.z - z) <= range + c.r) out.push(c);
        }
      }
    }
    return out;
  }
}

export function buildTerrain(scene) {
  const size = 680;
  const segs = 210;
  // Center terrain north to cover Ancient Grove and endless deep forest
  const centerZ = -125;
  const geo = new THREE.PlaneGeometry(size, size, segs, segs);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, centerZ);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cMoss = new THREE.Color('#5a7a42');
  const cMossDark = new THREE.Color('#3f5d32');
  const cDirt = new THREE.Color('#8f6f47');
  const cCave = new THREE.Color('#3f484b');
  const cBank = new THREE.Color('#6b7a62');
  const cBed = new THREE.Color('#34585c');
  const cTmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = heightAt(x, z);
    pos.setY(i, y);

    const pd = distToAnyPath(x, z);
    const mossMix = (Math.sin(x * 0.09) * Math.cos(z * 0.08) + 1) * 0.5;
    cTmp.copy(cMossDark).lerp(cMoss, mossMix);

    if (pd < 4.5) {
      const t = Math.max(0, 1 - pd / 4.5);
      cTmp.lerp(cDirt, t * 0.82);
    }
    const rv = distToAnyRiver(x, z);
    if (rv.dist < rv.halfWidth * 1.45) {
      const bt = Math.max(0, 1 - rv.dist / (rv.halfWidth * 1.45));
      cTmp.lerp(cBank, bt * 0.72);
      if (rv.dist < rv.halfWidth) {
        const bedT = Math.max(0, 1 - rv.dist / rv.halfWidth);
        cTmp.lerp(cBed, bedT * 0.85);
      }
    }
    const caveDist = Math.hypot(x - 45, z + 195);
    if (caveDist < 28) {
      const t = Math.max(0, 1 - caveDist / 28);
      cTmp.lerp(cCave, t * 0.85);
    }
    colors[i * 3] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.96,
    metalness: 0.0,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  scene.add(mesh);

  // Instanced flat stone path tiles
  const stoneTex = createStoneTexture();
  const stonePositions = [];
  for (const poly of PATHS) {
    for (let i = 0; i < poly.length - 1; i++) {
      const [ax, az] = poly[i];
      const [bx, bz] = poly[i + 1];
      const len = Math.hypot(bx - ax, bz - az);
      const steps = Math.max(1, Math.floor(len / 2.3));
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const x = ax + (bx - ax) * t + (Math.sin(s * 7.3 + i) * 0.55);
        const z = az + (bz - az) * t + (Math.cos(s * 5.1 + i) * 0.45);
        // Skip ravine gap where the wooden bridge goes
        if (bridgeFactor(x, z) > 0.25) continue;
        stonePositions.push({
          x,
          z,
          y: heightAt(x, z) + 0.06,
          rot: (s * 1.9 + i) % (Math.PI * 2),
          sx: 0.9 + ((s * 37) % 10) * 0.05,
          sz: 0.75 + ((s * 23) % 10) * 0.05,
        });
      }
    }
  }

  const tileGeo = new THREE.CylinderGeometry(1.05, 1.15, 0.16, 7);
  const tileMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    roughness: 0.9,
    color: '#b6b19f',
  });
  const tiles = new THREE.InstancedMesh(tileGeo, tileMat, stonePositions.length);
  tiles.receiveShadow = true;
  const dummy = new THREE.Object3D();
  stonePositions.forEach((p, idx) => {
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, p.rot, 0);
    dummy.scale.set(p.sx, 1, p.sz);
    dummy.updateMatrix();
    tiles.setMatrixAt(idx, dummy.matrix);
  });
  tiles.instanceMatrix.needsUpdate = true;
  scene.add(tiles);

  // ===== Winding animated storybook river ribbons =====
  const waterTex = createWaterTexture();
  const waterMat = new THREE.MeshStandardMaterial({
    map: waterTex,
    transparent: true,
    opacity: 0.86,
    roughness: 0.16,
    metalness: 0.18,
    emissive: '#174f5c',
    emissiveIntensity: 0.24,
    side: THREE.DoubleSide,
  });

  for (const r of RIVERS) {
    const pts = r.points.map(([rx, rz]) => new THREE.Vector3(rx, uncarvedHeightAt(rx, rz) - 0.58, rz));
    const curve = new THREE.CatmullRomCurve3(pts);
    const segsR = 72;
    const hw = r.halfWidth * 1.18;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= segsR; i++) {
      const t = i / segsR;
      const p = curve.getPoint(t);
      const tan = curve.getTangent(t);
      const perpX = -tan.z;
      const perpZ = tan.x;
      const plen = Math.hypot(perpX, perpZ) || 1;
      const nx = perpX / plen;
      const nz = perpZ / plen;

      positions.push(p.x - nx * hw, p.y, p.z - nz * hw);
      positions.push(p.x + nx * hw, p.y, p.z + nz * hw);
      uvs.push(0, t * 2);
      uvs.push(1, t * 2);

      if (i < segsR) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }

    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    rGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    rGeo.setIndex(indices);
    rGeo.computeVertexNormals();
    const rMesh = new THREE.Mesh(rGeo, waterMat);
    rMesh.receiveShadow = true;
    scene.add(rMesh);
  }

  return {
    mesh,
    tiles,
    update(dt) {
      waterTex.offset.y -= dt * 0.24;
    },
  };
}
