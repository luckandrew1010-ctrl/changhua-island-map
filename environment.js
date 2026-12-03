import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { DAY_PRESETS, HEX_R, HEX_SPACING, ISLANDS } from './data.js';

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

export function createEnvironment(scene, renderer) {
  const emissiveTargets = [];
  const registeredMatIds = new Set();
  const animatedBoats = [];
  const animatedClouds = [];
  const animatedTurbines = [];
  const foamRings = [];

  let currentStyle = 'minnan';
  let currentKey = 'day';

  function getActivePresets() {
    return currentStyle === 'minnan' ? MINNAN_DAY_PRESETS : DAY_PRESETS;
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
    roughness: 0.28,
    metalness: 0.14,
    envMapIntensity: 0.58
  });
  const water = new THREE.Mesh(new THREE.CircleGeometry(145, 64), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.18;
  water.receiveShadow = true;
  scene.add(water);

  // Shared RingGeometry for all 23 Shoreline Hex Foam Rings
  const sharedFoamGeo = new THREE.RingGeometry(HEX_R * 1.05, HEX_R * 1.13, 6);
  ISLANDS.forEach((isl, idx) => {
    const x = HEX_SPACING * Math.sqrt(3) * (isl.q + isl.r / 2);
    const z = HEX_SPACING * 1.5 * isl.r;
    const foamMat = new THREE.MeshBasicMaterial({
      color: '#f5deb0',
      transparent: true,
      opacity: 0.30,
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
    color: '#f5deb0',
    transparent: true,
    opacity: 0.16,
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
  const sandMat = new THREE.MeshStandardMaterial({ color: '#dfd0b4', roughness: 0.88, flatShading: true });
  const hillMat = new THREE.MeshStandardMaterial({ color: '#7ea368', roughness: 0.85, flatShading: true });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f9f6f0', roughness: 0.5, flatShading: true });
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#7a523b', roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#588a4d', roughness: 0.8, flatShading: true });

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

  // Outer Sea Boats (transforms into Red-Head Junk Boats 紅頭戎克船 in Minnan/Chaoshan mode!)
  const hullGeo = new THREE.BoxGeometry(0.30, 0.13, 0.66);
  const mastGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.66, 5);
  const sailGeo = new THREE.ConeGeometry(0.25, 0.54, 3);
  const hullMat = new THREE.MeshStandardMaterial({ color: '#9e281e', roughness: 0.68, flatShading: true });
  const sailMat = new THREE.MeshStandardMaterial({ color: '#edd4a4', roughness: 0.55, side: THREE.DoubleSide });
  const mastMat = new THREE.MeshStandardMaterial({ color: '#5e3a24', roughness: 0.9 });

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
    animatedBoats.push({ mesh: boat, radius, phase, speed: 0.032 + i * 0.007 });
  }

  // Drifting Clouds
  const cloudPuffGeo = new THREE.IcosahedronGeometry(1, 1);
  const cloudMat = new THREE.MeshStandardMaterial({
    color: '#fbf5e8',
    roughness: 0.95,
    flatShading: true,
    transparent: true,
    opacity: 0.86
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
    cloud.position.set(baseX, 10.2 + (i % 3) * 0.95, baseZ);
    scene.add(cloud);
    animatedClouds.push({ mesh: cloud, speed: 0.24 + (i % 3) * 0.08 });
  }

  let transitionProgress = 1;
  let fromState = clonePreset(initPreset);
  let targetState = clonePreset(initPreset);
  let nightFactor = 0;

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
    const glowFactor = THREE.MathUtils.smoothstep(nightFactor, 0.28, 0.95);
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
    if (style !== 'minnan' && style !== 'editorial') return;
    currentStyle = style;
    const isMinnan = style === 'minnan';
    const rippleHex = isMinnan ? '#f5deb0' : '#ffffff';
    ringMat.color.set(rippleHex);
    foamRings.forEach((f) => f.mat.color.set(rippleHex));
    hullMat.color.set(isMinnan ? '#9e281e' : '#d87a52');
    sailMat.color.set(isMinnan ? '#edd4a4' : '#fffaf2');
    cloudMat.color.set(isMinnan ? '#fbf5e8' : '#ffffff');
    hillMat.color.set(isMinnan ? '#7ea368' : '#9ac684');
    triggerPresetTransition(currentKey);
  }

  function registerEmissive(material, maxIntensity = 1.6) {
    if (!material || registeredMatIds.has(material.uuid)) return;
    registeredMatIds.add(material.uuid);
    emissiveTargets.push({ material, maxIntensity });
    const glowFactor = THREE.MathUtils.smoothstep(nightFactor, 0.28, 0.95);
    material.emissiveIntensity = glowFactor * maxIntensity;
  }

  function update(rawDt, simDt, simElapsed) {
    for (const f of foamRings) {
      const wave = Math.sin(simElapsed * 1.8 + f.phase);
      const s = 1.0 + wave * 0.018;
      f.mesh.scale.set(s, s, 1);
      f.mat.opacity = 0.20 + (wave * 0.5 + 0.5) * 0.14;
    }

    for (const b of animatedBoats) {
      const a = b.phase + simElapsed * b.speed;
      const nx = 1.8 + Math.cos(a) * b.radius;
      const nz = Math.sin(a) * b.radius;
      b.mesh.position.set(nx, -0.10 + Math.sin(simElapsed * 2.2 + b.phase) * 0.02, nz);
      b.mesh.rotation.y = -a;
    }

    for (const rotor of animatedTurbines) {
      rotor.rotation.z -= simDt * 1.45;
    }

    for (const c of animatedClouds) {
      c.mesh.position.x += simDt * c.speed;
      if (c.mesh.position.x > 28) c.mesh.position.x = -28;
    }

    if (transitionProgress < 1) {
      transitionProgress = Math.min(1, transitionProgress + rawDt * 1.55);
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
