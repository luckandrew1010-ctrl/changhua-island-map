import * as THREE from 'three';
import { FLOWS, ISLANDS } from './data.js';
import { createCartoonCharacter, createFlyingCar } from './characters.js';

function findShortestPath(adjacency, startId, endId) {
  const queue = [[startId]];
  const visited = new Set([startId]);
  while (queue.length > 0) {
    const path = queue.shift();
    const last = path[path.length - 1];
    if (last === endId) return path;
    for (const next of adjacency.get(last) || []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }
  return [startId, endId];
}

const SHOPPER_STYLES = {
  F1: { hatType: 'cap', shirtColor: '#db6a41', hatColor: '#2b3d54', pantsColor: '#3a4659', hairColor: '#322520' },
  F2: { hatType: 'sunhat', shirtColor: '#e07a38', hatColor: '#f3d89b', pantsColor: '#4a4340', hairColor: '#422f27' },
  F3: { hatType: 'beret', shirtColor: '#c44d3b', hatColor: '#f5ede2', pantsColor: '#3c3947', hairColor: '#362721' },
  F4: { hatType: 'glasses', shirtColor: '#4888b8', hatColor: '#d8e9f5', pantsColor: '#394252', hairColor: '#2f2420' },
  F5: { hatType: 'sunhat', shirtColor: '#d99a2b', hatColor: '#f5e1b8', pantsColor: '#4e423b', hairColor: '#51372c' },
  F6: { hatType: 'sprout', shirtColor: '#3a9ea5', hatColor: '#83c26d', pantsColor: '#5c4d3c', hairColor: '#4a352c' },
  F7: { hatType: 'sprout', shirtColor: '#4c945c', hatColor: '#90cf76', pantsColor: '#4a4340', hairColor: '#3f2e26' },
  F8: { hatType: 'glasses', shirtColor: '#569a5c', hatColor: '#f5ede2', pantsColor: '#394657', hairColor: '#2d2320' },
  F9: { hatType: 'cap', shirtColor: '#cf7438', hatColor: '#fcea8b', pantsColor: '#3f4959', hairColor: '#473329' },
  F10: { hatType: 'sailor', shirtColor: '#2996b8', hatColor: '#2996b8', pantsColor: '#2f4554', hairColor: '#423027' },
  F11: { hatType: 'baseball', shirtColor: '#3f84bd', hatColor: '#fcea8b', pantsColor: '#373b4a', hairColor: '#322520' },
  F12: { hatType: 'cap', shirtColor: '#e2683b', hatColor: '#fcea8b', pantsColor: '#3a4659', hairColor: '#2d2320' },
  F13: { hatType: 'baseball', shirtColor: '#c85a32', hatColor: '#2b3d54', pantsColor: '#373b4a', hairColor: '#2e2420' },
  F14: { hatType: 'beret', shirtColor: '#d95b5b', hatColor: '#fff5e4', pantsColor: '#3c3947', hairColor: '#362721' },
  F15: { hatType: 'sunhat', shirtColor: '#e07a38', hatColor: '#f3d89b', pantsColor: '#4a4340', hairColor: '#51372c' },
  F16: { hatType: 'beret', shirtColor: '#c95c65', hatColor: '#fcea8b', pantsColor: '#3a4659', hairColor: '#3f2e26' },
  F17: { hatType: 'sunhat', shirtColor: '#d9693f', hatColor: '#f5e1b8', pantsColor: '#4e423b', hairColor: '#473329' },
  F18: { hatType: 'glasses', shirtColor: '#9b6bc9', hatColor: '#f5ede2', pantsColor: '#373b4a', hairColor: '#322520' },
  F19: { hatType: 'cap', shirtColor: '#e07a38', hatColor: '#db6a41', pantsColor: '#394657', hairColor: '#2d2320' }
};

const IDLE_SHOPPERS = [
  { islandId: 'bagua_buddha', offset: [0.58, 0.30, 0.92], rotY: -0.25, hatType: 'sunhat', shirtColor: '#d99a2b', hatColor: '#f5e1b8' },
  { islandId: 'roundhouse', offset: [-0.42, 0.30, 0.96], rotY: 0.3, hatType: 'cap', shirtColor: '#db6a41', hatColor: '#2b3d54' },
  { islandId: 'confucius_temple', offset: [0.54, 0.30, 0.94], rotY: -0.2, hatType: 'beret', shirtColor: '#c44d3b', hatColor: '#f5ede2' },
  { islandId: 'art_museum', offset: [-0.36, 0.30, 0.96], rotY: 0.2, hatType: 'glasses', shirtColor: '#4888b8', hatColor: '#d8e9f5' },
  { islandId: 'skywalk', offset: [-0.22, 0.30, 1.02], rotY: 0.15, hatType: 'sprout', shirtColor: '#3a9ea5', hatColor: '#90cf76' },
  { islandId: 'nanyao_temple', offset: [0.46, 0.30, 0.96], rotY: -0.2, hatType: 'sunhat', shirtColor: '#d9693f', hatColor: '#f3d89b' },
  { islandId: 'yuanqing_temple', offset: [0.22, 0.30, 0.98], rotY: 0.18, hatType: 'beret', shirtColor: '#e07a38', hatColor: '#fcea8b' },
  { islandId: 'kaihua_temple', offset: [0.18, 0.30, 0.98], rotY: -0.15, hatType: 'sunhat', shirtColor: '#b95846', hatColor: '#f5e1b8' },
  { islandId: 'jingcheng_market', offset: [0.0, 0.30, 1.18], rotY: 0.12, hatType: 'cap', shirtColor: '#e2683b', hatColor: '#fcea8b' },
  { islandId: 'xiaoxi_bawan', offset: [-0.18, 0.30, 0.96], rotY: 0.25, hatType: 'baseball', shirtColor: '#db6a41', hatColor: '#fcea8b' },
  { islandId: 'yongle_market', offset: [0.0, 0.30, 0.98], rotY: -0.1, hatType: 'beret', shirtColor: '#d95b5b', hatColor: '#fcea8b' },
  { islandId: 'sanmin_market', offset: [0.0, 0.30, 1.02], rotY: 0.2, hatType: 'sunhat', shirtColor: '#cf7438', hatColor: '#f3d89b' },
  { islandId: 'kongrou_street', offset: [-0.24, 0.30, 0.98], rotY: 0.22, hatType: 'cap', shirtColor: '#c85a32', hatColor: '#2b3d54' },
  { islandId: 'changhua_station', offset: [0.08, 0.30, 1.02], rotY: -0.15, hatType: 'sailor', shirtColor: '#db6a41', hatColor: '#4888b8' },
  { islandId: 'chungyo_changhua', offset: [-0.34, 0.30, 0.96], rotY: 0.2, hatType: 'beret', shirtColor: '#c95c65', hatColor: '#fcea8b' },
  { islandId: 'carrefour_jinma', offset: [0.22, 0.30, 1.04], rotY: -0.2, hatType: 'baseball', shirtColor: '#3f84bd', hatColor: '#fcea8b' },
  { islandId: 'xiaoyang_plaza', offset: [-0.08, 0.30, 0.98], rotY: 0.15, hatType: 'glasses', shirtColor: '#4e8c6f', hatColor: '#f5ede2' },
  { islandId: 'formosa_yohas', offset: [-0.18, 0.30, 0.96], rotY: 0.25, hatType: 'sailor', shirtColor: '#2996b8', hatColor: '#2996b8' },
  { islandId: 'ncue_jinde', offset: [-0.36, 0.30, 0.98], rotY: 0.18, hatType: 'sprout', shirtColor: '#569a5c', hatColor: '#83c26d' },
  { islandId: 'ncue_baoshan', offset: [-0.18, 0.30, 0.98], rotY: -0.18, hatType: 'glasses', shirtColor: '#4c945c', hatColor: '#d8e9f5' },
  { islandId: 'ctu_dapu', offset: [-0.28, 0.30, 1.08], rotY: 0.2, hatType: 'cap', shirtColor: '#e07a38', hatColor: '#fcea8b' },
  { islandId: 'cch_medical', offset: [-0.28, 0.30, 0.98], rotY: 0.15, hatType: 'glasses', shirtColor: '#3a9ea5', hatColor: '#d8e9f5' },
  { islandId: 'chs_cluster', offset: [0.06, 0.30, 0.98], rotY: -0.2, hatType: 'glasses', shirtColor: '#9b6bc9', hatColor: '#f5ede2' }
];

function buildPromenadeWalkCurve(pathIds, islandCenters) {
  const pts = [];
  for (let i = 0; i < pathIds.length - 1; i++) {
    const posA = islandCenters.get(pathIds[i]);
    const posB = islandCenters.get(pathIds[i + 1]);
    const dir = posB.clone().sub(posA).normalize();
    const mid = posA.clone().add(posB).multiplyScalar(0.5);

    if (i === 0) {
      const startPt = posA.clone().addScaledVector(dir, 1.18);
      startPt.y = 0.30;
      pts.push(startPt);
    } else {
      const prevA = islandCenters.get(pathIds[i - 1]);
      const inDir = posA.clone().sub(prevA).normalize();
      let detourDir = dir.clone().sub(inDir);
      if (detourDir.lengthSq() < 0.08) {
        detourDir.set(-dir.z, 0, dir.x);
      } else {
        detourDir.normalize();
      }
      const detourPt = posA.clone().addScaledVector(detourDir, 1.48);
      detourPt.y = 0.30;
      pts.push(detourPt);
    }

    const entryPt = posA.clone().addScaledVector(dir, 1.62);
    entryPt.y = 0.285;
    const bridgePt = mid.clone();
    bridgePt.y = 0.255;
    const exitPt = posB.clone().addScaledVector(dir, -1.62);
    exitPt.y = 0.285;
    pts.push(entryPt, bridgePt, exitPt);

    if (i === pathIds.length - 2) {
      const endPt = posB.clone().addScaledVector(dir, -1.18);
      endPt.y = 0.30;
      pts.push(endPt);
    }
  }
  return new THREE.CatmullRomCurve3(pts);
}

// High-altitude 3D Sky-Lane Flight Curve for Flying Cars in Future Mode!
function buildSkyFlightCurve(pathIds, islandCenters, laneIdx) {
  const pts = [];
  const cruiseH = 1.62 + (laneIdx % 4) * 0.28;
  const sideShift = ((laneIdx % 3) - 1) * 0.32;

  for (let i = 0; i < pathIds.length; i++) {
    const c = islandCenters.get(pathIds[i]).clone();
    if (i === 0) {
      const next = islandCenters.get(pathIds[1]);
      const dir = next.clone().sub(c).normalize();
      const perp = new THREE.Vector3(-dir.z, 0, dir.x);
      const liftOff = c.clone().addScaledVector(dir, 0.92).addScaledVector(perp, sideShift);
      liftOff.y = 0.85;
      pts.push(liftOff);

      const climb = c.clone().addScaledVector(dir, 1.85).addScaledVector(perp, sideShift * 1.4);
      climb.y = cruiseH;
      pts.push(climb);
    } else if (i === pathIds.length - 1) {
      const prev = islandCenters.get(pathIds[i - 1]);
      const dir = c.clone().sub(prev).normalize();
      const perp = new THREE.Vector3(-dir.z, 0, dir.x);
      const approach = c.clone().addScaledVector(dir, -1.85).addScaledVector(perp, sideShift * 1.4);
      approach.y = cruiseH;
      pts.push(approach);

      const touchDown = c.clone().addScaledVector(dir, -0.92).addScaledVector(perp, sideShift);
      touchDown.y = 0.85;
      pts.push(touchDown);
    } else {
      const prev = islandCenters.get(pathIds[i - 1]);
      const dir = c.clone().sub(prev).normalize();
      const perp = new THREE.Vector3(-dir.z, 0, dir.x);
      const flyOver = c.clone().addScaledVector(perp, 0.65 + sideShift);
      flyOver.y = cruiseH + 0.25;
      pts.push(flyOver);
    }
  }
  return new THREE.CatmullRomCurve3(pts);
}

const NEON_ACCENTS = ['#00f0ff', '#ff2ea6', '#8b5cf6', '#38bdf8', '#facc15', '#34d399'];

export function createSimulation(scene, world, onLog) {
  const islandMap = new Map(ISLANDS.map((i) => [i.id, i]));
  const flowGroup = new THREE.Group();
  const walkerGroup = new THREE.Group();
  const aeroCarGroup = new THREE.Group();
  scene.add(flowGroup, walkerGroup, aeroCarGroup);

  let currentStyle = 'future';
  walkerGroup.visible = false;
  aeroCarGroup.visible = true;

  const flowEntries = [];
  const couriers = [];
  const idleCitizens = [];
  let activeFlowId = null;

  const _pos = new THREE.Vector3();
  const _tan = new THREE.Vector3();
  const _tanAhead = new THREE.Vector3();

  FLOWS.forEach((flow, idx) => {
    const pathIds = findShortestPath(world.adjacency, flow.from, flow.to);
    const waypoints = pathIds.map((id) => {
      const c = world.islandCenters.get(id).clone();
      c.y = 0.30;
      return c;
    });

    const arcPoints = [];
    for (let i = 0; i < waypoints.length; i++) {
      const pt = waypoints[i].clone();
      pt.y += i > 0 && i < waypoints.length - 1 ? 1.05 : 0.42;
      arcPoints.push(pt);
    }
    if (arcPoints.length === 2) {
      const mid = arcPoints[0].clone().add(arcPoints[1]).multiplyScalar(0.5);
      mid.y += 0.95 + (idx % 3) * 0.18;
      arcPoints.splice(1, 0, mid);
    }

    const arcCurve = new THREE.CatmullRomCurve3(arcPoints);
    const tubeGeo = new THREE.TubeGeometry(arcCurve, 36, 0.042, 8, false);
    const neonCol = NEON_ACCENTS[idx % NEON_ACCENTS.length];
    const tubeMat = new THREE.MeshStandardMaterial({
      color: neonCol,
      emissive: new THREE.Color(neonCol),
      emissiveIntensity: 0.95,
      transparent: true,
      opacity: 0.72,
      roughness: 0.25
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    flowGroup.add(tubeMesh);

    const walkCurve = buildPromenadeWalkCurve(pathIds, world.islandCenters);
    const skyCurve = buildSkyFlightCurve(pathIds, world.islandCenters, idx);
    flowEntries.push({ flow, tubeMesh, tubeMat, walkCurve, skyCurve, neonCol });

    spawnCourierPair(flow, walkCurve, skyCurve, idx * 0.11, neonCol);
  });

  IDLE_SHOPPERS.forEach((cfg, idx) => {
    const center = world.islandCenters.get(cfg.islandId);
    if (!center) return;

    const walker = createCartoonCharacter({
      hatType: cfg.hatType,
      shirtColor: cfg.shirtColor,
      hatColor: cfg.hatColor,
      scale: 0.95
    });
    walker.group.position.set(center.x + cfg.offset[0], cfg.offset[1], center.z + cfg.offset[2]);
    walker.group.rotation.y = cfg.rotY;
    walkerGroup.add(walker.group);

    // Parked Hovering Aero-Pod with seated cyber-visor citizen for Future Mode!
    const hoverPod = createFlyingCar({
      accentColor: NEON_ACCENTS[idx % NEON_ACCENTS.length],
      shirtColor: cfg.shirtColor,
      isCompactPod: true,
      scale: 0.88
    });
    hoverPod.group.position.set(center.x + cfg.offset[0], cfg.offset[1], center.z + cfg.offset[2]);
    hoverPod.group.rotation.y = cfg.rotY;
    aeroCarGroup.add(hoverPod.group);

    idleCitizens.push({ walker, hoverPod, phase: idx * 0.37 });
  });

  function spawnCourierPair(flow, walkCurve, skyCurve, initialProgress, neonCol) {
    const style = SHOPPER_STYLES[flow.id] || {};
    const walker = createCartoonCharacter({
      ...style,
      cargoColor: flow.color,
      scale: 1.05
    });
    walkerGroup.add(walker.group);

    const aeroCar = createFlyingCar({
      accentColor: neonCol,
      shirtColor: style.shirtColor || '#00f0ff',
      hairColor: style.hairColor || '#2d2320',
      cargoColor: neonCol,
      isCompactPod: false,
      scale: 1.02
    });
    aeroCarGroup.add(aeroCar.group);

    couriers.push({
      flow,
      walkCurve,
      skyCurve,
      walker,
      aeroCar,
      baseScale: 1.05,
      progress: initialProgress % 1,
      phase: initialProgress,
      speed: 0.11 + Math.random() * 0.04
    });
  }

  function emitDispatchLog(flow) {
    if (!onLog) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    const isFuture = currentStyle === 'future';
    onLog({
      time: `${hh}:${mm}:${ss}`,
      flowId: flow.id,
      role: isFuture ? `${flow.role}（飛天車）` : flow.role,
      resource: flow.resource,
      fromName: islandMap.get(flow.from)?.name || flow.from,
      toName: islandMap.get(flow.to)?.name || flow.to
    });
  }

  function applyArcAppearance() {
    const isFuture = currentStyle === 'future';
    for (const entry of flowEntries) {
      const col = isFuture ? entry.neonCol : entry.flow.color;
      entry.tubeMat.color.set(col);
      entry.tubeMat.emissive.set(col);
      const isSelected = activeFlowId === null || entry.flow.id === activeFlowId;
      entry.tubeMat.opacity = isSelected ? (isFuture ? 0.76 : 0.94) : 0.16;
      entry.tubeMat.emissiveIntensity =
        entry.flow.id === activeFlowId ? (isFuture ? 1.65 : 0.85) : isFuture ? 0.92 : 0.22;
    }
  }

  function highlightFlow(flowId) {
    activeFlowId = flowId;
    applyArcAppearance();
  }

  let couriersVisible = true;
  function syncGroupVisibility() {
    const isFuture = currentStyle === 'future';
    walkerGroup.visible = couriersVisible && !isFuture;
    aeroCarGroup.visible = couriersVisible && isFuture;
  }

  function setStyleMode(style) {
    currentStyle = style;
    syncGroupVisibility();
    applyArcAppearance();
  }

  function setShowFlows(visible) {
    flowGroup.visible = visible;
  }

  function setShowCouriers(visible) {
    couriersVisible = visible;
    syncGroupVisibility();
  }

  emitDispatchLog(FLOWS[0]);
  emitDispatchLog(FLOWS[1]);

  function update(dt, elapsed) {
    const isFuture = currentStyle === 'future';

    for (const c of couriers) {
      const mult = isFuture ? 1.42 : 1.0;
      c.progress += dt * c.speed * mult;
      if (c.progress >= 1) {
        c.progress -= 1;
        emitDispatchLog(c.flow);
      }

      const fade = c.progress < 0.06 ? c.progress / 0.06 : c.progress > 0.94 ? (1 - c.progress) / 0.06 : 1;

      if (isFuture) {
        c.skyCurve.getPointAt(c.progress, _pos);
        c.skyCurve.getTangentAt(c.progress, _tan);
        const aheadT = Math.min(0.999, c.progress + 0.04);
        c.skyCurve.getTangentAt(aheadT, _tanAhead);

        c.aeroCar.group.position.copy(_pos);
        c.aeroCar.group.rotation.y = Math.atan2(_tan.x, _tan.z);

        // Compute dynamic banking roll & climb/dive pitch!
        const crossY = _tan.x * _tanAhead.z - _tan.z * _tanAhead.x;
        const bank = THREE.MathUtils.clamp(crossY * 2.8, -0.45, 0.45);
        const pitch = THREE.MathUtils.clamp(-_tan.y * 0.65, -0.35, 0.35);

        c.aeroCar.group.scale.setScalar(Math.max(0.01, fade) * 1.02);
        c.aeroCar.animate(elapsed, c.phase, true, bank, pitch);
      } else {
        c.walkCurve.getPointAt(c.progress, _pos);
        c.walkCurve.getTangentAt(c.progress, _tan);

        c.walker.group.position.copy(_pos);
        c.walker.group.rotation.y = Math.atan2(_tan.x, _tan.z);
        c.walker.group.scale.setScalar(Math.max(0.01, fade) * c.baseScale);
        c.walker.animate(elapsed, c.phase, true);
      }
    }

    for (const citizen of idleCitizens) {
      if (isFuture) {
        citizen.hoverPod.animate(elapsed, citizen.phase, false);
      } else {
        citizen.walker.animate(elapsed, citizen.phase, false);
      }
    }

    if (activeFlowId) {
      for (const entry of flowEntries) {
        if (entry.flow.id === activeFlowId) {
          const baseGlow = isFuture ? 1.45 : 0.72;
          entry.tubeMat.emissiveIntensity = baseGlow + Math.sin(elapsed * 4) * 0.28;
        }
      }
    }
  }

  return {
    setShowFlows,
    setShowCouriers,
    setStyleMode,
    highlightFlow,
    update
  };
}
