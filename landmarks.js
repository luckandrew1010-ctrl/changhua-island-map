import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { HEX_R } from './data.js';

export function createMaterialPalette(env) {
  const mats = {
    stoneWall: new THREE.MeshStandardMaterial({ name: 'Mat_StoneWall', color: '#cfc2b0', roughness: 0.86 }),
    stoneLight: new THREE.MeshStandardMaterial({ name: 'Mat_StoneLight', color: '#e7ded0', roughness: 0.80 }),
    terracotta: new THREE.MeshStandardMaterial({ name: 'Mat_Terracotta', color: '#db6a41', roughness: 0.70 }),
    brickRed: new THREE.MeshStandardMaterial({ name: 'Mat_BrickRed', color: '#b84e39', roughness: 0.76 }),
    templeRed: new THREE.MeshStandardMaterial({ name: 'Mat_TempleRed', color: '#c44536', roughness: 0.65 }),
    creamWall: new THREE.MeshStandardMaterial({ name: 'Mat_CreamWall', color: '#f6efe4', roughness: 0.68 }),
    pureWhite: new THREE.MeshStandardMaterial({ name: 'Mat_PureWhite', color: '#fbfaf7', roughness: 0.52 }),
    gold: new THREE.MeshStandardMaterial({ name: 'Mat_Gold', color: '#e2b44c', roughness: 0.34, metalness: 0.48 }),
    buddhaBronze: new THREE.MeshStandardMaterial({ name: 'Mat_BuddhaBronze', color: '#37322f', roughness: 0.38, metalness: 0.45 }),
    lotusPink: new THREE.MeshStandardMaterial({ name: 'Mat_LotusPink', color: '#df8c86', roughness: 0.62 }),
    wood: new THREE.MeshStandardMaterial({ name: 'Mat_Wood', color: '#b78152', roughness: 0.80 }),
    trunk: new THREE.MeshStandardMaterial({ name: 'Mat_Trunk', color: '#7f5841', roughness: 0.88 }),
    darkMetal: new THREE.MeshStandardMaterial({ name: 'Mat_DarkMetal', color: '#3b4450', roughness: 0.46, metalness: 0.35 }),
    tileGrey: new THREE.MeshStandardMaterial({ name: 'Mat_TileGrey', color: '#4c545e', roughness: 0.62, metalness: 0.15 }),
    lightMetal: new THREE.MeshStandardMaterial({ name: 'Mat_LightMetal', color: '#d9dee3', roughness: 0.38, metalness: 0.25 }),
    glass: new THREE.MeshStandardMaterial({
      name: 'Mat_Glass',
      color: '#8fd3e8',
      transparent: true,
      opacity: 0.74,
      roughness: 0.14,
      metalness: 0.26,
      envMapIntensity: 0.9
    }),
    solarBlue: new THREE.MeshStandardMaterial({ name: 'Mat_SolarBlue', color: '#244d78', roughness: 0.25, metalness: 0.42 }),
    turf: new THREE.MeshStandardMaterial({ name: 'Mat_Turf', color: '#64a357', roughness: 0.88 }),
    pond: new THREE.MeshStandardMaterial({ name: 'Mat_WaterPond', color: '#46a6af', roughness: 0.18, metalness: 0.14 }),
    treeA: new THREE.MeshStandardMaterial({ name: 'Mat_TreeA', color: '#5a9a50', roughness: 0.82, flatShading: true }),
    treeB: new THREE.MeshStandardMaterial({ name: 'Mat_TreeB', color: '#73b260', roughness: 0.80, flatShading: true }),
    treeC: new THREE.MeshStandardMaterial({ name: 'Mat_TreeC', color: '#467d46', roughness: 0.84, flatShading: true }),
    blossom: new THREE.MeshStandardMaterial({ name: 'Mat_TreeBlossom', color: '#f2a7ad', roughness: 0.78, flatShading: true }),
    coral: new THREE.MeshStandardMaterial({ name: 'Mat_AccentCoral', color: '#e06d44', roughness: 0.60 }),
    yellow: new THREE.MeshStandardMaterial({ name: 'Mat_AccentYellow', color: '#fcea8b', roughness: 0.56 }),
    blue: new THREE.MeshStandardMaterial({ name: 'Mat_AccentBlue', color: '#4888b8', roughness: 0.58 }),
    teal: new THREE.MeshStandardMaterial({ name: 'Mat_AccentTeal', color: '#3a9ea5', roughness: 0.58 }),
    rose: new THREE.MeshStandardMaterial({ name: 'Mat_AccentRose', color: '#c95c65', roughness: 0.58 }),
    purple: new THREE.MeshStandardMaterial({ name: 'Mat_AccentPurple', color: '#9b6bc9', roughness: 0.60 }),
    winWarm: new THREE.MeshStandardMaterial({
      name: 'Mat_WinWarm',
      color: '#ffe79e',
      emissive: new THREE.Color('#ffbe55'),
      emissiveIntensity: 0,
      roughness: 0.30
    }),
    winCool: new THREE.MeshStandardMaterial({
      name: 'Mat_WinCool',
      color: '#bae6fd',
      emissive: new THREE.Color('#58c7ff'),
      emissiveIntensity: 0,
      roughness: 0.25
    }),
    lampGlow: new THREE.MeshStandardMaterial({
      name: 'Mat_LampGlow',
      color: '#fff5cc',
      emissive: new THREE.Color('#ffd369'),
      emissiveIntensity: 0,
      roughness: 0.26
    }),
    redGlow: new THREE.MeshStandardMaterial({
      name: 'Mat_RedGlow',
      color: '#ff6b5b',
      emissive: new THREE.Color('#ff4d3d'),
      emissiveIntensity: 0,
      roughness: 0.32
    })
  };

  Object.values(mats).forEach((m) => {
    if (m.name !== 'Mat_Glass') m.envMapIntensity = 0.42;
  });

  env.registerEmissive(mats.winWarm, 1.9);
  env.registerEmissive(mats.winCool, 1.65);
  env.registerEmissive(mats.lampGlow, 2.3);
  env.registerEmissive(mats.redGlow, 2.1);

  return mats;
}

const deckMatCache = new Map();
function getDeckMat(hexColor) {
  if (deckMatCache.has(hexColor)) return deckMatCache.get(hexColor);
  const m = new THREE.MeshStandardMaterial({ color: hexColor, roughness: 0.85, envMapIntensity: 0.42 });
  deckMatCache.set(hexColor, m);
  return m;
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

function addStreetLamp(parent, mats, x, z) {
  addMesh(parent, new THREE.CylinderGeometry(0.018, 0.028, 0.08, 6), mats.darkMetal, x, 0.32, z);
  addMesh(parent, new THREE.CylinderGeometry(0.013, 0.018, 0.42, 6), mats.darkMetal, x, 0.54, z);
  addMesh(parent, rbox(0.08, 0.028, 0.045, 0.008), mats.darkMetal, x, 0.75, z);
  addMesh(parent, new THREE.IcosahedronGeometry(0.044, 1), mats.lampGlow, x, 0.70, z);
}

function addTempleRoof(parent, mats, w, h, d, x, y, z, roofMat) {
  const roof = addMesh(parent, new THREE.CylinderGeometry(0.02, 1.0, h, 4), roofMat, x, y + h * 0.5, z, 0, Math.PI / 4, 0);
  roof.scale.set(w * 0.74, 1, d * 0.74);
  // Swallowtail ridge beam & upturned tips
  addMesh(parent, rbox(w * 0.88, 0.045, 0.06, 0.01), mats.gold, x, y + h * 0.94, z);
  addMesh(parent, new THREE.ConeGeometry(0.045, 0.14, 4), mats.gold, x - w * 0.45, y + h * 1.02, z, 0, 0, 0.45);
  addMesh(parent, new THREE.ConeGeometry(0.045, 0.14, 4), mats.gold, x + w * 0.45, y + h * 1.02, z, 0, 0, -0.45);
}

export function buildIslandBase(group, island, mats) {
  // Pointy-top hex prisms matching HEX_R = 2.02
  addMesh(group, new THREE.CylinderGeometry(HEX_R * 1.03, HEX_R * 1.00, 0.32, 6), mats.stoneWall, 0, -0.06, 0);
  addMesh(group, new THREE.CylinderGeometry(HEX_R * 0.98, HEX_R * 0.99, 0.18, 6), mats.stoneWall, 0, 0.14, 0);
  addMesh(group, new THREE.CylinderGeometry(HEX_R * 0.93, HEX_R * 0.93, 0.07, 6), mats.terracotta, 0, 0.24, 0);
  addMesh(group, new THREE.CylinderGeometry(HEX_R * 0.84, HEX_R * 0.84, 0.07, 6), getDeckMat(island.deckColor), 0, 0.265, 0);

  for (let k = 0; k < 3; k++) {
    const ang = THREE.MathUtils.degToRad(k * 120 + 28);
    addStreetLamp(group, mats, Math.cos(ang) * 1.44, -Math.sin(ang) * 1.44);
  }
}

// 01 八卦山大佛風景區: 22m Giant Sakyamuni Buddha on Lotus Throne + Nine-Dragon Pond + Pai-lou Arch
function buildBaguaBuddha(g, mats) {
  // Two-tier stone platform
  addMesh(g, new THREE.CylinderGeometry(0.86, 0.94, 0.14, 8), mats.stoneLight, 0, 0.37, -0.22);
  addMesh(g, new THREE.CylinderGeometry(0.68, 0.74, 0.12, 8), mats.creamWall, 0, 0.49, -0.22);

  // 12-petal Lotus Throne (蓮花座)
  addMesh(g, new THREE.CylinderGeometry(0.56, 0.46, 0.14, 12), mats.lotusPink, 0, 0.61, -0.22);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10;
    const petal = addMesh(g, new THREE.ConeGeometry(0.11, 0.20, 5), mats.lotusPink, Math.cos(a) * 0.50, 0.63, -0.22 + Math.sin(a) * 0.50);
    petal.rotation.z = -Math.cos(a) * 0.28;
    petal.rotation.x = Math.sin(a) * 0.28;
  }

  // Meditating Giant Buddha (黑身金面釋迦牟尼大佛)
  const legs = addMesh(g, new THREE.CylinderGeometry(0.42, 0.48, 0.20, 12), mats.buddhaBronze, 0, 0.76, -0.20);
  legs.scale.set(1.15, 1, 0.88);
  const torso = addMesh(g, new THREE.CylinderGeometry(0.25, 0.38, 0.56, 12), mats.buddhaBronze, 0, 1.09, -0.22);
  torso.scale.set(1.12, 1, 0.82);
  // Golden chest swastika/collar warm accent
  addMesh(g, rbox(0.16, 0.20, 0.05, 0.015), mats.gold, 0, 1.13, -0.02);
  // Meditating hands in lap
  addMesh(g, rbox(0.28, 0.09, 0.16, 0.03), mats.gold, 0, 0.85, -0.02);
  // Shoulders & Arms
  addMesh(g, new THREE.CapsuleGeometry(0.09, 0.28, 5, 8), mats.buddhaBronze, -0.27, 1.04, -0.18, 0.18, 0, 0.24);
  addMesh(g, new THREE.CapsuleGeometry(0.09, 0.28, 5, 8), mats.buddhaBronze, 0.27, 1.04, -0.18, 0.18, 0, -0.24);
  // Golden-bronze serene head + Ushnisha hair bun + Earlobes
  addMesh(g, new THREE.SphereGeometry(0.20, 16, 14), mats.gold, 0, 1.52, -0.20);
  addMesh(g, new THREE.SphereGeometry(0.205, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), mats.buddhaBronze, 0, 1.54, -0.22, -0.25, 0, 0);
  addMesh(g, new THREE.SphereGeometry(0.09, 10, 10), mats.buddhaBronze, 0, 1.72, -0.21);
  addMesh(g, new THREE.SphereGeometry(0.024, 8, 8), mats.lampGlow, 0, 1.56, -0.01); // Glowing urna between brows!

  // Sacred Halo Ring behind Buddha (glows warm gold at dusk/night)
  addMesh(g, new THREE.TorusGeometry(0.32, 0.026, 8, 24), mats.lampGlow, 0, 1.54, -0.34);

  // Front Nine-Dragon Pond (九龍池) & Pai-lou Gate (八卦山牌樓)
  addMesh(g, new THREE.CylinderGeometry(0.54, 0.56, 0.05, 16, 1, false, -Math.PI * 0.5, Math.PI), mats.pond, 0, 0.32, 0.42, 0, Math.PI * 0.5, 0);
  addMesh(g, new THREE.TorusGeometry(0.56, 0.035, 6, 18, Math.PI), mats.stoneLight, 0, 0.34, 0.42, Math.PI / 2, 0, 0);

  // Red & Gold Pai-lou Archway at front promenade
  addMesh(g, new THREE.CylinderGeometry(0.035, 0.04, 0.56, 8), mats.templeRed, -0.38, 0.58, 0.96);
  addMesh(g, new THREE.CylinderGeometry(0.035, 0.04, 0.56, 8), mats.templeRed, 0.38, 0.58, 0.96);
  addMesh(g, rbox(0.98, 0.08, 0.14, 0.02), mats.gold, 0, 0.86, 0.96);
  addMesh(g, rbox(0.68, 0.09, 0.16, 0.02), mats.templeRed, 0, 0.95, 0.96);

  addTree(g, mats, -0.95, -0.35, 1.0, 'pine', mats.treeC);
  addTree(g, mats, 0.95, -0.35, 1.0, 'pine', mats.treeC);
  addTree(g, mats, -0.88, 0.45, 0.85, 'round', mats.treeA);
}

// 02 彰化扇形車庫: 12-track Fan-Shaped Roundhouse + Chimneys + Animated Rotating Turntable & Steam Locomotive!
function buildRoundhouse(g, mats, animatedProps) {
  const cx = 0.25;
  const cz = 0.36;

  // Sunken Circular Turntable Pit
  addMesh(g, new THREE.CylinderGeometry(0.48, 0.48, 0.05, 24), mats.stoneLight, cx, 0.305, cz);
  addMesh(g, new THREE.CylinderGeometry(0.42, 0.42, 0.055, 24), mats.darkMetal, cx, 0.312, cz);

  // 8 Fan-Shaped Brick Stalls & Chimneys radiating across Northwest arc
  const numBays = 8;
  for (let i = 0; i < numBays; i++) {
    const ang = THREE.MathUtils.degToRad(195 + i * 16.5);
    const rx = cx + Math.cos(ang) * 1.12;
    const rz = cz + Math.sin(ang) * 1.12;
    const yaw = -ang + Math.PI / 2;

    // Radial steel track from turntable to bay
    const trackX = cx + Math.cos(ang) * 0.72;
    const trackZ = cz + Math.sin(ang) * 0.72;
    addMesh(g, rbox(0.06, 0.02, 0.56, 0.005), mats.lightMetal, trackX, 0.315, trackZ, 0, yaw, 0);

    // Brick locomotive bay
    addMesh(g, rbox(0.28, 0.42, 0.68, 0.018), mats.brickRed, rx, 0.51, rz, 0, yaw, 0);
    // Sawtooth pitched grey roof
    addMesh(g, rbox(0.30, 0.08, 0.72, 0.015), mats.tileGrey, rx, 0.74, rz, 0.08, yaw, 0);
    // Warm lit tall arched bay window/door facing turntable
    const doorX = cx + Math.cos(ang) * 0.79;
    const doorZ = cz + Math.sin(ang) * 0.79;
    addMesh(g, rbox(0.18, 0.30, 0.04, 0.01), mats.winWarm, doorX, 0.48, doorZ, 0, yaw, 0);

    // Tall black smoke chimney on alternating bays
    if (i % 2 === 0) {
      addMesh(g, new THREE.CylinderGeometry(0.026, 0.035, 0.34, 6), mats.darkMetal, rx, 0.92, rz);
    }
  }

  // Animated Rotating Turntable Bridge + CK124 Steam Locomotive (castShadow disabled in world.js via TurntableWheel name)
  const turntablePivot = new THREE.Group();
  turntablePivot.name = 'FerrisWheel_Turntable'; // Handled smoothly in world.js update
  turntablePivot.position.set(cx, 0.34, cz);
  g.add(turntablePivot);

  // Steel truss turntable deck
  addMesh(turntablePivot, rbox(0.18, 0.04, 0.78, 0.01), mats.terracotta, 0, 0, 0);
  addMesh(turntablePivot, rbox(0.22, 0.07, 0.74, 0.008), mats.darkMetal, 0, 0.02, 0);
  // Miniature CK124 Steam Locomotive sitting on turntable!
  addMesh(turntablePivot, rbox(0.14, 0.06, 0.46, 0.01), mats.templeRed, 0, 0.06, 0); // Red chassis
  addMesh(turntablePivot, new THREE.CylinderGeometry(0.065, 0.065, 0.32, 10), mats.buddhaBronze, 0, 0.14, 0.04, Math.PI / 2, 0, 0); // Black boiler
  addMesh(turntablePivot, rbox(0.15, 0.16, 0.14, 0.015), mats.buddhaBronze, 0, 0.15, -0.14); // Cab
  addMesh(turntablePivot, rbox(0.16, 0.07, 0.10, 0.008), mats.winWarm, 0, 0.17, -0.14); // Cab windows
  addMesh(turntablePivot, new THREE.CylinderGeometry(0.022, 0.028, 0.12, 8), mats.buddhaBronze, 0, 0.23, 0.14); // Smokestack
  addMesh(turntablePivot, new THREE.SphereGeometry(0.032, 8, 8), mats.gold, 0, 0.21, 0.02); // Brass steam dome
  addMesh(turntablePivot, new THREE.SphereGeometry(0.024, 8, 8), mats.lampGlow, 0, 0.15, 0.21); // Warm locomotive headlight!

  if (animatedProps) animatedProps.turntables.push(turntablePivot);

  // Viewing platform & trees
  addMesh(g, rbox(0.42, 0.22, 0.32, 0.02), mats.wood, -0.82, 0.41, 0.56);
  addTree(g, mats, 0.92, 0.62, 0.85, 'round', mats.treeB);
}

// 03 彰化孔廟: Dacheng Hall + Swallowtail Roof + Tongtian Cylinders + Lingxing Gate & Panchi Pond
function buildConfuciusTemple(g, mats) {
  // White stone terrace & Dacheng Hall (大成殿)
  addMesh(g, rbox(1.26, 0.12, 0.88, 0.02), mats.stoneLight, 0, 0.36, -0.22);
  addMesh(g, rbox(1.04, 0.42, 0.68, 0.02), mats.templeRed, 0, 0.62, -0.22);
  addMesh(g, rbox(0.82, 0.26, 0.71, 0.01), mats.winWarm, 0, 0.60, -0.22);
  addTempleRoof(g, mats, 1.38, 0.34, 0.98, 0, 0.82, -0.22, mats.terracotta);

  // Pair of Tongtian Cylinders (通天筒) flanking front terrace
  addMesh(g, new THREE.CylinderGeometry(0.038, 0.045, 0.52, 8), mats.brickRed, -0.52, 0.66, 0.16);
  addMesh(g, new THREE.CylinderGeometry(0.038, 0.045, 0.52, 8), mats.brickRed, 0.52, 0.66, 0.16);
  addMesh(g, new THREE.ConeGeometry(0.055, 0.09, 8), mats.gold, -0.52, 0.95, 0.16);
  addMesh(g, new THREE.ConeGeometry(0.055, 0.09, 8), mats.gold, 0.52, 0.95, 0.16);

  // East & West Brick Corridors (東西廡)
  addMesh(g, rbox(0.22, 0.28, 0.84, 0.015), mats.brickRed, -0.82, 0.44, 0.16);
  addMesh(g, rbox(0.22, 0.28, 0.84, 0.015), mats.brickRed, 0.82, 0.44, 0.16);
  addMesh(g, rbox(0.26, 0.07, 0.88, 0.015), mats.terracotta, -0.82, 0.60, 0.16);
  addMesh(g, rbox(0.26, 0.07, 0.88, 0.015), mats.terracotta, 0.82, 0.60, 0.16);

  // Lingxing Gate (檽星門) & Semi-circular Panchi Pond (泮池)
  addMesh(g, rbox(0.76, 0.28, 0.16, 0.015), mats.templeRed, 0, 0.44, 0.58);
  addTempleRoof(g, mats, 0.88, 0.18, 0.30, 0, 0.58, 0.58, mats.terracotta);
  addMesh(g, new THREE.CylinderGeometry(0.36, 0.38, 0.04, 14, 1, false, -Math.PI / 2, Math.PI), mats.pond, 0, 0.31, 0.86, 0, Math.PI / 2, 0);

  addTree(g, mats, -1.04, -0.45, 0.88, 'round', mats.treeA);
  addTree(g, mats, 1.04, -0.45, 0.88, 'round', mats.treeB);
}

// 04 彰化縣立美術館 × 武德殿: Modern White Slanted Origami Art Museum + Historic Japanese Butokuden
function buildArtMuseum(g, mats) {
  // Left: Modern Changhua Art Museum (純白斜屋頂樹枝格柵美術館)
  addMesh(g, rbox(0.92, 0.68, 0.78, 0.025), mats.pureWhite, -0.42, 0.64, -0.16);
  addMesh(g, rbox(0.84, 0.48, 0.81, 0.01), mats.winCool, -0.42, 0.64, -0.16);
  // Geometric slanted roof & diagonal white lattice ribs
  addMesh(g, rbox(0.98, 0.10, 0.84, 0.02), mats.pureWhite, -0.42, 1.02, -0.16, 0.10, 0, -0.12);
  for (let i = -2; i <= 2; i++) {
    addMesh(g, rbox(0.035, 0.66, 0.04, 0.005), mats.pureWhite, -0.42 + i * 0.16, 0.64, 0.25, 0, 0, 0.18);
  }

  // Right: Historic Japanese Butokuden (日式唐破風武德殿)
  addMesh(g, rbox(0.76, 0.14, 0.68, 0.02), mats.stoneWall, 0.56, 0.37, 0.18);
  addMesh(g, rbox(0.66, 0.34, 0.58, 0.018), mats.creamWall, 0.56, 0.61, 0.18);
  addMesh(g, rbox(0.56, 0.20, 0.61, 0.008), mats.winWarm, 0.56, 0.62, 0.18);
  const jpRoof = addMesh(g, new THREE.CylinderGeometry(0.08, 0.62, 0.32, 4), mats.tileGrey, 0.56, 0.92, 0.18, 0, Math.PI / 4, 0);
  jpRoof.scale.set(1.06, 1, 0.96);
  // Karahafu entrance porch
  addMesh(g, rbox(0.28, 0.24, 0.18, 0.015), mats.wood, 0.56, 0.56, 0.52);
  addMesh(g, rbox(0.34, 0.06, 0.22, 0.015), mats.tileGrey, 0.56, 0.70, 0.54);

  addTree(g, mats, 0.62, -0.58, 0.92, 'round', mats.blossom);
  addTree(g, mats, -0.88, 0.62, 0.85, 'round', mats.treeA);
}

// 05 八卦山天空步道: Winding White Steel Canopy Skywalk Bridge through Lush Forest + Baseball Diamond
function buildSkywalk(g, mats) {
  // Green Baseball Field Diamond underneath (八卦山棒球場)
  addMesh(g, new THREE.CylinderGeometry(0.62, 0.62, 0.03, 16, 1, false, 0, Math.PI * 0.55), mats.turf, -0.18, 0.31, 0.15, 0, -0.3, 0);
  addMesh(g, new THREE.CylinderGeometry(0.24, 0.24, 0.035, 4), mats.terracotta, -0.05, 0.315, 0.32);

  // Dense Baguashan Camphor & Flame Trees
  const treeCoords = [
    [-0.86, -0.45, 1.08, mats.treeA],
    [-0.18, -0.68, 1.15, mats.treeC],
    [0.64, -0.48, 1.05, mats.treeB],
    [0.88, 0.22, 1.0, mats.treeA],
    [-0.78, 0.42, 0.95, mats.blossom],
    [0.24, 0.68, 0.92, mats.treeB]
  ];
  treeCoords.forEach(([tx, tz, sc, fm]) => addTree(g, mats, tx, tz, sc, 'round', fm));

  // Winding White Canopy Skywalk S-Curve elevated above trees!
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

  // White steel piers supporting the skywalk
  [0.12, 0.38, 0.64, 0.88].forEach((t) => {
    const pt = skyCurve.getPointAt(t);
    const h = pt.y * 0.48 + 0.48 - 0.30;
    addMesh(g, new THREE.CylinderGeometry(0.032, 0.042, h, 6), mats.lightMetal, pt.x, 0.30 + h * 0.5, pt.z);
    addMesh(g, new THREE.SphereGeometry(0.036, 8, 8), mats.lampGlow, pt.x, 0.30 + h + 0.06, pt.z);
  });
}

// 06 南瑤宮（彰化媽）: Front Mazu Temple + Famous East-West-Japanese Guanyin Hall
function buildNanyaoTemple(g, mats) {
  // Rear/Center Guanyin Hall (中西日合璧觀音殿: Western pediment + Greek columns + Japanese grey roof)
  addMesh(g, rbox(1.06, 0.14, 0.72, 0.02), mats.stoneLight, 0, 0.37, -0.34);
  addMesh(g, rbox(0.92, 0.48, 0.58, 0.02), mats.creamWall, 0, 0.68, -0.34);
  addMesh(g, rbox(0.76, 0.28, 0.61, 0.01), mats.winWarm, 0, 0.66, -0.34);
  for (const cx of [-0.34, -0.12, 0.12, 0.34]) {
    addMesh(g, new THREE.CylinderGeometry(0.032, 0.036, 0.48, 8), mats.pureWhite, cx, 0.68, -0.02);
  }
  // Western Triangular Pediment + Japanese Dark Copper Roof
  addMesh(g, new THREE.ConeGeometry(0.32, 0.20, 3), mats.stoneLight, 0, 0.98, -0.02, 0, Math.PI / 6, 0);
  const gyRoof = addMesh(g, new THREE.CylinderGeometry(0.10, 0.76, 0.34, 4), mats.tileGrey, 0, 1.08, -0.34, 0, Math.PI / 4, 0);
  gyRoof.scale.set(1.08, 1, 0.85);

  // Front Traditional Mazu Sanchuan Hall (三川殿)
  addMesh(g, rbox(0.96, 0.36, 0.44, 0.02), mats.templeRed, 0, 0.48, 0.44);
  addMesh(g, rbox(0.72, 0.22, 0.47, 0.01), mats.winWarm, 0, 0.46, 0.44);
  addTempleRoof(g, mats, 1.12, 0.28, 0.62, 0, 0.66, 0.44, mats.terracotta);
  // Golden incense burner
  addMesh(g, new THREE.CylinderGeometry(0.09, 0.07, 0.14, 8), mats.gold, 0, 0.37, 0.86);

  addTree(g, mats, -0.94, 0.18, 0.90, 'round', mats.treeA);
  addTree(g, mats, 0.94, 0.18, 0.90, 'round', mats.treeB);
}

// 07 元清觀（天公壇）: Ornate Tiangong Temple Sanchuan Hall + Guyue Folk Museum Rotunda
function buildYuanqingTemple(g, mats) {
  // Main Tiangong Hall + Sanchuan Gate
  addMesh(g, rbox(1.02, 0.44, 0.72, 0.02), mats.brickRed, -0.22, 0.52, -0.18);
  addMesh(g, rbox(0.80, 0.26, 0.75, 0.01), mats.winWarm, -0.22, 0.52, -0.18);
  addTempleRoof(g, mats, 1.18, 0.32, 0.88, -0.22, 0.74, -0.18, mats.terracotta);
  // Golden Tiangong Censer & Red Lanterns
  addMesh(g, new THREE.CylinderGeometry(0.10, 0.08, 0.16, 10), mats.gold, -0.22, 0.38, 0.42);
  addMesh(g, new THREE.SphereGeometry(0.06, 8, 8), mats.redGlow, -0.58, 0.62, 0.32);
  addMesh(g, new THREE.SphereGeometry(0.06, 8, 8), mats.redGlow, 0.14, 0.62, 0.32);

  // Curved-facade Guyue Folk Museum (古月民俗館) on corner
  addMesh(g, new THREE.CylinderGeometry(0.36, 0.36, 0.66, 14), mats.creamWall, 0.72, 0.63, 0.22);
  addMesh(g, new THREE.CylinderGeometry(0.37, 0.37, 0.34, 14), mats.winCool, 0.72, 0.68, 0.22);
  addMesh(g, new THREE.CylinderGeometry(0.39, 0.39, 0.07, 14), mats.terracotta, 0.72, 0.99, 0.22);

  addTree(g, mats, -0.96, 0.48, 0.85, 'round', mats.treeA);
}

// 08 開化寺 × 民族路老街: Kaihua Temple Gate with Golden Gourd Finial + Heritage Pastry Shophouses
function buildKaihuaTemple(g, mats) {
  // Kaihua Temple (觀音亭) Main Hall & Gourd-topped Arched Sanmen Gate
  addMesh(g, rbox(0.88, 0.40, 0.64, 0.02), mats.creamWall, -0.32, 0.50, -0.24);
  addTempleRoof(g, mats, 1.02, 0.28, 0.78, -0.32, 0.70, -0.24, mats.terracotta);

  // Signature Arched Sanmen with Golden Gourd (葫蘆寶頂)
  addMesh(g, rbox(0.66, 0.34, 0.16, 0.02), mats.templeRed, -0.32, 0.47, 0.42);
  addMesh(g, rbox(0.74, 0.08, 0.22, 0.02), mats.terracotta, -0.32, 0.67, 0.42);
  addMesh(g, new THREE.SphereGeometry(0.065, 10, 10), mats.gold, -0.32, 0.76, 0.42);
  addMesh(g, new THREE.SphereGeometry(0.045, 10, 10), mats.gold, -0.32, 0.85, 0.42);

  // Minzu Rd Heritage Pastry Shophouses (百年糕餅街屋)
  addMesh(g, rbox(0.46, 0.56, 0.68, 0.02), mats.brickRed, 0.66, 0.58, 0.04);
  addMesh(g, rbox(0.49, 0.22, 0.52, 0.01), mats.winWarm, 0.66, 0.66, 0.04);
  addMesh(g, rbox(0.50, 0.10, 0.72, 0.015), mats.stoneLight, 0.66, 0.89, 0.04);

  addTree(g, mats, 0.68, -0.64, 0.85, 'round', mats.blossom);
}

// 09 精誠夜市: Checkerboard of Colorful Night Market Canopies + Glowing String Lanterns + Neon Arch
function buildJingchengMarket(g, mats) {
  const tentColors = [mats.coral, mats.yellow, mats.teal, mats.blue, mats.rose, mats.terracotta];
  let idx = 0;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = -0.62 + col * 0.62;
      const z = -0.58 + row * 0.54;
      // Glowing warm food stall counter
      addMesh(g, rbox(0.42, 0.16, 0.34, 0.015), mats.winWarm, x, 0.38, z);
      // Pitched colorful stall canopy
      const canopy = addMesh(g, new THREE.ConeGeometry(0.32, 0.18, 4), tentColors[idx % tentColors.length], x, 0.58, z, 0, Math.PI / 4, 0);
      canopy.scale.set(1.18, 1, 0.98);
      idx++;
    }
  }
  // Entrance Neon Archway facing front promenade
  addMesh(g, new THREE.CylinderGeometry(0.04, 0.045, 0.64, 8), mats.coral, -0.52, 0.62, 0.94);
  addMesh(g, new THREE.CylinderGeometry(0.04, 0.045, 0.64, 8), mats.coral, 0.52, 0.62, 0.94);
  addMesh(g, rbox(1.22, 0.16, 0.12, 0.025), mats.redGlow, 0, 0.94, 0.94);
  addMesh(g, rbox(0.86, 0.10, 0.14, 0.02), mats.lampGlow, 0, 1.06, 0.94);
}

// 10 小西街 × 阿璋肉圓老街: Vintage Red-Brick Hongye Inn + Shophouses + Giant Steaming Ba-Wan Bowl!
function buildXiaoxiBawan(g, mats) {
  // Hongye Heritage Inn (紅葉大旅社 3-story red-brick corner building)
  addMesh(g, rbox(0.76, 0.72, 0.66, 0.025), mats.brickRed, -0.44, 0.66, -0.22);
  addMesh(g, rbox(0.64, 0.46, 0.69, 0.008), mats.winWarm, -0.44, 0.68, -0.22);
  addMesh(g, rbox(0.80, 0.08, 0.70, 0.015), mats.stoneLight, -0.44, 1.04, -0.22);

  // Corner Ba-Wan Shop (阿璋肉圓騎樓店舖)
  addMesh(g, rbox(0.72, 0.48, 0.64, 0.02), mats.creamWall, 0.50, 0.54, 0.06);
  addMesh(g, rbox(0.76, 0.12, 0.68, 0.015), mats.coral, 0.50, 0.48, 0.06);
  addMesh(g, rbox(0.60, 0.24, 0.67, 0.008), mats.winWarm, 0.50, 0.62, 0.06);

  // Iconic Giant 3D Changhua Ba-Wan Bowl Sign on rooftop! (大碗彰化肉圓地標)
  addMesh(g, new THREE.CylinderGeometry(0.32, 0.18, 0.20, 14), mats.terracotta, 0.50, 0.88, 0.06);
  addMesh(g, new THREE.CylinderGeometry(0.33, 0.33, 0.04, 14), mats.pureWhite, 0.50, 0.97, 0.06);
  const bawan = addMesh(g, new THREE.SphereGeometry(0.22, 14, 10), mats.yellow, 0.50, 1.02, 0.06);
  bawan.scale.set(1.1, 0.65, 1.1);
  // Sweet coral sauce & cilantro garnish on top of Ba-Wan!
  const sauce = addMesh(g, new THREE.SphereGeometry(0.14, 10, 8), mats.coral, 0.50, 1.11, 0.06);
  sauce.scale.set(1.15, 0.35, 1.15);
  addMesh(g, new THREE.SphereGeometry(0.045, 6, 6), mats.treeB, 0.48, 1.16, 0.08);

  addTree(g, mats, -0.82, 0.56, 0.85, 'round', mats.treeA);
}

// 11 永樂街形象商圈: Twin Arcade Shophouses + Glowing Overhead Red Lantern Canopy + Qing'an Temple
function buildYongleMarket(g, mats) {
  // Left & Right Arcade Shophouses along central pedestrian street
  addMesh(g, rbox(0.46, 0.58, 1.24, 0.02), mats.creamWall, -0.64, 0.59, -0.04);
  addMesh(g, rbox(0.46, 0.58, 1.24, 0.02), mats.creamWall, 0.64, 0.59, -0.04);
  addMesh(g, rbox(0.49, 0.34, 1.06, 0.01), mats.winWarm, -0.64, 0.60, -0.04);
  addMesh(g, rbox(0.49, 0.34, 1.06, 0.01), mats.winWarm, 0.64, 0.60, -0.04);
  addMesh(g, rbox(0.50, 0.08, 1.28, 0.015), mats.rose, -0.64, 0.90, -0.04);
  addMesh(g, rbox(0.50, 0.08, 1.28, 0.015), mats.coral, 0.64, 0.90, -0.04);

  // Overhead Red Lantern Canopy spanning the promenade!
  for (const lz of [-0.46, -0.08, 0.30, 0.68]) {
    addMesh(g, rbox(0.84, 0.02, 0.02, 0.005), mats.darkMetal, 0, 0.84, lz);
    for (const lx of [-0.24, 0, 0.24]) {
      addMesh(g, new THREE.SphereGeometry(0.048, 8, 8), mats.redGlow, lx, 0.78, lz);
    }
  }

  // Qing'an Temple roof at north end of street
  addMesh(g, rbox(0.68, 0.38, 0.42, 0.02), mats.templeRed, 0, 0.49, -0.82);
  addTempleRoof(g, mats, 0.82, 0.24, 0.54, 0, 0.68, -0.82, mats.terracotta);
}

// 12 三民市場 × 民生美食圈: Arched Market Hall + Bamboo Steamer Stacks + Sponge Cake Stalls
function buildSanminMarket(g, mats) {
  // Traditional arched market hall
  addMesh(g, rbox(1.32, 0.44, 0.86, 0.02), mats.creamWall, 0, 0.52, -0.18);
  const archRoof = addMesh(g, new THREE.CylinderGeometry(0.46, 0.46, 1.36, 12, 1, false, 0, Math.PI), mats.teal, 0, 0.74, -0.18, 0, 0, Math.PI / 2);
  archRoof.scale.set(0.65, 1, 1);
  addMesh(g, rbox(1.14, 0.26, 0.89, 0.01), mats.winWarm, 0, 0.48, -0.18);

  // Giant Bamboo Dumpling Steamer Stack (手工蒸餃竹籠地標) + Castella Cake Stall
  for (let s = 0; s < 3; s++) {
    addMesh(g, new THREE.CylinderGeometry(0.24, 0.24, 0.09, 12), mats.wood, -0.48, 0.36 + s * 0.10, 0.56);
  }
  addMesh(g, new THREE.ConeGeometry(0.25, 0.10, 12), mats.yellow, -0.48, 0.66, 0.56);
  // Fluffy Golden Castella Sponge Cake block (古早味現烤蛋糕)
  addMesh(g, rbox(0.44, 0.22, 0.32, 0.04), mats.yellow, 0.44, 0.42, 0.56);
  addMesh(g, rbox(0.46, 0.06, 0.34, 0.02), mats.terracotta, 0.44, 0.53, 0.56);
}

// 13 民族路 × 曉陽爌肉飯戰區: Late-Night Shophouses + Glowing 24H Signboards + Braised Pork Rice Bowl!
function buildKongrouStreet(g, mats) {
  addMesh(g, rbox(0.88, 0.62, 0.68, 0.025), mats.creamWall, -0.28, 0.61, -0.18);
  addMesh(g, rbox(0.76, 0.38, 0.71, 0.01), mats.winWarm, -0.28, 0.60, -0.18);
  // Glowing vertical neon signboards (深夜爌肉飯招牌)
  addMesh(g, rbox(0.14, 0.46, 0.22, 0.02), mats.redGlow, 0.24, 0.74, 0.12);
  addMesh(g, rbox(0.12, 0.38, 0.20, 0.02), mats.lampGlow, -0.78, 0.70, 0.12);

  // Iconic Braised Pork Rice Bowl (竹籤琥珀爌肉飯碗) on front corner plaza!
  addMesh(g, new THREE.CylinderGeometry(0.36, 0.20, 0.22, 14), mats.templeRed, 0.54, 0.42, 0.34);
  addMesh(g, new THREE.SphereGeometry(0.33, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.pureWhite, 0.54, 0.50, 0.34);
  // Amber glazed pork belly roll + bamboo skewer!
  addMesh(g, new THREE.CylinderGeometry(0.18, 0.19, 0.12, 12), mats.terracotta, 0.52, 0.62, 0.34, 0.18, 0, 0.12);
  addMesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.46, 6), mats.yellow, 0.52, 0.64, 0.34, 0, 0, Math.PI * 0.44);

  addTree(g, mats, -0.92, 0.56, 0.85, 'round', mats.treeB);
}

// 14 彰化火車站 × 站前商圈: Folded-Plate Station Canopy + Clock Tower + Cross-Station Overpass + EMU3000 Train
function buildChanghuaStation(g, mats) {
  // Main Station Building with Modern Folded-Plate Canopy
  addMesh(g, rbox(1.42, 0.48, 0.64, 0.025), mats.creamWall, 0, 0.54, 0.22);
  addMesh(g, rbox(1.26, 0.28, 0.67, 0.01), mats.winWarm, 0, 0.52, 0.22);
  for (let i = -2; i <= 2; i++) {
    addMesh(g, rbox(0.28, 0.08, 0.78, 0.015), mats.terracotta, i * 0.27, 0.81, 0.24, 0, 0, i % 2 === 0 ? 0.14 : -0.14);
  }

  // Iconic Station Clock Tower
  addMesh(g, rbox(0.32, 0.66, 0.32, 0.02), mats.stoneLight, -0.46, 0.98, 0.24);
  addMesh(g, new THREE.CylinderGeometry(0.10, 0.10, 0.04, 12), mats.lampGlow, -0.46, 1.12, 0.41, Math.PI / 2, 0, 0);
  addMesh(g, rbox(0.36, 0.07, 0.36, 0.015), mats.terracotta, -0.46, 1.33, 0.24);

  // Elevated Glass Cross-Station Pedestrian Overpass (跨站天橋)
  addMesh(g, rbox(0.26, 0.20, 1.16, 0.02), mats.glass, 0.36, 0.86, -0.18);
  addMesh(g, rbox(0.28, 0.05, 1.18, 0.01), mats.blue, 0.36, 0.98, -0.18);

  // Rear Railway Platform + Sleek EMU3000 Express Train
  addMesh(g, rbox(1.56, 0.08, 0.38, 0.01), mats.stoneWall, 0, 0.34, -0.58);
  addMesh(g, rbox(1.38, 0.18, 0.22, 0.04), mats.pureWhite, -0.05, 0.46, -0.58);
  addMesh(g, rbox(1.40, 0.04, 0.23, 0.01), mats.templeRed, -0.05, 0.47, -0.58); // Red stripe of EMU3000
  addMesh(g, rbox(1.18, 0.06, 0.24, 0.008), mats.winCool, -0.05, 0.50, -0.58);

  addTree(g, mats, -0.98, 0.68, 0.88, 'palm');
  addTree(g, mats, 0.98, 0.68, 0.88, 'palm');
}

// 15 中友百貨 彰化店: Tall Pure-White Camellia Ribbon Flagship Department Store + Chenggong Park Lawn
function buildChungyoChanghua(g, mats) {
  // Podium + High-rise Flagship Tower
  addMesh(g, rbox(1.32, 0.56, 0.86, 0.03), mats.pureWhite, -0.08, 0.58, -0.14);
  addMesh(g, rbox(0.92, 1.06, 0.68, 0.035), mats.pureWhite, -0.14, 1.24, -0.18);
  // Glass curtain wall & warm/cool glowing interior bands
  addMesh(g, rbox(0.95, 0.82, 0.54, 0.01), mats.glass, -0.14, 1.24, -0.18);
  addMesh(g, rbox(0.76, 0.80, 0.71, 0.01), mats.winWarm, -0.14, 1.24, -0.18);
  addMesh(g, rbox(1.18, 0.32, 0.89, 0.01), mats.winCool, -0.08, 0.58, -0.14);

  // Flowing White Ribbon Bands & Rose Camellia Crown
  for (const ry of [0.96, 1.24, 1.52]) {
    addMesh(g, rbox(0.99, 0.055, 0.73, 0.02), mats.pureWhite, -0.14, ry, -0.18);
  }
  addMesh(g, rbox(0.96, 0.09, 0.72, 0.02), mats.rose, -0.14, 1.80, -0.18);

  // Adjacent Chenggong Park Green Lawn (成功公園綠廊)
  addMesh(g, new THREE.CylinderGeometry(0.44, 0.46, 0.04, 14), mats.turf, 0.48, 0.32, 0.62);
  addTree(g, mats, 0.76, 0.52, 0.92, 'round', mats.blossom);
  addTree(g, mats, -0.94, 0.54, 0.88, 'round', mats.treeB);
}

// 16 家樂福彰化店 × 金馬商圈: Hypermarket Complex + Red/Blue Pylon Sign + Garden Restaurant
function buildCarrefourJinma(g, mats) {
  addMesh(g, rbox(1.38, 0.56, 0.88, 0.025), mats.pureWhite, -0.12, 0.58, -0.18);
  addMesh(g, rbox(1.42, 0.12, 0.92, 0.02), mats.blue, -0.12, 0.84, -0.18);
  addMesh(g, rbox(0.56, 0.14, 0.94, 0.02), mats.coral, -0.12, 0.85, -0.18);
  addMesh(g, rbox(1.18, 0.28, 0.91, 0.01), mats.winWarm, -0.12, 0.54, -0.18);

  // Tall Jinma Road Pylon Signboard
  addMesh(g, new THREE.CylinderGeometry(0.04, 0.05, 0.88, 8), mats.lightMetal, 0.82, 0.74, 0.36);
  addMesh(g, rbox(0.32, 0.26, 0.12, 0.02), mats.blue, 0.82, 1.18, 0.36);
  addMesh(g, rbox(0.24, 0.18, 0.14, 0.015), mats.lampGlow, 0.82, 1.18, 0.36);

  // Standalone Jinma Garden Restaurant Pavilion
  addMesh(g, rbox(0.54, 0.32, 0.44, 0.02), mats.wood, -0.44, 0.46, 0.64);
  addMesh(g, rbox(0.42, 0.18, 0.47, 0.01), mats.winWarm, -0.44, 0.46, 0.64);
  addTree(g, mats, 0.32, 0.68, 0.85, 'round', mats.treeA);
}

// 17 曉陽商圈 × 西區生活館: Sleek Glass Bank Tower + Orange Home-Living Megastore
function buildXiaoyangPlaza(g, mats) {
  // Glass Financial Bank Tower
  addMesh(g, rbox(0.68, 1.16, 0.64, 0.03), mats.glass, -0.46, 0.88, -0.18);
  addMesh(g, rbox(0.54, 0.96, 0.67, 0.01), mats.winCool, -0.46, 0.88, -0.18);
  addMesh(g, rbox(0.72, 0.08, 0.68, 0.02), mats.darkMetal, -0.46, 1.48, -0.18);

  // Home-Living Megastore (特力屋生活館)
  addMesh(g, rbox(0.84, 0.52, 0.76, 0.025), mats.creamWall, 0.46, 0.56, 0.14);
  addMesh(g, rbox(0.88, 0.12, 0.80, 0.02), mats.terracotta, 0.46, 0.82, 0.14);
  addMesh(g, rbox(0.68, 0.26, 0.79, 0.01), mats.winWarm, 0.46, 0.54, 0.14);

  addTree(g, mats, -0.52, 0.62, 0.90, 'round', mats.treeB);
  addTree(g, mats, 0.56, -0.58, 0.88, 'round', mats.treeA);
}

// 18 台塑生醫健康悠活館: Biotech Tourism Factory + Giant Glowing Blue Erlenmeyer Lab Flask!
function buildFormosaYohas(g, mats) {
  // Biotech Factory & Visitor Center
  addMesh(g, rbox(1.24, 0.58, 0.78, 0.025), mats.pureWhite, -0.18, 0.59, -0.22);
  addMesh(g, rbox(1.28, 0.10, 0.82, 0.02), mats.teal, -0.18, 0.90, -0.22);
  addMesh(g, rbox(1.06, 0.28, 0.81, 0.01), mats.winCool, -0.18, 0.58, -0.22);

  // Iconic Giant Glowing Erlenmeyer Flask Landmark (巨型研發能量燒瓶)
  addMesh(g, new THREE.CylinderGeometry(0.32, 0.36, 0.08, 16), mats.stoneLight, 0.58, 0.34, 0.48);
  addMesh(g, new THREE.CylinderGeometry(0.11, 0.32, 0.46, 16), mats.glass, 0.58, 0.61, 0.48);
  addMesh(g, new THREE.CylinderGeometry(0.16, 0.28, 0.24, 14), mats.winCool, 0.58, 0.51, 0.48); // Glowing blue bio-essence inside!
  addMesh(g, new THREE.CylinderGeometry(0.11, 0.11, 0.22, 14), mats.glass, 0.58, 0.94, 0.48);
  addMesh(g, new THREE.TorusGeometry(0.12, 0.025, 8, 16), mats.lightMetal, 0.58, 1.05, 0.48, Math.PI / 2, 0, 0);

  addTree(g, mats, -0.84, 0.54, 0.90, 'round', mats.treeB);
}

// 19 國立彰化師範大學 進德校區: Red & White Baisha Academic Hall + Baisha Lake + Royal Palm Boulevard
function buildNcueJinde(g, mats) {
  // Baisha Building & Library (紅白相間白沙大樓與圖資中心)
  addMesh(g, rbox(1.28, 0.64, 0.62, 0.025), mats.pureWhite, 0, 0.62, -0.38);
  addMesh(g, rbox(1.32, 0.10, 0.66, 0.02), mats.brickRed, 0, 0.96, -0.38);
  addMesh(g, rbox(0.42, 0.78, 0.68, 0.025), mats.brickRed, 0, 0.69, -0.36);
  addMesh(g, rbox(1.12, 0.36, 0.65, 0.01), mats.winWarm, 0, 0.62, -0.38);

  // Tranquil Baisha Lake (白沙湖) & Fountain
  addMesh(g, new THREE.CylinderGeometry(0.52, 0.54, 0.04, 18), mats.pond, 0.22, 0.31, 0.38);
  addMesh(g, new THREE.CylinderGeometry(0.06, 0.08, 0.12, 8), mats.pureWhite, 0.22, 0.37, 0.38);
  addMesh(g, new THREE.SphereGeometry(0.05, 8, 8), mats.winCool, 0.22, 0.45, 0.38);

  // Royal Palm Boulevard (椰林大道)
  addTree(g, mats, -0.78, 0.15, 0.95, 'palm');
  addTree(g, mats, -0.78, 0.68, 0.95, 'palm');
  addTree(g, mats, 0.94, 0.22, 0.88, 'round', mats.treeA);
}

// 20 國立彰化師範大學 寶山校區: Terraced Red-Brick Pitched-Roof Campus on Baguashan Green Slope
function buildNcueBaoshan(g, mats) {
  // Green hillside terrace
  addMesh(g, new THREE.CylinderGeometry(1.18, 1.32, 0.18, 6), mats.turf, 0, 0.39, -0.14);

  // Stepped Engineering & Management Buildings with Red Pitched Roofs & Solar Panels
  addMesh(g, rbox(0.96, 0.52, 0.56, 0.02), mats.creamWall, -0.12, 0.72, -0.34);
  addMesh(g, rbox(0.82, 0.30, 0.59, 0.01), mats.winWarm, -0.12, 0.72, -0.34);
  const roof1 = addMesh(g, new THREE.CylinderGeometry(0.06, 0.68, 0.24, 4), mats.brickRed, -0.12, 1.09, -0.34, 0, Math.PI / 4, 0);
  roof1.scale.set(1.12, 1, 0.72);
  addMesh(g, rbox(0.52, 0.03, 0.24, 0.005), mats.solarBlue, -0.12, 1.12, -0.22, 0.32, 0, 0);

  addMesh(g, rbox(0.68, 0.42, 0.48, 0.02), mats.creamWall, 0.44, 0.58, 0.26);
  addMesh(g, rbox(0.56, 0.24, 0.51, 0.01), mats.winCool, 0.44, 0.58, 0.26);
  addMesh(g, rbox(0.72, 0.08, 0.52, 0.015), mats.brickRed, 0.44, 0.82, 0.26);

  addTree(g, mats, -0.88, 0.34, 1.02, 'pine', mats.treeC);
  addTree(g, mats, 0.82, -0.38, 0.96, 'pine', mats.treeA);
}

// 21 建國科技大學 × 大埔商圈: Humanities Library Tower + Grand Staircase + Dapu Food Stalls
function buildCtuDapu(g, mats) {
  // Stepped Humanities & Library Tower
  addMesh(g, rbox(1.16, 0.52, 0.64, 0.025), mats.stoneLight, 0, 0.56, -0.32);
  addMesh(g, rbox(0.72, 0.54, 0.52, 0.025), mats.creamWall, 0, 1.04, -0.34);
  addMesh(g, rbox(0.58, 0.36, 0.55, 0.01), mats.winCool, 0, 1.04, -0.34);
  addMesh(g, rbox(0.78, 0.08, 0.56, 0.015), mats.terracotta, 0, 1.34, -0.34);
  // Campus Grand Staircase
  addMesh(g, rbox(0.44, 0.14, 0.36, 0.015), mats.stoneWall, 0, 0.37, 0.12);

  // Dapu Road Food Street Canopies along front edge
  [-0.56, 0, 0.56].forEach((sx, idx) => {
    addMesh(g, rbox(0.38, 0.18, 0.30, 0.015), mats.winWarm, sx, 0.39, 0.66);
    addMesh(g, rbox(0.42, 0.06, 0.34, 0.015), idx === 1 ? mats.yellow : mats.coral, sx, 0.50, 0.66);
  });

  addTree(g, mats, -0.92, 0.12, 0.88, 'round', mats.treeA);
  addTree(g, mats, 0.92, 0.12, 0.88, 'round', mats.treeB);
}

// 22 彰化基督教醫院總院生活圈: Twin Medical Center Towers + Skybridge + Glowing Red Cross!
function buildCchMedical(g, mats) {
  // Left & Right Medical Towers
  addMesh(g, rbox(0.64, 1.22, 0.62, 0.03), mats.pureWhite, -0.44, 0.91, -0.16);
  addMesh(g, rbox(0.58, 0.98, 0.58, 0.03), mats.pureWhite, 0.46, 0.79, -0.12);
  addMesh(g, rbox(0.52, 0.96, 0.65, 0.01), mats.winCool, -0.44, 0.91, -0.16);
  addMesh(g, rbox(0.46, 0.74, 0.61, 0.01), mats.winWarm, 0.46, 0.79, -0.12);

  // Elevated Glass Medical Skybridge connecting Twin Towers
  addMesh(g, rbox(0.42, 0.18, 0.26, 0.015), mats.glass, 0.02, 0.88, -0.14);
  addMesh(g, rbox(0.68, 0.08, 0.66, 0.02), mats.teal, -0.44, 1.54, -0.16);

  // Glowing Christian Cross Landmark on Tower Rooftop! (彰基十字燈標)
  addMesh(g, rbox(0.07, 0.30, 0.06, 0.01), mats.redGlow, -0.44, 1.72, -0.16);
  addMesh(g, rbox(0.20, 0.07, 0.06, 0.01), mats.redGlow, -0.44, 1.76, -0.16);

  // Healing Garden Plaza
  addMesh(g, new THREE.CylinderGeometry(0.36, 0.38, 0.04, 12), mats.turf, 0.18, 0.32, 0.58);
  addTree(g, mats, 0.78, 0.56, 0.88, 'round', mats.treeB);
  addTree(g, mats, -0.78, 0.56, 0.88, 'round', mats.treeA);
}

// 23 彰中 × 彰女 × 八卦山學園: Heritage Red-Brick Archway Building (紅樓) + Literature Poetry Stele
function buildChsCluster(g, mats) {
  // Historic Red-Brick Honglou Building (彰中／彰女紅樓)
  addMesh(g, rbox(1.28, 0.56, 0.58, 0.025), mats.brickRed, 0, 0.58, -0.26);
  addMesh(g, rbox(1.12, 0.34, 0.61, 0.01), mats.winWarm, 0, 0.58, -0.26);
  // White stone horizontal bands & central entrance gable
  addMesh(g, rbox(1.31, 0.05, 0.61, 0.01), mats.stoneLight, 0, 0.62, -0.26);
  addMesh(g, rbox(0.38, 0.68, 0.64, 0.02), mats.brickRed, 0, 0.64, -0.24);
  addMesh(g, new THREE.ConeGeometry(0.28, 0.22, 4), mats.tileGrey, 0, 1.08, -0.24, 0, Math.PI / 4, 0);
  const mainRoof = addMesh(g, new THREE.CylinderGeometry(0.08, 0.92, 0.22, 4), mats.tileGrey, 0, 0.96, -0.26, 0, Math.PI / 4, 0);
  mainRoof.scale.set(1.06, 1, 0.52);

  // Green Campus Lawn & Lai Ho Literature Trail Stone Stele (賴和詩牆文學步道)
  addMesh(g, rbox(0.84, 0.03, 0.44, 0.01), mats.turf, -0.18, 0.315, 0.46);
  addMesh(g, rbox(0.28, 0.34, 0.09, 0.02), mats.stoneLight, 0.58, 0.47, 0.48, 0, -0.25, 0);
  addMesh(g, rbox(0.20, 0.22, 0.10, 0.01), mats.terracotta, 0.58, 0.48, 0.48, 0, -0.25, 0);

  addTree(g, mats, -0.92, 0.38, 0.94, 'round', mats.blossom);
  addTree(g, mats, 0.92, 0.22, 0.90, 'pine', mats.treeC);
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
  chs_cluster: buildChsCluster
};
