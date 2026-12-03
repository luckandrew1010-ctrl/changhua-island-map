import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

let sharedShadowMat = null;
let sharedHoloPadMat = null;
const geoCache = new Map();
const matCache = new Map();

function cachedGeo(key, factory) {
  if (geoCache.has(key)) return geoCache.get(key);
  const g = factory();
  geoCache.set(key, g);
  return g;
}

function getBlobShadowMaterial() {
  if (sharedShadowMat) return sharedShadowMat;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(33, 29, 29, 0.36)');
  grad.addColorStop(1, 'rgba(33, 29, 29, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  sharedShadowMat = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false
  });
  return sharedShadowMat;
}

function getHoloPadMaterial() {
  if (sharedHoloPadMat) return sharedHoloPadMat;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 6, 32, 32, 30);
  grad.addColorStop(0, 'rgba(0, 240, 255, 0.55)');
  grad.addColorStop(0.65, 'rgba(0, 240, 255, 0.22)');
  grad.addColorStop(1, 'rgba(0, 240, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  sharedHoloPadMat = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false
  });
  return sharedHoloPadMat;
}

function toonMat(color, opts = {}) {
  const roughness = opts.roughness ?? 0.58;
  const metalness = opts.metalness ?? 0.04;
  const emissive = opts.emissive ?? '';
  const emissiveIntensity = emissive ? (opts.emissiveIntensity ?? 0.22) : 0;
  const transparent = Boolean(opts.transparent);
  const opacity = opts.opacity ?? 1.0;
  const key = `${color}_${roughness}_${metalness}_${emissive}_${emissiveIntensity}_${transparent}_${opacity}`;
  if (matCache.has(key)) return matCache.get(key);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    transparent,
    opacity,
    ...(emissive
      ? { emissive: new THREE.Color(emissive), emissiveIntensity }
      : {})
  });
  matCache.set(key, mat);
  return mat;
}

function buildHeadgear(headPivot, hatType, hatColor, hairColor) {
  const hairMat = toonMat(hairColor, { roughness: 0.72 });
  const hatMat = toonMat(hatColor, { roughness: 0.45 });
  const whiteMat = toonMat('#fffaf2', { roughness: 0.4 });

  const hairBack = new THREE.Mesh(
    cachedGeo('hairBack', () => new THREE.SphereGeometry(0.152, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    hairMat
  );
  hairBack.rotation.x = -0.38;
  hairBack.position.set(0, 0.015, -0.01);
  headPivot.add(hairBack);

  if (hatType === 'baseball' || hatType === 'cap') {
    const dome = new THREE.Mesh(
      cachedGeo('capDome', () => new THREE.SphereGeometry(0.158, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52)),
      hatMat
    );
    dome.position.y = 0.025;
    const visor = new THREE.Mesh(
      cachedGeo('capVisor', () => new THREE.CylinderGeometry(0.155, 0.155, 0.02, 14, 1, false, -Math.PI * 0.42, Math.PI * 0.84)),
      hatMat
    );
    visor.position.set(0, 0.035, 0.075);
    const badge = new THREE.Mesh(
      cachedGeo('capBadge', () => new THREE.SphereGeometry(0.026, 8, 8)),
      toonMat('#fcea8b')
    );
    badge.position.set(0, 0.105, 0.145);
    headPivot.add(dome, visor, badge);
  } else if (hatType === 'glasses') {
    const bangGeo = cachedGeo('bang', () => new THREE.SphereGeometry(0.068, 10, 10));
    const bangL = new THREE.Mesh(bangGeo, hairMat);
    bangL.position.set(-0.07, 0.095, 0.105);
    const bangR = new THREE.Mesh(bangGeo, hairMat);
    bangR.position.set(0.07, 0.095, 0.105);
    headPivot.add(bangL, bangR);

    const frameMat = toonMat('#363130', { roughness: 0.3, metalness: 0.3 });
    const ringGeo = cachedGeo('glassRing', () => new THREE.TorusGeometry(0.042, 0.008, 8, 16));
    const lensL = new THREE.Mesh(ringGeo, frameMat);
    lensL.position.set(-0.055, -0.005, 0.145);
    const lensR = new THREE.Mesh(ringGeo, frameMat);
    lensR.position.set(0.055, -0.005, 0.145);
    const bridge = new THREE.Mesh(
      cachedGeo('glassBridge', () => new THREE.BoxGeometry(0.036, 0.01, 0.01)),
      frameMat
    );
    bridge.position.set(0, 0.005, 0.148);
    headPivot.add(lensL, lensR, bridge);
  } else if (hatType === 'sprout') {
    const hat = new THREE.Mesh(
      cachedGeo('sproutHat', () => new THREE.CylinderGeometry(0.14, 0.17, 0.09, 14)),
      hatMat
    );
    hat.position.y = 0.095;
    const brim = new THREE.Mesh(
      cachedGeo('sproutBrim', () => new THREE.CylinderGeometry(0.20, 0.21, 0.02, 14)),
      hatMat
    );
    brim.position.y = 0.055;
    const stem = new THREE.Mesh(
      cachedGeo('sproutStem', () => new THREE.CylinderGeometry(0.01, 0.012, 0.08, 6)),
      toonMat('#4ea35a')
    );
    stem.position.y = 0.17;
    const leafMat = toonMat('#74c465', { roughness: 0.5 });
    const leafGeo = cachedGeo('sproutLeaf', () => new THREE.SphereGeometry(0.038, 8, 8));
    const leafL = new THREE.Mesh(leafGeo, leafMat);
    leafL.scale.set(1.3, 0.45, 0.8);
    leafL.position.set(-0.035, 0.21, 0);
    leafL.rotation.z = 0.45;
    const leafR = new THREE.Mesh(leafGeo, leafMat);
    leafR.scale.set(1.3, 0.45, 0.8);
    leafR.position.set(0.035, 0.21, 0);
    leafR.rotation.z = -0.45;
    headPivot.add(hat, brim, stem, leafL, leafR);
  } else if (hatType === 'beret') {
    const beret = new THREE.Mesh(
      cachedGeo('beret', () => new THREE.SphereGeometry(0.165, 14, 10)),
      hatMat
    );
    beret.scale.set(1.08, 0.42, 1.08);
    beret.position.set(0.02, 0.135, -0.01);
    beret.rotation.z = -0.22;
    const stem = new THREE.Mesh(
      cachedGeo('beretStem', () => new THREE.CylinderGeometry(0.01, 0.012, 0.035, 6)),
      hatMat
    );
    stem.position.set(0.04, 0.195, -0.01);
    headPivot.add(beret, stem);
  } else if (hatType === 'sailor') {
    const crown = new THREE.Mesh(
      cachedGeo('sailorCrown', () => new THREE.CylinderGeometry(0.135, 0.145, 0.1, 14)),
      whiteMat
    );
    crown.position.y = 0.105;
    const band = new THREE.Mesh(
      cachedGeo('sailorBand', () => new THREE.CylinderGeometry(0.146, 0.148, 0.03, 14)),
      hatMat
    );
    band.position.y = 0.075;
    const brim = new THREE.Mesh(
      cachedGeo('sailorBrim', () => new THREE.CylinderGeometry(0.19, 0.195, 0.02, 14)),
      whiteMat
    );
    brim.position.y = 0.055;
    headPivot.add(crown, band, brim);
  } else if (hatType === 'sunhat') {
    const crown = new THREE.Mesh(
      cachedGeo('sunCrown', () => new THREE.CylinderGeometry(0.135, 0.155, 0.09, 14)),
      hatMat
    );
    crown.position.y = 0.095;
    const ribbon = new THREE.Mesh(
      cachedGeo('sunRibbon', () => new THREE.CylinderGeometry(0.156, 0.158, 0.028, 14)),
      toonMat('#db6a41')
    );
    ribbon.position.y = 0.072;
    const brim = new THREE.Mesh(
      cachedGeo('sunBrim', () => new THREE.CylinderGeometry(0.24, 0.245, 0.02, 16)),
      hatMat
    );
    brim.position.y = 0.055;
    headPivot.add(crown, ribbon, brim);
  }
}

export function createCartoonCharacter({
  shirtColor = '#db6a41',
  pantsColor = '#3f4959',
  skinTone = '#ffdfc4',
  hairColor = '#4a352c',
  hatColor = '#fcea8b',
  hatType = 'cap',
  cargoColor = null,
  scale = 1.0
} = {}) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const shadow = new THREE.Mesh(
    cachedGeo('shadowPlane', () => new THREE.PlaneGeometry(0.42, 0.42)),
    getBlobShadowMaterial()
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  root.add(shadow);

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const shirtMat = toonMat(shirtColor);
  const pantsMat = toonMat(pantsColor);
  const skinMat = toonMat(skinTone, { roughness: 0.65 });
  const shoeMat = toonMat('#fff8f0', { roughness: 0.5 });

  const torso = new THREE.Mesh(
    cachedGeo('torso', () => new THREE.CapsuleGeometry(0.115, 0.09, 6, 12)),
    shirtMat
  );
  torso.position.y = 0.22;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(
    cachedGeo('collar', () => new THREE.TorusGeometry(0.088, 0.024, 8, 14)),
    toonMat('#fff8f4')
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.315;
  bodyPivot.add(collar);

  const pack = new THREE.Mesh(
    cachedGeo('pack', () => new RoundedBoxGeometry(0.14, 0.15, 0.08, 2, 0.028)),
    toonMat(hatColor, { roughness: 0.55 })
  );
  pack.position.set(0, 0.22, -0.115);
  bodyPivot.add(pack);

  const legGeo = cachedGeo('leg', () => new THREE.CapsuleGeometry(0.042, 0.055, 5, 10));
  const shoeGeo = cachedGeo('shoe', () => new THREE.SphereGeometry(0.048, 10, 8));
  function makeLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.06, 0.135, 0);
    const legMesh = new THREE.Mesh(legGeo, pantsMat);
    legMesh.position.y = -0.055;
    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.scale.set(0.95, 0.72, 1.25);
    shoe.position.set(0, -0.105, 0.016);
    hip.add(legMesh, shoe);
    bodyPivot.add(hip);
    return hip;
  }
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  const armGeo = cachedGeo('arm', () => new THREE.CapsuleGeometry(0.036, 0.065, 5, 10));
  const handGeo = cachedGeo('hand', () => new THREE.SphereGeometry(0.038, 10, 10));
  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.135, 0.275, 0);
    const armMesh = new THREE.Mesh(armGeo, shirtMat);
    armMesh.position.y = -0.055;
    armMesh.rotation.z = side * 0.22;
    const hand = new THREE.Mesh(handGeo, skinMat);
    hand.position.set(side * 0.018, -0.105, 0);
    shoulder.add(armMesh, hand);
    bodyPivot.add(shoulder);
    return shoulder;
  }
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const headPivot = new THREE.Group();
  headPivot.position.y = 0.455;
  bodyPivot.add(headPivot);

  const headSphere = new THREE.Mesh(
    cachedGeo('head', () => new THREE.SphereGeometry(0.148, 18, 14)),
    skinMat
  );
  headPivot.add(headSphere);

  const eyeMat = toonMat('#1d1818', { roughness: 0.08, metalness: 0.1 });
  const glintMat = toonMat('#ffffff', { roughness: 0.1, emissive: '#ffffff', emissiveIntensity: 0.8 });
  const eyeGeo = cachedGeo('eye', () => new THREE.SphereGeometry(0.025, 10, 10));
  const glintGeo = cachedGeo('glint', () => new THREE.SphereGeometry(0.0085, 6, 6));
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.scale.set(0.92, 1.18, 0.75);
    eye.position.set(side * 0.054, -0.004, 0.136);
    headPivot.add(eye);

    const glint = new THREE.Mesh(glintGeo, glintMat);
    glint.position.set(side * 0.054 - 0.007, 0.007, 0.153);
    headPivot.add(glint);
  });

  const blushMat = toonMat('#f68c94', { roughness: 0.7 });
  const cheekGeo = cachedGeo('cheek', () => new THREE.SphereGeometry(0.024, 8, 8));
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(cheekGeo, blushMat);
    cheek.scale.set(1.25, 0.65, 0.45);
    cheek.position.set(side * 0.086, -0.038, 0.122);
    headPivot.add(cheek);
  });

  const smile = new THREE.Mesh(
    cachedGeo('smile', () => new THREE.TorusGeometry(0.022, 0.0055, 6, 12, Math.PI)),
    toonMat('#783a34')
  );
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.038, 0.144);
  headPivot.add(smile);

  buildHeadgear(headPivot, hatType, hatColor, hairColor);

  let cargoGroup = null;
  if (cargoColor) {
    cargoGroup = new THREE.Group();
    cargoGroup.position.set(0, 0.74, 0);
    const box = new THREE.Mesh(
      cachedGeo('cargoBox', () => new RoundedBoxGeometry(0.15, 0.14, 0.15, 2, 0.028)),
      toonMat(cargoColor, { emissive: cargoColor, emissiveIntensity: 0.28, roughness: 0.38 })
    );
    const ribbonMat = toonMat('#fff8f0', { roughness: 0.4 });
    const ribA = new THREE.Mesh(
      cachedGeo('cargoRibA', () => new THREE.BoxGeometry(0.16, 0.148, 0.03)),
      ribbonMat
    );
    const ribB = new THREE.Mesh(
      cachedGeo('cargoRibB', () => new THREE.BoxGeometry(0.03, 0.148, 0.16)),
      ribbonMat
    );
    cargoGroup.add(box, ribA, ribB);
    bodyPivot.add(cargoGroup);
  }

  function animate(elapsed, phase, isWalking) {
    if (isWalking) {
      const t = elapsed * 10.5 + phase * 12;
      const stride = Math.sin(t);
      const hop = Math.abs(stride);

      bodyPivot.position.y = hop * 0.052;
      bodyPivot.rotation.z = stride * 0.12;
      headPivot.rotation.z = -stride * 0.06;
      headPivot.rotation.x = Math.sin(t * 2) * 0.04;

      leftLeg.rotation.x = stride * 0.65;
      rightLeg.rotation.x = -stride * 0.65;
      leftArm.rotation.x = -stride * 0.55;
      rightArm.rotation.x = stride * 0.55;

      shadow.scale.setScalar(1 - hop * 0.16);

      if (cargoGroup) {
        cargoGroup.position.y = 0.74 + Math.sin(elapsed * 4.5 + phase * 6) * 0.035;
        cargoGroup.rotation.y = elapsed * 1.8 + phase * 4;
      }
    } else {
      const t = elapsed * 2.8 + phase * 7;
      const bounce = Math.max(0, Math.sin(t * 0.7)) * 0.025;
      bodyPivot.position.y = bounce;
      bodyPivot.rotation.z = Math.sin(t * 0.5) * 0.04;
      headPivot.rotation.y = Math.sin(t * 0.45) * 0.22;
      rightArm.rotation.z = 0.35 + Math.sin(elapsed * 6 + phase * 5) * 0.32;
      rightArm.rotation.x = -0.6;
      leftArm.rotation.x = 0.08;
    }
  }

  return { group: root, animate };
}

// ============================================================================
// SCI-FI FLYING AERO-SPEEDER CAR WITH SEATED CUTE PILOT (反重力飛天車與座艙駕駛)
// ============================================================================
export function createFlyingCar({
  hullColor = '#1e2b45',
  accentColor = '#00f0ff',
  shirtColor = '#db6a41',
  skinTone = '#ffdfc4',
  hairColor = '#322520',
  cargoColor = null,
  isCompactPod = false,
  scale = 1.0
} = {}) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  // Ground Holo-Pad Ring (shown when parked on island plazas)
  const holoPad = new THREE.Mesh(
    cachedGeo('holoPadPlane', () => new THREE.PlaneGeometry(0.76, 0.76)),
    getHoloPadMaterial()
  );
  holoPad.rotation.x = -Math.PI / 2;
  holoPad.position.y = 0.02;
  holoPad.visible = Boolean(isCompactPod);
  root.add(holoPad);

  const craftPivot = new THREE.Group();
  craftPivot.position.y = isCompactPod ? 0.36 : 0.0;
  root.add(craftPivot);

  const hullMat = toonMat(hullColor, { roughness: 0.24, metalness: 0.62 });
  const pearlMat = toonMat('#e8f1ff', { roughness: 0.22, metalness: 0.38 });
  const darkCockpitMat = toonMat('#0e1526', { roughness: 0.5, metalness: 0.3 });
  const neonCyanMat = toonMat('#00f0ff', { emissive: '#00f0ff', emissiveIntensity: 1.65, roughness: 0.15 });
  const neonAccentMat = toonMat(accentColor, { emissive: accentColor, emissiveIntensity: 1.45, roughness: 0.2 });
  const glassCanopyMat = toonMat('#6ee7ff', {
    emissive: '#00d8ff',
    emissiveIntensity: 0.35,
    roughness: 0.08,
    metalness: 0.2,
    transparent: true,
    opacity: 0.52
  });

  // 1. Sleek Aero-Speeder Chassis & Tapered Nose
  const bodyLen = isCompactPod ? 0.58 : 0.74;
  const chassis = new THREE.Mesh(
    cachedGeo(isCompactPod ? 'aeroPodBody' : 'aeroCarBody', () =>
      new RoundedBoxGeometry(0.38, 0.13, bodyLen, 2, 0.05)
    ),
    pearlMat
  );
  craftPivot.add(chassis);

  const sideTrim = new THREE.Mesh(
    cachedGeo(isCompactPod ? 'aeroPodTrim' : 'aeroCarTrim', () =>
      new RoundedBoxGeometry(0.41, 0.045, bodyLen * 0.88, 1, 0.015)
    ),
    neonAccentMat
  );
  sideTrim.position.y = -0.01;
  craftPivot.add(sideTrim);

  // Open Cockpit Tub + Seat Backrest
  const cockpitTub = new THREE.Mesh(
    cachedGeo('cockpitTub', () => new RoundedBoxGeometry(0.28, 0.09, 0.34, 1, 0.02)),
    darkCockpitMat
  );
  cockpitTub.position.set(0, 0.055, -0.02);
  craftPivot.add(cockpitTub);

  const seatBack = new THREE.Mesh(
    cachedGeo('seatBack', () => new RoundedBoxGeometry(0.22, 0.16, 0.05, 1, 0.015)),
    hullMat
  );
  seatBack.position.set(0, 0.13, -0.16);
  seatBack.rotation.x = -0.18;
  craftPivot.add(seatBack);

  // Translucent Curved Front Windshield + Hologram Steering Wheel
  const windshield = new THREE.Mesh(
    cachedGeo('aeroWindshield', () => new THREE.CylinderGeometry(0.16, 0.19, 0.15, 12, 1, false, -Math.PI * 0.45, Math.PI * 0.9)),
    glassCanopyMat
  );
  windshield.position.set(0, 0.125, 0.06);
  windshield.rotation.x = -0.35;
  craftPivot.add(windshield);

  const steerWheel = new THREE.Mesh(
    cachedGeo('holoSteer', () => new THREE.TorusGeometry(0.052, 0.009, 6, 14)),
    neonCyanMat
  );
  steerWheel.position.set(0, 0.145, 0.105);
  steerWheel.rotation.x = -0.55;
  craftPivot.add(steerWheel);

  // Swept Side Aero Winglets + Anti-Gravity Hover Thruster Pods!
  const wingGeo = cachedGeo('aeroWing', () => new RoundedBoxGeometry(0.18, 0.028, 0.26, 1, 0.01));
  const hoverRingGeo = cachedGeo('hoverPodRing', () => new THREE.TorusGeometry(0.075, 0.018, 8, 16));
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(wingGeo, hullMat);
    wing.position.set(side * 0.24, -0.01, -0.04);
    wing.rotation.z = -side * 0.12;
    wing.rotation.y = side * 0.18;
    craftPivot.add(wing);

    const thrusterRing = new THREE.Mesh(hoverRingGeo, neonCyanMat);
    thrusterRing.rotation.x = Math.PI / 2;
    thrusterRing.position.set(side * 0.22, -0.055, -0.04);
    craftPivot.add(thrusterRing);
  });

  // Underbody Central Anti-Gravity Core Ring + Twin Rear Ion Thrusters + Front Laser Headlights
  const underCore = new THREE.Mesh(
    cachedGeo('underCore', () => new THREE.TorusGeometry(0.13, 0.022, 8, 18)),
    neonCyanMat
  );
  underCore.rotation.x = Math.PI / 2;
  underCore.position.set(0, -0.072, 0.02);
  craftPivot.add(underCore);

  const rearNozzleGeo = cachedGeo('ionNozzle', () => new THREE.CylinderGeometry(0.042, 0.055, 0.08, 10));
  const flamePlumeGeo = cachedGeo('ionPlume', () => new THREE.ConeGeometry(0.038, 0.16, 8));
  const plumes = [];
  [-0.10, 0.10].forEach((rx) => {
    const nozzle = new THREE.Mesh(rearNozzleGeo, hullMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(rx, 0.01, -bodyLen * 0.5 - 0.02);
    craftPivot.add(nozzle);

    if (!isCompactPod) {
      const plume = new THREE.Mesh(flamePlumeGeo, neonCyanMat);
      plume.rotation.x = -Math.PI / 2;
      plume.position.set(rx, 0.01, -bodyLen * 0.5 - 0.11);
      craftPivot.add(plume);
      plumes.push(plume);
    }
  });

  // Front Headlight Bar
  const frontLight = new THREE.Mesh(
    cachedGeo('aeroHeadlight', () => new RoundedBoxGeometry(0.24, 0.028, 0.03, 1, 0.008)),
    neonCyanMat
  );
  frontLight.position.set(0, 0.02, bodyLen * 0.5 + 0.005);
  craftPivot.add(frontLight);

  // 2. Seated Cute Chibi Pilot inside the Cockpit! (坐在飛天車駕駛座的角色！)
  const pilotGroup = new THREE.Group();
  pilotGroup.position.set(0, 0.08, -0.04);
  craftPivot.add(pilotGroup);

  const shirtMat = toonMat(shirtColor);
  const skinMat = toonMat(skinTone, { roughness: 0.65 });
  const hairMat = toonMat(hairColor, { roughness: 0.72 });

  const pilotTorso = new THREE.Mesh(
    cachedGeo('pilotTorso', () => new THREE.CapsuleGeometry(0.095, 0.07, 5, 10)),
    shirtMat
  );
  pilotTorso.position.y = 0.08;
  pilotGroup.add(pilotTorso);

  // Arms reaching forward to grip the hologram steering wheel!
  const pilotArmGeo = cachedGeo('pilotArm', () => new THREE.CapsuleGeometry(0.028, 0.065, 4, 8));
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(pilotArmGeo, shirtMat);
    arm.position.set(side * 0.09, 0.10, 0.065);
    arm.rotation.x = Math.PI * 0.42;
    arm.rotation.z = -side * 0.25;
    pilotGroup.add(arm);
  });

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.255, 0);
  pilotGroup.add(headPivot);

  const headSphere = new THREE.Mesh(
    cachedGeo('head', () => new THREE.SphereGeometry(0.138, 16, 12)),
    skinMat
  );
  headPivot.add(headSphere);

  const hairBack = new THREE.Mesh(
    cachedGeo('pilotHair', () => new THREE.SphereGeometry(0.144, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58)),
    hairMat
  );
  hairBack.rotation.x = -0.32;
  hairBack.position.set(0, 0.02, -0.01);
  headPivot.add(hairBack);

  // Cyber-Visor Neon Goggles & Headset Ear-Pods on Pilot!
  const visorGoggles = new THREE.Mesh(
    cachedGeo('cyberVisor', () => new THREE.CylinderGeometry(0.146, 0.146, 0.052, 14, 1, false, -Math.PI * 0.36, Math.PI * 0.72)),
    neonCyanMat
  );
  visorGoggles.position.set(0, 0.008, 0.012);
  headPivot.add(visorGoggles);

  const earPodGeo = cachedGeo('cyberEarPod', () => new THREE.CylinderGeometry(0.038, 0.038, 0.03, 10));
  [-1, 1].forEach((side) => {
    const pod = new THREE.Mesh(earPodGeo, neonAccentMat);
    pod.rotation.z = Math.PI / 2;
    pod.position.set(side * 0.142, 0.01, 0);
    headPivot.add(pod);
  });

  const smile = new THREE.Mesh(
    cachedGeo('smile', () => new THREE.TorusGeometry(0.022, 0.0055, 6, 12, Math.PI)),
    toonMat('#783a34')
  );
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.042, 0.134);
  headPivot.add(smile);

  // Rear Holo-Cargo Pod on the speeder's tail deck
  let cargoHolo = null;
  if (cargoColor && !isCompactPod) {
    cargoHolo = new THREE.Group();
    cargoHolo.position.set(0, 0.14, -0.25);
    const box = new THREE.Mesh(
      cachedGeo('holoCargo', () => new THREE.OctahedronGeometry(0.085, 0)),
      toonMat(cargoColor, { emissive: cargoColor, emissiveIntensity: 0.95, roughness: 0.18 })
    );
    const ring = new THREE.Mesh(
      cachedGeo('holoCargoRing', () => new THREE.TorusGeometry(0.11, 0.012, 6, 14)),
      neonCyanMat
    );
    ring.rotation.x = Math.PI / 2;
    cargoHolo.add(box, ring);
    craftPivot.add(cargoHolo);
  }

  function animate(elapsed, phase, isFlying, bankAngle = 0, pitchAngle = 0) {
    const hoverBob = Math.sin(elapsed * 4.2 + phase * 8) * 0.045;
    craftPivot.position.y = (isCompactPod ? 0.36 : 0.0) + hoverBob;

    if (isFlying) {
      craftPivot.rotation.z = THREE.MathUtils.lerp(craftPivot.rotation.z, bankAngle, 0.15);
      craftPivot.rotation.x = THREE.MathUtils.lerp(craftPivot.rotation.x, pitchAngle, 0.15);
      headPivot.rotation.y = Math.sin(elapsed * 2.2 + phase * 5) * 0.18;

      const thrustPulse = 0.85 + Math.sin(elapsed * 22 + phase * 9) * 0.25;
      for (const p of plumes) {
        p.scale.set(1, thrustPulse, 1);
      }
      if (cargoHolo) {
        cargoHolo.rotation.y = elapsed * 2.6 + phase * 3;
      }
    } else {
      craftPivot.rotation.z = Math.sin(elapsed * 1.8 + phase * 4) * 0.05;
      craftPivot.rotation.x = Math.cos(elapsed * 1.5 + phase * 3) * 0.04;
      headPivot.rotation.y = Math.sin(elapsed * 1.6 + phase * 6) * 0.32;
      const padPulse = 0.92 + Math.sin(elapsed * 3.5 + phase * 4) * 0.08;
      holoPad.scale.setScalar(padPulse);
    }
  }

  return { group: root, animate };
}
