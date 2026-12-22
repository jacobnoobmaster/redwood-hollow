import * as THREE from 'three';
import {
  createKnitTexture,
  createFeltTexture,
  createCardboardTexture,
  createCerealBoxTexture,
  createMaskTexture,
  createShadowBlobTexture,
} from './textures.js';

const shadowTex = createShadowBlobTexture();

export function makeContactShadow(radius = 0.85) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.75 })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.04;
  return m;
}

export function createExplorerModel() {
  const root = new THREE.Group();
  root.add(makeContactShadow(0.75));

  const sweaterTex = createKnitTexture('#487740', '#639453');
  const feltSkin = new THREE.MeshStandardMaterial({ map: createFeltTexture('#ecc8a4', 11), roughness: 0.92 });
  const feltGreen = new THREE.MeshStandardMaterial({ map: createFeltTexture('#3e6838', 12), roughness: 0.94 });
  const feltBrown = new THREE.MeshStandardMaterial({ map: createFeltTexture('#6b4428', 13), roughness: 0.92 });
  const sweaterMat = new THREE.MeshStandardMaterial({ map: sweaterTex, roughness: 0.9 });
  const buttonMat = new THREE.MeshStandardMaterial({ color: '#1f1712', roughness: 0.35, metalness: 0.1 });

  const body = new THREE.Group();
  root.add(body);

  // Legs + button shoes
  const legGeo = new THREE.CylinderGeometry(0.11, 0.1, 0.52, 8);
  const legL = new THREE.Group();
  legL.position.set(-0.16, 0.55, 0);
  const legLMesh = new THREE.Mesh(legGeo, feltBrown);
  legLMesh.position.y = -0.25;
  legLMesh.castShadow = true;
  const shoeL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), buttonMat);
  shoeL.scale.set(1, 0.65, 1.35);
  shoeL.position.set(0, -0.5, 0.06);
  legL.add(legLMesh, shoeL);

  const legR = new THREE.Group();
  legR.position.set(0.16, 0.55, 0);
  const legRMesh = new THREE.Mesh(legGeo, feltBrown);
  legRMesh.position.y = -0.25;
  legRMesh.castShadow = true;
  const shoeR = shoeL.clone();
  legR.add(legRMesh, shoeR);
  body.add(legL, legR);

  // Knit torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.72, 10), sweaterMat);
  torso.position.y = 0.92;
  torso.castShadow = true;
  body.add(torso);

  // Felt cloak (draped open cone behind)
  const cloak = new THREE.Mesh(
    new THREE.ConeGeometry(0.56, 0.95, 10, 1, true, Math.PI * 0.25, Math.PI * 1.5),
    new THREE.MeshStandardMaterial({ map: createFeltTexture('#594935', 14), roughness: 0.96, side: THREE.DoubleSide })
  );
  cloak.position.set(0, 0.92, -0.08);
  cloak.rotation.y = Math.PI;
  cloak.castShadow = true;
  body.add(cloak);

  // Arms
  const armGeo = new THREE.CylinderGeometry(0.085, 0.08, 0.5, 8);
  const armL = new THREE.Group();
  armL.position.set(-0.37, 1.18, 0);
  const armLMesh = new THREE.Mesh(armGeo, sweaterMat);
  armLMesh.position.y = -0.22;
  armLMesh.castShadow = true;
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), feltSkin);
  handL.position.y = -0.46;
  armL.add(armLMesh, handL);

  const armR = new THREE.Group();
  armR.position.set(0.37, 1.18, 0);
  const armRMesh = new THREE.Mesh(armGeo, sweaterMat);
  armRMesh.position.y = -0.22;
  armRMesh.castShadow = true;
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), feltSkin);
  handR.position.y = -0.46;
  // Twig staff in right hand
  const staff = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.045, 1.45, 6),
    new THREE.MeshStandardMaterial({ color: '#694326', roughness: 0.95 })
  );
  staff.position.set(0.05, -0.35, 0.25);
  staff.rotation.x = 0.22;
  staff.castShadow = true;
  armR.add(armRMesh, handR, staff);
  body.add(armL, armR);

  // Stitched doll head
  const head = new THREE.Group();
  head.position.y = 1.56;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), feltSkin);
  skull.castShadow = true;
  head.add(skull);

  // Mismatched button eyes (front is +Z)
  const eyeL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10), buttonMat);
  eyeL.rotation.x = Math.PI / 2;
  eyeL.position.set(-0.12, 0.04, 0.32);
  const eyeR = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.03, 10),
    new THREE.MeshStandardMaterial({ color: '#3b3328', roughness: 0.35 })
  );
  eyeR.rotation.x = Math.PI / 2;
  eyeR.position.set(0.12, 0.05, 0.31);
  head.add(eyeL, eyeR);

  // Pointed felt hood/cap with feather
  const capBase = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), feltGreen);
  capBase.position.y = 0.04;
  capBase.castShadow = true;
  const capTail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.78, 8), feltGreen);
  capTail.position.set(0, 0.16, -0.36);
  capTail.rotation.x = -1.25;
  capTail.castShadow = true;
  const feather = new THREE.Mesh(
    new THREE.ConeGeometry(0.05, 0.36, 4),
    new THREE.MeshStandardMaterial({ color: '#c84b36', roughness: 0.85 })
  );
  feather.position.set(0.22, 0.28, -0.05);
  feather.rotation.z = -0.5;
  head.add(capBase, capTail, feather);
  body.add(head);

  return {
    root,
    parts: { body, legL, legR, armL, armR, cloak, head },
  };
}

export function createPippinModel() {
  const root = new THREE.Group();
  root.add(makeContactShadow(0.55));
  const fleece = new THREE.MeshStandardMaterial({ map: createFeltTexture('#d96e2c', 21), roughness: 0.94 });
  const cream = new THREE.MeshStandardMaterial({ map: createFeltTexture('#f5e8cc', 22), roughness: 0.94 });
  const scarfMat = new THREE.MeshStandardMaterial({ map: createKnitTexture('#4e8245', '#6aa35e'), roughness: 0.9 });
  const btn = new THREE.MeshStandardMaterial({ color: '#1b1410', roughness: 0.35 });

  const body = new THREE.Group();
  root.add(body);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.42, 6, 10), fleece);
  torso.rotation.x = Math.PI / 2;
  torso.position.y = 0.42;
  torso.castShadow = true;
  body.add(torso);

  // Legs
  const legs = [];
  for (const [lx, lz] of [[-0.14, 0.22], [0.14, 0.22], [-0.14, -0.22], [0.14, -0.22]]) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.34, 6), fleece);
    l.position.set(lx, 0.17, lz);
    l.castShadow = true;
    body.add(l);
    legs.push(l);
  }

  // Head
  const head = new THREE.Group();
  head.position.set(0, 0.64, 0.34);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), fleece);
  skull.castShadow = true;
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 6), cream);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.04, 0.22);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), btn);
  nose.position.set(0, -0.02, 0.34);
  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 5), fleece);
  earL.position.set(-0.14, 0.22, 0);
  earL.rotation.z = 0.2;
  const earR = earL.clone();
  earR.position.x = 0.14;
  earR.rotation.z = -0.2;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), btn);
  eyeL.position.set(-0.11, 0.06, 0.2);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.052, 6, 6), btn);
  eyeR.position.set(0.11, 0.07, 0.19);
  head.add(skull, snout, nose, earL, earR, eyeL, eyeR);
  body.add(head);

  // Loose green yarn scarf
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.06, 6, 12), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.set(0, 0.52, 0.22);
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.36), scarfMat);
  scarfTail.position.set(0.18, 0.44, 0.02);
  scarfTail.rotation.y = 0.4;
  body.add(scarf, scarfTail);

  // Stuffed wagging tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.46, -0.34);
  const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.58, 7), fleece);
  tailMesh.rotation.x = -1.1;
  tailMesh.position.set(0, 0.14, -0.22);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), cream);
  tailTip.position.set(0, 0.24, -0.44);
  tailPivot.add(tailMesh, tailTip);
  body.add(tailPivot);

  // "!" paper speech bubble (hidden until yipping)
  const bCanvas = document.createElement('canvas');
  bCanvas.width = 64;
  bCanvas.height = 64;
  const bctx = bCanvas.getContext('2d');
  bctx.fillStyle = '#fff8e2';
  bctx.strokeStyle = '#3c2919';
  bctx.lineWidth = 4;
  bctx.beginPath();
  bctx.arc(32, 30, 24, 0, Math.PI * 2);
  bctx.fill();
  bctx.stroke();
  bctx.fillStyle = '#c84b36';
  bctx.font = 'bold 38px Georgia, serif';
  bctx.textAlign = 'center';
  bctx.fillText('!', 32, 43);
  const bTex = new THREE.CanvasTexture(bCanvas);
  bTex.colorSpace = THREE.SRGBColorSpace;
  const bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: bTex, transparent: true }));
  bubble.position.set(0, 1.45, 0.2);
  bubble.scale.set(0.65, 0.65, 1);
  bubble.visible = false;
  root.add(bubble);

  return { root, parts: { body, head, legs, tailPivot, scarfTail, bubble } };
}

export function createBarnabyAndStall() {
  const root = new THREE.Group();
  root.add(makeContactShadow(2.2));

  // Cut-up cereal box stall
  const boxTex = createCerealBoxTexture();
  const cbTex = createCardboardTexture('#ba9260');
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 1.35, 1.6),
    [
      new THREE.MeshStandardMaterial({ map: cbTex, roughness: 0.92 }),
      new THREE.MeshStandardMaterial({ map: cbTex, roughness: 0.92 }),
      new THREE.MeshStandardMaterial({ map: cbTex, roughness: 0.92 }),
      new THREE.MeshStandardMaterial({ map: cbTex, roughness: 0.92 }),
      new THREE.MeshStandardMaterial({ map: boxTex, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ map: cbTex, roughness: 0.92 }),
    ]
  );
  counter.position.set(0, 0.68, 0.6);
  counter.castShadow = true;
  counter.receiveShadow = true;
  root.add(counter);

  // Bottle-cap trays on counter
  const capMat = new THREE.MeshStandardMaterial({ color: '#c44b3b', roughness: 0.35, metalness: 0.5 });
  for (const cx of [-0.9, 0, 0.9]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.08, 12), capMat);
    cap.position.set(cx, 1.4, 0.85);
    root.add(cap);
  }

  // Awning poles + striped paper roof
  const poleMat = new THREE.MeshStandardMaterial({ color: '#6b4728', roughness: 0.95 });
  for (const px of [-1.6, 1.6]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.0, 6), poleMat);
    p.position.set(px, 1.5, 1.1);
    root.add(p);
  }
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.14, 2.5),
    new THREE.MeshStandardMaterial({ color: '#cf5e42', roughness: 0.88 })
  );
  awning.position.set(0, 2.95, 0.25);
  awning.rotation.x = 0.22;
  awning.castShadow = true;
  root.add(awning);

  // Barnaby (round charcoal felt badger in knitted vest)
  const badger = new THREE.Group();
  badger.position.set(0, 0, -0.55);
  const charcoal = new THREE.MeshStandardMaterial({ map: createFeltTexture('#3c3c3c', 31), roughness: 0.95 });
  const gray = new THREE.MeshStandardMaterial({ map: createFeltTexture('#bcbcbc', 32), roughness: 0.95 });
  const vest = new THREE.MeshStandardMaterial({ map: createKnitTexture('#7c4d35', '#9c6648'), roughness: 0.9 });
  const brass = new THREE.MeshStandardMaterial({ color: '#e6b84c', metalness: 0.85, roughness: 0.25 });

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.78, 12, 10), vest);
  belly.scale.set(1, 1.15, 0.92);
  belly.position.y = 1.05;
  belly.castShadow = true;
  const brooch = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 12), brass);
  brooch.position.set(0.24, 1.38, 0.66);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.52, 12, 10), charcoal);
  head.position.set(0, 2.02, 0.1);
  head.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.68, 0.56), gray);
  stripe.position.set(0, 2.05, 0.26);
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.38, 8), gray);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, 1.92, 0.65);
  badger.add(belly, brooch, head, stripe, snout);
  root.add(badger);

  return { root, badger };
}

export function createAldermanHootModel() {
  const root = new THREE.Group();
  root.add(makeContactShadow(0.7));
  const yarn = new THREE.MeshStandardMaterial({ map: createKnitTexture('#8e6a46', '#ad8358'), roughness: 0.95 });
  const cream = new THREE.MeshStandardMaterial({ map: createFeltTexture('#e9d9b8', 41), roughness: 0.95 });
  const beakMat = new THREE.MeshStandardMaterial({ color: '#e5b23c', roughness: 0.7 });
  const brass = new THREE.MeshStandardMaterial({ color: '#d8aa38', metalness: 0.85, roughness: 0.25 });

  // Mossy stone perch
  const perch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.75, 0.65, 8),
    new THREE.MeshStandardMaterial({ color: '#6b7562', roughness: 0.96 })
  );
  perch.position.y = 0.32;
  perch.castShadow = true;
  root.add(perch);

  const owl = new THREE.Group();
  owl.position.y = 0.65;
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 10), yarn);
  body.scale.set(1, 1.25, 0.95);
  body.position.y = 0.68;
  body.castShadow = true;
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), cream);
  chest.position.set(0, 0.62, 0.25);

  const head = new THREE.Group();
  head.position.set(0, 1.38, 0.08);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), yarn);
  const tuftL = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 5), yarn);
  tuftL.position.set(-0.28, 0.36, 0);
  tuftL.rotation.z = 0.35;
  const tuftR = tuftL.clone();
  tuftR.position.x = 0.28;
  tuftR.rotation.z = -0.35;
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 4), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.02, 0.44);
  // Twin brass-button spectacles
  const specL = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 6, 14), brass);
  specL.position.set(-0.15, 0.08, 0.39);
  const specR = specL.clone();
  specR.position.x = 0.15;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.025), brass);
  bridge.position.set(0, 0.08, 0.4);
  head.add(skull, tuftL, tuftR, beak, specL, specR, bridge);

  owl.add(body, chest, head);
  root.add(owl);

  return { root, head, owl };
}

export function createBriarMaskModel() {
  const root = new THREE.Group();
  root.add(makeContactShadow(0.65));

  const wireMat = new THREE.MeshStandardMaterial({ color: '#1f1c1c', roughness: 0.92 });
  const maskMat = new THREE.MeshStandardMaterial({ map: createMaskTexture(), roughness: 0.85 });

  // Lanky pipe-cleaner legs
  for (const sx of [-0.22, 0.22]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, 0, 0),
      new THREE.Vector3(sx * 1.4, 0.85, 0.12),
      new THREE.Vector3(sx * 0.7, 1.65, 0),
    ]);
    const leg = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.055, 6, false), wireMat);
    leg.castShadow = true;
    root.add(leg);
  }

  // Frayed black yarn torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 1.25, 8), wireMat);
  torso.position.y = 2.15;
  torso.castShadow = true;
  root.add(torso);

  // Pipe-cleaner arms
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.18, 2.55, 0),
      new THREE.Vector3(side * 0.72, 2.25, 0.22),
      new THREE.Vector3(side * 0.95, 1.55, 0.1),
    ]);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.048, 6, false), wireMat);
    root.add(arm);
  }

  // Painted papier-mache mask head
  const head = new THREE.Group();
  head.position.set(0, 3.05, 0.08);
  const mask = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), maskMat);
  mask.scale.set(0.95, 1.15, 0.55);
  mask.castShadow = true;
  head.add(mask);
  root.add(head);

  return { root, head };
}
