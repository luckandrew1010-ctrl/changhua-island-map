import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { HEX_R } from './data.js?v=5';

export function createMaterialPalette(env) {
  const mats = {
    stoneWall: new THREE.MeshStandardMaterial({ name: 'Mat_StoneWall', color: '#131d33', roughness: 0.28, metalness: 0.72 }),
    stoneLight: new THREE.MeshStandardMaterial({ name: 'Mat_StoneLight', color: '#334155', roughness: 0.32, metalness: 0.58 }),
    terracotta: new THREE.MeshStandardMaterial({
      name: 'Mat_Terracotta',
      color: '#06b6d4',
      emissive: new THREE.Color('#00f0ff'),
      emissiveIntensity: 0.72,
      roughness: 0.22,
      metalness: 0.45
    }),
    brickRed: new THREE.MeshStandardMaterial({ name: 'Mat_BrickRed', color: '#312e81', roughness: 0.35, metalness: 0.48 }),
    templeRed: new THREE.MeshStandardMaterial({
      name: 'Mat_TempleRed',
      color: '#be185d',
      emissive: new THREE.Color('#ff2ea6'),
      emissiveIntensity: 0.48,
      roughness: 0.26,
      metalness: 0.4
    }),
    creamWall: new THREE.MeshStandardMaterial({ name: 'Mat_CreamWall', color: '#cbd5e1', roughness: 0.24, metalness: 0.52 }),
    pureWhite: new THREE.MeshStandardMaterial({ name: 'Mat_PureWhite', color: '#e2e8f0', roughness: 0.20, metalness: 0.58 }),
    gold: new THREE.MeshStandardMaterial({
      name: 'Mat_Gold',
      color: '#facc15',
      emissive: new THREE.Color('#f59e0b'),
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.78
    }),
    buddhaBronze: new THREE.MeshStandardMaterial({
      name: 'Mat_BuddhaBronze',
      color: '#1e293b',
      emissive: new THREE.Color('#0ea5e9'),
      emissiveIntensity: 0.18,
      roughness: 0.20,
      metalness: 0.85
    }),
    lotusPink: new THREE.MeshStandardMaterial({
      name: 'Mat_LotusPink',
      color: '#ec4899',
      emissive: new THREE.Color('#f43f5e'),
      emissiveIntensity: 0.45,
      roughness: 0.28
    }),
    wood: new THREE.MeshStandardMaterial({ name: 'Mat_Wood', color: '#1e293b', roughness: 0.35, metalness: 0.55 }),
    trunk: new THREE.MeshStandardMaterial({ name: 'Mat_Trunk', color: '#334155', roughness: 0.5, metalness: 0.4 }),
    darkMetal: new THREE.MeshStandardMaterial({ name: 'Mat_DarkMetal', color: '#0f172a', roughness: 0.30, metalness: 0.75 }),
    tileGrey: new THREE.MeshStandardMaterial({ name: 'Mat_TileGrey', color: '#1e1b4b', roughness: 0.30, metalness: 0.62 }),
    lightMetal: new THREE.MeshStandardMaterial({ name: 'Mat_LightMetal', color: '#94a3b8', roughness: 0.24, metalness: 0.68 }),
    porcelainJade: new THREE.MeshStandardMaterial({ name: 'Mat_PorcelainJade', color: '#1b8a84', roughness: 0.18, metalness: 0.16 }),
    porcelainCobalt: new THREE.MeshStandardMaterial({ name: 'Mat_PorcelainCobalt', color: '#265fa3', roughness: 0.18, metalness: 0.16 }),
    porcelainRouge: new THREE.MeshStandardMaterial({ name: 'Mat_PorcelainRouge', color: '#d94862', roughness: 0.20, metalness: 0.14 }),
    // Dedicated Sci-Fi Hologram & Neon Plasma Materials
    cyberCyan: new THREE.MeshStandardMaterial({
      name: 'Mat_CyberCyan',
      color: '#00f0ff',
      emissive: new THREE.Color('#00f0ff'),
      emissiveIntensity: 1.55,
      roughness: 0.12
    }),
    cyberMagenta: new THREE.MeshStandardMaterial({
      name: 'Mat_CyberMagenta',
      color: '#ff2ea6',
      emissive: new THREE.Color('#ff2ea6'),
      emissiveIntensity: 1.45,
      roughness: 0.15
    }),
    holoBeam: new THREE.MeshBasicMaterial({
      name: 'Mat_HoloBeam',
      color: '#00f0ff',
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: THREE.DoubleSide
    }),
    glass: new THREE.MeshStandardMaterial({
      name: 'Mat_Glass',
      color: '#38bdf8',
      transparent: true,
      opacity: 0.72,
      roughness: 0.10,
      metalness: 0.35,
      envMapIntensity: 1.1
    }),
    solarBlue: new THREE.MeshStandardMaterial({ name: 'Mat_SolarBlue', color: '#0284c7', roughness: 0.18, metalness: 0.65 }),
    turf: new THREE.MeshStandardMaterial({ name: 'Mat_Turf', color: '#0d9488', roughness: 0.55 }),
    pond: new THREE.MeshStandardMaterial({
      name: 'Mat_WaterPond',
      color: '#06b6d4',
      emissive: new THREE.Color('#0891b2'),
      emissiveIntensity: 0.55,
      roughness: 0.12,
      metalness: 0.35
    }),
    treeA: new THREE.MeshStandardMaterial({ name: 'Mat_TreeA', color: '#06b6d4', roughness: 0.45, flatShading: true }),
    treeB: new THREE.MeshStandardMaterial({ name: 'Mat_TreeB', color: '#22d3ee', roughness: 0.42, flatShading: true }),
    treeC: new THREE.MeshStandardMaterial({ name: 'Mat_TreeC', color: '#8b5cf6', roughness: 0.45, flatShading: true }),
    blossom: new THREE.MeshStandardMaterial({ name: 'Mat_TreeBlossom', color: '#f472b6', roughness: 0.42, flatShading: true }),
    coral: new THREE.MeshStandardMaterial({ name: 'Mat_AccentCoral', color: '#f43f5e', roughness: 0.35 }),
    yellow: new THREE.MeshStandardMaterial({ name: 'Mat_AccentYellow', color: '#facc15', roughness: 0.35 }),
    blue: new THREE.MeshStandardMaterial({ name: 'Mat_AccentBlue', color: '#38bdf8', roughness: 0.35 }),
    teal: new THREE.MeshStandardMaterial({ name: 'Mat_AccentTeal', color: '#2dd4bf', roughness: 0.35 }),
    rose: new THREE.MeshStandardMaterial({ name: 'Mat_AccentRose', color: '#ec4899', roughness: 0.35 }),
    purple: new THREE.MeshStandardMaterial({ name: 'Mat_AccentPurple', color: '#a855f7', roughness: 0.35 }),
    winWarm: new THREE.MeshStandardMaterial({
      name: 'Mat_WinWarm',
      color: '#fde047',
      emissive: new THREE.Color('#00f0ff'),
      emissiveIntensity: 0,
      roughness: 0.22
    }),
    winCool: new THREE.MeshStandardMaterial({
      name: 'Mat_WinCool',
      color: '#bae6fd',
      emissive: new THREE.Color('#c084fc'),
      emissiveIntensity: 0,
      roughness: 0.20
    }),
    lampGlow: new THREE.MeshStandardMaterial({
      name: 'Mat_LampGlow',
      color: '#e0f2fe',
      emissive: new THREE.Color('#00f0ff'),
      emissiveIntensity: 0,
      roughness: 0.20
    }),
    redGlow: new THREE.MeshStandardMaterial({
      name: 'Mat_RedGlow',
      color: '#fbcfe8',
      emissive: new THREE.Color('#ff2ea6'),
      emissiveIntensity: 0,
      roughness: 0.22
    })
  };

  Object.values(mats).forEach((m) => {
    if (m.name !== 'Mat_Glass' && m.isMeshStandardMaterial) m.envMapIntensity = 0.52;
  });

  env.registerEmissive(mats.winWarm, 1.95);
  env.registerEmissive(mats.winCool, 1.85);
  env.registerEmissive(mats.lampGlow, 2.45);
  env.registerEmissive(mats.redGlow, 2.35);

  return mats;
}

const deckMatCache = new Map();
function getDeckMat(hexColor) {
  if (deckMatCache.has(hexColor)) return deckMatCache.get(hexColor);
  const editorialCol = new THREE.Color(hexColor);
  const minnanCol = editorialCol.clone().lerp(new THREE.Color('#ebd8b5'), 0.46);
  const futureCol = editorialCol.clone().lerp(new THREE.Color('#16213a'), 0.84);
  const m = new THREE.MeshStandardMaterial({
    color: futureCol,
    roughness: 0.38,
    metalness: 0.48,
    envMapIntensity: 0.55
  });
  m.userData = { editorialColor: editorialCol, minnanColor: minnanCol, futureColor: futureCol };
  deckMatCache.set(hexColor, m);
  return m;
}

export function applyMaterialStyle(mats, style) {
  const isFuture = style === 'future';
  const isMinnan = style === 'minnan';

  mats.stoneWall.color.set(isFuture ? '#131d33' : isMinnan ? '#b7c2bc' : '#cfc2b0');
  mats.stoneWall.metalness = isFuture ? 0.72 : 0.0;
  mats.stoneWall.roughness = isFuture ? 0.28 : 0.85;

  mats.stoneLight.color.set(isFuture ? '#334155' : isMinnan ? '#e4ddd0' : '#e7ded0');
  mats.stoneLight.metalness = isFuture ? 0.58 : 0.0;
  mats.stoneLight.roughness = isFuture ? 0.32 : 0.78;

  mats.terracotta.color.set(isFuture ? '#06b6d4' : isMinnan ? '#a82e22' : '#db6a41');
  mats.terracotta.emissive.set(isFuture ? '#00f0ff' : '#000000');
  mats.terracotta.emissiveIntensity = isFuture ? 0.72 : 0.0;
  mats.terracotta.metalness = isFuture ? 0.45 : 0.0;
  mats.terracotta.roughness = isFuture ? 0.22 : 0.68;

  mats.brickRed.color.set(isFuture ? '#312e81' : isMinnan ? '#9e2b20' : '#b84e39');
  mats.brickRed.metalness = isFuture ? 0.48 : 0.0;

  mats.templeRed.color.set(isFuture ? '#be185d' : isMinnan ? '#b5281d' : '#c44536');
  mats.templeRed.emissive.set(isFuture ? '#ff2ea6' : '#000000');
  mats.templeRed.emissiveIntensity = isFuture ? 0.48 : 0.0;

  mats.creamWall.color.set(isFuture ? '#cbd5e1' : isMinnan ? '#f5ead6' : '#f6efe4');
  mats.creamWall.metalness = isFuture ? 0.52 : 0.0;
  mats.creamWall.roughness = isFuture ? 0.24 : 0.66;

  mats.pureWhite.color.set(isFuture ? '#e2e8f0' : isMinnan ? '#f7f1e3' : '#fbfaf7');
  mats.pureWhite.metalness = isFuture ? 0.58 : 0.0;
  mats.pureWhite.roughness = isFuture ? 0.20 : 0.54;

  mats.gold.color.set(isFuture ? '#facc15' : isMinnan ? '#ebb83b' : '#e2b44c');
  mats.gold.emissive.set(isFuture ? '#f59e0b' : '#000000');
  mats.gold.emissiveIntensity = isFuture ? 0.55 : 0.0;
  mats.gold.metalness = isFuture ? 0.78 : isMinnan ? 0.72 : 0.48;
  mats.gold.roughness = isFuture ? 0.18 : isMinnan ? 0.22 : 0.34;

  mats.buddhaBronze.color.set(isFuture ? '#1e293b' : '#37322f');
  mats.buddhaBronze.emissive.set(isFuture ? '#0ea5e9' : '#000000');
  mats.buddhaBronze.emissiveIntensity = isFuture ? 0.18 : 0.0;
  mats.buddhaBronze.metalness = isFuture ? 0.85 : 0.48;

  mats.lotusPink.color.set(isFuture ? '#ec4899' : '#db7b74');
  mats.lotusPink.emissive.set(isFuture ? '#f43f5e' : '#000000');
  mats.lotusPink.emissiveIntensity = isFuture ? 0.45 : 0.0;

  mats.wood.color.set(isFuture ? '#1e293b' : isMinnan ? '#6b3c24' : '#b78152');
  mats.darkMetal.color.set(isFuture ? '#0f172a' : isMinnan ? '#2d2522' : '#3b4450');
  mats.tileGrey.color.set(isFuture ? '#1e1b4b' : isMinnan ? '#344047' : '#4c545e');

  mats.turf.color.set(isFuture ? '#0d9488' : '#5e9650');
  mats.pond.color.set(isFuture ? '#06b6d4' : isMinnan ? '#388e8a' : '#46a6af');
  mats.pond.emissive.set(isFuture ? '#0891b2' : '#000000');
  mats.pond.emissiveIntensity = isFuture ? 0.55 : 0.0;

  mats.treeA.color.set(isFuture ? '#06b6d4' : '#4d8746');
  mats.treeB.color.set(isFuture ? '#22d3ee' : '#689e54');
  mats.treeC.color.set(isFuture ? '#8b5cf6' : '#3b6e3c');
  mats.blossom.color.set(isFuture ? '#f472b6' : '#eb949b');

  mats.coral.color.set(isFuture ? '#f43f5e' : isMinnan ? '#c43e2b' : '#e06d44');
  mats.yellow.color.set(isFuture ? '#facc15' : isMinnan ? '#f2c85b' : '#fcea8b');
  mats.blue.color.set(isFuture ? '#38bdf8' : isMinnan ? '#326d9c' : '#4888b8');
  mats.teal.color.set(isFuture ? '#2dd4bf' : isMinnan ? '#247d7a' : '#3a9ea5');
  mats.rose.color.set(isFuture ? '#ec4899' : isMinnan ? '#b83e4b' : '#c95c65');

  mats.winWarm.color.set(isFuture ? '#67e8f9' : '#ffe394');
  mats.winWarm.emissive.set(isFuture ? '#00f0ff' : '#ffbe55');
  mats.winCool.emissive.set(isFuture ? '#c084fc' : '#58c7ff');
  mats.lampGlow.emissive.set(isFuture ? '#00f0ff' : '#ffd369');
  mats.redGlow.emissive.set(isFuture ? '#ff2ea6' : '#ff4230');

  for (const m of deckMatCache.values()) {
    m.color.copy(
      isFuture ? m.userData.futureColor : isMinnan ? m.userData.minnanColor : m.userData.editorialColor
    );
    m.metalness = isFuture ? 0.48 : 0.0;
    m.roughness = isFuture ? 0.38 : 0.84;
  }
}

function rbox(w, h, d, r = 0.025) {
  return new RoundedBoxGeometry(w, h, d, 2, r);
}

function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (rx || ry || rz) m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}

function markCraftStyle(obj, mode) {
  obj.userData.styleOnly = mode; // 'future' | 'minnan' | 'editorial'
  return obj;
}

function addTree(parent, mats, x, z, scale = 1.0, kind = 'round', foliageMat = null) {
  const leaf = foliageMat || mats.treeA;
  addMesh(parent, new THREE.CylinderGeometry(0.036 * scale, 0.056 * scale, 0.32 * scale, 6), mats.trunk, x, 0.30 + 0.16 * scale, z);
  if (kind === 'pine') {
    addMesh(parent, new THREE.ConeGeometry(0.22 * scale, 0.35 * scale, 6), leaf, x, 0.30 + 0.42 * scale, z);
    addMesh(parent, new THREE.ConeGeometry(0.17 * scale, 0.30 * scale, 6), leaf, x, 0.30 + 0.59 * scale, z, 0, 0.35, 0);
    addMesh(parent, new THREE.ConeGeometry(0.12 * scale, 0.24 * scale, 6), leaf, x, 0.30 + 0.74 * scale, z);
  } else if (kind === 'palm') {
    addMesh(parent, new THREE.CylinderGeometry(0.03 * scale, 0.05 * scale, 0.52 * scale, 6), mats.trunk, x, 0.30 + 0.26 * scale, z);
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      const frond = addMesh(parent, rbox(0.28 * scale, 0.03, 0.09 * scale, 0.01), mats.treeB, x + Math.cos(a) * 0.13 * scale, 0.30 + 0.52 * scale, z + Math.sin(a) * 0.13 * scale);
      frond.rotation.y = -a;
      frond.rotation.z = -0.28;
    }
  } else {
    const c1 = addMesh(parent, new THREE.IcosahedronGeometry(0.20 * scale, 1), leaf, x, 0.30 + 0.43 * scale, z);
    c1.scale.set(1.0, 0.92, 1.0);
    addMesh(parent, new THREE.IcosahedronGeometry(0.13 * scale, 1), leaf, x + 0.08 * scale, 0.30 + 0.53 * scale, z + 0.06 * scale);
  }
}

// Tri-Style Lamp: Modern Lamp ('editorial') <-> Octagonal Palace Lantern ('minnan') <-> Floating Cyber Holo-Beacon ('future')
function addStreetLamp(parent, mats, x, z) {
  const edGrp = markCraftStyle(new THREE.Group(), 'editorial');
  edGrp.visible = false;
  addMesh(edGrp, new THREE.CylinderGeometry(0.018, 0.028, 0.08, 6), mats.darkMetal, x, 0.32, z);
  addMesh(edGrp, new THREE.CylinderGeometry(0.013, 0.018, 0.42, 6), mats.darkMetal, x, 0.54, z);
  addMesh(edGrp, rbox(0.08, 0.028, 0.045, 0.008), mats.darkMetal, x, 0.75, z);
  addMesh(edGrp, new THREE.IcosahedronGeometry(0.044, 1), mats.lampGlow, x, 0.70, z);
  parent.add(edGrp);

  const mnGrp = markCraftStyle(new THREE.Group(), 'minnan');
  mnGrp.visible = false;
  const inwardYaw = Math.atan2(-x, -z);
  mnGrp.position.set(x, 0, z);
  mnGrp.rotation.y = inwardYaw;
  addMesh(mnGrp, new THREE.CylinderGeometry(0.036, 0.046, 0.07, 6), mats.stoneWall, 0, 0.325, 0);
  addMesh(mnGrp, new THREE.CylinderGeometry(0.016, 0.020, 0.52, 6), mats.wood, 0, 0.60, 0);
  addMesh(mnGrp, rbox(0.026, 0.028, 0.16, 0.006), mats.gold, 0, 0.84, 0.06);
  addMesh(mnGrp, new THREE.ConeGeometry(0.072, 0.045, 8), mats.gold, 0, 0.80, 0.12);
  addMesh(mnGrp, new THREE.CylinderGeometry(0.052, 0.048, 0.10, 8), mats.redGlow, 0, 0.73, 0.12);
  addMesh(mnGrp, new THREE.CylinderGeometry(0.032, 0.022, 0.028, 8), mats.gold, 0, 0.67, 0.12);
  addMesh(mnGrp, new THREE.CylinderGeometry(0.008, 0.014, 0.05, 6), mats.templeRed, 0, 0.63, 0.12);
  parent.add(mnGrp);

  // Sci-Fi Floating Cyber Holo-Crystal Beacon!
  const fuGrp = markCraftStyle(new THREE.Group(), 'future');
  fuGrp.position.set(x, 0, z);
  addMesh(fuGrp, new THREE.CylinderGeometry(0.05, 0.07, 0.10, 6), mats.darkMetal, 0, 0.34, 0);
  addMesh(fuGrp, new THREE.TorusGeometry(0.065, 0.012, 6, 12), mats.cyberCyan, 0, 0.42, 0, Math.PI / 2, 0, 0);
  addMesh(fuGrp, new THREE.OctahedronGeometry(0.065, 0), mats.cyberCyan, 0, 0.62, 0);
  addMesh(fuGrp, new THREE.TorusGeometry(0.095, 0.009, 6, 14), mats.cyberMagenta, 0, 0.62, 0, 0.45, 0.3, 0);
  parent.add(fuGrp);
}

function addChaoshanRoofCrest(parent, mats, w, d, x, topY, z) {
  const crest = markCraftStyle(new THREE.Group(), 'minnan');
  crest.visible = false;
  crest.position.set(x, topY, z);

  addMesh(crest, new THREE.CylinderGeometry(0.045, 0.058, 0.04, 8), mats.porcelainJade, 0, 0.03, 0);
  addMesh(crest, new THREE.SphereGeometry(0.048, 10, 10), mats.gold, 0, 0.085, 0);
  addMesh(crest, new THREE.ConeGeometry(0.026, 0.07, 6), mats.lampGlow, 0, 0.14, 0);

  [-1, 1].forEach((side) => {
    addMesh(crest, rbox(w * 0.16, 0.045, 0.045, 0.012), mats.porcelainJade, side * w * 0.16, 0.035, 0);
    addMesh(crest, new THREE.SphereGeometry(0.034, 8, 8), mats.porcelainCobalt, side * w * 0.27, 0.05, 0);
    addMesh(crest, new THREE.SphereGeometry(0.030, 8, 8), mats.porcelainRouge, side * w * 0.11, 0.055, 0);
    addMesh(crest, new THREE.ConeGeometry(0.042, 0.22, 4), mats.terracotta, side * w * 0.46, 0.09, 0, 0, 0, -side * 0.58);
    addMesh(crest, new THREE.ConeGeometry(0.025, 0.16, 4), mats.gold, side * w * 0.49, 0.13, 0.025, 0.15, 0, -side * 0.68);
  });

  addMesh(crest, rbox(w * 0.62, 0.045, 0.03, 0.008), mats.gold, 0, -0.22, d * 0.36);
  parent.add(crest);
}

// Holographic Sky-Pylon / Quantum Spire for Future Mode
function addFutureHoloSpire(parent, mats, x, y, z, radius = 0.24, beamH = 1.15) {
  const holo = markCraftStyle(new THREE.Group(), 'future');
  holo.position.set(x, y, z);
  addMesh(holo, new THREE.TorusGeometry(radius, 0.016, 6, 20), mats.cyberCyan, 0, 0.12, 0, Math.PI / 2, 0, 0);
  addMesh(holo, new THREE.TorusGeometry(radius * 0.68, 0.012, 6, 18), mats.cyberMagenta, 0, 0.28, 0, Math.PI / 2, 0, 0);
  const beam = addMesh(holo, new THREE.CylinderGeometry(radius * 0.12, radius * 0.48, beamH, 12, 1, true), mats.holoBeam, 0, beamH * 0.5, 0);
  beam.castShadow = false;
  parent.add(holo);
  return holo;
}

function addTempleRoof(parent, mats, w, h, d, x, y, z, roofMat) {
  const roof = addMesh(parent, new THREE.CylinderGeometry(0.02, 1.0, h, 4), roofMat, x, y + h * 0.5, z, 0, Math.PI / 4, 0);
  roof.scale.set(w * 0.74, 1, d * 0.74);
  addMesh(parent, rbox(w * 0.88, 0.045, 0.06, 0.01), mats.gold, x, y + h * 0.94, z);
  addMesh(parent, new THREE.ConeGeometry(0.045, 0.14, 4), mats.gold, x - w * 0.45, y + h * 1.02, z, 0, 0, 0.45);
  addMesh(parent, new THREE.ConeGeometry(0.045, 0.14, 4), mats.gold, x + w * 0.45, y + h * 1.02, z, 0, 0, -0.45);
  addChaoshanRoofCrest(parent, mats, w, d, x, y + h * 0.96, z);
}

function addMinnanPavilionGate(parent, mats, x, z, w = 0.68) {
  const gate = markCraftStyle(new THREE.Group(), 'minnan');
  gate.visible = false;
  gate.position.set(x, 0.30, z);
  addMesh(gate, new THREE.CylinderGeometry(0.028, 0.032, 0.44, 8), mats.templeRed, -w * 0.42, 0.22, 0);
  addMesh(gate, new THREE.CylinderGeometry(0.028, 0.032, 0.44, 8), mats.templeRed, w * 0.42, 0.22, 0);
  addMesh(gate, rbox(w * 0.92, 0.05, 0.08, 0.01), mats.gold, 0, 0.42, 0);
  const roof = addMesh(gate, new THREE.CylinderGeometry(0.02, 0.62, 0.16, 4), mats.terracotta, 0, 0.52, 0, 0, Math.PI / 4, 0);
  roof.scale.set(w * 1.15, 1, 0.38);
  addMesh(gate, new THREE.SphereGeometry(0.032, 8, 8), mats.porcelainJade, 0, 0.62, 0);
  addMesh(gate, new THREE.ConeGeometry(0.03, 0.12, 4), mats.gold, -w * 0.50, 0.59, 0, 0, 0, 0.55);
  addMesh(gate, new THREE.ConeGeometry(0.03, 0.12, 4), mats.gold, w * 0.50, 0.59, 0, 0, 0, -0.55);
  parent.add(gate);
}

export function buildIslandBase(group, island, mats) {
  addMesh(group, new THREE.CylinderGeometry(HEX_R * 1.03, HEX_R * 1.00, 0.32, 6), mats.stoneWall, 0, -0.06, 0);
  addMesh(group, new THREE.CylinderGeometry(HEX_R * 0.98, HEX_R * 0.99, 0.18, 6), mats.stoneWall, 0, 0.14, 0);
  addMesh(group, new THREE.CylinderGeometry(HEX_R * 0.93, HEX_R * 0.93, 0.07, 6), mats.terracotta, 0, 0.24, 0);
  addMesh(group, new THREE.CylinderGeometry(HEX_R * 0.84, HEX_R * 0.84, 0.07, 6), getDeckMat(island.deckColor), 0, 0.265, 0);

  // Minnan & Chaoshan Carved Stone Corner Finials
  const craftRim = markCraftStyle(new THREE.Group(), 'minnan');
  craftRim.visible = false;
  addMesh(craftRim, new THREE.CylinderGeometry(HEX_R * 0.875, HEX_R * 0.875, 0.074, 6), mats.gold, 0, 0.252, 0);
  for (let v = 0; v < 6; v++) {
    const va = (v * Math.PI) / 3;
    const vx = Math.sin(va) * (HEX_R * 0.90);
    const vz = Math.cos(va) * (HEX_R * 0.90);
    addMesh(craftRim, new THREE.CylinderGeometry(0.055, 0.065, 0.10, 6), mats.stoneLight, vx, 0.32, vz);
    addMesh(craftRim, new THREE.SphereGeometry(0.042, 8, 8), mats.porcelainJade, vx, 0.39, vz);
  }
  group.add(craftRim);

  // Sci-Fi Under-Island Anti-Gravity Thruster Core & Corner Neon Fins ('future')
  const futureBase = markCraftStyle(new THREE.Group(), 'future');
  addMesh(futureBase, new THREE.TorusGeometry(HEX_R * 0.72, 0.042, 6, 6), mats.cyberCyan, 0, -0.14, 0, Math.PI / 2, 0, Math.PI / 6);
  for (let v = 0; v < 6; v++) {
    const va = (v * Math.PI) / 3;
    const vx = Math.sin(va) * (HEX_R * 0.94);
    const vz = Math.cos(va) * (HEX_R * 0.94);
    addMesh(futureBase, rbox(0.06, 0.24, 0.12, 0.01), v % 2 === 0 ? mats.cyberCyan : mats.cyberMagenta, vx, 0.24, vz, 0, va, 0);
  }
  group.add(futureBase);

  for (let k = 0; k < 3; k++) {
    const ang = THREE.MathUtils.degToRad(k * 120 + 28);
    addStreetLamp(group, mats, Math.cos(ang) * 1.44, -Math.sin(ang) * 1.44);
  }
}

// 01 八卦山大佛風景區 (with Dual Rotating Cyber-Halo Orbital Rings in Future Mode!)
function buildBaguaBuddha(g, mats, animatedProps) {
  addMesh(g, new THREE.CylinderGeometry(0.86, 0.94, 0.14, 8), mats.stoneLight, 0, 0.37, -0.22);
  addMesh(g, new THREE.CylinderGeometry(0.68, 0.74, 0.12, 8), mats.creamWall, 0, 0.49, -0.22);

  addMesh(g, new THREE.CylinderGeometry(0.56, 0.46, 0.14, 12), mats.lotusPink, 0, 0.61, -0.22);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10;
    const petal = addMesh(g, new THREE.ConeGeometry(0.11, 0.20, 5), mats.lotusPink, Math.cos(a) * 0.50, 0.63, -0.22 + Math.sin(a) * 0.50);
    petal.rotation.z = -Math.cos(a) * 0.28;
    petal.rotation.x = Math.sin(a) * 0.28;
  }

  const legs = addMesh(g, new THREE.CylinderGeometry(0.42, 0.48, 0.20, 12), mats.buddhaBronze, 0, 0.76, -0.20);
  legs.scale.set(1.15, 1, 0.88);
  const torso = addMesh(g, new THREE.CylinderGeometry(0.25, 0.38, 0.56, 12), mats.buddhaBronze, 0, 1.09, -0.22);
  torso.scale.set(1.12, 1, 0.82);
  addMesh(g, rbox(0.16, 0.20, 0.05, 0.015), mats.gold, 0, 1.13, -0.02);
  addMesh(g, rbox(0.28, 0.09, 0.16, 0.03), mats.gold, 0, 0.85, -0.02);
  addMesh(g, new THREE.CapsuleGeometry(0.09, 0.28, 5, 8), mats.buddhaBronze, -0.27, 1.04, -0.18, 0.18, 0, 0.24);
  addMesh(g, new THREE.CapsuleGeometry(0.09, 0.28, 5, 8), mats.buddhaBronze, 0.27, 1.04, -0.18, 0.18, 0, -0.24);
  addMesh(g, new THREE.SphereGeometry(0.20, 16, 14), mats.gold, 0, 1.52, -0.20);
  addMesh(g, new THREE.SphereGeometry(0.205, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), mats.buddhaBronze, 0, 1.54, -0.22, -0.25, 0, 0);
  addMesh(g, new THREE.SphereGeometry(0.09, 10, 10), mats.buddhaBronze, 0, 1.72, -0.21);
  addMesh(g, new THREE.SphereGeometry(0.024, 8, 8), mats.lampGlow, 0, 1.56, -0.01);
  addMesh(g, new THREE.TorusGeometry(0.32, 0.026, 8, 24), mats.lampGlow, 0, 1.54, -0.34);

  // Dual Rotating Holographic Cyber-Astrolabe Rings around Giant Buddha in Future Mode!
  const cyberHalo = markCraftStyle(new THREE.Group(), 'future');
  cyberHalo.name = 'FerrisWheel_HoloRings';
  cyberHalo.position.set(0, 1.28, -0.22);
  addMesh(cyberHalo, new THREE.TorusGeometry(0.76, 0.018, 8, 32), mats.cyberCyan, 0, 0, 0, 0.52, 0.25, 0);
  addMesh(cyberHalo, new THREE.TorusGeometry(0.92, 0.014, 8, 32), mats.cyberMagenta, 0, 0, 0, -0.45, -0.3, 0);
  g.add(cyberHalo);
  if (animatedProps) animatedProps.holoRings.push(cyberHalo);
  addFutureHoloSpire(g, mats, 0, 0.55, -0.22, 0.52, 1.55);

  addMesh(g, new THREE.CylinderGeometry(0.54, 0.56, 0.05, 16, 1, false, -Math.PI * 0.5, Math.PI), mats.pond, 0, 0.32, 0.42, 0, Math.PI * 0.5, 0);
  addMesh(g, new THREE.TorusGeometry(0.56, 0.035, 6, 18, Math.PI), mats.stoneLight, 0, 0.34, 0.42, Math.PI / 2, 0, 0);

  addMesh(g, new THREE.CylinderGeometry(0.035, 0.04, 0.56, 8), mats.templeRed, -0.38, 0.58, 0.96);
  addMesh(g, new THREE.CylinderGeometry(0.035, 0.04, 0.56, 8), mats.templeRed, 0.38, 0.58, 0.96);
  addMesh(g, rbox(0.98, 0.08, 0.14, 0.02), mats.gold, 0, 0.86, 0.96);
  addMesh(g, rbox(0.68, 0.09, 0.16, 0.02), mats.templeRed, 0, 0.95, 0.96);
  addChaoshanRoofCrest(g, mats, 0.92, 0.22, 0, 0.99, 0.96);

  addTree(g, mats, -0.95, -0.35, 1.0, 'pine', mats.treeC);
  addTree(g, mats, 0.95, -0.35, 1.0, 'pine', mats.treeC);
  addTree(g, mats, -0.88, 0.45, 0.85, 'round', mats.treeA);
}

// 02 彰化扇形車庫
function buildRoundhouse(g, mats, animatedProps) {
  const cx = 0.25;
  const cz = 0.36;

  addMesh(g, new THREE.CylinderGeometry(0.48, 0.48, 0.05, 24), mats.stoneLight, cx, 0.305, cz);
  addMesh(g, new THREE.CylinderGeometry(0.42, 0.42, 0.055, 24), mats.darkMetal, cx, 0.312, cz);
  addFutureHoloSpire(g, mats, cx, 0.34, cz, 0.44, 0.95);

  const numBays = 8;
  for (let i = 0; i < numBays; i++) {
    const ang = THREE.MathUtils.degToRad(195 + i * 16.5);
    const rx = cx + Math.cos(ang) * 1.12;
    const rz = cz + Math.sin(ang) * 1.12;
    const yaw = -ang + Math.PI / 2;

    const trackX = cx + Math.cos(ang) * 0.72;
    const trackZ = cz + Math.sin(ang) * 0.72;
    addMesh(g, rbox(0.06, 0.02, 0.56, 0.005), mats.lightMetal, trackX, 0.315, trackZ, 0, yaw, 0);

    addMesh(g, rbox(0.28, 0.42, 0.68, 0.018), mats.brickRed, rx, 0.51, rz, 0, yaw, 0);
    addMesh(g, rbox(0.30, 0.08, 0.72, 0.015), mats.tileGrey, rx, 0.74, rz, 0.08, yaw, 0);
    const doorX = cx + Math.cos(ang) * 0.79;
    const doorZ = cz + Math.sin(ang) * 0.79;
    addMesh(g, rbox(0.18, 0.30, 0.04, 0.01), mats.winWarm, doorX, 0.48, doorZ, 0, yaw, 0);

    if (i % 2 === 0) {
      addMesh(g, new THREE.CylinderGeometry(0.026, 0.035, 0.34, 6), mats.darkMetal, rx, 0.92, rz);
    }
  }

  const turntablePivot = new THREE.Group();
  turntablePivot.name = 'FerrisWheel_Turntable';
  turntablePivot.position.set(cx, 0.34, cz);
  g.add(turntablePivot);

  addMesh(turntablePivot, rbox(0.18, 0.04, 0.78, 0.01), mats.terracotta, 0, 0, 0);
  addMesh(turntablePivot, rbox(0.22, 0.07, 0.74, 0.008), mats.darkMetal, 0, 0.02, 0);
  addMesh(turntablePivot, rbox(0.14, 0.06, 0.46, 0.01), mats.templeRed, 0, 0.06, 0);
  addMesh(turntablePivot, new THREE.CylinderGeometry(0.065, 0.065, 0.32, 10), mats.buddhaBronze, 0, 0.14, 0.04, Math.PI / 2, 0, 0);
  addMesh(turntablePivot, rbox(0.15, 0.16, 0.14, 0.015), mats.buddhaBronze, 0, 0.15, -0.14);
  addMesh(turntablePivot, rbox(0.16, 0.07, 0.10, 0.008), mats.winWarm, 0, 0.17, -0.14);
  addMesh(turntablePivot, new THREE.CylinderGeometry(0.022, 0.028, 0.12, 8), mats.buddhaBronze, 0, 0.23, 0.14);
  addMesh(turntablePivot, new THREE.SphereGeometry(0.032, 8, 8), mats.gold, 0, 0.21, 0.02);
  addMesh(turntablePivot, new THREE.SphereGeometry(0.024, 8, 8), mats.lampGlow, 0, 0.15, 0.21);

  if (animatedProps) animatedProps.turntables.push(turntablePivot);

  addMesh(g, rbox(0.42, 0.22, 0.32, 0.02), mats.wood, -0.82, 0.41, 0.56);
  const mabei = markCraftStyle(new THREE.Group(), 'minnan');
  mabei.visible = false;
  addMesh(mabei, new THREE.ConeGeometry(0.30, 0.16, 4), mats.terracotta, -0.82, 0.60, 0.56, 0, Math.PI / 4, 0);
  addMesh(mabei, new THREE.SphereGeometry(0.035, 8, 8), mats.gold, -0.82, 0.70, 0.56);
  g.add(mabei);

  addTree(g, mats, 0.92, 0.62, 0.85, 'round', mats.treeB);
}

// 03 彰化孔廟
function buildConfuciusTemple(g, mats) {
  addMesh(g, rbox(1.26, 0.12, 0.88, 0.02), mats.stoneLight, 0, 0.36, -0.22);
  addMesh(g, rbox(1.04, 0.42, 0.68, 0.02), mats.templeRed, 0, 0.62, -0.22);
  addMesh(g, rbox(0.82, 0.26, 0.71, 0.01), mats.winWarm, 0, 0.60, -0.22);
  addTempleRoof(g, mats, 1.38, 0.34, 0.98, 0, 0.82, -0.22, mats.terracotta);

  addMesh(g, new THREE.CylinderGeometry(0.038, 0.045, 0.52, 8), mats.brickRed, -0.52, 0.66, 0.16);
  addMesh(g, new THREE.CylinderGeometry(0.038, 0.045, 0.52, 8), mats.brickRed, 0.52, 0.66, 0.16);
  addMesh(g, new THREE.ConeGeometry(0.055, 0.09, 8), mats.gold, -0.52, 0.95, 0.16);
  addMesh(g, new THREE.ConeGeometry(0.055, 0.09, 8), mats.gold, 0.52, 0.95, 0.16);

  addMesh(g, rbox(0.22, 0.28, 0.84, 0.015), mats.brickRed, -0.82, 0.44, 0.16);
  addMesh(g, rbox(0.22, 0.28, 0.84, 0.015), mats.brickRed, 0.82, 0.44, 0.16);
  addMesh(g, rbox(0.26, 0.07, 0.88, 0.015), mats.terracotta, -0.82, 0.60, 0.16);
  addMesh(g, rbox(0.26, 0.07, 0.88, 0.015), mats.terracotta, 0.82, 0.60, 0.16);

  addMesh(g, rbox(0.76, 0.28, 0.16, 0.015), mats.templeRed, 0, 0.44, 0.58);
  addTempleRoof(g, mats, 0.88, 0.18, 0.30, 0, 0.58, 0.58, mats.terracotta);
  addMesh(g, new THREE.CylinderGeometry(0.36, 0.38, 0.04, 14, 1, false, -Math.PI / 2, Math.PI), mats.pond, 0, 0.31, 0.86, 0, Math.PI / 2, 0);

  addTree(g, mats, -1.04, -0.45, 0.88, 'round', mats.treeA);
  addTree(g, mats, 1.04, -0.45, 0.88, 'round', mats.treeB);
}

// 04 彰化縣立美術館 × 武德殿
function buildArtMuseum(g, mats) {
  addMesh(g, rbox(0.92, 0.68, 0.78, 0.025), mats.pureWhite, -0.42, 0.64, -0.16);
  addMesh(g, rbox(0.84, 0.48, 0.81, 0.01), mats.winCool, -0.42, 0.64, -0.16);
  addMesh(g, rbox(0.98, 0.10, 0.84, 0.02), mats.pureWhite, -0.42, 1.02, -0.16, 0.10, 0, -0.12);
  for (let i = -2; i <= 2; i++) {
    addMesh(g, rbox(0.035, 0.66, 0.04, 0.005), mats.pureWhite, -0.42 + i * 0.16, 0.64, 0.25, 0, 0, 0.18);
  }
  addMinnanPavilionGate(g, mats, -0.42, 0.58, 0.64);

  addMesh(g, rbox(0.76, 0.14, 0.68, 0.02), mats.stoneWall, 0.56, 0.37, 0.18);
  addMesh(g, rbox(0.66, 0.34, 0.58, 0.018), mats.creamWall, 0.56, 0.61, 0.18);
  addMesh(g, rbox(0.56, 0.20, 0.61, 0.008), mats.winWarm, 0.56, 0.62, 0.18);
  const jpRoof = addMesh(g, new THREE.CylinderGeometry(0.08, 0.62, 0.32, 4), mats.tileGrey, 0.56, 0.92, 0.18, 0, Math.PI / 4, 0);
  jpRoof.scale.set(1.06, 1, 0.96);
  addMesh(g, rbox(0.28, 0.24, 0.18, 0.015), mats.wood, 0.56, 0.56, 0.52);
  addMesh(g, rbox(0.34, 0.06, 0.22, 0.015), mats.tileGrey, 0.56, 0.70, 0.54);

  addTree(g, mats, 0.62, -0.58, 0.92, 'round', mats.blossom);
  addTree(g, mats, -0.88, 0.62, 0.85, 'round', mats.treeA);
}

// 05 八卦山天空步道
function buildSkywalk(g, mats) {
  addMesh(g, new THREE.CylinderGeometry(0.62, 0.62, 0.03, 16, 1, false, 0, Math.PI * 0.55), mats.turf, -0.18, 0.31, 0.15, 0, -0.3, 0);
  addMesh(g, new THREE.CylinderGeometry(0.24, 0.24, 0.035, 4), mats.terracotta, -0.05, 0.315, 0.32);

  const treeCoords = [
    [-0.86, -0.45, 1.08, mats.treeA],
    [-0.18, -0.68, 1.15, mats.treeC],
    [0.64, -0.48, 1.05, mats.treeB],
    [0.88, 0.22, 1.0, mats.treeA],
    [-0.78, 0.42, 0.95, mats.blossom],
    [0.24, 0.68, 0.92, mats.treeB]
  ];
  treeCoords.forEach(([tx, tz, sc, fm]) => addTree(g, mats, tx, tz, sc, 'round', fm));

  const skyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.12, 0.72, 0.55),
    new THREE.Vector3(-0.48, 0.98, 0.05),
    new THREE.Vector3(0.22, 1.12, -0.28),
    new THREE.Vector3(0.95, 0.88, 0.35)
  ]);
  const deckTube = new THREE.TubeGeometry(skyCurve, 28, 0.09, 8, false);
  const walkway = new THREE.Mesh(deckTube, mats.pureWhite);
  walkway.scale.set(1, 0.48, 1);
  walkway.position.y = 0.48;
  g.add(walkway);

  [0.12, 0.38, 0.64, 0.88].forEach((t) => {
    const pt = skyCurve.getPointAt(t);
    const h = pt.y * 0.48 + 0.48 - 0.30;
    addMesh(g, new THREE.CylinderGeometry(0.032, 0.042, h, 6), mats.lightMetal, pt.x, 0.30 + h * 0.5, pt.z);
    addMesh(g, new THREE.SphereGeometry(0.036, 8, 8), mats.lampGlow, pt.x, 0.30 + h + 0.06, pt.z);
  });

  const gazebo = markCraftStyle(new THREE.Group(), 'minnan');
  gazebo.visible = false;
  addMesh(gazebo, new THREE.CylinderGeometry(0.28, 0.30, 0.06, 6), mats.stoneLight, 0.22, 1.05, -0.28);
  addMesh(gazebo, new THREE.ConeGeometry(0.36, 0.22, 6), mats.terracotta, 0.22, 1.28, -0.28);
  addMesh(gazebo, new THREE.SphereGeometry(0.04, 8, 8), mats.gold, 0.22, 1.41, -0.28);
  g.add(gazebo);
}

// 06 南瑤宮（彰化媽）
function buildNanyaoTemple(g, mats) {
  addMesh(g, rbox(1.06, 0.14, 0.72, 0.02), mats.stoneLight, 0, 0.37, -0.34);
  addMesh(g, rbox(0.92, 0.48, 0.58, 0.02), mats.creamWall, 0, 0.68, -0.34);
  addMesh(g, rbox(0.76, 0.28, 0.61, 0.01), mats.winWarm, 0, 0.66, -0.34);
  for (const cx of [-0.34, -0.12, 0.12, 0.34]) {
    addMesh(g, new THREE.CylinderGeometry(0.032, 0.036, 0.48, 8), mats.pureWhite, cx, 0.68, -0.02);
  }
  addMesh(g, new THREE.ConeGeometry(0.32, 0.20, 3), mats.stoneLight, 0, 0.98, -0.02, 0, Math.PI / 6, 0);
  const gyRoof = addMesh(g, new THREE.CylinderGeometry(0.10, 0.76, 0.34, 4), mats.tileGrey, 0, 1.08, -0.34, 0, Math.PI / 4, 0);
  gyRoof.scale.set(1.08, 1, 0.85);
  addChaoshanRoofCrest(g, mats, 1.02, 0.72, 0, 1.24, -0.34);

  addMesh(g, rbox(0.96, 0.36, 0.44, 0.02), mats.templeRed, 0, 0.48, 0.44);
  addMesh(g, rbox(0.72, 0.22, 0.47, 0.01), mats.winWarm, 0, 0.46, 0.44);
  addTempleRoof(g, mats, 1.12, 0.28, 0.62, 0, 0.66, 0.44, mats.terracotta);
  addMesh(g, new THREE.CylinderGeometry(0.09, 0.07, 0.14, 8), mats.gold, 0, 0.37, 0.86);

  addTree(g, mats, -0.94, 0.18, 0.90, 'round', mats.treeA);
  addTree(g, mats, 0.94, 0.18, 0.90, 'round', mats.treeB);
}

// 07 元清觀（天公壇）
function buildYuanqingTemple(g, mats) {
  addMesh(g, rbox(1.02, 0.44, 0.72, 0.02), mats.brickRed, -0.22, 0.52, -0.18);
  addMesh(g, rbox(0.80, 0.26, 0.75, 0.01), mats.winWarm, -0.22, 0.52, -0.18);
  addTempleRoof(g, mats, 1.18, 0.32, 0.88, -0.22, 0.74, -0.18, mats.terracotta);
  addMesh(g, new THREE.CylinderGeometry(0.10, 0.08, 0.16, 10), mats.gold, -0.22, 0.38, 0.42);
  addMesh(g, new THREE.SphereGeometry(0.06, 8, 8), mats.redGlow, -0.58, 0.62, 0.32);
  addMesh(g, new THREE.SphereGeometry(0.06, 8, 8), mats.redGlow, 0.14, 0.62, 0.32);

  addMesh(g, new THREE.CylinderGeometry(0.36, 0.36, 0.66, 14), mats.creamWall, 0.72, 0.63, 0.22);
  addMesh(g, new THREE.CylinderGeometry(0.37, 0.37, 0.34, 14), mats.winCool, 0.72, 0.68, 0.22);
  addMesh(g, new THREE.CylinderGeometry(0.39, 0.39, 0.07, 14), mats.terracotta, 0.72, 0.99, 0.22);

  addTree(g, mats, -0.96, 0.48, 0.85, 'round', mats.treeA);
}

// 08 開化寺 × 民族路老街
function buildKaihuaTemple(g, mats) {
  addMesh(g, rbox(0.88, 0.40, 0.64, 0.02), mats.creamWall, -0.32, 0.50, -0.24);
  addTempleRoof(g, mats, 1.02, 0.28, 0.78, -0.32, 0.70, -0.24, mats.terracotta);

  addMesh(g, rbox(0.66, 0.34, 0.16, 0.02), mats.templeRed, -0.32, 0.47, 0.42);
  addMesh(g, rbox(0.74, 0.08, 0.22, 0.02), mats.terracotta, -0.32, 0.67, 0.42);
  addMesh(g, new THREE.SphereGeometry(0.065, 10, 10), mats.gold, -0.32, 0.76, 0.42);
  addMesh(g, new THREE.SphereGeometry(0.045, 10, 10), mats.gold, -0.32, 0.85, 0.42);

  addMesh(g, rbox(0.46, 0.56, 0.68, 0.02), mats.brickRed, 0.66, 0.58, 0.04);
  addMesh(g, rbox(0.49, 0.22, 0.52, 0.01), mats.winWarm, 0.66, 0.66, 0.04);
  addMesh(g, rbox(0.50, 0.10, 0.72, 0.015), mats.stoneLight, 0.66, 0.89, 0.04);

  addTree(g, mats, 0.68, -0.64, 0.85, 'round', mats.blossom);
}

// 09 精誠夜市
function buildJingchengMarket(g, mats) {
  const tentColors = [mats.coral, mats.yellow, mats.teal, mats.blue, mats.rose, mats.terracotta];
  let idx = 0;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = -0.62 + col * 0.62;
      const z = -0.58 + row * 0.54;
      addMesh(g, rbox(0.42, 0.16, 0.34, 0.015), mats.winWarm, x, 0.38, z);
      const canopy = addMesh(g, new THREE.ConeGeometry(0.32, 0.18, 4), tentColors[idx % tentColors.length], x, 0.58, z, 0, Math.PI / 4, 0);
      canopy.scale.set(1.18, 1, 0.98);
      idx++;
    }
  }
  addMesh(g, new THREE.CylinderGeometry(0.04, 0.045, 0.64, 8), mats.coral, -0.52, 0.62, 0.94);
  addMesh(g, new THREE.CylinderGeometry(0.04, 0.045, 0.64, 8), mats.coral, 0.52, 0.62, 0.94);
  addMesh(g, rbox(1.22, 0.16, 0.12, 0.025), mats.redGlow, 0, 0.94, 0.94);
  addMesh(g, rbox(0.86, 0.10, 0.14, 0.02), mats.lampGlow, 0, 1.06, 0.94);
  addChaoshanRoofCrest(g, mats, 1.16, 0.20, 0, 1.11, 0.94);
}

// 10 小西街 × 阿璋肉圓老街
function buildXiaoxiBawan(g, mats) {
  addMesh(g, rbox(0.76, 0.72, 0.66, 0.025), mats.brickRed, -0.44, 0.66, -0.22);
  addMesh(g, rbox(0.64, 0.46, 0.69, 0.008), mats.winWarm, -0.44, 0.68, -0.22);
  addMesh(g, rbox(0.80, 0.08, 0.70, 0.015), mats.stoneLight, -0.44, 1.04, -0.22);
  addChaoshanRoofCrest(g, mats, 0.78, 0.68, -0.44, 1.08, -0.22);

  addMesh(g, rbox(0.72, 0.48, 0.64, 0.02), mats.creamWall, 0.50, 0.54, 0.06);
  addMesh(g, rbox(0.76, 0.12, 0.68, 0.015), mats.coral, 0.50, 0.48, 0.06);
  addMesh(g, rbox(0.60, 0.24, 0.67, 0.008), mats.winWarm, 0.50, 0.62, 0.06);

  addMesh(g, new THREE.CylinderGeometry(0.32, 0.18, 0.20, 14), mats.terracotta, 0.50, 0.88, 0.06);
  addMesh(g, new THREE.CylinderGeometry(0.33, 0.33, 0.04, 14), mats.gold, 0.50, 0.97, 0.06);
  const bawan = addMesh(g, new THREE.SphereGeometry(0.22, 14, 10), mats.yellow, 0.50, 1.02, 0.06);
  bawan.scale.set(1.1, 0.65, 1.1);
  const sauce = addMesh(g, new THREE.SphereGeometry(0.14, 10, 8), mats.coral, 0.50, 1.11, 0.06);
  sauce.scale.set(1.15, 0.35, 1.15);
  addMesh(g, new THREE.SphereGeometry(0.045, 6, 6), mats.treeB, 0.48, 1.16, 0.08);

  addTree(g, mats, -0.82, 0.56, 0.85, 'round', mats.treeA);
}

// 11 永樂街形象商圈
function buildYongleMarket(g, mats) {
  addMesh(g, rbox(0.46, 0.58, 1.24, 0.02), mats.creamWall, -0.64, 0.59, -0.04);
  addMesh(g, rbox(0.46, 0.58, 1.24, 0.02), mats.creamWall, 0.64, 0.59, -0.04);
  addMesh(g, rbox(0.49, 0.34, 1.06, 0.01), mats.winWarm, -0.64, 0.60, -0.04);
  addMesh(g, rbox(0.49, 0.34, 1.06, 0.01), mats.winWarm, 0.64, 0.60, -0.04);
  addMesh(g, rbox(0.50, 0.08, 1.28, 0.015), mats.rose, -0.64, 0.90, -0.04);
  addMesh(g, rbox(0.50, 0.08, 1.28, 0.015), mats.coral, 0.64, 0.90, -0.04);

  for (const lz of [-0.46, -0.08, 0.30, 0.68]) {
    addMesh(g, rbox(0.84, 0.02, 0.02, 0.005), mats.gold, 0, 0.84, lz);
    for (const lx of [-0.24, 0, 0.24]) {
      addMesh(g, new THREE.SphereGeometry(0.048, 8, 8), mats.redGlow, lx, 0.78, lz);
    }
  }

  addMesh(g, rbox(0.68, 0.38, 0.42, 0.02), mats.templeRed, 0, 0.49, -0.82);
  addTempleRoof(g, mats, 0.82, 0.24, 0.54, 0, 0.68, -0.82, mats.terracotta);
}

// 12 三民市場 × 民生美食圈
function buildSanminMarket(g, mats) {
  addMesh(g, rbox(1.32, 0.44, 0.86, 0.02), mats.creamWall, 0, 0.52, -0.18);
  const archRoof = addMesh(g, new THREE.CylinderGeometry(0.46, 0.46, 1.36, 12, 1, false, 0, Math.PI), mats.teal, 0, 0.74, -0.18, 0, 0, Math.PI / 2);
  archRoof.scale.set(0.65, 1, 1);
  addMesh(g, rbox(1.14, 0.26, 0.89, 0.01), mats.winWarm, 0, 0.48, -0.18);
  addChaoshanRoofCrest(g, mats, 1.24, 0.84, 0, 1.04, -0.18);

  for (let s = 0; s < 3; s++) {
    addMesh(g, new THREE.CylinderGeometry(0.24, 0.24, 0.09, 12), mats.wood, -0.48, 0.36 + s * 0.10, 0.56);
  }
  addMesh(g, new THREE.ConeGeometry(0.25, 0.10, 12), mats.yellow, -0.48, 0.66, 0.56);
  addMesh(g, rbox(0.44, 0.22, 0.32, 0.04), mats.yellow, 0.44, 0.42, 0.56);
  addMesh(g, rbox(0.46, 0.06, 0.34, 0.02), mats.terracotta, 0.44, 0.53, 0.56);
}

// 13 民族路 × 曉陽爌肉飯戰區
function buildKongrouStreet(g, mats) {
  addMesh(g, rbox(0.88, 0.62, 0.68, 0.025), mats.creamWall, -0.28, 0.61, -0.18);
  addMesh(g, rbox(0.76, 0.38, 0.71, 0.01), mats.winWarm, -0.28, 0.60, -0.18);
  addChaoshanRoofCrest(g, mats, 0.86, 0.68, -0.28, 0.93, -0.18);
  addMesh(g, rbox(0.14, 0.46, 0.22, 0.02), mats.redGlow, 0.24, 0.74, 0.12);
  addMesh(g, rbox(0.12, 0.38, 0.20, 0.02), mats.lampGlow, -0.78, 0.70, 0.12);

  addMesh(g, new THREE.CylinderGeometry(0.36, 0.20, 0.22, 14), mats.templeRed, 0.54, 0.42, 0.34);
  addMesh(g, new THREE.SphereGeometry(0.33, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.pureWhite, 0.54, 0.50, 0.34);
  addMesh(g, new THREE.CylinderGeometry(0.18, 0.19, 0.12, 12), mats.terracotta, 0.52, 0.62, 0.34, 0.18, 0, 0.12);
  addMesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.46, 6), mats.gold, 0.52, 0.64, 0.34, 0, 0, Math.PI * 0.44);

  addTree(g, mats, -0.92, 0.56, 0.85, 'round', mats.treeB);
}

// 14 彰化火車站 × 站前商圈 (Central Skyport Hub in Future Mode!)
function buildChanghuaStation(g, mats) {
  addMesh(g, rbox(1.42, 0.48, 0.64, 0.025), mats.creamWall, 0, 0.54, 0.22);
  addMesh(g, rbox(1.26, 0.28, 0.67, 0.01), mats.winWarm, 0, 0.52, 0.22);
  for (let i = -2; i <= 2; i++) {
    addMesh(g, rbox(0.28, 0.08, 0.78, 0.015), mats.terracotta, i * 0.27, 0.81, 0.24, 0, 0, i % 2 === 0 ? 0.14 : -0.14);
  }
  addChaoshanRoofCrest(g, mats, 1.32, 0.66, 0, 0.87, 0.24);
  addFutureHoloSpire(g, mats, 0.18, 0.86, 0.22, 0.38, 1.35);

  addMesh(g, rbox(0.32, 0.66, 0.32, 0.02), mats.stoneLight, -0.46, 0.98, 0.24);
  addMesh(g, new THREE.CylinderGeometry(0.10, 0.10, 0.04, 12), mats.lampGlow, -0.46, 1.12, 0.41, Math.PI / 2, 0, 0);
  addMesh(g, rbox(0.36, 0.07, 0.36, 0.015), mats.terracotta, -0.46, 1.33, 0.24);

  addMesh(g, rbox(0.26, 0.20, 1.16, 0.02), mats.glass, 0.36, 0.86, -0.18);
  addMesh(g, rbox(0.28, 0.05, 1.18, 0.01), mats.blue, 0.36, 0.98, -0.18);

  addMesh(g, rbox(1.56, 0.08, 0.38, 0.01), mats.stoneWall, 0, 0.34, -0.58);
  addMesh(g, rbox(1.38, 0.18, 0.22, 0.04), mats.pureWhite, -0.05, 0.46, -0.58);
  addMesh(g, rbox(1.40, 0.04, 0.23, 0.01), mats.templeRed, -0.05, 0.47, -0.58);
  addMesh(g, rbox(1.18, 0.06, 0.24, 0.008), mats.winCool, -0.05, 0.50, -0.58);

  addTree(g, mats, -0.98, 0.68, 0.88, 'palm');
  addTree(g, mats, 0.98, 0.68, 0.88, 'palm');
}

// 15 中友百貨 彰化店
function buildChungyoChanghua(g, mats) {
  addMesh(g, rbox(1.32, 0.56, 0.86, 0.03), mats.pureWhite, -0.08, 0.58, -0.14);
  addMesh(g, rbox(0.92, 1.06, 0.68, 0.035), mats.pureWhite, -0.14, 1.24, -0.18);
  addMesh(g, rbox(0.95, 0.82, 0.54, 0.01), mats.glass, -0.14, 1.24, -0.18);
  addMesh(g, rbox(0.76, 0.80, 0.71, 0.01), mats.winWarm, -0.14, 1.24, -0.18);
  addMesh(g, rbox(1.18, 0.32, 0.89, 0.01), mats.winCool, -0.08, 0.58, -0.14);

  for (const ry of [0.96, 1.24, 1.52]) {
    addMesh(g, rbox(0.99, 0.055, 0.73, 0.02), mats.gold, -0.14, ry, -0.18);
  }
  addMesh(g, rbox(0.96, 0.09, 0.72, 0.02), mats.rose, -0.14, 1.80, -0.18);
  addFutureHoloSpire(g, mats, -0.14, 1.84, -0.18, 0.34, 0.95);

  addMesh(g, new THREE.CylinderGeometry(0.44, 0.46, 0.04, 14), mats.turf, 0.48, 0.32, 0.62);
  addMinnanPavilionGate(g, mats, 0.48, 0.62, 0.54);
  addTree(g, mats, 0.82, 0.52, 0.92, 'round', mats.blossom);
  addTree(g, mats, -0.94, 0.54, 0.88, 'round', mats.treeB);
}

// 16 家樂福彰化店 × 金馬商圈
function buildCarrefourJinma(g, mats) {
  addMesh(g, rbox(1.38, 0.56, 0.88, 0.025), mats.pureWhite, -0.12, 0.58, -0.18);
  addMesh(g, rbox(1.42, 0.12, 0.92, 0.02), mats.blue, -0.12, 0.84, -0.18);
  addMesh(g, rbox(0.56, 0.14, 0.94, 0.02), mats.coral, -0.12, 0.85, -0.18);
  addMesh(g, rbox(1.18, 0.28, 0.91, 0.01), mats.winWarm, -0.12, 0.54, -0.18);

  addMesh(g, new THREE.CylinderGeometry(0.04, 0.05, 0.88, 8), mats.lightMetal, 0.82, 0.74, 0.36);
  addMesh(g, rbox(0.32, 0.26, 0.12, 0.02), mats.blue, 0.82, 1.18, 0.36);
  addMesh(g, rbox(0.24, 0.18, 0.14, 0.015), mats.lampGlow, 0.82, 1.18, 0.36);

  addMesh(g, rbox(0.54, 0.32, 0.44, 0.02), mats.wood, -0.44, 0.46, 0.64);
  addMesh(g, rbox(0.42, 0.18, 0.47, 0.01), mats.winWarm, -0.44, 0.46, 0.64);
  addChaoshanRoofCrest(g, mats, 0.58, 0.44, -0.44, 0.64, 0.64);
  addTree(g, mats, 0.32, 0.68, 0.85, 'round', mats.treeA);
}

// 17 曉陽商圈 × 西區生活館
function buildXiaoyangPlaza(g, mats) {
  addMesh(g, rbox(0.68, 1.16, 0.64, 0.03), mats.glass, -0.46, 0.88, -0.18);
  addMesh(g, rbox(0.54, 0.96, 0.67, 0.01), mats.winCool, -0.46, 0.88, -0.18);
  addMesh(g, rbox(0.72, 0.08, 0.68, 0.02), mats.darkMetal, -0.46, 1.48, -0.18);

  addMesh(g, rbox(0.84, 0.52, 0.76, 0.025), mats.creamWall, 0.46, 0.56, 0.14);
  addMesh(g, rbox(0.88, 0.12, 0.80, 0.02), mats.terracotta, 0.46, 0.82, 0.14);
  addMesh(g, rbox(0.68, 0.26, 0.79, 0.01), mats.winWarm, 0.46, 0.54, 0.14);
  addChaoshanRoofCrest(g, mats, 0.84, 0.76, 0.46, 0.89, 0.14);

  addTree(g, mats, -0.52, 0.62, 0.90, 'round', mats.treeB);
  addTree(g, mats, 0.56, -0.58, 0.88, 'round', mats.treeA);
}

// 18 台塑生醫健康悠活館
function buildFormosaYohas(g, mats) {
  addMesh(g, rbox(1.24, 0.58, 0.78, 0.025), mats.pureWhite, -0.18, 0.59, -0.22);
  addMesh(g, rbox(1.28, 0.10, 0.82, 0.02), mats.teal, -0.18, 0.90, -0.22);
  addMesh(g, rbox(1.06, 0.28, 0.81, 0.01), mats.winCool, -0.18, 0.58, -0.22);

  addMesh(g, new THREE.CylinderGeometry(0.32, 0.36, 0.08, 16), mats.stoneLight, 0.58, 0.34, 0.48);
  addMesh(g, new THREE.CylinderGeometry(0.11, 0.32, 0.46, 16), mats.glass, 0.58, 0.61, 0.48);
  addMesh(g, new THREE.CylinderGeometry(0.16, 0.28, 0.24, 14), mats.winCool, 0.58, 0.51, 0.48);
  addMesh(g, new THREE.CylinderGeometry(0.11, 0.11, 0.22, 14), mats.glass, 0.58, 0.94, 0.48);
  addMesh(g, new THREE.TorusGeometry(0.12, 0.025, 8, 16), mats.gold, 0.58, 1.05, 0.48, Math.PI / 2, 0, 0);

  addTree(g, mats, -0.84, 0.54, 0.90, 'round', mats.treeB);
}

// 19 國立彰化師範大學 進德校區
function buildNcueJinde(g, mats) {
  addMesh(g, rbox(1.28, 0.64, 0.62, 0.025), mats.pureWhite, 0, 0.62, -0.38);
  addMesh(g, rbox(1.32, 0.10, 0.66, 0.02), mats.brickRed, 0, 0.96, -0.38);
  addMesh(g, rbox(0.42, 0.78, 0.68, 0.025), mats.brickRed, 0, 0.69, -0.36);
  addMesh(g, rbox(1.12, 0.36, 0.65, 0.01), mats.winWarm, 0, 0.62, -0.38);
  addChaoshanRoofCrest(g, mats, 0.56, 0.68, 0, 1.09, -0.36);

  addMesh(g, new THREE.CylinderGeometry(0.52, 0.54, 0.04, 18), mats.pond, 0.22, 0.31, 0.38);
  addMesh(g, new THREE.CylinderGeometry(0.06, 0.08, 0.12, 8), mats.pureWhite, 0.22, 0.37, 0.38);
  addMesh(g, new THREE.SphereGeometry(0.05, 8, 8), mats.winCool, 0.22, 0.45, 0.38);

  addTree(g, mats, -0.78, 0.15, 0.95, 'palm');
  addTree(g, mats, -0.78, 0.68, 0.95, 'palm');
  addTree(g, mats, 0.94, 0.22, 0.88, 'round', mats.treeA);
}

// 20 國立彰化師範大學 寶山校區
function buildNcueBaoshan(g, mats) {
  addMesh(g, new THREE.CylinderGeometry(1.18, 1.32, 0.18, 6), mats.turf, 0, 0.39, -0.14);

  addMesh(g, rbox(0.96, 0.52, 0.56, 0.02), mats.creamWall, -0.12, 0.72, -0.34);
  addMesh(g, rbox(0.82, 0.30, 0.59, 0.01), mats.winWarm, -0.12, 0.72, -0.34);
  const roof1 = addMesh(g, new THREE.CylinderGeometry(0.06, 0.68, 0.24, 4), mats.brickRed, -0.12, 1.09, -0.34, 0, Math.PI / 4, 0);
  roof1.scale.set(1.12, 1, 0.72);
  addChaoshanRoofCrest(g, mats, 0.98, 0.56, -0.12, 1.21, -0.34);
  addMesh(g, rbox(0.52, 0.03, 0.24, 0.005), mats.solarBlue, -0.12, 1.12, -0.22, 0.32, 0, 0);

  addMesh(g, rbox(0.68, 0.42, 0.48, 0.02), mats.creamWall, 0.44, 0.58, 0.26);
  addMesh(g, rbox(0.56, 0.24, 0.51, 0.01), mats.winCool, 0.44, 0.58, 0.26);
  addMesh(g, rbox(0.72, 0.08, 0.52, 0.015), mats.brickRed, 0.44, 0.82, 0.26);

  addTree(g, mats, -0.88, 0.34, 1.02, 'pine', mats.treeC);
  addTree(g, mats, 0.82, -0.38, 0.96, 'pine', mats.treeA);
}

// 21 建國科技大學 × 大埔商圈
function buildCtuDapu(g, mats) {
  addMesh(g, rbox(1.16, 0.52, 0.64, 0.025), mats.stoneLight, 0, 0.56, -0.32);
  addMesh(g, rbox(0.72, 0.54, 0.52, 0.025), mats.creamWall, 0, 1.04, -0.34);
  addMesh(g, rbox(0.58, 0.36, 0.55, 0.01), mats.winCool, 0, 1.04, -0.34);
  addMesh(g, rbox(0.78, 0.08, 0.56, 0.015), mats.terracotta, 0, 1.34, -0.34);
  addMesh(g, rbox(0.44, 0.14, 0.36, 0.015), mats.stoneWall, 0, 0.37, 0.12);

  [-0.56, 0, 0.56].forEach((sx, idx) => {
    addMesh(g, rbox(0.38, 0.18, 0.30, 0.015), mats.winWarm, sx, 0.39, 0.66);
    addMesh(g, rbox(0.42, 0.06, 0.34, 0.015), idx === 1 ? mats.yellow : mats.coral, sx, 0.50, 0.66);
  });

  addTree(g, mats, -0.92, 0.12, 0.88, 'round', mats.treeA);
  addTree(g, mats, 0.92, 0.12, 0.88, 'round', mats.treeB);
}

// 22 彰化基督教醫院總院生活圈
function buildCchMedical(g, mats) {
  addMesh(g, rbox(0.64, 1.22, 0.62, 0.03), mats.pureWhite, -0.44, 0.91, -0.16);
  addMesh(g, rbox(0.58, 0.98, 0.58, 0.03), mats.pureWhite, 0.46, 0.79, -0.12);
  addMesh(g, rbox(0.52, 0.96, 0.65, 0.01), mats.winCool, -0.44, 0.91, -0.16);
  addMesh(g, rbox(0.46, 0.74, 0.61, 0.01), mats.winWarm, 0.46, 0.79, -0.12);

  addMesh(g, rbox(0.42, 0.18, 0.26, 0.015), mats.glass, 0.02, 0.88, -0.14);
  addMesh(g, rbox(0.68, 0.08, 0.66, 0.02), mats.teal, -0.44, 1.54, -0.16);

  addMesh(g, rbox(0.07, 0.30, 0.06, 0.01), mats.redGlow, -0.44, 1.72, -0.16);
  addMesh(g, rbox(0.20, 0.07, 0.06, 0.01), mats.redGlow, -0.44, 1.76, -0.16);

  addMesh(g, new THREE.CylinderGeometry(0.36, 0.38, 0.04, 12), mats.turf, 0.18, 0.32, 0.58);
  addTree(g, mats, 0.78, 0.56, 0.88, 'round', mats.treeB);
  addTree(g, mats, -0.78, 0.56, 0.88, 'round', mats.treeA);
}

// 23 彰中 × 彰女 × 八卦山學園
function buildChsCluster(g, mats) {
  addMesh(g, rbox(1.28, 0.56, 0.58, 0.025), mats.brickRed, 0, 0.58, -0.26);
  addMesh(g, rbox(1.12, 0.34, 0.61, 0.01), mats.winWarm, 0, 0.58, -0.26);
  addMesh(g, rbox(1.31, 0.05, 0.61, 0.01), mats.stoneLight, 0, 0.62, -0.26);
  addMesh(g, rbox(0.38, 0.68, 0.64, 0.02), mats.brickRed, 0, 0.64, -0.24);
  addMesh(g, new THREE.ConeGeometry(0.28, 0.22, 4), mats.tileGrey, 0, 1.08, -0.24, 0, Math.PI / 4, 0);
  const mainRoof = addMesh(g, new THREE.CylinderGeometry(0.08, 0.92, 0.22, 4), mats.tileGrey, 0, 0.96, -0.26, 0, Math.PI / 4, 0);
  mainRoof.scale.set(1.06, 1, 0.52);

  addMesh(g, rbox(0.84, 0.03, 0.44, 0.01), mats.turf, -0.18, 0.315, 0.46);
  addMesh(g, rbox(0.28, 0.34, 0.09, 0.02), mats.stoneLight, 0.58, 0.47, 0.48, 0, -0.25, 0);
  addMesh(g, rbox(0.20, 0.22, 0.10, 0.01), mats.terracotta, 0.58, 0.48, 0.48, 0, -0.25, 0);

  addTree(g, mats, -0.92, 0.38, 0.94, 'round', mats.blossom);
  addTree(g, mats, 0.92, 0.22, 0.90, 'pine', mats.treeC);
}

// 24 蓁古早味現烤蛋糕: Warm Bakery Flagship Store + Giant Fresh-Baked Lava Cheese/Chocolate Castella Cake + Golden Bell!
function buildZhenCake(g, mats) {
  // Flagship Bakery Storefront (中正路一段烘焙旗艦店)
  addMesh(g, rbox(0.94, 0.58, 0.64, 0.025), mats.creamWall, -0.32, 0.59, -0.28);
  addMesh(g, rbox(0.82, 0.32, 0.67, 0.01), mats.winWarm, -0.32, 0.56, -0.28); // Warm glowing oven showcase
  addMesh(g, rbox(0.98, 0.09, 0.68, 0.02), mats.terracotta, -0.32, 0.90, -0.28);
  // Front Striped Bakery Awning Canopy
  addMesh(g, rbox(0.88, 0.07, 0.26, 0.015), mats.coral, -0.32, 0.66, 0.14, 0.24, 0, 0);
  // Vertical Glowing Bakery Signboard ("蓁古早味")
  addMesh(g, rbox(0.16, 0.48, 0.22, 0.02), mats.redGlow, -0.84, 0.78, 0.02);
  addChaoshanRoofCrest(g, mats, 0.92, 0.64, -0.32, 0.95, -0.28);
  addFutureHoloSpire(g, mats, -0.32, 0.94, -0.28, 0.28, 0.85);

  // Hero Sculpture: Giant Jiggly Castella Sponge Cake on Wooden Baking Board! (巨型剛出爐爆漿古早味蛋糕)
  addMesh(g, new THREE.CylinderGeometry(0.44, 0.48, 0.08, 12), mats.stoneLight, 0.46, 0.34, 0.28);
  addMesh(g, rbox(0.76, 0.05, 0.56, 0.015), mats.wood, 0.46, 0.40, 0.28, 0, -0.18, 0); // Wooden cutting board
  // Fluffy Golden Sponge Cake Loaf
  addMesh(g, rbox(0.64, 0.30, 0.46, 0.05), mats.yellow, 0.46, 0.57, 0.28, 0, -0.18, 0);
  // Molten Oozing Cheese & Lava Chocolate Filling Layer in the middle!
  addMesh(g, rbox(0.67, 0.065, 0.49, 0.02), mats.gold, 0.46, 0.56, 0.28, 0, -0.18, 0);
  // Caramelized Golden-Brown Baked Top Crust
  addMesh(g, rbox(0.65, 0.06, 0.47, 0.025), mats.terracotta, 0.46, 0.73, 0.28, 0, -0.18, 0);
  // Cheese Cubes & Chocolate Chips Sprinkled on Top!
  [
    [-0.16, -0.08, mats.gold],
    [0.02, 0.09, mats.trunk],
    [0.18, -0.05, mats.gold],
    [-0.06, 0.04, mats.trunk],
    [0.12, 0.10, mats.yellow]
  ].forEach(([dx, dz, chipMat]) => {
    addMesh(g, rbox(0.065, 0.045, 0.065, 0.01), chipMat, 0.46 + dx, 0.77, 0.28 + dz, 0, 0.25, 0);
  });

  // Cute Golden Bakery Bell Pole (出爐搖鈴)
  addMesh(g, new THREE.CylinderGeometry(0.02, 0.025, 0.46, 6), mats.wood, -0.16, 0.53, 0.54);
  addMesh(g, new THREE.ConeGeometry(0.075, 0.11, 10), mats.gold, -0.16, 0.74, 0.54);
  addMesh(g, new THREE.SphereGeometry(0.03, 8, 8), mats.lampGlow, -0.16, 0.68, 0.54);

  addTree(g, mats, -0.92, 0.56, 0.86, 'round', mats.blossom);
  addTree(g, mats, 0.88, -0.44, 0.88, 'round', mats.treeB);
}

export const LANDMARK_BUILDERS = {
  bagua_buddha: buildBaguaBuddha,
  roundhouse: buildRoundhouse,
  confucius_temple: buildConfuciusTemple,
  art_museum: buildArtMuseum,
  skywalk: buildSkywalk,
  nanyao_temple: buildNanyaoTemple,
  yuanqing_temple: buildYuanqingTemple,
  kaihua_temple: buildKaihuaTemple,
  jingcheng_market: buildJingchengMarket,
  xiaoxi_bawan: buildXiaoxiBawan,
  yongle_market: buildYongleMarket,
  sanmin_market: buildSanminMarket,
  kongrou_street: buildKongrouStreet,
  changhua_station: buildChanghuaStation,
  chungyo_changhua: buildChungyoChanghua,
  carrefour_jinma: buildCarrefourJinma,
  xiaoyang_plaza: buildXiaoyangPlaza,
  formosa_yohas: buildFormosaYohas,
  ncue_jinde: buildNcueJinde,
  ncue_baoshan: buildNcueBaoshan,
  ctu_dapu: buildCtuDapu,
  cch_medical: buildCchMedical,
  chs_cluster: buildChsCluster,
  zhen_cake: buildZhenCake
};
