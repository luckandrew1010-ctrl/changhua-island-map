import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { ISLANDS } from './data.js?v=5';
import { createCartoonCharacter, createFlyingCar } from './characters.js?v=5';

// ============================================================================
// SIMS-STYLE AUTONOMOUS RESIDENTS (模擬市民自主生活系統)
// Each resident has needs, a mood plumbob, picks local activities, spends money.
// ============================================================================

const SURNAMES = ['陳', '林', '黃', '張', '李', '王', '吳', '劉', '蔡', '楊', '許', '鄭', '謝', '郭', '洪', '曾', '邱', '廖', '賴', '周'];
const GIVEN = ['怡君', '家豪', '雅婷', '志明', '淑芬', '建宏', '欣怡', '俊傑', '佩珊', '冠宇', '詩涵', '柏翰', '宜蓁', '承恩', '品妤', '宗翰', '郁婷', '彥廷', '心怡', '阿嬤', '阿伯', '小美', '阿明', '小安'];
const JOBS = ['彰師大學生', '夜市攤商', '鐵道迷', '上班族', '退休阿伯', '高中生', '護理師', '街頭藝人', '外送員', '觀光客', '廟公', '咖啡師', '工程師', '國小老師', '肉圓店老闆', '攝影師'];
const TRAITS = ['美食家', '夜貓子', '社交達人', '書呆子', '熱血運動', '愛拍照', '虔誠信徒', '購物狂', '慢活派', '鐵道迷'];

export const NEED_KEYS = ['hunger', 'fun', 'social', 'energy'];
export const NEED_LABELS = { hunger: '飽足', fun: '娛樂', social: '社交', energy: '精力' };
const DECAY = { hunger: 0.55, fun: 0.45, social: 0.4, energy: 0.3 };

const CATEGORY_ACTS = {
  古蹟景點: [
    { e: '🙏', t: '參拜祈福', need: 'social', gain: 30, cost: [20, 100] },
    { e: '📸', t: '拍照打卡', need: 'fun', gain: 28 },
    { e: '🧧', t: '求籤抽詩', need: 'fun', gain: 22, cost: [10, 60] }
  ],
  夜市美食: [
    { e: '🍢', t: '吃烤串小吃', need: 'hunger', gain: 38, cost: [60, 180] },
    { e: '🧋', t: '喝珍珠奶茶', need: 'hunger', gain: 22, cost: [50, 75] },
    { e: '🎯', t: '玩套圈圈', need: 'fun', gain: 32, cost: [50, 100] }
  ],
  百貨商圈: [
    { e: '🛍️', t: '逛街血拼', need: 'fun', gain: 34, cost: [480, 2680] },
    { e: '🎬', t: '看電影', need: 'fun', gain: 30, cost: [290, 390] },
    { e: '☕', t: '喝咖啡提神', need: 'energy', gain: 26, cost: [90, 180] }
  ],
  校園醫療: [
    { e: '📚', t: 'K 書準備考試', need: 'fun', gain: 14 },
    { e: '🏀', t: '打籃球', need: 'fun', gain: 30 },
    { e: '💊', t: '看診拿藥', need: 'energy', gain: 30, cost: [150, 450] }
  ]
};

const ID_ACTS = {
  bagua_buddha: [{ e: '🙏', t: '向大佛祈願', need: 'social', gain: 32, cost: [50, 200] }, { e: '🌇', t: '看彰化夜景', need: 'fun', gain: 30 }],
  roundhouse: [{ e: '🚂', t: '看火車轉盤', need: 'fun', gain: 36, cost: [0, 0] }],
  confucius_temple: [{ e: '✍️', t: '祈求考運', need: 'social', gain: 28, cost: [30, 100] }],
  art_museum: [{ e: '🎨', t: '看磺溪美展', need: 'fun', gain: 30, cost: [0, 150] }],
  skywalk: [{ e: '🌳', t: '樹梢散步', need: 'fun', gain: 26 }],
  nanyao_temple: [{ e: '🙏', t: '拜彰化媽', need: 'social', gain: 30, cost: [100, 300] }],
  yuanqing_temple: [{ e: '🙏', t: '拜天公', need: 'social', gain: 28, cost: [50, 200] }],
  kaihua_temple: [{ e: '💄', t: '拜痘公痘婆求好氣色', need: 'fun', gain: 24, cost: [30, 100] }],
  jingcheng_market: [{ e: '🌽', t: '吃烤玉米', need: 'hunger', gain: 34, cost: [80, 120] }],
  xiaoxi_bawan: [{ e: '🥟', t: '吃彰化肉圓', need: 'hunger', gain: 40, cost: [45, 90] }],
  yongle_market: [{ e: '🥛', t: '喝木瓜牛奶', need: 'hunger', gain: 26, cost: [60, 80] }],
  sanmin_market: [{ e: '🍰', t: '買古早味蛋糕', need: 'hunger', gain: 30, cost: [150, 260] }],
  kongrou_street: [{ e: '🍚', t: '吃爌肉飯', need: 'hunger', gain: 42, cost: [55, 110] }],
  changhua_station: [{ e: '🚆', t: '等火車', need: 'social', gain: 16, cost: [30, 180] }],
  chungyo_changhua: [{ e: '🛍️', t: '週年慶搶購', need: 'fun', gain: 36, cost: [800, 5800] }],
  carrefour_jinma: [{ e: '🛒', t: '量販店大採購', need: 'hunger', gain: 30, cost: [600, 3200] }],
  xiaoyang_plaza: [{ e: '🥐', t: '吃早午餐', need: 'hunger', gain: 34, cost: [180, 380] }],
  formosa_yohas: [{ e: '🧴', t: 'DIY 香氛沐浴乳', need: 'fun', gain: 28, cost: [250, 450] }],
  ncue_jinde: [{ e: '📚', t: '白沙湖畔讀書', need: 'fun', gain: 18 }],
  ncue_baoshan: [{ e: '🦅', t: '觀察灰面鵟鷹', need: 'fun', gain: 28 }],
  ctu_dapu: [{ e: '🍗', t: '吃大埔雞排', need: 'hunger', gain: 36, cost: [75, 95] }],
  cch_medical: [{ e: '💊', t: '看診拿藥', need: 'energy', gain: 34, cost: [150, 450] }],
  chs_cluster: [{ e: '📖', t: '文學步道讀詩', need: 'fun', gain: 24 }],
  zhen_cake: [
    { e: '🍰', t: '排隊買蓁古早味爆漿蛋糕', need: 'hunger', gain: 38, cost: [130, 280] },
    { e: '🧀', t: '品嚐剛出爐陸海空起司蛋糕', need: 'fun', gain: 32, cost: [150, 260] }
  ]
};

const GENERIC_ACTS = [
  { e: '💬', t: '跟鄰居聊天', need: 'social', gain: 34 },
  { e: '🎵', t: '哼歌散步', need: 'fun', gain: 18 },
  { e: '🥤', t: '買飲料解渴', need: 'hunger', gain: 15, cost: [30, 60] },
  { e: '🪑', t: '坐下歇腳', need: 'energy', gain: 24 }
];

const SLEEP_ACT = { e: '💤', t: '打瞌睡', need: 'energy', gain: 45 };

const CITY_EVENTS = [
  { text: '📣 精誠夜市人潮爆滿，攤商營收創新高！', money: [8000, 26000], need: 'fun', amt: 8 },
  { text: '🎆 八卦山大佛前施放煙火，全城市民歡呼！', need: 'fun', amt: 18 },
  { text: '🚂 扇形車庫蒸汽火車頭轉盤秀開演，鐵道迷蜂擁而至！', money: [3000, 9000], need: 'fun', amt: 10 },
  { text: '🥟 阿璋肉圓推出限定口味，排隊人龍長達 200 公尺！', money: [5000, 15000], need: 'hunger', amt: 12 },
  { text: '🛍️ 中友百貨彰化店週年慶開跑，刷卡金狂送！', money: [30000, 88000], need: 'fun', amt: 10 },
  { text: '🎓 彰師大畢業典禮，學士帽拋滿白沙湖畔！', need: 'social', amt: 14 },
  { text: '🌧️ 午後雷陣雨來襲，市民紛紛躲進騎樓喝飲料', money: [2000, 6000], need: 'energy', amt: -8 },
  { text: '🏮 南瑤宮彰化媽遶境出巡，鞭炮聲響徹街頭！', money: [6000, 18000], need: 'social', amt: 16 },
  { text: '🍚 深夜爌肉飯準時開賣，老饕排隊人潮爆棚！', money: [4000, 12000], need: 'hunger', amt: 14 },
  { text: '🌈 雨後八卦山出現雙彩虹，市民紛紛拍照打卡！', need: 'fun', amt: 12 },
  { text: '💕 小西街有兩位市民一見鍾情，相約去吃肉圓！', need: 'social', amt: 10 },
  { text: '🍰 蓁古早味現烤蛋糕剛出爐搖鈴響起，整條中正路飄滿蛋奶香！', money: [4500, 14000], need: 'hunger', amt: 14 }
];

const SHIRTS = ['#db6a41', '#4888b8', '#3a9ea5', '#d99a2b', '#569a5c', '#9b6bc9', '#c95c65', '#e2683b', '#2996b8', '#cf7438'];
const PANTS = ['#3a4659', '#4a4340', '#3c3947', '#2f4554', '#5c4d3c'];
const HATS = ['cap', 'glasses', 'sprout', 'beret', 'sailor', 'sunhat', 'baseball'];
const HAT_COLORS = ['#fcea8b', '#2b3d54', '#f5ede2', '#83c26d', '#f3d89b', '#db6a41'];
const HAIR = ['#2d2320', '#3f2e26', '#4a352c', '#51372c', '#1f1a18'];
const SKIN = ['#ffdfc4', '#f6d0b1', '#eec1a0', '#ffe5d0'];
const NEON = ['#00f0ff', '#ff2ea6', '#8b5cf6', '#38bdf8', '#facc15', '#34d399'];
const MOOD_COLS = ['#3ddc4a', '#f5c542', '#ef4444'];

function rand(a, b) {
  return a + Math.random() * (b - a);
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function moodColor(m) {
  return m >= 65 ? MOOD_COLS[0] : m >= 40 ? MOOD_COLS[1] : MOOD_COLS[2];
}
export function moodText(m) {
  if (m >= 80) return '非常開心';
  if (m >= 65) return '心情愉快';
  if (m >= 40) return '普普通通';
  if (m >= 20) return '有點煩躁';
  return '非常沮喪';
}

export function createResidents(scene, world, { onSpend, onEvent, onSelect, citizensPerIsland = 2 } = {}) {
  const walkerGroup = new THREE.Group();
  const podGroup = new THREE.Group();
  const hitGroup = new THREE.Group();
  scene.add(walkerGroup, podGroup, hitGroup);

  let style = 'future';
  let visible = true;
  const citizens = [];
  const hitMeshes = [];
  let activePopups = 0;
  let eventTimer = 9;

  const hitGeo = new THREE.CylinderGeometry(0.22, 0.22, 1.2, 8);
  hitGeo.translate(0, 0.6, 0);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const plumbGeo = new THREE.OctahedronGeometry(0.055, 0);

  ISLANDS.forEach((isl) => {
    const center = world.islandCenters.get(isl.id);
    for (let k = 0; k < citizensPerIsland; k++) {
      const idx = citizens.length;
      const shirt = pick(SHIRTS);
      const hair = pick(HAIR);
      const skin = pick(SKIN);

      const walker = createCartoonCharacter({
        hatType: pick(HATS),
        shirtColor: shirt,
        hatColor: pick(HAT_COLORS),
        hairColor: hair,
        skinTone: skin,
        pantsColor: pick(PANTS),
        scale: 0.95
      });
      walkerGroup.add(walker.group);

      const pod = createFlyingCar({
        accentColor: NEON[idx % NEON.length],
        shirtColor: shirt,
        hairColor: hair,
        skinTone: skin,
        isCompactPod: true,
        scale: 0.82
      });
      podGroup.add(pod.group);

      // Iconic Sims mood plumbob
      const plumbMat = new THREE.MeshStandardMaterial({
        color: MOOD_COLS[0],
        emissive: new THREE.Color(MOOD_COLS[0]),
        emissiveIntensity: 0.75,
        roughness: 0.25,
        metalness: 0.1,
        transparent: true,
        opacity: 0.92
      });
      const plumbW = new THREE.Mesh(plumbGeo, plumbMat);
      plumbW.scale.set(1, 1.75, 1);
      plumbW.position.y = 0.95;
      walker.group.add(plumbW);
      const plumbP = new THREE.Mesh(plumbGeo, plumbMat);
      plumbP.scale.set(1.15, 2.0, 1.15);
      plumbP.position.y = 1.2;
      pod.group.add(plumbP);

      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.userData.citizenIndex = idx;
      hitGroup.add(hit);
      hitMeshes.push(hit);

      const bubbleEl = document.createElement('div');
      bubbleEl.className = 'sim-bubble';
      const bubbleInner = document.createElement('button');
      bubbleInner.type = 'button';
      bubbleInner.className = 'sim-bubble-inner';
      bubbleEl.appendChild(bubbleInner);
      const bubble = new CSS2DObject(bubbleEl);
      bubble.visible = false;
      scene.add(bubble);

      const traits = [...TRAITS].sort(() => Math.random() - 0.5).slice(0, 2);
      const theta = rand(-Math.PI, Math.PI);

      const c = {
        idx,
        island: isl,
        center,
        name: pick(SURNAMES) + pick(GIVEN),
        job: pick(JOBS),
        traits,
        r: rand(1.24, 1.38),
        theta,
        targetTheta: wrapAngle(theta + rand(0.6, 2.0) * (Math.random() < 0.5 ? -1 : 1)),
        state: 'walk',
        timer: 0,
        act: null,
        actDur: 1,
        spentToday: 0,
        needs: {
          hunger: rand(45, 95),
          fun: rand(45, 95),
          social: rand(45, 95),
          energy: rand(55, 100)
        },
        phase: Math.random() * 10,
        walker,
        pod,
        plumbW,
        plumbP,
        plumbMat,
        moodBucket: 0,
        bubble,
        bubbleInner,
        hit,
        pos: new THREE.Vector3(),
        heading: 0,
        moving: true
      };
      placeCitizen(c);
      bubbleInner.addEventListener('click', (e) => {
        e.stopPropagation();
        if (onSelect) onSelect(c);
      });
      citizens.push(c);
    }
  });

  function placeCitizen(c) {
    c.pos.set(c.center.x + Math.cos(c.theta) * c.r, 0.3, c.center.z + Math.sin(c.theta) * c.r);
    c.walker.group.position.copy(c.pos);
    c.walker.group.rotation.y = c.heading;
    c.pod.group.position.copy(c.pos);
    c.pod.group.rotation.y = c.heading;
    c.hit.position.copy(c.pos);
  }

  function getMood(c) {
    const n = c.needs;
    return (n.hunger + n.fun + n.social + n.energy) / 4;
  }

  function chooseActivity(c, hour) {
    const night = hour >= 23 || hour < 5;
    if ((night && Math.random() < 0.55) || c.needs.energy < 15) return SLEEP_ACT;
    const local = ID_ACTS[c.island.id] || [];
    const pool = [...(CATEGORY_ACTS[c.island.category] || []), ...local, ...GENERIC_ACTS];
    let best = pool[0];
    let bestScore = -Infinity;
    for (const a of pool) {
      const score = 100 - c.needs[a.need] + Math.random() * 45 + (local.includes(a) ? 14 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = a;
      }
    }
    return best;
  }

  function spawnMoneyPopup(c, amount) {
    if (!visible || activePopups >= 10) return;
    const el = document.createElement('div');
    el.className = 'money-popup';
    const span = document.createElement('span');
    span.textContent = `+NT$${amount.toLocaleString()}`;
    el.appendChild(span);
    const obj = new CSS2DObject(el);
    obj.position.set(c.pos.x, style === 'future' ? 1.85 : 1.72, c.pos.z);
    scene.add(obj);
    activePopups++;
    setTimeout(() => {
      scene.remove(obj);
      activePopups--;
    }, 1500);
  }

  function startActivity(c, hour) {
    c.state = 'act';
    c.moving = false;
    c.act = chooseActivity(c, hour);
    c.actDur = rand(4.5, 8.5);
    c.timer = c.actDur;
    // Face the island's landmark while doing the activity
    c.heading = Math.atan2(-Math.cos(c.theta), -Math.sin(c.theta));

    c.bubbleInner.textContent = c.act.e;
    c.bubbleInner.classList.remove('pop');
    void c.bubbleInner.offsetWidth;
    c.bubbleInner.classList.add('pop');
    c.bubble.visible = visible;

    if (c.act.cost && c.act.cost[1] > 0) {
      const amount = Math.max(5, Math.round(rand(c.act.cost[0], c.act.cost[1]) / 5) * 5);
      c.spentToday += amount;
      if (onSpend) onSpend(amount, c);
      spawnMoneyPopup(c, amount);
    }
  }

  function fireCityEvent() {
    const evt = pick(CITY_EVENTS);
    if (evt.need) {
      for (const c of citizens) {
        c.needs[evt.need] = THREE.MathUtils.clamp(c.needs[evt.need] + evt.amt, 0, 100);
      }
    }
    const money = evt.money ? Math.round(rand(evt.money[0], evt.money[1]) / 100) * 100 : 0;
    if (onEvent) onEvent({ text: evt.text, money });
  }

  function update(dt, elapsed, hour) {
    const isFuture = style === 'future';
    const night = hour >= 23 || hour < 5;

    for (const c of citizens) {
      if (dt > 0) {
        for (const k of NEED_KEYS) {
          c.needs[k] = Math.max(0, c.needs[k] - dt * DECAY[k]);
        }

        if (c.state === 'walk') {
          const d = wrapAngle(c.targetTheta - c.theta);
          const speed = (isFuture ? 0.55 : 0.3) * (night ? 0.75 : 1);
          const step = (speed / c.r) * dt;
          if (Math.abs(d) <= step) {
            c.theta = c.targetTheta;
            startActivity(c, hour);
          } else {
            const s = Math.sign(d);
            c.theta = wrapAngle(c.theta + s * step);
            c.heading = Math.atan2(-Math.sin(c.theta) * s, Math.cos(c.theta) * s);
            c.moving = true;
          }
        } else {
          c.timer -= dt;
          if (c.act) {
            c.needs[c.act.need] = Math.min(100, c.needs[c.act.need] + (c.act.gain / c.actDur) * dt);
          }
          if (c.timer <= 0) {
            c.state = 'walk';
            c.act = null;
            c.bubble.visible = false;
            c.r = THREE.MathUtils.clamp(c.r + rand(-0.06, 0.06), 1.22, 1.4);
            c.targetTheta = wrapAngle(c.theta + rand(0.7, 2.4) * (Math.random() < 0.5 ? -1 : 1));
            c.moving = true;
          }
        }
        placeCitizen(c);
      }

      const mood = getMood(c);
      const bucket = mood >= 65 ? 0 : mood >= 40 ? 1 : 2;
      if (bucket !== c.moodBucket) {
        c.moodBucket = bucket;
        c.plumbMat.color.set(MOOD_COLS[bucket]);
        c.plumbMat.emissive.set(MOOD_COLS[bucket]);
      }
      const spin = elapsed * 2.2 + c.phase;
      const bob = Math.sin(elapsed * 2.4 + c.phase) * 0.03;
      c.plumbW.rotation.y = spin;
      c.plumbW.position.y = 0.95 + bob;
      c.plumbP.rotation.y = spin;
      c.plumbP.position.y = 1.2 + bob;

      if (isFuture) {
        c.pod.animate(elapsed, c.phase, c.moving, 0, 0);
      } else {
        c.walker.animate(elapsed, c.phase, c.moving);
      }

      if (c.bubble.visible) {
        c.bubble.position.set(c.pos.x, isFuture ? 1.66 : 1.5, c.pos.z);
      }
    }

    if (dt > 0) {
      eventTimer -= dt;
      if (eventTimer <= 0) {
        eventTimer = rand(28, 50);
        fireCityEvent();
      }
    }
  }

  function applyVisibility() {
    walkerGroup.visible = visible && style !== 'future';
    podGroup.visible = visible && style === 'future';
    for (const c of citizens) {
      c.bubble.visible = visible && c.state === 'act';
    }
  }

  function setStyleMode(s) {
    style = s;
    applyVisibility();
  }

  function setVisible(v) {
    visible = v;
    applyVisibility();
  }

  function getAverageMood() {
    let sum = 0;
    for (const c of citizens) sum += getMood(c);
    return citizens.length ? sum / citizens.length : 0;
  }

  function resetDailySpend() {
    for (const c of citizens) c.spentToday = 0;
  }

  applyVisibility();

  return {
    citizens,
    hitMeshes,
    update,
    setStyleMode,
    setVisible,
    isVisible: () => visible,
    getMood,
    getAverageMood,
    resetDailySpend
  };
}
