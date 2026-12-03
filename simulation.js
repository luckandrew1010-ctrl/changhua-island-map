import * as THREE from 'three';
import { FLOWS, ISLANDS } from './data.js';
import { createCartoonCharacter } from './characters.js';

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

// Positioned clearly on open promenades away from buildings, ponds, and gates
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

export function createSimulation(scene, world, onLog) {
  const islandMap = new Map(ISLANDS.map((i) => [i.id, i]));
  const flowGroup = new THREE.Group();
  const courierGroup = new THREE.Group();
  scene.add(flowGroup, courierGroup);

  const flowEntries = [];
  const couriers = [];
  const idleCitizens = [];
  let activeFlowId = null;

  const _pos = new THREE.Vector3();
  const _tan = new THREE.Vector3();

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
    const tubeMat = new THREE.MeshStandardMaterial({
      color: flow.color,
      emissive: new THREE.Color(flow.color),
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.78,
      roughness: 0.4
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    flowGroup.add(tubeMesh);

    const walkCurve = buildPromenadeWalkCurve(pathIds, world.islandCenters);
    flowEntries.push({ flow, tubeMesh, tubeMat, walkCurve, arcCurve });

    spawnShopper(flow, walkCurve, idx * 0.11);
  });

  IDLE_SHOPPERS.forEach((cfg, idx) => {
    const center = world.islandCenters.get(cfg.islandId);
    if (!center) return;
    const char = createCartoonCharacter({
      hatType: cfg.hatType,
      shirtColor: cfg.shirtColor,
      hatColor: cfg.hatColor,
      scale: 0.95
    });
    char.group.position.set(
      center.x + cfg.offset[0],
      cfg.offset[1],
      center.z + cfg.offset[2]
    );
    char.group.rotation.y = cfg.rotY;
    courierGroup.add(char.group);
    idleCitizens.push({ char, phase: idx * 0.37 });
  });

  function spawnShopper(flow, walkCurve, initialProgress = 0) {
    const style = SHOPPER_STYLES[flow.id] || {};
    const char = createCartoonCharacter({
      ...style,
      cargoColor: flow.color,
      scale: 1.05
    });
    courierGroup.add(char.group);

    couriers.push({
      flow,
      walkCurve,
      char,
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
    onLog({
      time: `${hh}:${mm}:${ss}`,
      flowId: flow.id,
      role: flow.role,
      resource: flow.resource,
      fromName: islandMap.get(flow.from)?.name || flow.from,
      toName: islandMap.get(flow.to)?.name || flow.to
    });
  }

  function highlightFlow(flowId) {
    activeFlowId = flowId;
    for (const entry of flowEntries) {
      const isSelected = flowId === null || entry.flow.id === flowId;
      entry.tubeMat.opacity = isSelected ? 0.94 : 0.16;
      entry.tubeMat.emissiveIntensity = entry.flow.id === flowId ? 0.85 : 0.22;
    }
  }

  function setShowFlows(visible) {
    flowGroup.visible = visible;
  }

  function setShowCouriers(visible) {
    courierGroup.visible = visible;
  }

  emitDispatchLog(FLOWS[0]);
  emitDispatchLog(FLOWS[1]);

  function update(dt, elapsed) {
    for (const c of couriers) {
      c.progress += dt * c.speed;
      if (c.progress >= 1) {
        c.progress -= 1;
        emitDispatchLog(c.flow);
      }

      c.walkCurve.getPointAt(c.progress, _pos);
      c.walkCurve.getTangentAt(c.progress, _tan);

      c.char.group.position.copy(_pos);
      c.char.group.rotation.y = Math.atan2(_tan.x, _tan.z);

      const fade = c.progress < 0.06 ? c.progress / 0.06 : c.progress > 0.94 ? (1 - c.progress) / 0.06 : 1;
      c.char.group.scale.setScalar(Math.max(0.01, fade) * c.baseScale);
      c.char.animate(elapsed, c.phase, true);
    }

    for (const citizen of idleCitizens) {
      citizen.char.animate(elapsed, citizen.phase, false);
    }

    if (activeFlowId) {
      for (const entry of flowEntries) {
        if (entry.flow.id === activeFlowId) {
          entry.tubeMat.emissiveIntensity = 0.72 + Math.sin(elapsed * 4) * 0.22;
        }
      }
    }
  }

  return {
    setShowFlows,
    setShowCouriers,
    highlightFlow,
    update
  };
}
