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
  grad.addColorStop(0, 'rgba(33, 29, 29, 0.38)');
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
  grad.addColorStop(0, 'rgba(0, 240, 255, 0.58)');
  grad.addColorStop(0.65, 'rgba(0, 240, 255, 0.24)');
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
  const roughness = opts.roughness ?? 0.52;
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

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

// Sculpted Designer-Toy Hair + Bangs + Sideburns + Ponytail / Twin-Buns + Hats
function buildHairAndHeadgear(headPivot, hatType, hatColor, hairColor, styleSeed) {
  const hairMat = toonMat(hairColor, { roughness: 0.64 });
  const hatMat = toonMat(hatColor, { roughness: 0.42 });
  const whiteMat = toonMat('#fffaf2', { roughness: 0.38 });
  const goldTrimMat = toonMat('#f2c44e', { roughness: 0.28, metalness: 0.45 });

  // Full sculpted back hair cap
  const hairCap = new THREE.Mesh(
    cachedGeo('hairCapRich', () => new THREE.SphereGeometry(0.156, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.66)),
    hairMat
  );
  hairCap.rotation.x = -0.34;
  hairCap.position.set(0, 0.018, -0.012);
  headPivot.add(hairCap);

  // Cute sculpted front bangs & sideburns on EVERY character!
  const bangCenter = new THREE.Mesh(
    cachedGeo('bangCenter', () => new THREE.SphereGeometry(0.062, 10, 10)),
    hairMat
  );
  bangCenter.scale.set(1.35, 0.72, 0.62);
  bangCenter.position.set(-0.015, 0.098, 0.122);
  bangCenter.rotation.z = 0.18;

  const bangSideGeo = cachedGeo('bangSide', () => new THREE.SphereGeometry(0.056, 10, 10));
  const bangL = new THREE.Mesh(bangSideGeo, hairMat);
  bangL.scale.set(1.15, 0.78, 0.62);
  bangL.position.set(-0.078, 0.086, 0.112);
  bangL.rotation.z = 0.35;

  const bangR = new THREE.Mesh(bangSideGeo, hairMat);
  bangR.scale.set(1.15, 0.78, 0.62);
  bangR.position.set(0.076, 0.088, 0.112);
  bangR.rotation.z = -0.32;

  // Framing sideburn locks beside ears
  const lockGeo = cachedGeo('sideLock', () => new THREE.CapsuleGeometry(0.024, 0.065, 4, 8));
  const lockL = new THREE.Mesh(lockGeo, hairMat);
  lockL.position.set(-0.136, -0.005, 0.055);
  lockL.rotation.z = 0.12;
  const lockR = new THREE.Mesh(lockGeo, hairMat);
  lockR.position.set(0.136, -0.005, 0.055);
  lockR.rotation.z = -0.12;

  headPivot.add(bangCenter, bangL, bangR, lockL, lockR);

  // Varied Back Hairstyles: Ponytail / Twin-Buns / Bob Curls
  const hairVariant = styleSeed % 4;
  if (hairVariant === 1) {
    // Bouncy High Ponytail + Scrunchie!
    const scrunchie = new THREE.Mesh(
      cachedGeo('scrunchie', () => new THREE.TorusGeometry(0.032, 0.012, 6, 12)),
      hatMat
    );
    scrunchie.position.set(0, 0.055, -0.152);
    const ponytail = new THREE.Mesh(
      cachedGeo('ponytail', () => new THREE.ConeGeometry(0.058, 0.16, 10)),
      hairMat
    );
    ponytail.position.set(0, 0.015, -0.205);
    ponytail.rotation.x = -Math.PI * 0.68;
    headPivot.add(scrunchie, ponytail);
  } else if (hairVariant === 2 && hatType === 'glasses') {
    // Cute Twin-Buns (雙丸子頭)!
    const bunGeo = cachedGeo('hairBun', () => new THREE.SphereGeometry(0.055, 10, 10));
    [-1, 1].forEach((side) => {
      const bun = new THREE.Mesh(bunGeo, hairMat);
      bun.position.set(side * 0.125, 0.135, -0.03);
      const ribbon = new THREE.Mesh(
        cachedGeo('bunRibbon', () => new THREE.TorusGeometry(0.038, 0.01, 6, 12)),
        toonMat('#e05a70')
      );
      ribbon.position.set(side * 0.112, 0.115, -0.025);
      ribbon.rotation.set(0.6, side * 0.5, 0);
      headPivot.add(bun, ribbon);
    });
  }

  // Sculpted Hats & Eyewear
  if (hatType === 'baseball' || hatType === 'cap') {
    const dome = new THREE.Mesh(
      cachedGeo('capDomeRich', () => new THREE.SphereGeometry(0.162, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)),
      hatMat
    );
    dome.position.y = 0.032;
    const visor = new THREE.Mesh(
      cachedGeo('capVisorRich', () => new THREE.CylinderGeometry(0.162, 0.162, 0.022, 16, 1, false, -Math.PI * 0.4, Math.PI * 0.8)),
      hatMat
    );
    visor.position.set(0, 0.042, 0.072);
    visor.rotation.x = 0.08;
    const buttonTop = new THREE.Mesh(
      cachedGeo('capTopBtn', () => new THREE.SphereGeometry(0.02, 8, 8)),
      whiteMat
    );
    buttonTop.position.set(0, 0.192, 0);
    const emblem = new THREE.Mesh(
      cachedGeo('capEmblem', () => new RoundedBoxGeometry(0.052, 0.036, 0.016, 1, 0.006)),
      goldTrimMat
    );
    emblem.position.set(0, 0.105, 0.152);
    headPivot.add(dome, visor, buttonTop, emblem);
  } else if (hatType === 'glasses') {
    const frameMat = toonMat('#2c2523', { roughness: 0.22, metalness: 0.45 });
    const lensGlassMat = toonMat('#ffffff', { transparent: true, opacity: 0.22, roughness: 0.08 });
    const ringGeo = cachedGeo('glassRingRich', () => new THREE.TorusGeometry(0.045, 0.0085, 8, 20));
    const glassDiscGeo = cachedGeo('glassDisc', () => new THREE.CircleGeometry(0.042, 16));
    [-1, 1].forEach((side) => {
      const lens = new THREE.Mesh(ringGeo, frameMat);
      lens.position.set(side * 0.056, 0.002, 0.148);
      const pane = new THREE.Mesh(glassDiscGeo, lensGlassMat);
      pane.position.set(side * 0.056, 0.002, 0.149);
      headPivot.add(lens, pane);
    });
    const bridge = new THREE.Mesh(
      cachedGeo('glassBridgeRich', () => new THREE.BoxGeometry(0.032, 0.009, 0.01)),
      frameMat
    );
    bridge.position.set(0, 0.008, 0.150);
    headPivot.add(bridge);
  } else if (hatType === 'sprout') {
    const hat = new THREE.Mesh(
      cachedGeo('sproutHat', () => new THREE.CylinderGeometry(0.138, 0.168, 0.088, 16)),
      hatMat
    );
    hat.position.y = 0.102;
    const brim = new THREE.Mesh(
      cachedGeo('sproutBrim', () => new THREE.CylinderGeometry(0.205, 0.215, 0.022, 16)),
      hatMat
    );
    brim.position.y = 0.062;
    const stem = new THREE.Mesh(
      cachedGeo('sproutStem', () => new THREE.CylinderGeometry(0.01, 0.012, 0.08, 6)),
      toonMat('#4ea35a')
    );
    stem.position.y = 0.178;
    const leafMat = toonMat('#74c465', { roughness: 0.45 });
    const leafGeo = cachedGeo('sproutLeaf', () => new THREE.SphereGeometry(0.04, 10, 8));
    [-1, 1].forEach((side) => {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.scale.set(1.35, 0.42, 0.82);
      leaf.position.set(side * 0.036, 0.218, 0);
      leaf.rotation.z = -side * 0.45;
      headPivot.add(leaf);
    });
    headPivot.add(hat, brim, stem);
  } else if (hatType === 'beret') {
    const beret = new THREE.Mesh(
      cachedGeo('beretRich', () => new THREE.SphereGeometry(0.168, 16, 12)),
      hatMat
    );
    beret.scale.set(1.12, 0.44, 1.12);
    beret.position.set(0.022, 0.142, -0.01);
    beret.rotation.z = -0.20;
    const band = new THREE.Mesh(
      cachedGeo('beretBand', () => new THREE.CylinderGeometry(0.148, 0.148, 0.024, 16)),
      toonMat('#2c2523')
    );
    band.position.y = 0.102;
    const stem = new THREE.Mesh(
      cachedGeo('beretStem', () => new THREE.CylinderGeometry(0.01, 0.012, 0.036, 6)),
      hatMat
    );
    stem.position.set(0.042, 0.20, -0.01);
    headPivot.add(beret, band, stem);
  } else if (hatType === 'sailor') {
    const crown = new THREE.Mesh(
      cachedGeo('sailorCrown', () => new THREE.CylinderGeometry(0.138, 0.148, 0.095, 16)),
      whiteMat
    );
    crown.position.y = 0.112;
    const band = new THREE.Mesh(
      cachedGeo('sailorBand', () => new THREE.CylinderGeometry(0.149, 0.151, 0.032, 16)),
      hatMat
    );
    band.position.y = 0.082;
    const brim = new THREE.Mesh(
      cachedGeo('sailorBrim', () => new THREE.CylinderGeometry(0.195, 0.20, 0.022, 16)),
      whiteMat
    );
    brim.position.y = 0.062;
    headPivot.add(crown, band, brim);
  } else if (hatType === 'sunhat') {
    const crown = new THREE.Mesh(
      cachedGeo('sunCrown', () => new THREE.CylinderGeometry(0.135, 0.156, 0.092, 16)),
      hatMat
    );
    crown.position.y = 0.102;
    const ribbon = new THREE.Mesh(
      cachedGeo('sunRibbon', () => new THREE.CylinderGeometry(0.157, 0.159, 0.03, 16)),
      toonMat('#db6a41')
    );
    ribbon.position.y = 0.078;
    const brim = new THREE.Mesh(
      cachedGeo('sunBrim', () => new THREE.CylinderGeometry(0.245, 0.252, 0.02, 18)),
      hatMat
    );
    brim.position.y = 0.062;
    headPivot.add(crown, ribbon, brim);
  }
}

// Reusable Exquisite Designer-Toy Head (Ears, Button Nose, Double-Sparkle Eyes, Eyebrows, Blush, Blinking!)
function buildExpressiveHead(headPivot, skinMat, hairColor) {
  const headSphere = new THREE.Mesh(
    cachedGeo('headRich', () => new THREE.SphereGeometry(0.15, 22, 18)),
    skinMat
  );
  headSphere.scale.set(1.04, 0.98, 1.0);
  headPivot.add(headSphere);

  // Sculpted Side Ears with Subtle Blush Inner Tint
  const earGeo = cachedGeo('cuteEar', () => new THREE.SphereGeometry(0.036, 10, 10));
  const innerEarMat = toonMat('#f5a39e', { roughness: 0.68 });
  const innerEarGeo = cachedGeo('innerEar', () => new THREE.SphereGeometry(0.02, 8, 8));
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.scale.set(0.55, 0.95, 0.78);
    ear.position.set(side * 0.152, -0.008, 0.012);
    const inner = new THREE.Mesh(innerEarGeo, innerEarMat);
    inner.scale.set(0.45, 0.85, 0.65);
    inner.position.set(side * 0.158, -0.008, 0.02);
    headPivot.add(ear, inner);
  });

  // Tiny Sculpted Button Nose!
  const nose = new THREE.Mesh(
    cachedGeo('buttonNose', () => new THREE.SphereGeometry(0.018, 8, 8)),
    skinMat
  );
  nose.scale.set(1.05, 0.82, 0.95);
  nose.position.set(0, -0.016, 0.152);
  headPivot.add(nose);

  // Layered Glossy Designer-Toy Eyes + Dual Catchlights + Blink Group!
  const eyeGroups = [];
  const irisDarkMat = toonMat('#1c1618', { roughness: 0.06, metalness: 0.12 });
  const irisWarmMat = toonMat('#5c3d36', { roughness: 0.12 });
  const glintMat = toonMat('#ffffff', { roughness: 0.05, emissive: '#ffffff', emissiveIntensity: 0.9 });
  const browMat = toonMat(hairColor, { roughness: 0.65 });

  const eyeBaseGeo = cachedGeo('eyeRich', () => new THREE.SphereGeometry(0.029, 12, 12));
  const irisCrescentGeo = cachedGeo('irisCrescent', () => new THREE.SphereGeometry(0.018, 8, 8));
  const glintBigGeo = cachedGeo('glintBig', () => new THREE.SphereGeometry(0.010, 8, 8));
  const glintSmallGeo = cachedGeo('glintSmall', () => new THREE.SphereGeometry(0.0055, 6, 6));
  const browGeo = cachedGeo('eyebrow', () => new THREE.CapsuleGeometry(0.0065, 0.032, 4, 6));

  [-1, 1].forEach((side) => {
    const eyePivot = new THREE.Group();
    eyePivot.position.set(side * 0.056, 0.0, 0.136);

    const eyeMain = new THREE.Mesh(eyeBaseGeo, irisDarkMat);
    eyeMain.scale.set(0.92, 1.16, 0.68);
    eyePivot.add(eyeMain);

    const lowerShine = new THREE.Mesh(irisCrescentGeo, irisWarmMat);
    lowerShine.scale.set(1.0, 0.65, 0.55);
    lowerShine.position.set(0, -0.010, 0.014);
    eyePivot.add(lowerShine);

    const glintBig = new THREE.Mesh(glintBigGeo, glintMat);
    glintBig.position.set(-0.008, 0.011, 0.019);
    const glintSmall = new THREE.Mesh(glintSmallGeo, glintMat);
    glintSmall.position.set(0.009, -0.010, 0.019);
    eyePivot.add(glintBig, glintSmall);

    headPivot.add(eyePivot);
    eyeGroups.push(eyePivot);

    // Expressive Gently Arched Eyebrows
    const brow = new THREE.Mesh(browGeo, browMat);
    brow.position.set(side * 0.058, 0.048, 0.138);
    brow.rotation.z = Math.PI * 0.5 - side * 0.14;
    headPivot.add(brow);
  });

  // Soft Rosy Cheeks
  const blushMat = toonMat('#f68992', { roughness: 0.68 });
  const cheekGeo = cachedGeo('cheekRich', () => new THREE.SphereGeometry(0.026, 10, 8));
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(cheekGeo, blushMat);
    cheek.scale.set(1.32, 0.62, 0.42);
    cheek.position.set(side * 0.092, -0.034, 0.124);
    headPivot.add(cheek);
  });

  // Happy Cat-Arch / Gentle Smile Mouth
  const smile = new THREE.Mesh(
    cachedGeo('smileRich', () => new THREE.TorusGeometry(0.021, 0.0055, 6, 14, Math.PI)),
    toonMat('#7c3832')
  );
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.042, 0.145);
  headPivot.add(smile);

  return eyeGroups;
}

function updateEyeBlink(eyeGroups, elapsed, phase) {
  // Smooth natural double-blink / periodic blink cycle
  const cycle = (elapsed * 0.85 + phase * 3.17) % 4.2;
  let openY = 1.0;
  if (cycle < 0.14) {
    openY = Math.max(0.08, Math.abs(cycle - 0.07) / 0.07);
  }
  for (const eg of eyeGroups) {
    eg.scale.y = openY;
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
  const seed = hashSeed(`${shirtColor}_${pantsColor}_${hatColor}_${hatType}_${hairColor}`);
  const outfitType = seed % 3; // 0: Open Jacket + Tee, 1: Cafe Overalls/Apron, 2: Pleated Tunic/Skirt

  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const shadow = new THREE.Mesh(
    cachedGeo('shadowPlane', () => new THREE.PlaneGeometry(0.44, 0.44)),
    getBlobShadowMaterial()
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  root.add(shadow);

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const shirtMat = toonMat(shirtColor, { roughness: 0.55 });
  const innerTeeMat = toonMat('#fffaf2', { roughness: 0.52 });
  const pantsMat = toonMat(pantsColor, { roughness: 0.62 });
  const skinMat = toonMat(skinTone, { roughness: 0.62 });
  const soleMat = toonMat('#ffffff', { roughness: 0.42 });
  const shoeUpperMat = toonMat(outfitType === 0 ? shirtColor : '#3a4252', { roughness: 0.48 });

  // Neck cylinder connecting torso and head
  const neck = new THREE.Mesh(
    cachedGeo('neck', () => new THREE.CylinderGeometry(0.048, 0.054, 0.07, 10)),
    skinMat
  );
  neck.position.y = 0.34;
  bodyPivot.add(neck);

  // Layered Torso & Outfit Styling!
  const torso = new THREE.Mesh(
    cachedGeo('torsoRich', () => new THREE.CapsuleGeometry(0.116, 0.095, 8, 14)),
    outfitType === 0 ? innerTeeMat : shirtMat
  );
  torso.scale.set(1.04, 1.0, 0.90);
  torso.position.y = 0.225;
  bodyPivot.add(torso);

  if (outfitType === 0) {
    // Open Layered Jacket Panels + Lapels!
    const panelGeo = cachedGeo('jacketPanel', () => new RoundedBoxGeometry(0.088, 0.175, 0.195, 2, 0.024));
    [-1, 1].forEach((side) => {
      const panel = new THREE.Mesh(panelGeo, shirtMat);
      panel.position.set(side * 0.068, 0.22, 0.005);
      bodyPivot.add(panel);
    });
  } else if (outfitType === 1) {
    // Cute Denim / Bakery Bib Overalls + Brass Buttons!
    const bib = new THREE.Mesh(
      cachedGeo('overallBib', () => new RoundedBoxGeometry(0.135, 0.125, 0.03, 1, 0.01)),
      pantsMat
    );
    bib.position.set(0, 0.215, 0.098);
    bodyPivot.add(bib);
    const btnGeo = cachedGeo('overallBtn', () => new THREE.SphereGeometry(0.012, 6, 6));
    const goldMat = toonMat('#f2c44e', { metalness: 0.5, roughness: 0.25 });
    [-1, 1].forEach((side) => {
      const btn = new THREE.Mesh(btnGeo, goldMat);
      btn.position.set(side * 0.045, 0.26, 0.114);
      bodyPivot.add(btn);
    });
  } else {
    // Flared A-Line Pleated Skirt / Tunic Hem + Crossbody Pouch!
    const skirt = new THREE.Mesh(
      cachedGeo('pleatedSkirt', () => new THREE.CylinderGeometry(0.105, 0.158, 0.105, 14)),
      pantsMat
    );
    skirt.position.y = 0.155;
    const strap = new THREE.Mesh(
      cachedGeo('crossStrap', () => new THREE.TorusGeometry(0.118, 0.012, 6, 16)),
      toonMat('#8c583a')
    );
    strap.position.set(0, 0.225, 0);
    strap.rotation.set(0.35, 0, 0.62);
    bodyPivot.add(skirt, strap);
  }

  // Crisp Shirt Collar
  const collar = new THREE.Mesh(
    cachedGeo('collarRich', () => new THREE.TorusGeometry(0.084, 0.022, 8, 16)),
    innerTeeMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.318;
  bodyPivot.add(collar);

  // Two-Tone Flap Backpack with Pocket & Buckle!
  const packGroup = new THREE.Group();
  packGroup.position.set(0, 0.225, -0.118);
  const packBody = new THREE.Mesh(
    cachedGeo('packRich', () => new RoundedBoxGeometry(0.145, 0.155, 0.082, 2, 0.028)),
    toonMat(hatColor, { roughness: 0.52 })
  );
  const packFlap = new THREE.Mesh(
    cachedGeo('packFlap', () => new RoundedBoxGeometry(0.15, 0.058, 0.088, 2, 0.02)),
    toonMat('#fff8f0', { roughness: 0.48 })
  );
  packFlap.position.y = 0.052;
  const packPocket = new THREE.Mesh(
    cachedGeo('packPocket', () => new RoundedBoxGeometry(0.105, 0.068, 0.032, 1, 0.012)),
    shirtMat
  );
  packPocket.position.set(0, -0.032, -0.042);
  packGroup.add(packBody, packFlap, packPocket);
  bodyPivot.add(packGroup);

  // Detailed Legs & Two-Tone Sneakers (Colored Upper + White Rubber Sole!)
  const legGeo = cachedGeo('legRich', () => new THREE.CapsuleGeometry(0.042, 0.058, 6, 10));
  const shoeUpperGeo = cachedGeo('shoeUpper', () => new RoundedBoxGeometry(0.082, 0.046, 0.118, 2, 0.02));
  const shoeSoleGeo = cachedGeo('shoeSole', () => new RoundedBoxGeometry(0.088, 0.022, 0.126, 1, 0.008));
  function makeLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.058, 0.138, 0);
    const legMesh = new THREE.Mesh(legGeo, outfitType === 2 ? skinMat : pantsMat);
    legMesh.position.y = -0.055;
    const upper = new THREE.Mesh(shoeUpperGeo, shoeUpperMat);
    upper.position.set(0, -0.10, 0.016);
    const sole = new THREE.Mesh(shoeSoleGeo, soleMat);
    sole.position.set(0, -0.122, 0.016);
    hip.add(legMesh, upper, sole);
    bodyPivot.add(hip);
    return hip;
  }
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // Sleeved Arms + Cuffs + Mitten Hands
  const armGeo = cachedGeo('armRich', () => new THREE.CapsuleGeometry(0.036, 0.066, 6, 10));
  const cuffGeo = cachedGeo('sleeveCuff', () => new THREE.TorusGeometry(0.036, 0.010, 6, 12));
  const handGeo = cachedGeo('handRich', () => new THREE.SphereGeometry(0.038, 10, 10));
  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.136, 0.278, 0);
    const armMesh = new THREE.Mesh(armGeo, shirtMat);
    armMesh.position.y = -0.055;
    armMesh.rotation.z = side * 0.22;
    const cuff = new THREE.Mesh(cuffGeo, innerTeeMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(side * 0.014, -0.086, 0);
    const hand = new THREE.Mesh(handGeo, skinMat);
    hand.position.set(side * 0.020, -0.108, 0);
    shoulder.add(armMesh, cuff, hand);
    bodyPivot.add(shoulder);
    return shoulder;
  }
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Exquisite Designer-Toy Head + Hair + Blinking Eyes!
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.465;
  bodyPivot.add(headPivot);

  const eyeGroups = buildExpressiveHead(headPivot, skinMat, hairColor);
  buildHairAndHeadgear(headPivot, hatType, hatColor, hairColor, seed);

  // Hand-Carried Boutique Gift Bag (instead of an abstract box!) or Floating Souvenir Gift
  let cargoGroup = null;
  if (cargoColor) {
    cargoGroup = new THREE.Group();
    cargoGroup.position.set(0.032, -0.155, 0.025);
    const bagBody = new THREE.Mesh(
      cachedGeo('giftBagBody', () => new RoundedBoxGeometry(0.11, 0.13, 0.065, 2, 0.014)),
      toonMat(cargoColor, { emissive: cargoColor, emissiveIntensity: 0.22, roughness: 0.36 })
    );
    const bagTop = new THREE.Mesh(
      cachedGeo('giftBagTop', () => new RoundedBoxGeometry(0.114, 0.028, 0.069, 1, 0.006)),
      innerTeeMat
    );
    bagTop.position.y = 0.055;
    const handleGeo = cachedGeo('giftBagHandle', () => new THREE.TorusGeometry(0.028, 0.0055, 6, 12, Math.PI));
    const h1 = new THREE.Mesh(handleGeo, innerTeeMat);
    h1.position.set(0, 0.068, 0.022);
    const h2 = new THREE.Mesh(handleGeo, innerTeeMat);
    h2.position.set(0, 0.068, -0.022);
    cargoGroup.add(bagBody, bagTop, h1, h2);
    rightArm.add(cargoGroup);
  }

  function animate(elapsed, phase, isWalking) {
    updateEyeBlink(eyeGroups, elapsed, phase);

    if (isWalking) {
      const t = elapsed * 10.5 + phase * 12;
      const stride = Math.sin(t);
      const hop = Math.abs(stride);

      bodyPivot.position.y = hop * 0.052;
      bodyPivot.rotation.z = stride * 0.10;
      headPivot.rotation.z = -stride * 0.06;
      headPivot.rotation.y = Math.sin(t * 0.5) * 0.08;
      headPivot.rotation.x = Math.sin(t * 2) * 0.035;

      leftLeg.rotation.x = stride * 0.65;
      rightLeg.rotation.x = -stride * 0.65;
      leftArm.rotation.x = -stride * 0.55;
      rightArm.rotation.x = cargoGroup ? -0.25 + stride * 0.28 : stride * 0.55;
      rightArm.rotation.z = 0;

      if (cargoGroup) {
        cargoGroup.rotation.x = -rightArm.rotation.x * 0.7;
        cargoGroup.rotation.z = Math.sin(t) * 0.12;
      }

      shadow.scale.setScalar(1 - hop * 0.16);
    } else {
      const t = elapsed * 2.6 + phase * 7;
      const bounce = Math.max(0, Math.sin(t * 0.75)) * 0.024;
      bodyPivot.position.y = bounce;
      bodyPivot.rotation.z = Math.sin(t * 0.5) * 0.04;
      headPivot.rotation.y = Math.sin(t * 0.48) * 0.24;
      headPivot.rotation.z = Math.cos(t * 0.4) * 0.05;
      leftLeg.rotation.x = 0;
      rightLeg.rotation.x = 0;
      rightArm.rotation.z = 0.34 + Math.sin(elapsed * 5.8 + phase * 5) * 0.28;
      rightArm.rotation.x = -0.55;
      leftArm.rotation.x = 0.08;
    }
  }

  return { group: root, animate };
}

// ============================================================================
// DELUXE CYBER-GT FLYING ROADSTER & DESIGNER-TOY AR-VISOR PILOT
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

  const holoPad = new THREE.Mesh(
    cachedGeo('holoPadPlane', () => new THREE.PlaneGeometry(0.78, 0.78)),
    getHoloPadMaterial()
  );
  holoPad.rotation.x = -Math.PI / 2;
  holoPad.position.y = 0.02;
  holoPad.visible = Boolean(isCompactPod);
  root.add(holoPad);

  const craftPivot = new THREE.Group();
  craftPivot.position.y = isCompactPod ? 0.36 : 0.0;
  root.add(craftPivot);

  const hullMat = toonMat(hullColor, { roughness: 0.20, metalness: 0.68 });
  const pearlMat = toonMat('#eef5ff', { roughness: 0.18, metalness: 0.44 });
  const darkCockpitMat = toonMat('#0b1222', { roughness: 0.42, metalness: 0.38 });
  const neonCyanMat = toonMat('#00f0ff', { emissive: '#00f0ff', emissiveIntensity: 1.65, roughness: 0.14 });
  const neonAccentMat = toonMat(accentColor, { emissive: accentColor, emissiveIntensity: 1.45, roughness: 0.18 });
  const glassCanopyMat = toonMat('#7dd3fc', {
    emissive: '#00d8ff',
    emissiveIntensity: 0.32,
    roughness: 0.06,
    metalness: 0.22,
    transparent: true,
    opacity: 0.48
  });
  const arVisorMat = toonMat(accentColor, {
    emissive: accentColor,
    emissiveIntensity: 0.85,
    roughness: 0.08,
    transparent: true,
    opacity: 0.58
  });

  // 1. Sculpted Cyber-GT Hover Roadster Chassis + Front Hood Scoop + Dual Tailfins!
  const bodyLen = isCompactPod ? 0.62 : 0.78;
  const chassis = new THREE.Mesh(
    cachedGeo(isCompactPod ? 'gtPodBody' : 'gtCarBody', () =>
      new RoundedBoxGeometry(0.40, 0.135, bodyLen, 3, 0.055)
    ),
    pearlMat
  );
  craftPivot.add(chassis);

  // Tapered Front Aero Nose Hood
  const noseHood = new THREE.Mesh(
    cachedGeo('gtNoseHood', () => new RoundedBoxGeometry(0.32, 0.085, 0.20, 2, 0.035)),
    pearlMat
  );
  noseHood.position.set(0, 0.025, bodyLen * 0.42);
  noseHood.rotation.x = 0.16;
  craftPivot.add(noseHood);

  const sideTrim = new THREE.Mesh(
    cachedGeo(isCompactPod ? 'gtPodTrim' : 'gtCarTrim', () =>
      new RoundedBoxGeometry(0.425, 0.038, bodyLen * 0.88, 1, 0.014)
    ),
    neonAccentMat
  );
  sideTrim.position.y = -0.015;
  craftPivot.add(sideTrim);

  // Dual Angled Rear Aero Tailfins!
  const finGeo = cachedGeo('gtTailFin', () => new RoundedBoxGeometry(0.028, 0.13, 0.18, 1, 0.008));
  [-1, 1].forEach((side) => {
    const fin = new THREE.Mesh(finGeo, hullMat);
    fin.position.set(side * 0.165, 0.095, -bodyLen * 0.38);
    fin.rotation.z = -side * 0.22;
    fin.rotation.x = -0.25;
    craftPivot.add(fin);
  });

  // Cockpit Tub + Sport Bucket Seat + Glowing Dashboard
  const cockpitTub = new THREE.Mesh(
    cachedGeo('cockpitTubRich', () => new RoundedBoxGeometry(0.29, 0.09, 0.35, 2, 0.022)),
    darkCockpitMat
  );
  cockpitTub.position.set(0, 0.058, -0.02);
  craftPivot.add(cockpitTub);

  const seatBack = new THREE.Mesh(
    cachedGeo('seatBackRich', () => new RoundedBoxGeometry(0.22, 0.18, 0.055, 2, 0.02)),
    hullMat
  );
  seatBack.position.set(0, 0.14, -0.165);
  seatBack.rotation.x = -0.18;
  craftPivot.add(seatBack);

  // Wraparound Bubble Windshield + Glowing Cyber Yoke Steering
  const windshield = new THREE.Mesh(
    cachedGeo('gtWindshield', () => new THREE.CylinderGeometry(0.168, 0.198, 0.16, 16, 1, false, -Math.PI * 0.46, Math.PI * 0.92)),
    glassCanopyMat
  );
  windshield.position.set(0, 0.13, 0.065);
  windshield.rotation.x = -0.36;
  craftPivot.add(windshield);

  const steerWheel = new THREE.Mesh(
    cachedGeo('holoSteerRich', () => new THREE.TorusGeometry(0.054, 0.009, 8, 16)),
    neonCyanMat
  );
  steerWheel.position.set(0, 0.148, 0.108);
  steerWheel.rotation.x = -0.55;
  craftPivot.add(steerWheel);

  // Side Outrigger Hover Nacelles + Glowing Turbine Rings
  const wingGeo = cachedGeo('aeroWingRich', () => new RoundedBoxGeometry(0.19, 0.032, 0.28, 2, 0.012));
  const hoverRingGeo = cachedGeo('hoverPodRingRich', () => new THREE.TorusGeometry(0.078, 0.019, 8, 18));
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(wingGeo, hullMat);
    wing.position.set(side * 0.245, -0.008, -0.03);
    wing.rotation.z = -side * 0.10;
    wing.rotation.y = side * 0.16;
    craftPivot.add(wing);

    const thrusterRing = new THREE.Mesh(hoverRingGeo, neonCyanMat);
    thrusterRing.rotation.x = Math.PI / 2;
    thrusterRing.position.set(side * 0.23, -0.052, -0.03);
    craftPivot.add(thrusterRing);
  });

  const underCore = new THREE.Mesh(
    cachedGeo('underCore', () => new THREE.TorusGeometry(0.135, 0.022, 8, 18)),
    neonCyanMat
  );
  underCore.rotation.x = Math.PI / 2;
  underCore.position.set(0, -0.072, 0.02);
  craftPivot.add(underCore);

  const rearNozzleGeo = cachedGeo('ionNozzle', () => new THREE.CylinderGeometry(0.044, 0.056, 0.085, 10));
  const flamePlumeGeo = cachedGeo('ionPlume', () => new THREE.ConeGeometry(0.04, 0.17, 8));
  const plumes = [];
  [-0.105, 0.105].forEach((rx) => {
    const nozzle = new THREE.Mesh(rearNozzleGeo, hullMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(rx, 0.012, -bodyLen * 0.5 - 0.02);
    craftPivot.add(nozzle);

    if (!isCompactPod) {
      const plume = new THREE.Mesh(flamePlumeGeo, neonCyanMat);
      plume.rotation.x = -Math.PI / 2;
      plume.position.set(rx, 0.012, -bodyLen * 0.5 - 0.115);
      craftPivot.add(plume);
      plumes.push(plume);
    }
  });

  const frontLight = new THREE.Mesh(
    cachedGeo('aeroHeadlightRich', () => new RoundedBoxGeometry(0.28, 0.026, 0.03, 1, 0.008)),
    neonCyanMat
  );
  frontLight.position.set(0, 0.02, bodyLen * 0.5 + 0.01);
  craftPivot.add(frontLight);

  // 2. Exquisite Designer-Toy Pilot inside the Cockpit (with Translucent AR Visor + Blinking Eyes!)
  const pilotGroup = new THREE.Group();
  pilotGroup.position.set(0, 0.082, -0.04);
  craftPivot.add(pilotGroup);

  const shirtMat = toonMat(shirtColor, { roughness: 0.48 });
  const skinMat = toonMat(skinTone, { roughness: 0.62 });
  const whiteTrimMat = toonMat('#f8fafc', { roughness: 0.4 });

  const pilotTorso = new THREE.Mesh(
    cachedGeo('pilotTorsoRich', () => new THREE.CapsuleGeometry(0.098, 0.075, 6, 12)),
    shirtMat
  );
  pilotTorso.position.y = 0.082;
  const pilotCollar = new THREE.Mesh(
    cachedGeo('pilotCollar', () => new THREE.TorusGeometry(0.078, 0.02, 6, 14)),
    whiteTrimMat
  );
  pilotCollar.rotation.x = Math.PI / 2;
  pilotCollar.position.y = 0.16;
  pilotGroup.add(pilotTorso, pilotCollar);

  const pilotArmGeo = cachedGeo('pilotArmRich', () => new THREE.CapsuleGeometry(0.03, 0.068, 5, 8));
  const pilotHandGeo = cachedGeo('pilotHand', () => new THREE.SphereGeometry(0.032, 8, 8));
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(pilotArmGeo, shirtMat);
    arm.position.set(side * 0.092, 0.102, 0.065);
    arm.rotation.x = Math.PI * 0.42;
    arm.rotation.z = -side * 0.25;
    const hand = new THREE.Mesh(pilotHandGeo, skinMat);
    hand.position.set(side * 0.055, 0.072, 0.128);
    pilotGroup.add(arm, hand);
  });

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.265, 0);
  pilotGroup.add(headPivot);

  const eyeGroups = buildExpressiveHead(headPivot, skinMat, hairColor);
  buildHairAndHeadgear(headPivot, 'none', accentColor, hairColor, hashSeed(shirtColor + hairColor));

  // Translucent Holographic AR Cyber-Visor + Glowing Tech Ear-Headset!
  const visorGoggles = new THREE.Mesh(
    cachedGeo('cyberVisorTranslucent', () => new THREE.CylinderGeometry(0.158, 0.158, 0.054, 18, 1, false, -Math.PI * 0.36, Math.PI * 0.72)),
    arVisorMat
  );
  visorGoggles.position.set(0, 0.008, 0.012);
  headPivot.add(visorGoggles);

  const earPodGeo = cachedGeo('cyberEarPodRich', () => new THREE.CylinderGeometry(0.042, 0.042, 0.032, 12));
  [-1, 1].forEach((side) => {
    const pod = new THREE.Mesh(earPodGeo, neonAccentMat);
    pod.rotation.z = Math.PI / 2;
    pod.position.set(side * 0.158, 0.006, 0.005);
    headPivot.add(pod);
  });

  let cargoHolo = null;
  if (cargoColor && !isCompactPod) {
    cargoHolo = new THREE.Group();
    cargoHolo.position.set(0, 0.15, -0.26);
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
    updateEyeBlink(eyeGroups, elapsed, phase);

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
