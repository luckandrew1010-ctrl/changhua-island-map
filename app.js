import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { FLOWS, ISLANDS } from './data.js?v=5';
import { createEnvironment } from './environment.js?v=5';
import { axialToWorld, createWorld } from './world.js?v=5';
import { createSimulation } from './simulation.js?v=6';
import { createAudioController } from './audio.js?v=5';
import { createResidents, moodColor, moodText, NEED_KEYS, NEED_LABELS } from './citizens.js?v=6';

const stageEl = document.getElementById('stage');
const canvasEl = document.getElementById('webgl-canvas');
const labelsEl = document.getElementById('labels');
const loadingOverlayEl = document.getElementById('loading-overlay');
const loadingTextEl = document.getElementById('loading-text');

const renderer = new THREE.WebGLRenderer({
  canvas: canvasEl,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;

const labelRenderer = new CSS2DRenderer();
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.inset = '0';
labelRenderer.domElement.style.pointerEvents = 'none';
labelsEl.appendChild(labelRenderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.2, 320);
const OVERVIEW_DIR = new THREE.Vector3(0.02, 0.66, 0.75).normalize();
const OVERVIEW_TARGET = new THREE.Vector3(1.5, 0.2, 0.15);
function getOverviewPos() {
  const dist = Math.min(72, Math.max(33, 43.0 / Math.max(0.55, camera.aspect)));
  return OVERVIEW_TARGET.clone().addScaledVector(OVERVIEW_DIR, dist);
}
const AERIAL_CAM = {
  pos: new THREE.Vector3(1.5, 39.5, 4.2),
  target: new THREE.Vector3(1.5, 0.1, 0.1)
};

const controls = new OrbitControls(camera, canvasEl);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.46;
controls.minDistance = 4.2;
controls.maxDistance = 88;
controls.target.copy(OVERVIEW_TARGET);

function resize() {
  const rect = stageEl.getBoundingClientRect();
  const w = Math.max(1, Math.floor(rect.width));
  const h = Math.max(1, Math.floor(rect.height));
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  labelRenderer.setSize(w, h);
}
window.addEventListener('resize', resize);
resize();
camera.position.copy(getOverviewPos());

// Floating CSS2D Landmark Labels (heights dynamically adjusted above tallest landmark mesh)
const labelObjects = new Map();
ISLANDS.forEach((island) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'island-label';
  btn.innerHTML = `<span class="island-label-num">${island.num}</span><span>${island.name}</span>`;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    selectIsland(island.id);
  });

  const labelObj = new CSS2DObject(btn);
  const center = axialToWorld(island.q, island.r);
  labelObj.position.set(center.x, 1.85, center.z);
  scene.add(labelObj);
  labelObjects.set(island.id, { btn, obj: labelObj });
});

const env = createEnvironment(scene, renderer);
const world = createWorld(scene, env, renderer, {
  onLoaded(islandHeights) {
    for (const [id, maxY] of islandHeights.entries()) {
      const lbl = labelObjects.get(id);
      if (lbl) {
        lbl.obj.position.y = Math.max(1.55, maxY + 0.36);
      }
    }
    loadingOverlayEl.classList.add('hidden');
  },
  onError() {
    loadingTextEl.textContent = '3D 場景載入失敗，請確認本機伺服器或網路連線';
    const spinner = loadingOverlayEl.querySelector('.loading-spinner');
    if (spinner) spinner.style.display = 'none';
  }
});

const logListEl = document.getElementById('log-list');
const logBuffer = [];
let showLabels = true;
let showLog = false;

const sim = createSimulation(scene, world, appendCityLog);
const audio = createAudioController();
let dailyRevenue = 0;
const residents = createResidents(scene, world, {
  onSpend(amount) {
    dailyRevenue += amount;
  },
  onEvent(evt) {
    handleCityEvent(evt);
  },
  onSelect(c) {
    selectCitizen(c);
  }
});
let currentNarration = null;
renderer.shadowMap.needsUpdate = true;

let camGoalPos = null;
let camGoalTarget = null;

function flyCameraTo(pos, target) {
  camGoalPos = pos.clone();
  camGoalTarget = target.clone();
}

let activeTab = 'islands';
let activeCategory = 'all';
let selectedIslandId = null;
let selectedFlowId = null;
let isPaused = false;
let isAerial = false;

const searchInput = document.getElementById('search-input');
const sidebarListEl = document.getElementById('sidebar-list');
const countIslandsEl = document.getElementById('count-islands');
const countFlowsEl = document.getElementById('count-flows');
const detailCardEl = document.getElementById('detail-card');
const detailTransitEl = document.getElementById('detail-transit');
const cityLogEl = document.getElementById('city-log');
const btnAerial = document.getElementById('btn-aerial');
const btnLog = document.getElementById('btn-log');
const btnLabels = document.getElementById('btn-labels');
const btnCouriers = document.getElementById('btn-couriers');
const btnFlows = document.getElementById('btn-flows');
const btnPause = document.getElementById('btn-pause');
const btnBgm = document.getElementById('btn-bgm');
const btnVoice = document.getElementById('btn-voice');
const btnSpeakNow = document.getElementById('btn-speak-now');
const voiceStatusText = document.getElementById('voice-status-text');

const CATEGORY_PREFIX = {
  古蹟景點: 'HERITAGE',
  夜市美食: 'FOOD & MARKET',
  百貨商圈: 'SHOPPING',
  校園醫療: 'CAMPUS & MED'
};

function updateVoiceUI(state) {
  if (!btnSpeakNow || !voiceStatusText) return;
  const active = state === 'playing' || state === 'loading';
  btnSpeakNow.classList.toggle('playing', active);
  if (state === 'loading') {
    btnSpeakNow.textContent = '⏳ 生成語音中…';
    voiceStatusText.textContent = 'AI 語音導覽準備中';
  } else if (state === 'playing') {
    btnSpeakNow.textContent = '⏹ 停止導覽';
    voiceStatusText.textContent = '正在語音導覽介紹中';
  } else if (state === 'error') {
    btnSpeakNow.textContent = '🔊 重新播放';
    voiceStatusText.textContent = '語音服務暫時無法使用';
  } else {
    btnSpeakNow.textContent = '🔊 播放語音導覽';
    voiceStatusText.textContent = audio.isVoiceEnabled()
      ? '點擊地標自動語音介紹'
      : '自動語音已關閉（可手動播放）';
  }
}

function buildIslandNarration(isl) {
  const highlights = isl.items.map((it) => `${it.title}，${it.desc}`).join(' ');
  return `歡迎來到位於彰化市${isl.district}的${isl.name}。${isl.summary} 特色亮點包含：${highlights} 交通方式：${isl.transit}。`;
}

function buildFlowNarration(flow, fromIsl, toIsl) {
  return `${flow.id}，${flow.title}。這條動線從${fromIsl.name}出發，前往${toIsl.name}。${flow.description}`;
}

controls.addEventListener('start', () => {
  camGoalPos = null;
  camGoalTarget = null;
  if (isAerial) {
    isAerial = false;
    btnAerial.classList.remove('active');
  }
});

const islandMap = new Map(ISLANDS.map((i) => [i.id, i]));
const flowMap = new Map(FLOWS.map((f) => [f.id, f]));

function renderLogList() {
  if (!showLog) return;
  logListEl.innerHTML = logBuffer
    .map(
      (entry) => `
      <li class="log-entry">
        <span class="log-time">${entry.time}</span>
        <span class="log-badge">${entry.flowId}</span>
        ${entry.text ? `<span>${entry.text}</span>` : `<span>${entry.role} 帶著「${entry.resource}」：${entry.fromName} → ${entry.toName}</span>`}
      </li>
    `
    )
    .join('');
}

function appendCityLog(entry) {
  logBuffer.unshift(entry);
  if (logBuffer.length > 25) {
    logBuffer.length = 25;
  }
  if (showLog) {
    renderLogList();
  }
}

function setActiveTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.tab-btn').forEach((b) => {
    const active = b.dataset.tab === activeTab;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', String(active));
  });
}

function renderSidebar() {
  const q = searchInput.value.trim().toLowerCase();

  const filteredIslands = ISLANDS.filter((isl) => {
    if (activeCategory !== 'all' && isl.category !== activeCategory) return false;
    if (!q) return true;
    return (
      isl.name.toLowerCase().includes(q) ||
      isl.subtitle.toLowerCase().includes(q) ||
      isl.district.toLowerCase().includes(q) ||
      (isl.category || '').toLowerCase().includes(q) ||
      isl.summary.toLowerCase().includes(q) ||
      isl.transit.toLowerCase().includes(q) ||
      isl.items.some(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          it.tag.toLowerCase().includes(q) ||
          it.desc.toLowerCase().includes(q)
      )
    );
  });

  const filteredFlows = FLOWS.filter((f) => {
    if (!q) return true;
    const fromName = islandMap.get(f.from)?.name || '';
    const toName = islandMap.get(f.to)?.name || '';
    return (
      f.id.toLowerCase().includes(q) ||
      f.title.toLowerCase().includes(q) ||
      f.role.toLowerCase().includes(q) ||
      f.resource.toLowerCase().includes(q) ||
      f.description.toLowerCase().includes(q) ||
      fromName.toLowerCase().includes(q) ||
      toName.toLowerCase().includes(q)
    );
  });

  countIslandsEl.textContent = String(filteredIslands.length);
  countFlowsEl.textContent = String(filteredFlows.length);
  sidebarListEl.innerHTML = '';

  if (activeTab === 'islands') {
    if (filteredIslands.length === 0) {
      sidebarListEl.innerHTML = '<div class="empty-state">找不到符合的彰化市地標或美食</div>';
      return;
    }

    filteredIslands.forEach((isl) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `list-row${selectedIslandId === isl.id ? ' active' : ''}`;
      btn.innerHTML = `
        <div class="row-main">
          <span class="row-num">${isl.num}</span>
          <div>
            <div class="row-title">${isl.name}</div>
            <div class="row-sub">${isl.district}</div>
          </div>
        </div>
        <span class="row-meta">${isl.items.length} 項 ↗</span>
      `;
      btn.addEventListener('click', () => selectIsland(isl.id));
      sidebarListEl.appendChild(btn);
    });
  } else {
    if (filteredFlows.length === 0) {
      sidebarListEl.innerHTML = '<div class="empty-state">找不到符合的彰化生活動線</div>';
      return;
    }

    filteredFlows.forEach((f) => {
      const fromName = islandMap.get(f.from)?.name || f.from;
      const toName = islandMap.get(f.to)?.name || f.to;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `list-row${selectedFlowId === f.id ? ' active' : ''}`;
      btn.innerHTML = `
        <div class="row-main">
          <span class="row-num">${f.id}</span>
          <div>
            <div class="row-title">${f.title}</div>
            <div class="row-sub">${fromName} → ${toName}</div>
          </div>
        </div>
        <span class="row-meta">${f.resource}</span>
      `;
      btn.addEventListener('click', () => selectFlow(f.id));
      sidebarListEl.appendChild(btn);
    });
  }
}

function updateLabelHighlight() {
  for (const [id, entry] of labelObjects.entries()) {
    entry.btn.classList.toggle('active', id === selectedIslandId);
  }
}

function openDetailDrawer() {
  detailCardEl.classList.remove('hidden');
  detailCardEl.inert = false;
}

function closeDetailDrawer() {
  selectedIslandId = null;
  selectedFlowId = null;
  currentNarration = null;
  audio.stopSpeech();
  sim.highlightFlow(null);
  detailCardEl.classList.add('hidden');
  detailCardEl.inert = true;
  updateLabelHighlight();
  renderSidebar();
}

function selectIsland(id) {
  const isl = islandMap.get(id);
  if (!isl) return;
  closeCitizenCard();
  selectedIslandId = id;
  selectedFlowId = null;
  isAerial = false;
  btnAerial.classList.remove('active');
  sim.highlightFlow(null);
  setActiveTab('islands');

  const center = axialToWorld(isl.q, isl.r);
  flyCameraTo(
    new THREE.Vector3(center.x + 3.4, 4.4, center.z + 4.8),
    new THREE.Vector3(center.x, 0.4, center.z)
  );

  const prefix = CATEGORY_PREFIX[isl.category] || 'SPOT';
  document.getElementById('detail-eyebrow').textContent = `${prefix} ${isl.num} · ${isl.district}`;
  document.getElementById('detail-title').textContent = isl.name;
  document.getElementById('detail-subtitle').textContent = isl.subtitle;
  document.getElementById('detail-summary').textContent = isl.summary;
  detailTransitEl.textContent = `🚆 交通動線：${isl.transit}`;
  detailTransitEl.style.display = 'block';
  document.getElementById('detail-items-label').textContent = '必訪亮點與在地特色';
  document.getElementById('detail-links-label').textContent = '串聯散步與美食動線';

  const itemsEl = document.getElementById('detail-items');
  itemsEl.innerHTML = isl.items
    .map(
      (it) => `
      <li class="detail-item">
        <div class="detail-item-head">
          <span>${it.title}</span>
          <span class="detail-item-tag">${it.tag}</span>
        </div>
        <div class="detail-item-desc">${it.desc}</div>
      </li>
    `
    )
    .join('');

  const relatedFlows = FLOWS.filter((f) => f.from === id || f.to === id);
  const chipsEl = document.getElementById('detail-chips');
  chipsEl.innerHTML = '';
  relatedFlows.forEach((f) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'flow-chip';
    chip.innerHTML = `<span class="chip-dot" style="background:${f.color}"></span><span>${f.id} ${f.title}</span>`;
    chip.addEventListener('click', () => selectFlow(f.id));
    chipsEl.appendChild(chip);
  });

  openDetailDrawer();
  updateLabelHighlight();
  renderSidebar();

  currentNarration = { id: `island_${isl.id}`, text: buildIslandNarration(isl) };
  if (audio.isVoiceEnabled()) {
    audio.speak(currentNarration.id, currentNarration.text, updateVoiceUI);
  } else {
    updateVoiceUI('idle');
  }
}

function selectFlow(flowId) {
  const flow = flowMap.get(flowId);
  if (!flow) return;
  closeCitizenCard();
  selectedFlowId = flowId;
  selectedIslandId = null;
  isAerial = false;
  btnAerial.classList.remove('active');
  sim.highlightFlow(flowId);
  setActiveTab('flows');

  const fromIsl = islandMap.get(flow.from);
  const toIsl = islandMap.get(flow.to);
  const pA = axialToWorld(fromIsl.q, fromIsl.r);
  const pB = axialToWorld(toIsl.q, toIsl.r);
  const mid = pA.clone().add(pB).multiplyScalar(0.5);

  flyCameraTo(
    new THREE.Vector3(mid.x + 5.2, 7.2, mid.z + 6.8),
    new THREE.Vector3(mid.x, 0.4, mid.z)
  );

  document.getElementById('detail-eyebrow').textContent = `ROUTE ${flow.id}`;
  document.getElementById('detail-title').textContent = flow.title;
  document.getElementById('detail-subtitle').textContent = `${fromIsl.name} → ${toIsl.name}`;
  document.getElementById('detail-summary').textContent = flow.description;
  detailTransitEl.style.display = 'none';
  document.getElementById('detail-items-label').textContent = '動線旅人與在地伴手禮';

  document.getElementById('detail-items').innerHTML = `
    <li class="detail-item">
      <div class="detail-item-head">
        <span>代表旅人：${flow.role}</span>
        <span class="detail-item-tag">${flow.resource}</span>
      </div>
      <div class="detail-item-desc">從「${fromIsl.name}」沿彰化市跨橋動線前往「${toIsl.name}」。</div>
    </li>
  `;

  document.getElementById('detail-links-label').textContent = '前往連結浮島';
  const chipsEl = document.getElementById('detail-chips');
  chipsEl.innerHTML = '';
  [fromIsl, toIsl].forEach((isl) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'flow-chip';
    chip.innerHTML = `<span class="chip-dot" style="background:${isl.accentColor}"></span><span>${isl.num} ${isl.name}</span>`;
    chip.addEventListener('click', () => selectIsland(isl.id));
    chipsEl.appendChild(chip);
  });

  openDetailDrawer();
  updateLabelHighlight();
  renderSidebar();

  currentNarration = { id: `flow_${flow.id}`, text: buildFlowNarration(flow, fromIsl, toIsl) };
  if (audio.isVoiceEnabled()) {
    audio.speak(currentNarration.id, currentNarration.text, updateVoiceUI);
  } else {
    updateVoiceUI('idle');
  }
}

function resetOverview() {
  closeCitizenCard();
  isAerial = false;
  btnAerial.classList.remove('active');
  closeDetailDrawer();
  flyCameraTo(getOverviewPos(), OVERVIEW_TARGET);
}

document.querySelectorAll('[data-style-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.styleMode;
    document.querySelectorAll('[data-style-mode]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.body.dataset.style = mode;

    const wordmarkEl = document.getElementById('brand-wordmark');
    const titleEl = document.getElementById('brand-title');
    const subEl = document.getElementById('brand-sub');
    const couriersIconEl = document.getElementById('couriers-icon');
    const couriersLabelEl = document.getElementById('couriers-label');
    const logEyebrowEl = document.querySelector('.log-eyebrow');
    const logTitleEl = document.querySelector('.log-title');

    if (mode === 'future') {
      wordmarkEl.innerHTML = 'NEO-CH<br />2088.';
      titleEl.textContent = '半線星城 × 反重力飛天車網';
      subEl.textContent = 'CYBER SKYPORT & AERO-POD 3D';
      if (couriersIconEl) couriersIconEl.textContent = '🛸';
      if (couriersLabelEl) couriersLabelEl.textContent = '飛天車';
      if (logEyebrowEl) logEyebrowEl.textContent = 'AERO LOG';
      if (logTitleEl) logTitleEl.textContent = '半線飛天車航管日誌';
    } else if (mode === 'minnan') {
      wordmarkEl.innerHTML = '半線<br />古藝島';
      titleEl.textContent = '彰化古蹟 × 閩潮工藝浮島';
      subEl.textContent = 'MINNAN & CHAOSHAN CRAFT 3D';
      if (couriersIconEl) couriersIconEl.textContent = '🛍️';
      if (couriersLabelEl) couriersLabelEl.textContent = '漫遊';
      if (logEyebrowEl) logEyebrowEl.textContent = 'CITY LOG';
      if (logTitleEl) logTitleEl.textContent = '半線漫遊動態日誌';
    } else {
      wordmarkEl.innerHTML = 'CHANGHUA<br />ISLANDS.';
      titleEl.textContent = '彰化市古蹟 × 夜市商圈';
      subEl.textContent = 'HERITAGE & NIGHT MARKET 3D';
      if (couriersIconEl) couriersIconEl.textContent = '🛍️';
      if (couriersLabelEl) couriersLabelEl.textContent = '漫遊';
      if (logEyebrowEl) logEyebrowEl.textContent = 'CITY LOG';
      if (logTitleEl) logTitleEl.textContent = '半線漫遊動態日誌';
    }

    env.setStyleMode(mode);
    world.setStyleMode(mode);
    sim.setStyleMode(mode);
    residents.setStyleMode(mode);
  });
});

document.querySelectorAll('[data-time]').forEach((btn) => {
  btn.addEventListener('click', () => {
    setClockToPreset(btn.dataset.time);
  });
});

btnLabels.addEventListener('click', () => {
  showLabels = btnLabels.classList.toggle('active');
  labelsEl.style.display = showLabels ? 'block' : 'none';
});

btnCouriers.addEventListener('click', () => {
  const on = btnCouriers.classList.toggle('active');
  sim.setShowCouriers(on);
  residents.setVisible(on);
  if (!on) closeCitizenCard();
});

btnFlows.addEventListener('click', () => {
  const on = btnFlows.classList.toggle('active');
  sim.setShowFlows(on);
});

btnPause.addEventListener('click', () => {
  isPaused = btnPause.classList.toggle('active');
  btnPause.innerHTML = isPaused
    ? '<span class="icon">▶</span><span>繼續</span>'
    : '<span class="icon">⏸</span><span>暫停</span>';
});

btnAerial.addEventListener('click', () => {
  isAerial = btnAerial.classList.toggle('active');
  if (isAerial) {
    flyCameraTo(AERIAL_CAM.pos, AERIAL_CAM.target);
  } else {
    flyCameraTo(getOverviewPos(), OVERVIEW_TARGET);
  }
});

function setLogVisibility(visible) {
  showLog = visible;
  btnLog.classList.toggle('active', visible);
  cityLogEl.classList.toggle('hidden', !visible);
  cityLogEl.inert = !visible;
  if (visible) {
    renderLogList();
  }
}

btnLog.addEventListener('click', () => setLogVisibility(!showLog));

btnBgm.addEventListener('click', async () => {
  const on = await audio.toggleBgm();
  btnBgm.classList.toggle('active', on);
});

btnVoice.addEventListener('click', () => {
  const next = !audio.isVoiceEnabled();
  audio.setVoiceEnabled(next);
  btnVoice.classList.toggle('active', next);
  updateVoiceUI('idle');
});

btnSpeakNow.addEventListener('click', () => {
  if (!currentNarration) return;
  const st = audio.getSpeechState();
  if (st === 'playing' || st === 'loading') {
    audio.stopSpeech();
  } else {
    audio.speak(currentNarration.id, currentNarration.text, updateVoiceUI);
  }
});

document.getElementById('btn-close-log').addEventListener('click', () => setLogVisibility(false));
document.getElementById('btn-close-detail').addEventListener('click', closeDetailDrawer);
document.getElementById('btn-overview').addEventListener('click', resetOverview);

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (document.activeElement === searchInput) {
      searchInput.blur();
      return;
    }
    resetOverview();
  }
});

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    setActiveTab(btn.dataset.tab);
    renderSidebar();
  });
});

document.querySelectorAll('.cat-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeCategory = btn.dataset.cat;
    document.querySelectorAll('.cat-pill').forEach((b) => {
      b.classList.toggle('active', b.dataset.cat === activeCategory);
    });
    setActiveTab('islands');
    renderSidebar();
  });
});

searchInput.addEventListener('input', renderSidebar);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

function raycastIsland(clientX, clientY) {
  const rect = canvasEl.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(world.islandMeshes, false);
  return hits.length > 0 ? hits[0].object.userData.islandId : null;
}

canvasEl.addEventListener('pointerdown', (e) => {
  if (e.button === 0) {
    downPos = { x: e.clientX, y: e.clientY };
  }
});

canvasEl.addEventListener('pointermove', (e) => {
  if (e.buttons !== 0) return;
  const hitId = raycastCitizen(e.clientX, e.clientY) || raycastIsland(e.clientX, e.clientY);
  canvasEl.style.cursor = hitId ? 'pointer' : 'grab';
});

canvasEl.addEventListener('pointerup', (e) => {
  if (e.button !== 0) return;
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (dist > 6) return;

  const citizen = raycastCitizen(e.clientX, e.clientY);
  if (citizen) {
    selectCitizen(citizen);
    return;
  }

  const hitId = raycastIsland(e.clientX, e.clientY);
  if (hitId) {
    selectIsland(hitId);
  } else if (selectedIslandId || selectedFlowId) {
    closeDetailDrawer();
  }
});

renderSidebar();

// ================= SIMS-STYLE CITY LIFE (模擬市民城市生活系統) =================
const GAME_MIN_PER_SEC = 2;
const PRESET_HOURS = { dawn: 6, day: 12, dusk: 18, night: 21 };
let gameMinutes = 9 * 60;
let dayCount = 1;
let currentPresetKey = 'day';
let timeScale = 1;
let population = 225184;
let popAcc = 0;
let selectedCitizen = null;
const followLast = new THREE.Vector3();
const _followDelta = new THREE.Vector3();

const simDayEl = document.getElementById('sim-day');
const simTimeEl = document.getElementById('sim-time');
const statPopEl = document.getElementById('stat-pop');
const statHappyEl = document.getElementById('stat-happy');
const statMoneyEl = document.getElementById('stat-money');
const toastEl = document.getElementById('sim-toast');
const citizenCardEl = document.getElementById('citizen-card');
const citizenNameEl = document.getElementById('citizen-name');
const citizenJobEl = document.getElementById('citizen-job');
const citizenTraitsEl = document.getElementById('citizen-traits');
const citizenActionEl = document.getElementById('citizen-action');
const citizenNeedsEl = document.getElementById('citizen-needs');
const citizenFootEl = document.getElementById('citizen-foot');
const citizenPlumbobEl = document.getElementById('citizen-plumbob');
let toastTimer = null;

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatClock() {
  const h = Math.floor(gameMinutes / 60) % 24;
  const m = Math.floor(gameMinutes % 60);
  return `${pad2(h)}:${pad2(m)}`;
}

function presetForHour(h) {
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 17) return 'day';
  if (h >= 17 && h < 19.5) return 'dusk';
  return 'night';
}

function applyTimePreset(key, force = false) {
  if (!force && key === currentPresetKey) return;
  currentPresetKey = key;
  document.querySelectorAll('[data-time]').forEach((b) => b.classList.toggle('active', b.dataset.time === key));
  document.body.dataset.theme = key;
  env.setTimePreset(key);
}

function setClockToPreset(key) {
  gameMinutes = PRESET_HOURS[key] * 60;
  applyTimePreset(key, true);
  updateSimHud();
}

function advanceClock(dt) {
  if (dt <= 0) return;
  gameMinutes += dt * GAME_MIN_PER_SEC;
  if (gameMinutes >= 1440) {
    gameMinutes -= 1440;
    const yesterday = dailyRevenue;
    dayCount++;
    dailyRevenue = 0;
    residents.resetDailySpend();
    showToast(`🌅 第 ${dayCount} 天開始了！昨日城市營收 NT$${Math.round(yesterday).toLocaleString()}`);
  }
  applyTimePreset(presetForHour(gameMinutes / 60));
  popAcc += dt * 0.7;
  while (popAcc >= 1) {
    popAcc -= 1;
    population += Math.random() < 0.64 ? 1 : -1;
  }
}

function updateSimHud() {
  simDayEl.textContent = `第 ${dayCount} 天`;
  simTimeEl.textContent = formatClock();
  statPopEl.textContent = population.toLocaleString();
  statHappyEl.textContent = `${Math.round(residents.getAverageMood())}%`;
  statMoneyEl.textContent = `NT$${Math.round(dailyRevenue).toLocaleString()}`;
}

function showToast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 4200);
}

function handleCityEvent(evt) {
  if (evt.money) dailyRevenue += evt.money;
  const suffix = evt.money ? `（營收 +NT$${evt.money.toLocaleString()}）` : '';
  showToast(`${evt.text}${suffix}`);
  appendCityLog({ time: formatClock(), flowId: 'NEWS', text: evt.text });
}

function raycastCitizen(clientX, clientY) {
  if (!residents.isVisible()) return null;
  const rect = canvasEl.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(residents.hitMeshes, false);
  return hits.length > 0 ? residents.citizens[hits[0].object.userData.citizenIndex] : null;
}

function selectCitizen(c) {
  if (selectedIslandId || selectedFlowId) closeDetailDrawer();
  selectedCitizen = c;
  isAerial = false;
  btnAerial.classList.remove('active');
  followLast.copy(c.pos);
  flyCameraTo(
    new THREE.Vector3(c.pos.x + 1.45, c.pos.y + 1.55, c.pos.z + 1.95),
    new THREE.Vector3(c.pos.x, c.pos.y + 0.44, c.pos.z)
  );
  citizenNeedsEl.innerHTML = '';
  citizenCardEl.classList.remove('hidden');
  citizenCardEl.inert = false;
  renderCitizenCard();
}

function closeCitizenCard() {
  selectedCitizen = null;
  citizenCardEl.classList.add('hidden');
  citizenCardEl.inert = true;
}

function needColor(v) {
  return v >= 60 ? '#3ddc4a' : v >= 30 ? '#f5c542' : '#ef4444';
}

function renderCitizenCard() {
  const c = selectedCitizen;
  if (!c) return;
  const mood = residents.getMood(c);
  const isFuture = document.body.dataset.style === 'future';

  citizenNameEl.textContent = c.name;
  citizenJobEl.textContent = `${c.job} · ${c.island.name}`;
  citizenTraitsEl.innerHTML = c.traits.map((t) => `<span class="citizen-trait">${t}</span>`).join('');
  citizenActionEl.textContent =
    c.state === 'act' && c.act
      ? `正在：${c.act.e} ${c.act.t}`
      : isFuture
        ? '🛸 駕駛懸浮艇前往下一站…'
        : '🚶 散步前往下一站…';
  citizenPlumbobEl.style.background = moodColor(mood);

  if (citizenNeedsEl.childElementCount === 0) {
    citizenNeedsEl.innerHTML = NEED_KEYS.map(
      (k) => `
      <div class="need-row">
        <span>${NEED_LABELS[k]}</span>
        <div class="need-track"><div class="need-fill" data-need="${k}"></div></div>
      </div>`
    ).join('');
  }
  citizenNeedsEl.querySelectorAll('.need-fill').forEach((fill) => {
    const v = c.needs[fill.dataset.need];
    fill.style.width = `${Math.round(v)}%`;
    fill.style.background = needColor(v);
  });

  citizenFootEl.textContent = `${moodText(mood)}（${Math.round(mood)}%）· 今日花費 NT$${c.spentToday.toLocaleString()}`;
}

document.querySelectorAll('.speed-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    timeScale = Number(btn.dataset.speed) || 1;
    document.querySelectorAll('.speed-btn').forEach((b) => b.classList.toggle('active', b === btn));
    if (isPaused) btnPause.click();
  });
});

document.getElementById('btn-close-citizen').addEventListener('click', closeCitizenCard);
document.getElementById('btn-random-citizen').addEventListener('click', () => {
  if (!residents.isVisible()) btnCouriers.click();
  const pool = residents.citizens;
  if (!pool.length) return;
  const activePool = pool.filter((c) => c.state === 'act' && c !== selectedCitizen);
  const target = (activePool.length ? activePool : pool)[Math.floor(Math.random() * (activePool.length || pool.length))];
  selectCitizen(target);
});

const clock = new THREE.Clock();
let simElapsed = 0;
let hudTimer = 0;

function animate() {
  requestAnimationFrame(animate);
  const rawDt = Math.min(clock.getDelta(), 0.05);
  const simDt = isPaused ? 0 : rawDt * timeScale;
  simElapsed += simDt;

  advanceClock(simDt);
  const hour = gameMinutes / 60;

  env.update(rawDt, simDt, simElapsed);
  world.update(simDt, simElapsed);
  sim.update(simDt, simElapsed);
  residents.update(simDt, simElapsed, hour);

  // Camera follows the selected resident (keeps the user's orbit angle)
  if (selectedCitizen) {
    _followDelta.subVectors(selectedCitizen.pos, followLast);
    camera.position.add(_followDelta);
    controls.target.add(_followDelta);
    if (camGoalPos && camGoalTarget) {
      camGoalPos.add(_followDelta);
      camGoalTarget.add(_followDelta);
    }
    followLast.copy(selectedCitizen.pos);
  }

  if (camGoalPos && camGoalTarget) {
    const lerpAlpha = 1 - Math.exp(-rawDt * 5.2);
    camera.position.lerp(camGoalPos, lerpAlpha);
    controls.target.lerp(camGoalTarget, lerpAlpha);
    if (
      camera.position.distanceTo(camGoalPos) < 0.03 &&
      controls.target.distanceTo(camGoalTarget) < 0.03
    ) {
      camGoalPos = null;
      camGoalTarget = null;
    }
  }

  controls.update();
  renderer.render(scene, camera);
  if (showLabels) {
    labelRenderer.render(scene, camera);
  }

  hudTimer -= rawDt;
  if (hudTimer <= 0) {
    hudTimer = 0.25;
    updateSimHud();
    if (selectedCitizen) renderCitizenCard();
  }
}

updateSimHud();
animate();
setTimeout(() => {
  showToast('👋 歡迎來到半線城！點擊頭頂有菱形水晶的市民，看看他們的心情與需求');
}, 1500);
