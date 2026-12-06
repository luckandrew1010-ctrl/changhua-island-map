import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { DAY_PRESETS, HEX_R, HEX_SPACING, ISLANDS } from './data.js?v=5';

const MINNAN_DAY_PRESETS = {
  dawn: {
    zenith: '#54788c',
    horizon: '#f2c191',
    ground: '#dec0a1',
    sunPos: [30, 12, 16],
    sunColor: '#ffba75',
    sunIntensity: 1.50,
    hemiSky: '#ffd8ad',
    hemiGround: '#6e5849',
    hemiIntensity: 0.96,
    waterColor: '#3d7874',
    nightFactor: 0.15
  },
  day: {
    zenith: '#5e94ab',
    horizon: '#f6ead3',
    ground: '#dfd0b5',
    sunPos: [20, 28, 16],
    sunColor: '#fff1d6',
    sunIntensity: 2.18,
    hemiSky: '#fff7e6',
    hemiGround: '#7d6855',
    hemiIntensity: 1.16,
    waterColor: '#3a7d76',
    nightFactor: 0.0
  },
  dusk: {
    zenith: '#3e3a59',
    horizon: '#e37b4b',
    ground: '#8c5347',
    sunPos: [-28, 10, 14],
    sunColor: '#ff8447',
    sunIntensity: 1.58,
    hemiSky: '#ff9866',
    hemiGround: '#4a3538',
    hemiIntensity: 0.86,
    waterColor: '#2d5c5c',
    nightFactor: 0.48
  },
  night: {
    zenith: '#141018',
    horizon: '#2b2129',
    ground: '#140f0d',
    sunPos: [-14, 20, -16],
    sunColor: '#d9b88c',
    sunIntensity: 0.68,
    hemiSky: '#5c4942',
    hemiGround: '#1c1512',
    hemiIntensity: 0.56,
    waterColor: '#163336',
    nightFactor: 1.0
  }
};

const FUTURE_DAY_PRESETS = {
  dawn: {
    zenith: '#16103a',
    horizon: '#a83279',
    ground: '#0c1026',
    sunPos: [30, 14, 16],
    sunColor: '#ff7ce5',
    sunIntensity: 1.45,
    hemiSky: '#67e8f9',
    hemiGround: '#1e1b4b',
    hemiIntensity: 0.92,
    waterColor: '#0c1c38',
    nightFactor: 0.74
  },
  day: {
    zenith: '#0b1d42',
    horizon: '#1c5d85',
    ground: '#09152b',
    sunPos: [20, 28, 16],
    sunColor: '#bae6fd',
    sunIntensity: 1.75,
    hemiSky: '#7dd3fc',
    hemiGround: '#172554',
    hemiIntensity: 1.05,
    waterColor: '#09223d',
    nightFactor: 0.68
  },
  dusk: {
    zenith: '#140b2e',
    horizon: '#c2410c',
    ground: '#090d1f',
    sunPos: [-28, 12, 14],
    sunColor: '#fb923c',
    sunIntensity: 1.42,
    hemiSky: '#c084fc',
    hemiGround: '#1e1b4b',
    hemiIntensity: 0.85,
    waterColor: '#0a1930',
    nightFactor: 0.86
  },
  night: {
    zenith: '#030613',
    horizon: '#121842',
    ground: '#030613',
    sunPos: [-14, 20, -16],
    sunColor: '#38bdf8',
    sunIntensity: 0.78,
    hemiSky: '#3b82f6',
    hemiGround: '#0f172a',
    hemiIntensity: 0.68,
    waterColor: '#050f24',
    nightFactor: 1.0
  }
};

export function createEnvironment(scene, renderer) {
  const emissiveTargets = [];
  const registeredMatIds = new Set();
  const animatedBoats = [];
  const animatedClouds = [];
  const animatedTurbines = [];
  const foamRings = [];

  let currentStyle = 'future';
  let currentKey = 'day';

  function getActivePresets() {
    if (currentStyle === 'future') return FUTURE_DAY_PRESETS;
    if (currentStyle === 'minnan') return MINNAN_DAY_PRESETS;
    return DAY_PRESETS;
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
  scene.environment = envTex;
  roomEnv.dispose();
  pmrem.dispose();

  const initPreset = getActivePresets().day;
  const skyUniforms = {
    uZenith: { value: new THREE.Color(initPreset.zenith) },
    uHorizon: { value: new THREE.Color(initPreset.horizon) },
    uGround: { value: new THREE.Color(initPreset.ground) }
  };

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 col = h >= 0.0
          ? mix(uHorizon, uZenith, pow(clamp(h, 0.0, 1.0), 0.55))
          : mix(uHorizon, uGround, clamp(-h * 3.0, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(165, 32, 20), skyMat);
  scene.add(skyDome);

  const waterMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initPreset.waterColor),
    roughness: 0.22,
    metalness: 0.28,
    envMapIntensity: 0.68
  });
  const water = new THREE.Mesh(new THREE.CircleGeometry(145, 64), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.18;
  water.receiveShadow = true;
  scene.add(water);

  // Shared RingGeometry for all 23 Shoreline Hex Foam / Plasma Rings
  const sharedFoamGeo = new THREE.RingGeometry(HEX_R * 1.05, HEX_R * 1.14, 6);
  ISLANDS.forEach((isl, idx) => {
    const x = HEX_SPACING * Math.sqrt(3) * (isl.q + isl.r / 2);
    const z = HEX_SPACING * 1.5 * isl.r;
    const foamMat = new THREE.MeshBasicMaterial({
      color: '#00f0ff',
      transparent: true,
      opacity: 0.48,
      depthWrite: false
    });
    const foam = new THREE.Mesh(sharedFoamGeo, foamMat);
    foam.rotation.x = -Math.PI / 2;
    foam.rotation.z = Math.PI / 6;
    foam.position.set(x, -0.165, z);
    scene.add(foam);
    foamRings.push({ mesh: foam, mat: foamMat, phase: idx * 0.7 });
  });

  const ringMat = new THREE.MeshBasicMaterial({
    color: '#00f0ff',
    transparent: true,
    opacity: 0.24,
    depthWrite: false
  });
  for (let i = 0; i < 6; i++) {
    const r = 13.5 + i * 5.2;
    const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.06, 64), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(1.8, -0.168, 0.2);
    scene.add(ring);
  }

  const hemiLight = new THREE.HemisphereLight(
    initPreset.hemiSky,
    initPreset.hemiGround,
    initPreset.hemiIntensity
  );
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(
    initPreset.sunColor,
    initPreset.sunIntensity
  );
  sunLight.position.set(...initPreset.sunPos);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 115;
  const shadowExtent = 24;
  sunLight.shadow.camera.left = -shadowExtent;
  sunLight.shadow.camera.right = shadowExtent;
  sunLight.shadow.camera.top = shadowExtent;
  sunLight.shadow.camera.bottom = -shadowExtent;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // Outer Perimeter Islets
  const isletPositions = [
    [-21.5, -8.5, 1.5],
    [-20.5, 9.5, 1.4],
    [24.5, 7.5, 1.45],
    [21.5, -14.5, 1.35]
  ];
  const sandMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.65, flatShading: true });
  const hillMat = new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.65, flatShading: true });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.35, flatShading: true });
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.7 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#06b6d4', roughness: 0.5, flatShading: true });

  isletPositions.forEach(([x, z, scale], idx) => {
    const grp = new THREE.Group();
    grp.position.set(x, -0.12, z);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(scale * 1.1, scale * 1.35, 0.35, 8), sandMat);
    base.castShadow = true;
    base.receiveShadow = true;
    grp.add(base);

    const hill = new THREE.Mesh(new THREE.CylinderGeometry(scale * 0.72, scale * 0.96, 0.25, 8), hillMat);
    hill.position.y = 0.22;
    hill.castShadow = true;
    hill.receiveShadow = true;
    grp.add(hill);

    if (idx < 2) {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.35, 6), whiteMat);
      mast.position.set(0, 0.96, 0);
      mast.castShadow = true;
      grp.add(mast);

      const rotor = new THREE.Group();
      rotor.position.set(0, 1.58, 0.05);
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.58, 0.02), whiteMat);
        blade.position.y = 0.28;
        const pivot = new THREE.Group();
        pivot.rotation.z = (b * Math.PI * 2) / 3;
        pivot.add(blade);
        rotor.add(pivot);
      }
      grp.add(rotor);
      animatedTurbines.push(rotor);
    } else {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.42, 5), trunkMat);
      trunk.position.y = 0.5;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.78, 6), leafMat);
      crown.position.y = 0.96;
      crown.castShadow = true;
      grp.add(trunk, crown);
    }

    scene.add(grp);
  });

  // Outer Sea Hydrofoil / Junk / Sailboats
  const hullGeo = new THREE.BoxGeometry(0.30, 0.13, 0.66);
  const mastGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.66, 5);
  const sailGeo = new THREE.ConeGeometry(0.25, 0.54, 3);
  const hullMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.35, metalness: 0.6, flatShading: true });
  const sailMat = new THREE.MeshStandardMaterial({
    color: '#00f0ff',
    emissive: new THREE.Color('#00f0ff'),
    emissiveIntensity: 0.75,
    roughness: 0.25,
    side: THREE.DoubleSide
  });
  const mastMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.4 });

  for (let i = 0; i < 4; i++) {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(hullGeo, hullMat);
    const mast = new THREE.Mesh(mastGeo, mastMat);
    mast.position.y = 0.36;
    const sail = new THREE.Mesh(sailGeo, sailMat);
    sail.position.set(0, 0.42, 0.04);
    sail.scale.set(0.18, 1, 1);
    boat.add(hull, mast, sail);
    const radius = 17.5 + i * 1.4;
    const phase = i * 1.65;
    boat.position.set(1.8 + Math.cos(phase) * radius, -0.1, Math.sin(phase) * radius);
    scene.add(boat);
    animatedBoats.push({ mesh: boat, radius, phase, speed: 0.045 + i * 0.008 });
  }

  // Drifting Clouds / Cyber Nebula Wisps
  const cloudPuffGeo = new THREE.IcosahedronGeometry(1, 1);
  const cloudMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: new THREE.Color('#0284c7'),
    emissiveIntensity: 0.25,
    roughness: 0.75,
    flatShading: true,
    transparent: true,
    opacity: 0.32
  });
  for (let i = 0; i < 9; i++) {
    const cloud = new THREE.Group();
    const puffs = [
      [0, 0, 0, 0.88],
      [0.68, -0.08, 0.1, 0.66],
      [-0.64, -0.1, -0.1, 0.62]
    ];
    puffs.forEach(([px, py, pz, r]) => {
      const puff = new THREE.Mesh(cloudPuffGeo, cloudMat);
      puff.position.set(px, py, pz);
      puff.scale.set(r, r * 0.58, r);
      cloud.add(puff);
    });
    const baseZ = i % 2 === 0 ? -15.5 - (i % 3) * 2.2 : 12.5 + (i % 3) * 2.2;
    const baseX = -22 + ((i * 7) % 44);
    cloud.position.set(baseX, 10.6 + (i % 3) * 0.95, baseZ);
    scene.add(cloud);
    animatedClouds.push({ mesh: cloud, speed: 0.24 + (i % 3) * 0.08 });
  }

  let transitionProgress = 1;
  let fromState = clonePreset(initPreset);
  let targetState = clonePreset(initPreset);
  let nightFactor = initPreset.nightFactor;

  function clonePreset(p) {
    return {
      zenith: new THREE.Color(p.zenith),
      horizon: new THREE.Color(p.horizon),
      ground: new THREE.Color(p.ground),
      sunPos: new THREE.Vector3(...p.sunPos),
      sunColor: new THREE.Color(p.sunColor),
      sunIntensity: p.sunIntensity,
      hemiSky: new THREE.Color(p.hemiSky),
      hemiGround: new THREE.Color(p.hemiGround),
      hemiIntensity: p.hemiIntensity,
      waterColor: new THREE.Color(p.waterColor),
      nightFactor: p.nightFactor
    };
  }

  function applyEmissives() {
    const glowFactor = THREE.MathUtils.smoothstep(nightFactor, 0.22, 0.92);
    for (const item of emissiveTargets) {
      item.material.emissiveIntensity = glowFactor * item.maxIntensity;
    }
  }

  function triggerPresetTransition(key) {
    const presets = getActivePresets();
    if (!presets[key]) return;
    currentKey = key;
    fromState = {
      zenith: skyUniforms.uZenith.value.clone(),
      horizon: skyUniforms.uHorizon.value.clone(),
      ground: skyUniforms.uGround.value.clone(),
      sunPos: sunLight.position.clone(),
      sunColor: sunLight.color.clone(),
      sunIntensity: sunLight.intensity,
      hemiSky: hemiLight.color.clone(),
      hemiGround: hemiLight.groundColor.clone(),
      hemiIntensity: hemiLight.intensity,
      waterColor: waterMat.color.clone(),
      nightFactor
    };
    targetState = clonePreset(presets[key]);
    transitionProgress = 0;
  }

  function setTimePreset(key) {
    if (key === currentKey) return;
    triggerPresetTransition(key);
  }

  function setStyleMode(style) {
    if (!['future', 'minnan', 'editorial'].includes(style)) return;
    currentStyle = style;
    const isFuture = style === 'future';
    const isMinnan = style === 'minnan';

    const rippleHex = isFuture ? '#00f0ff' : isMinnan ? '#f5deb0' : '#ffffff';
    ringMat.color.set(rippleHex);
    ringMat.opacity = isFuture ? 0.26 : 0.15;
    foamRings.forEach((f) => f.mat.color.set(rippleHex));

    waterMat.roughness = isFuture ? 0.20 : 0.29;
    waterMat.metalness = isFuture ? 0.32 : 0.13;

    hullMat.color.set(isFuture ? '#0f172a' : isMinnan ? '#9e281e' : '#d87a52');
    sailMat.color.set(isFuture ? '#00f0ff' : isMinnan ? '#edd4a4' : '#fffaf2');
    sailMat.emissiveIntensity = isFuture ? 0.75 : 0.0;

    sandMat.color.set(isFuture ? '#1e293b' : isMinnan ? '#dfd0b4' : '#e6d8be');
    hillMat.color.set(isFuture ? '#0d9488' : isMinnan ? '#7ea368' : '#9ac684');
    leafMat.color.set(isFuture ? '#06b6d4' : '#588a4d');

    cloudMat.color.set(isFuture ? '#38bdf8' : isMinnan ? '#fbf5e8' : '#ffffff');
    cloudMat.emissiveIntensity = isFuture ? 0.25 : 0.0;
    cloudMat.opacity = isFuture ? 0.32 : 0.86;

    triggerPresetTransition(currentKey);
  }

  function registerEmissive(material, maxIntensity = 1.6) {
    if (!material || registeredMatIds.has(material.uuid)) return;
    registeredMatIds.add(material.uuid);
    emissiveTargets.push({ material, maxIntensity });
    const glowFactor = THREE.MathUtils.smoothstep(nightFactor, 0.22, 0.92);
    material.emissiveIntensity = glowFactor * maxIntensity;
  }

  applyEmissives();

  function update(rawDt, simDt, simElapsed) {
    const isFuture = currentStyle === 'future';
    for (const f of foamRings) {
      const wave = Math.sin(simElapsed * 2.2 + f.phase);
      const s = 1.0 + wave * 0.022;
      f.mesh.scale.set(s, s, 1);
      f.mat.opacity = (isFuture ? 0.36 : 0.20) + (wave * 0.5 + 0.5) * (isFuture ? 0.24 : 0.14);
    }

    for (const b of animatedBoats) {
      const a = b.phase + simElapsed * b.speed;
      const nx = 1.8 + Math.cos(a) * b.radius;
      const nz = Math.sin(a) * b.radius;
      b.mesh.position.set(nx, (isFuture ? -0.04 : -0.10) + Math.sin(simElapsed * 2.6 + b.phase) * 0.025, nz);
      b.mesh.rotation.y = -a;
    }

    for (const rotor of animatedTurbines) {
      rotor.rotation.z -= simDt * (isFuture ? 2.4 : 1.45);
    }

    for (const c of animatedClouds) {
      c.mesh.position.x += simDt * c.speed;
      if (c.mesh.position.x > 28) c.mesh.position.x = -28;
    }

    if (transitionProgress < 1) {
      transitionProgress = Math.min(1, transitionProgress + rawDt * 1.65);
      const t = THREE.MathUtils.smoothstep(transitionProgress, 0, 1);

      skyUniforms.uZenith.value.lerpColors(fromState.zenith, targetState.zenith, t);
      skyUniforms.uHorizon.value.lerpColors(fromState.horizon, targetState.horizon, t);
      skyUniforms.uGround.value.lerpColors(fromState.ground, targetState.ground, t);

      sunLight.position.lerpVectors(fromState.sunPos, targetState.sunPos, t);
      sunLight.color.lerpColors(fromState.sunColor, targetState.sunColor, t);
      sunLight.intensity = THREE.MathUtils.lerp(fromState.sunIntensity, targetState.sunIntensity, t);

      hemiLight.color.lerpColors(fromState.hemiSky, targetState.hemiSky, t);
      hemiLight.groundColor.lerpColors(fromState.hemiGround, targetState.hemiGround, t);
      hemiLight.intensity = THREE.MathUtils.lerp(fromState.hemiIntensity, targetState.hemiIntensity, t);

      waterMat.color.lerpColors(fromState.waterColor, targetState.waterColor, t);
      nightFactor = THREE.MathUtils.lerp(fromState.nightFactor, targetState.nightFactor, t);

      applyEmissives();
      if (renderer) renderer.shadowMap.needsUpdate = true;
    }
  }

  return {
    setTimePreset,
    setStyleMode,
    registerEmissive,
    update
  };
}
