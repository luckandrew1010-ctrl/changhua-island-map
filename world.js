import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HEX_R, HEX_SPACING, ISLANDS } from './data.js?v=5';
import { applyMaterialStyle, buildIslandBase, createMaterialPalette, LANDMARK_BUILDERS } from './landmarks.js?v=5';

export function axialToWorld(q, r) {
  const x = HEX_SPACING * Math.sqrt(3) * (q + r / 2);
  const z = HEX_SPACING * 1.5 * r;
  return new THREE.Vector3(x, 0, z);
}

export function createWorld(scene, env, renderer, { onLoaded } = {}) {
  const islandMeshes = [];
  const islandCenters = new Map();
  const adjacency = new Map();
  const animatedProps = { turntables: [], holoRings: [] };
  const viaductCars = [];
  const styleScopedNodes = [];

  let currentStyle = 'future';

  ISLANDS.forEach((isl) => {
    islandCenters.set(isl.id, axialToWorld(isl.q, isl.r));
    adjacency.set(isl.id, []);
  });

  for (let i = 0; i < ISLANDS.length; i++) {
    for (let j = i + 1; j < ISLANDS.length; j++) {
      const a = ISLANDS[i];
      const b = ISLANDS[j];
      const dq = a.q - b.q;
      const dr = a.r - b.r;
      const dist = (Math.abs(dq) + Math.abs(dq + dr) + Math.abs(dr)) / 2;
      if (dist === 1) {
        adjacency.get(a.id).push(b.id);
        adjacency.get(b.id).push(a.id);
      }
    }
  }

  const mats = createMaterialPalette(env);
  const root = new THREE.Group();
  root.name = 'ChanghuaCityRoot';
  const islandGroups = new Map();

  function isUnderMovingProp(obj) {
    let curr = obj;
    while (curr) {
      if (curr.name && curr.name.startsWith('FerrisWheel')) return true;
      curr = curr.parent;
    }
    return false;
  }

  // Build all 23 Changhua City Hexagonal Islands & Bespoke 3D Landmarks
  ISLANDS.forEach((isl) => {
    const center = islandCenters.get(isl.id);
    const grp = new THREE.Group();
    grp.name = `Island_${isl.id}`;
    grp.position.copy(center);

    buildIslandBase(grp, isl, mats);
    const builder = LANDMARK_BUILDERS[isl.id];
    if (builder) {
      builder(grp, mats, animatedProps);
    }

    grp.traverse((obj) => {
      if (obj.userData && obj.userData.styleOnly) {
        styleScopedNodes.push(obj);
      }
      if (!obj.isMesh) return;
      obj.userData.islandId = isl.id;
      islandMeshes.push(obj);
      if (obj.material && obj.material.name === 'Mat_HoloBeam') {
        obj.castShadow = false;
        obj.receiveShadow = false;
      } else {
        obj.castShadow = !isUnderMovingProp(obj);
        obj.receiveShadow = true;
      }
    });

    root.add(grp);
    islandGroups.set(isl.id, grp);
  });

  // Canal Bridges: Solid Wood/Minnan Bridges vs Translucent Laser Energy Bridges ('future')
  const bridgePlankGeos = [];
  const bridgeRailGeos = [];
  const bridgePostGeos = [];
  const bridgeCapGeos = [];
  const laserDeckGeos = [];
  const laserBeamGeos = [];
  const tmpMat4 = new THREE.Matrix4();
  const tmpQuat = new THREE.Quaternion();
  const oneScale = new THREE.Vector3(1, 1, 1);

  for (let i = 0; i < ISLANDS.length; i++) {
    for (let j = i + 1; j < ISLANDS.length; j++) {
      const a = ISLANDS[i];
      const b = ISLANDS[j];
      const dq = a.q - b.q;
      const dr = a.r - b.r;
      const dist = (Math.abs(dq) + Math.abs(dq + dr) + Math.abs(dr)) / 2;
      if (dist !== 1) continue;

      const pA = islandCenters.get(a.id);
      const pB = islandCenters.get(b.id);
      const mid = pA.clone().add(pB).multiplyScalar(0.5);
      const delta = pB.clone().sub(pA);
      const span = delta.length() - HEX_R * 1.50;
      const yaw = Math.atan2(-delta.z, delta.x);
      tmpQuat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);

      const plank = new THREE.BoxGeometry(span + 0.36, 0.08, 0.44);
      tmpMat4.compose(new THREE.Vector3(mid.x, 0.21, mid.z), tmpQuat, oneScale);
      plank.applyMatrix4(tmpMat4);
      bridgePlankGeos.push(plank);

      const laserDeck = new THREE.BoxGeometry(span + 0.30, 0.025, 0.36);
      tmpMat4.compose(new THREE.Vector3(mid.x, 0.24, mid.z), tmpQuat, oneScale);
      laserDeck.applyMatrix4(tmpMat4);
      laserDeckGeos.push(laserDeck);

      for (const rz of [-0.20, 0.20]) {
        const rail = new THREE.BoxGeometry(span + 0.32, 0.14, 0.05);
        const railOffset = new THREE.Vector3(0, 0.28, rz).applyQuaternion(tmpQuat);
        tmpMat4.compose(new THREE.Vector3(mid.x + railOffset.x, railOffset.y, mid.z + railOffset.z), tmpQuat, oneScale);
        rail.applyMatrix4(tmpMat4);
        bridgeRailGeos.push(rail);

        const laserRail = new THREE.BoxGeometry(span + 0.34, 0.03, 0.03);
        tmpMat4.compose(new THREE.Vector3(mid.x + railOffset.x, 0.27, mid.z + railOffset.z), tmpQuat, oneScale);
        laserRail.applyMatrix4(tmpMat4);
        laserBeamGeos.push(laserRail);

        for (const rx of [-(span * 0.5 + 0.14), span * 0.5 + 0.14]) {
          const postOff = new THREE.Vector3(rx, 0.32, rz).applyQuaternion(tmpQuat);
          const post = new THREE.BoxGeometry(0.065, 0.22, 0.065);
          tmpMat4.compose(new THREE.Vector3(mid.x + postOff.x, postOff.y, mid.z + postOff.z), tmpQuat, oneScale);
          post.applyMatrix4(tmpMat4);
          bridgePostGeos.push(post);

          const cap = new THREE.SphereGeometry(0.038, 6, 6);
          cap.translate(mid.x + postOff.x, postOff.y + 0.13, mid.z + postOff.z);
          bridgeCapGeos.push(cap);
        }
      }
    }
  }

  const solidBridgeGroup = new THREE.Group();
  const futureLaserBridgeGroup = new THREE.Group();
  root.add(solidBridgeGroup, futureLaserBridgeGroup);

  if (bridgePlankGeos.length > 0) {
    const mergedPlanks = new THREE.Mesh(mergeGeometries(bridgePlankGeos), mats.wood);
    mergedPlanks.castShadow = true;
    mergedPlanks.receiveShadow = true;
    const mergedRails = new THREE.Mesh(mergeGeometries(bridgeRailGeos), mats.terracotta);
    mergedRails.castShadow = true;
    mergedRails.receiveShadow = true;
    solidBridgeGroup.add(mergedPlanks, mergedRails);

    const minnanBridgeFinials = new THREE.Group();
    minnanBridgeFinials.userData.styleOnly = 'minnan';
    const mergedPosts = new THREE.Mesh(mergeGeometries(bridgePostGeos), mats.stoneLight);
    const mergedCaps = new THREE.Mesh(mergeGeometries(bridgeCapGeos), mats.gold);
    minnanBridgeFinials.add(mergedPosts, mergedCaps);
    solidBridgeGroup.add(minnanBridgeFinials);
    styleScopedNodes.push(minnanBridgeFinials);

    // Translucent Hard-Light Laser Bridges for Future Mode!
    const laserDeckMat = new THREE.MeshBasicMaterial({
      color: '#00f0ff',
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    });
    const mergedLaserDecks = new THREE.Mesh(mergeGeometries(laserDeckGeos), laserDeckMat);
    const mergedLaserRails = new THREE.Mesh(mergeGeometries(laserBeamGeos), mats.cyberCyan);
    futureLaserBridgeGroup.add(mergedLaserDecks, mergedLaserRails);

    bridgePlankGeos.forEach((g) => g.dispose());
    bridgeRailGeos.forEach((g) => g.dispose());
    bridgePostGeos.forEach((g) => g.dispose());
    bridgeCapGeos.forEach((g) => g.dispose());
    laserDeckGeos.forEach((g) => g.dispose());
    laserBeamGeos.forEach((g) => g.dispose());
  }

  scene.add(root);
  root.updateMatrixWorld(true);

  const islandHeights = new Map();
  const box = new THREE.Box3();
  for (const [id, grp] of islandGroups.entries()) {
    box.setFromObject(grp);
    islandHeights.set(id, box.max.y);
  }

  // Elevated Outer Ring Viaduct / Hyperloop Maglev Sky-Track
  const viaductCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-14.6, -0.32, 3.2),
    new THREE.Vector3(-13.2, 1.85, -3.8),
    new THREE.Vector3(-10.8, 2.30, -9.8),
    new THREE.Vector3(-2.5, 2.35, -10.65),
    new THREE.Vector3(6.2, 2.30, -10.1),
    new THREE.Vector3(11.8, 1.85, -8.6),
    new THREE.Vector3(14.5, -0.32, -6.4)
  ]);

  const viaductSamples = 84;
  const roadMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.35, metalness: 0.65 });
  const guardMat = new THREE.MeshStandardMaterial({
    color: '#06b6d4',
    emissive: new THREE.Color('#00f0ff'),
    emissiveIntensity: 0.85,
    roughness: 0.25
  });
  const dashMat = new THREE.MeshBasicMaterial({ color: '#00f0ff' });
  const pierMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.45, metalness: 0.55 });

  const deckGeos = [];
  const curbGeos = [];
  const dashGeos = [];
  const pierGeos = [];

  const pts = viaductCurve.getPoints(viaductSamples);
  const segMatrix = new THREE.Matrix4();
  const segQuat = new THREE.Quaternion();
  const upVec = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const segLen = p0.distanceTo(p1);
    const mid = p0.clone().add(p1).multiplyScalar(0.5);

    const mLook = new THREE.Matrix4().lookAt(p0, p1, upVec);
    segQuat.setFromRotationMatrix(mLook);

    const deck = new THREE.BoxGeometry(0.92, 0.14, segLen + 0.06);
    segMatrix.compose(mid, segQuat, oneScale);
    deck.applyMatrix4(segMatrix);
    deckGeos.push(deck);

    for (const side of [-0.44, 0.44]) {
      const curb = new THREE.BoxGeometry(0.08, 0.20, segLen + 0.06);
      const offset = new THREE.Vector3(side, 0.08, 0).applyQuaternion(segQuat);
      segMatrix.compose(mid.clone().add(offset), segQuat, oneScale);
      curb.applyMatrix4(segMatrix);
      curbGeos.push(curb);
    }

    if (i % 2 === 0) {
      const dash = new THREE.BoxGeometry(0.05, 0.01, segLen * 0.55);
      const offset = new THREE.Vector3(0, 0.075, 0).applyQuaternion(segQuat);
      segMatrix.compose(mid.clone().add(offset), segQuat, oneScale);
      dash.applyMatrix4(segMatrix);
      dashGeos.push(dash);
    }

    if (i % 10 === 6 && mid.y > 0.65) {
      let clear = true;
      for (const center of islandCenters.values()) {
        if (Math.hypot(mid.x - center.x, mid.z - center.z) < HEX_R + 0.55) {
          clear = false;
          break;
        }
      }
      if (clear) {
        const pierH = mid.y + 0.26;
        const pier = new THREE.CylinderGeometry(0.15, 0.20, pierH, 8);
        pier.translate(mid.x, mid.y - pierH * 0.5, mid.z);
        pierGeos.push(pier);
      }
    }
  }

  const mergedDeck = new THREE.Mesh(mergeGeometries(deckGeos), roadMat);
  mergedDeck.castShadow = true;
  mergedDeck.receiveShadow = true;
  const mergedCurbs = new THREE.Mesh(mergeGeometries(curbGeos), guardMat);
  mergedCurbs.castShadow = true;
  mergedCurbs.receiveShadow = true;
  const mergedDashes = new THREE.Mesh(mergeGeometries(dashGeos), dashMat);
  scene.add(mergedDeck, mergedCurbs, mergedDashes);

  if (pierGeos.length > 0) {
    const mergedPiers = new THREE.Mesh(mergeGeometries(pierGeos), pierMat);
    mergedPiers.castShadow = true;
    mergedPiers.receiveShadow = true;
    scene.add(mergedPiers);
  }

  deckGeos.forEach((g) => g.dispose());
  curbGeos.forEach((g) => g.dispose());
  dashGeos.forEach((g) => g.dispose());
  pierGeos.forEach((g) => g.dispose());

  // Dual-mode Viaduct Vehicles: Ordinary Cars/Buses <-> Hovering Maglev Hyper-Pods!
  const carColors = ['#b5281d', '#ebb83b', '#1b8a84', '#265fa3', '#faf2e1'];
  const busBodyGeo = new RoundedBoxGeometry(0.20, 0.14, 0.48, 1, 0.02);
  const carBodyGeo = new RoundedBoxGeometry(0.20, 0.11, 0.34, 1, 0.02);
  const busCabGeo = new RoundedBoxGeometry(0.16, 0.07, 0.40, 1, 0.02);
  const carCabGeo = new RoundedBoxGeometry(0.16, 0.07, 0.18, 1, 0.02);
  const maglevShellGeo = new THREE.CapsuleGeometry(0.085, 0.42, 6, 12);
  const maglevStripGeo = new RoundedBoxGeometry(0.18, 0.03, 0.52, 1, 0.01);
  const cabMat = new THREE.MeshStandardMaterial({ color: '#f8f5ec', roughness: 0.3 });
  const maglevBodyMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.16, metalness: 0.72 });

  for (let i = 0; i < 14; i++) {
    const isBus = i % 3 === 0;
    const wrapper = new THREE.Group();

    const wheeled = new THREE.Group();
    const body = new THREE.Mesh(
      isBus ? busBodyGeo : carBodyGeo,
      new THREE.MeshStandardMaterial({ color: carColors[i % carColors.length], roughness: 0.45 })
    );
    body.position.y = isBus ? 0.095 : 0.08;
    const cab = new THREE.Mesh(isBus ? busCabGeo : carCabGeo, cabMat);
    cab.position.set(0, isBus ? 0.175 : 0.15, -0.02);
    wheeled.add(body, cab);

    const maglev = new THREE.Group();
    const podShell = new THREE.Mesh(maglevShellGeo, maglevBodyMat);
    podShell.rotation.x = Math.PI / 2;
    podShell.position.y = 0.18;
    const podGlow = new THREE.Mesh(maglevStripGeo, i % 2 === 0 ? mats.cyberCyan : mats.cyberMagenta);
    podGlow.position.y = 0.15;
    maglev.add(podShell, podGlow);

    wrapper.add(wheeled, maglev);
    scene.add(wrapper);

    viaductCars.push({
      mesh: wrapper,
      wheeled,
      maglev,
      t: (i / 14) % 1,
      dir: i % 2 === 0 ? 1 : -1,
      laneOffset: i % 2 === 0 ? 0.2 : -0.2,
      speed: 0.038 + (i % 3) * 0.007
    });
  }

  function setStyleMode(style) {
    currentStyle = style;
    const isFuture = style === 'future';
    const isMinnan = style === 'minnan';

    applyMaterialStyle(mats, style);

    for (const node of styleScopedNodes) {
      node.visible = node.userData.styleOnly === style;
    }

    solidBridgeGroup.visible = !isFuture;
    futureLaserBridgeGroup.visible = isFuture;

    for (const c of viaductCars) {
      c.wheeled.visible = !isFuture;
      c.maglev.visible = isFuture;
    }

    roadMat.color.set(isFuture ? '#0f172a' : isMinnan ? '#45423d' : '#494d54');
    roadMat.metalness = isFuture ? 0.65 : 0.0;
    guardMat.color.set(isFuture ? '#06b6d4' : isMinnan ? '#a82e22' : '#e6dfd5');
    guardMat.emissive.set(isFuture ? '#00f0ff' : '#000000');
    guardMat.emissiveIntensity = isFuture ? 0.85 : 0.0;
    dashMat.color.set(isFuture ? '#00f0ff' : isMinnan ? '#ebb83b' : '#fcea8b');
    pierMat.color.set(isFuture ? '#1e293b' : isMinnan ? '#9e3426' : '#cfc4b6');

    if (renderer) {
      renderer.shadowMap.needsUpdate = true;
    }
  }

  setStyleMode('future');

  if (onLoaded) {
    queueMicrotask(() => onLoaded(islandHeights));
  }

  const _pos = new THREE.Vector3();
  const _tan = new THREE.Vector3();
  const _right = new THREE.Vector3();
  const _look = new THREE.Vector3();

  function update(dt, elapsed = 0) {
    for (const turntable of animatedProps.turntables) {
      turntable.rotation.y = Math.sin(elapsed * 0.45) * 0.85 - 0.55;
    }
    for (const halo of animatedProps.holoRings) {
      halo.rotation.y = elapsed * 0.65;
      halo.rotation.z = Math.sin(elapsed * 0.8) * 0.18;
    }

    const speedMult = currentStyle === 'future' ? 1.65 : 1.0;
    for (const c of viaductCars) {
      c.t = (c.t + dt * c.speed * speedMult * c.dir + 1) % 1;
      viaductCurve.getPointAt(c.t, _pos);
      viaductCurve.getTangentAt(c.t, _tan);
      _right.set(-_tan.z, 0, _tan.x).normalize();

      c.mesh.position.copy(_pos).addScaledVector(_right, c.laneOffset);
      c.mesh.position.y += 0.075;

      _look.copy(_tan);
      if (c.dir < 0) _look.negate();
      c.mesh.lookAt(
        _pos.x + _right.x * c.laneOffset + _look.x,
        c.mesh.position.y + _look.y,
        _pos.z + _right.z * c.laneOffset + _look.z
      );

      const edgeScale = c.t < 0.05 ? c.t / 0.05 : c.t > 0.95 ? (1 - c.t) / 0.05 : 1;
      c.mesh.scale.setScalar(Math.max(0.01, edgeScale));
    }
  }

  return {
    islandMeshes,
    islandCenters,
    adjacency,
    setStyleMode,
    update
  };
}
