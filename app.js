"use strict";

(() => {
  const networkError = () =>
    new DOMException("Work-Life Harmonizer blocks network access by design.", "SecurityError");

  try {
    Object.defineProperty(window, "fetch", {
      configurable: false,
      writable: false,
      value: () => Promise.reject(networkError()),
    });
  } catch {
    window.fetch = () => Promise.reject(networkError());
  }

  class LockedXMLHttpRequest {
    open() {
      throw networkError();
    }
    send() {
      throw networkError();
    }
    abort() {}
    setRequestHeader() {}
    getResponseHeader() {
      return null;
    }
    getAllResponseHeaders() {
      return "";
    }
  }

  try {
    Object.defineProperty(window, "XMLHttpRequest", {
      configurable: false,
      writable: false,
      value: LockedXMLHttpRequest,
    });
  } catch {
    window.XMLHttpRequest = LockedXMLHttpRequest;
  }

  for (const key of ["WebSocket", "EventSource"]) {
    try {
      Object.defineProperty(window, key, {
        configurable: false,
        writable: false,
        value: function blockedNetworkConstructor() {
          throw networkError();
        },
      });
    } catch {
      window[key] = function blockedNetworkConstructor() {
        throw networkError();
      };
    }
  }

  if (navigator && "sendBeacon" in navigator) {
    try {
      Object.defineProperty(navigator, "sendBeacon", {
        configurable: false,
        writable: false,
        value: () => false,
      });
    } catch {
      navigator.sendBeacon = () => false;
    }
  }
})();

const $ = (selector) => document.querySelector(selector);

const app = $("#app");
const statePill = $("#statePill");
const cyclePill = $("#cyclePill");
const timeDisplay = $("#timeDisplay");
const timerTitle = $("#timerTitle");
const timerCaption = $("#timerCaption");
const progressOrb = $("#progressOrb");
const coinLayer = $("#coinLayer");
const earningState = $("#earningState");
const earningAmount = $("#earningAmount");
const salaryInput = $("#salaryInput");
const earningRate = $("#earningRate");
const toggleTimer = $("#toggleTimer");
const resetTimer = $("#resetTimer");
const skipTimer = $("#skipTimer");
const focusView = $("#focusView");
const workMinutes = $("#workMinutes");
const restMinutes = $("#restMinutes");
const presets = [...document.querySelectorAll(".preset")];
const toggleBreath = $("#toggleBreath");
const breathCanvas = $("#breathCanvas");
const breathPhase = $("#breathPhase");
const breathSeconds = $("#breathSeconds");
const breathCounter = $("#breathCounter");
const wheelCanvas = $("#wheelCanvas");
const spinWheel = $("#spinWheel");
const wheelResult = $("#wheelResult");
const wheelState = $("#wheelState");
const wheelPresetSelect = $("#wheelPresetSelect");
const wheelAddForm = $("#wheelAddForm");
const wheelNewOption = $("#wheelNewOption");
const restoreWheelPreset = $("#restoreWheelPreset");
const wheelOptionList = $("#wheelOptionList");
const wheelCount = $("#wheelCount");
const woodfishButton = $("#woodfishButton");
const meritCount = $("#meritCount");
const fishHits = $("#fishHits");
const ritualLine = $("#ritualLine");
const offworkTime = $("#offworkTime");
const offworkCountdown = $("#offworkCountdown");
const ticketCount = $("#ticketCount");
const useTicket = $("#useTicket");
const rageButton = $("#rageButton");
const statusButton = $("#statusButton");
const luckButton = $("#luckButton");
const bossToggle = $("#bossToggle");
const worksona = $("#worksona");
const vibeLine = $("#vibeLine");
const storageState = $("#storageState");
const workDone = $("#workDone");
const restDone = $("#restDone");
const focusTime = $("#focusTime");
const restTime = $("#restTime");

const captions = {
  WORK: ["保持节奏，不急于回应一切。", "把窗口少开一点，把进账多看一点。", "赚钱中，先别被消息抢走脑子。"],
  REST: ["慢下来，身体会把电量还给你。", "离开屏幕片刻，恢复更快。", "回血也是生产力的一部分。"],
};

const worksonas = [
  "脆皮省电人",
  "奖励型人格",
  "搞钱续命中",
  "低功耗牛马",
  "KPI 渡劫期",
  "工位修行者",
  "周会幸存者",
  "摸鱼观察员",
  "需求防御塔",
  "情绪稳定假人",
];

const rageLines = [
  "我不是懒，我是在加载灵魂。",
  "今天的班先上到这里，剩下的交给玄学。",
  "需求可以排队，脑子只有一个。",
  "打工不是目的，发工资才是。",
  "先搞钱，再谈热爱。",
  "我正在和 KPI 进行友好协商。",
  "能量不足，正在省电运行。",
  "这个需求看起来需要一杯水冷静一下。",
  "上班可以，别上头。",
  "今天也是工位修行的一天。",
];

const luckLines = [
  "今日宜先做小事，积小胜为大胜。",
  "今日宜关通知，忌反复横跳。",
  "今日宜喝水，灵感会在第二口回来。",
  "今日宜先交付半成品，别等完美。",
  "今日宜少开会，多落地。",
  "今日宜整理桌面，气运从键盘缝里回来。",
  "今日宜早下班，明天脑子更贵。",
  "今日宜拒绝一个不清楚的需求。",
  "今日宜夸自己一次，续航增加 12%。",
  "今日宜把难题拆小，别和整座山硬刚。",
];

const ritualLines = [
  "功德 +1，焦虑 -1",
  "KPI 罪孽 -1",
  "老板看不见，灵魂听见了",
  "敲完再战，心率归位",
  "今日修行进度 +1",
  "需求退散，脑袋上线",
];

const CUSTOM_PRESET_ID = "custom";
const wheelColors = [
  "#38bdf8",
  "#34d399",
  "#fbbf24",
  "#fb7185",
  "#a78bfa",
  "#2dd4bf",
  "#f97316",
  "#60a5fa",
  "#84cc16",
  "#f472b6",
];

const wheelPresets = [
  wheelPreset("microRecover", "微自愈恢复", [
    ["视力护理", "离开屏幕，看向 6 米外物体 30 秒。"],
    ["颈椎拉伸", "缓慢点头与侧倾，放松颈后肌群。"],
    ["呼吸练习", "起身，做 3 次深度腹式呼吸。"],
    ["水分补给", "补充 200ml 水分，改善代谢。"],
    ["肩胛舒展", "环绕肩胛骨，舒展胸腔。"],
    ["手腕放松", "打开掌心，轻轻绕腕 20 秒。"],
    ["站立醒脑", "站起来，让双脚均匀承重。"],
    ["闭眼 20 秒", "闭眼放松，降低视觉输入。"],
    ["下颌放松", "松开牙关，舌尖轻抵上颚。"],
    ["热敷掌心", "搓热双手，覆盖眼周 10 秒。"],
    ["小腿泵动", "脚跟抬起落下，促进循环。"],
    ["胸椎打开", "双手向后扣，胸口轻轻上提。"],
    ["慢走一圈", "离开座位，慢走 60 秒。"],
    ["整理桌面", "只清走一个最碍眼的东西。"],
    ["补充光照", "靠近自然光，远眺片刻。"],
    ["肩颈热身", "耸肩、落肩，重复 5 次。"],
    ["深蹲 5 次", "保持轻量动作，唤醒下肢。"],
    ["腹式呼气", "延长呼气，让身体切换到恢复档。"],
    ["检查坐姿", "屏幕抬高，肩膀自然放下。"],
    ["写下杂念", "把脑内待办写到纸上。"],
  ]),
  wheelPreset("eatToday", "今天吃什么", [
    "番茄牛腩饭",
    "日式咖喱鸡",
    "青椒肉丝盖饭",
    "鸡胸藜麦碗",
    "牛肉粉",
    "三文鱼饭团",
    "麻酱拌面",
    "海鲜粥",
    "菌菇鸡汤面",
    "虾仁滑蛋饭",
    "韩式拌饭",
    "越南牛肉河粉",
    "烤蔬菜沙拉",
    "酸菜鱼小份",
    "叉烧饭",
    "云吞面",
    "豆腐蔬菜锅",
    "墨西哥卷饼",
    "葱油拌面",
    "轻食鸡肉卷",
  ]),
  wheelPreset("afterWork", "下班后干什么", [
    "散步 20 分钟",
    "洗个热水澡",
    "做一顿简单晚饭",
    "给朋友发消息",
    "看一集轻松剧",
    "收拾通勤包",
    "拉伸肩背",
    "去超市补货",
    "整理明日衣物",
    "听一张专辑",
    "写 5 行日记",
    "阅读 15 页",
    "泡脚放松",
    "做家务 15 分钟",
    "练字 10 分钟",
    "复盘今日收获",
    "关灯早睡",
    "研究一个菜谱",
    "打电话问候家人",
    "无目的发呆",
  ]),
  wheelPreset("focusStarter", "专注启动器", [
    "关掉无关标签",
    "写下唯一目标",
    "设定 25 分钟",
    "清空桌面中央",
    "打开必要文件",
    "先做最小一步",
    "手机翻面放远",
    "关闭通知 30 分钟",
    "列出 3 个动作",
    "从最难处切入",
    "从最简单处热身",
    "复述任务边界",
    "给文件命名",
    "先写草稿标题",
    "整理输入材料",
    "定一个验收标准",
    "把问题拆成两块",
    "发出一个阻塞提问",
    "删除一个干扰项",
    "喝水后开始",
  ]),
  wheelPreset("weekendTiny", "周末小计划", [
    "逛菜市场",
    "早晨慢跑",
    "换洗床品",
    "修剪植物",
    "整理相册",
    "做一顿早餐",
    "看展览",
    "去书店",
    "城市漫步",
    "短途骑行",
    "打扫厨房",
    "做一小时手作",
    "约咖啡",
    "看一部电影",
    "学习一道新菜",
    "整理衣柜",
    "备菜三份",
    "晒太阳",
    "写周计划",
    "完全空白半天",
  ]),
  wheelPreset("teamIce", "会议破冰", [
    "最近的小胜利",
    "本周最省心工具",
    "一个好用快捷键",
    "今天的能量分",
    "推荐一首歌",
    "最近吃到的好东西",
    "一个工作小技巧",
    "最想优化的流程",
    "一个感谢对象",
    "本周最清晰时刻",
    "最近学到的词",
    "一个低成本快乐",
    "想取消的重复事",
    "一个值得复用模板",
    "今天最重要一件事",
    "一个需要帮助点",
    "最近的好问题",
    "会议后第一步",
    "一个轻量承诺",
    "下次想试的做法",
  ]),
  wheelPreset("officeSnack", "办公室小补给", [
    "无糖酸奶",
    "香蕉",
    "坚果小包",
    "苏打饼干",
    "小番茄",
    "苹果",
    "黑巧克力",
    "茶叶蛋",
    "全麦面包",
    "海苔",
    "豆浆",
    "奶酪棒",
    "黄瓜条",
    "牛肉干小份",
    "燕麦杯",
    "葡萄干",
    "玉米杯",
    "柑橘",
    "气泡水",
    "蜂蜜柠檬水",
  ]),
  wheelPreset("commuteAudio", "通勤听什么", [
    "行业播客",
    "轻音乐",
    "英语听力",
    "新闻摘要",
    "有声书",
    "城市白噪音",
    "爵士乐",
    "喜剧播客",
    "商业访谈",
    "心理学节目",
    "科技周报",
    "历史故事",
    "语言学习",
    "冥想引导",
    "电影原声",
    "古典精选",
    "电台随听",
    "自然声音",
    "个人录音笔记",
    "保持安静",
  ]),
  wheelPreset("eveningMove", "晚间轻运动", [
    "肩颈拉伸",
    "猫牛式",
    "靠墙静蹲",
    "平板支撑",
    "臀桥",
    "开合跳轻量",
    "原地高抬腿",
    "髋部环绕",
    "小腿拉伸",
    "胸椎旋转",
    "瑜伽拜日式",
    "深蹲 12 次",
    "侧弓步",
    "俯卧撑简版",
    "泡沫轴放松",
    "快走 15 分钟",
    "跳绳 3 组",
    "普拉提呼吸",
    "眼镜蛇伸展",
    "睡前放松流",
  ]),
  wheelPreset("watchRead", "今晚看读什么", [
    "短篇小说",
    "纪录片",
    "技术文章",
    "漫画一话",
    "诗集几页",
    "电影幕后",
    "传记章节",
    "摄影集",
    "科普视频",
    "设计案例",
    "城市散文",
    "独立电影",
    "课程一节",
    "书评",
    "音乐现场",
    "旅行攻略",
    "产品拆解",
    "艺术访谈",
    "历史文章",
    "纯听音乐",
  ]),
  wheelPreset("homeReset", "家务重置", [
    "擦桌面",
    "洗水杯",
    "倒垃圾",
    "收衣服",
    "拖一块地",
    "整理玄关",
    "清理冰箱一层",
    "擦镜子",
    "叠衣服",
    "换毛巾",
    "整理数据线",
    "补充纸巾",
    "洗水果",
    "清洗锅具",
    "整理书桌",
    "消毒键盘",
    "归位鞋子",
    "整理药箱",
    "擦灶台",
    "准备明日早餐",
  ]),
  wheelPreset("creativeSpark", "创意微练习", [
    "写 50 字观察",
    "画一个图标",
    "拍一张光影",
    "改写一句标题",
    "做三色配色",
    "写一个比喻",
    "记录一个场景",
    "拆解一个广告",
    "写一句开头",
    "画 5 个缩略图",
    "收集一个灵感",
    "写产品一句话",
    "做 3 分钟速写",
    "换一种字体",
    "列 10 个名字",
    "重排一个界面",
    "写一个问题",
    "设计一个按钮",
    "做一张情绪板",
    "把旧点子反过来",
  ]),
];

const state = {
  mode: "WORK",
  running: false,
  timeLeft: 25 * 60,
  duration: 25 * 60,
  workDuration: 25 * 60,
  restDuration: 5 * 60,
  stats: null,
  breathRunning: false,
  breathStart: performance.now(),
  salaryMonthly: 12000,
  offworkAt: "18:00",
  merit: 0,
  fishHits: 0,
  restTickets: 0,
  bossMode: false,
  lastCoinAt: 0,
  lastMoneyText: "¥0.00",
  wheelPresetId: wheelPresets[0].id,
  wheelBasePresetId: wheelPresets[0].id,
  wheelItems: cloneWheelItems(wheelPresets[0].items),
  wheel: {
    angle: -Math.PI / 2,
    omega: 0,
    spinning: false,
    lastFrame: performance.now(),
    chosenIndex: -1,
  },
};

const DB_NAME = "work-life-harmonizer";
const DB_VERSION = 4;
const STORE = "daily-progress";
const WHEEL_STORE = "wheel-config";
const SETTINGS_STORE = "user-settings";
let wheelSaveTimer = 0;
let settingsSaveTimer = 0;

function wheelPreset(id, label, entries) {
  return {
    id,
    label,
    items: entries.map((entry, index) => {
      const title = Array.isArray(entry) ? entry[0] : entry;
      const text = Array.isArray(entry) ? entry[1] : entry;
      return {
        id: `${id}-${index}`,
        title,
        text,
        color: wheelColors[index % wheelColors.length],
      };
    }),
  };
}

function cloneWheelItems(items) {
  return items.map((item, index) => ({
    id: item.id || `item-${index}-${Date.now()}`,
    title: item.title || `选项 ${index + 1}`,
    text: item.text || item.title || `选项 ${index + 1}`,
    color: item.color || wheelColors[index % wheelColors.length],
  }));
}

function getWheelPreset(id) {
  return wheelPresets.find((preset) => preset.id === id) || wheelPresets[0];
}

function todayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function emptyStats(date = todayKey()) {
  return {
    date,
    workCompleted: 0,
    restCompleted: 0,
    cyclesCompleted: 0,
    focusSeconds: 0,
    restSeconds: 0,
    updatedAt: new Date().toISOString(),
  };
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "date" });
      }
      if (!db.objectStoreNames.contains(WHEEL_STORE)) {
        db.createObjectStore(WHEEL_STORE, { keyPath: "key" });
      }
      if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
        db.createObjectStore(SETTINGS_STORE, { keyPath: "key" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore(storeName, mode, action) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const result = action(store);
    tx.oncomplete = () => {
      db.close();
      resolve(result);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function loadStats() {
  const date = todayKey();
  try {
    const stats = await withStore(STORE, "readonly", (store) => requestToPromise(store.get(date)));
    state.stats = stats || emptyStats(date);
    storageState.textContent = "本地";
  } catch {
    state.stats = emptyStats(date);
    storageState.textContent = "内存";
  }
  renderStats();
}

async function saveStats() {
  if (!state.stats) return;
  state.stats.updatedAt = new Date().toISOString();
  try {
    await withStore(STORE, "readwrite", (store) => store.put(state.stats));
    storageState.textContent = "本地";
  } catch {
    storageState.textContent = "内存";
  }
}

async function loadWheelConfig() {
  populateWheelPresetSelect();
  try {
    const config = await withStore(WHEEL_STORE, "readonly", (store) => requestToPromise(store.get("active-wheel")));
    if (config && Array.isArray(config.items) && config.items.length >= 2) {
      state.wheelPresetId = config.presetId || CUSTOM_PRESET_ID;
      state.wheelBasePresetId = config.basePresetId || wheelPresets[0].id;
      state.wheelItems = cloneWheelItems(config.items);
      wheelResult.textContent = previewWheelItems();
      renderWheelControls();
      return;
    }
  } catch {
    storageState.textContent = "内存";
  }
  setWheelPreset(wheelPresets[0].id, { save: false });
}

async function saveWheelConfig() {
  const config = {
    key: "active-wheel",
    presetId: state.wheelPresetId,
    basePresetId: state.wheelBasePresetId,
    items: cloneWheelItems(state.wheelItems),
    updatedAt: new Date().toISOString(),
  };
  try {
    await withStore(WHEEL_STORE, "readwrite", (store) => store.put(config));
    storageState.textContent = "本地";
  } catch {
    storageState.textContent = "内存";
  }
}

function queueSaveWheelConfig() {
  window.clearTimeout(wheelSaveTimer);
  wheelSaveTimer = window.setTimeout(saveWheelConfig, 220);
}

async function loadAppSettings() {
  try {
    const settings = await withStore(SETTINGS_STORE, "readonly", (store) => requestToPromise(store.get("daily-vibe")));
    if (settings) {
      state.salaryMonthly = Number(settings.salaryMonthly) || state.salaryMonthly;
      state.offworkAt = settings.offworkAt || state.offworkAt;
      state.merit = Number(settings.merit) || 0;
      state.fishHits = Number(settings.fishHits) || 0;
      state.restTickets = Number(settings.restTickets) || 0;
    }
    storageState.textContent = "本地";
  } catch {
    storageState.textContent = "内存";
  }
  salaryInput.value = Math.round(state.salaryMonthly);
  offworkTime.value = state.offworkAt;
  renderVibeState();
  renderMoney();
}

async function saveAppSettings() {
  const settings = {
    key: "daily-vibe",
    salaryMonthly: state.salaryMonthly,
    offworkAt: state.offworkAt,
    merit: state.merit,
    fishHits: state.fishHits,
    restTickets: state.restTickets,
    updatedAt: new Date().toISOString(),
  };
  try {
    await withStore(SETTINGS_STORE, "readwrite", (store) => store.put(settings));
    storageState.textContent = "本地";
  } catch {
    storageState.textContent = "内存";
  }
}

function queueSaveAppSettings() {
  window.clearTimeout(settingsSaveTimer);
  settingsSaveTimer = window.setTimeout(saveAppSettings, 220);
}

function minutesText(seconds) {
  const minutes = Math.round(seconds / 60);
  return `${minutes}m`;
}

function renderStats() {
  const stats = state.stats || emptyStats();
  workDone.textContent = stats.workCompleted;
  restDone.textContent = stats.restCompleted;
  focusTime.textContent = minutesText(stats.focusSeconds);
  restTime.textContent = minutesText(stats.restSeconds);
  cyclePill.textContent = `今日 ${stats.cyclesCompleted} 轮`;
}

function recordCompletion(mode, duration) {
  if (!state.stats) state.stats = emptyStats();
  if (mode === "WORK") {
    state.stats.workCompleted += 1;
    state.stats.focusSeconds += duration;
    state.restTickets += 1;
    renderVibeState();
    saveAppSettings();
  } else {
    state.stats.restCompleted += 1;
    state.stats.restSeconds += duration;
    state.stats.cyclesCompleted += 1;
  }
  renderStats();
  saveStats();
}

function createTimerWorker() {
  const source = `
    const durations = { WORK: 25 * 60, REST: 5 * 60 };
    let mode = "WORK";
    let running = false;
    let timeLeft = durations.WORK;
    let endAt = 0;
    let timer = null;

    function emit(type, extra = {}) {
      postMessage({
        type,
        mode,
        running,
        timeLeft,
        duration: durations[mode],
        workDuration: durations.WORK,
        restDuration: durations.REST,
        ...extra
      });
    }

    function clearTicker() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    function ensureTicker() {
      if (!timer) timer = setInterval(tick, 250);
    }

    function switchMode(reason = "skip") {
      const from = mode;
      const completedDuration = durations[from];
      mode = from === "WORK" ? "REST" : "WORK";
      timeLeft = durations[mode];
      if (running) endAt = performance.now() + timeLeft * 1000;
      emit(reason === "complete" ? "complete" : "switched", { from, completedDuration });
    }

    function tick() {
      if (!running) {
        emit("tick");
        return;
      }
      const now = performance.now();
      timeLeft = Math.max(0, (endAt - now) / 1000);
      if (timeLeft <= 0.02) {
        switchMode("complete");
        return;
      }
      emit("tick");
    }

    self.onmessage = (event) => {
      const message = event.data || {};
      if (message.type === "configure") {
        durations.WORK = Math.max(60, Math.min(7200, Math.round(message.workDuration)));
        durations.REST = Math.max(60, Math.min(3600, Math.round(message.restDuration)));
        if (!running) timeLeft = durations[mode];
        emit("configured");
      }

      if (message.type === "start") {
        if (!running) {
          running = true;
          endAt = performance.now() + timeLeft * 1000;
          ensureTicker();
        }
        tick();
      }

      if (message.type === "pause") {
        if (running) {
          timeLeft = Math.max(0, (endAt - performance.now()) / 1000);
          running = false;
        }
        clearTicker();
        emit("paused");
      }

      if (message.type === "reset") {
        running = false;
        clearTicker();
        timeLeft = durations[mode];
        emit("reset");
      }

      if (message.type === "skip") {
        switchMode("skip");
      }

      if (message.type === "set-mode") {
        mode = message.mode === "REST" ? "REST" : "WORK";
        timeLeft = durations[mode];
        if (running) endAt = performance.now() + timeLeft * 1000;
        emit("mode");
      }
    };

    emit("ready");
  `;
  return new Worker(URL.createObjectURL(new Blob([source], { type: "application/javascript" })));
}

const worker = createTimerWorker();

worker.onmessage = (event) => {
  const message = event.data;
  state.mode = message.mode;
  state.running = message.running;
  state.timeLeft = message.timeLeft;
  state.duration = message.duration;
  state.workDuration = message.workDuration;
  state.restDuration = message.restDuration;

  if (message.type === "complete") {
    recordCompletion(message.from, message.completedDuration);
    pickCaption();
    if (state.mode === "REST") setBreathRunning(true);
  }

  renderTimer();
};

function configureTimer() {
  state.workDuration = Number(workMinutes.value) * 60;
  state.restDuration = Number(restMinutes.value) * 60;
  worker.postMessage({
    type: "configure",
    workDuration: state.workDuration,
    restDuration: state.restDuration,
  });
}

function pickCaption() {
  const group = captions[state.mode];
  timerCaption.textContent = group[Math.floor(Math.random() * group.length)];
}

function formatTime(seconds) {
  const rounded = Math.ceil(seconds);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function renderTimer() {
  const isRest = state.mode === "REST";
  app.classList.toggle("is-rest", isRest);
  statePill.textContent = isRest ? "休息 REST" : "专注 WORK";
  timerTitle.textContent = isRest ? "休息周期" : "专注周期";
  timeDisplay.textContent = formatTime(state.timeLeft);
  const progress = state.duration ? 1 - state.timeLeft / state.duration : 0;
  progressOrb.style.setProperty("--progress", Math.max(0, Math.min(1, progress)));
  toggleTimer.querySelector("span").textContent = state.running ? "Ⅱ" : "▶";
  toggleTimer.querySelector("b").textContent = state.running ? "暂停" : "启动";
  toggleTimer.setAttribute("aria-label", state.running ? "暂停" : "启动");
  renderMoney();
}

function setBreathRunning(running) {
  state.breathRunning = running;
  if (running) state.breathStart = performance.now();
  toggleBreath.textContent = running ? "暂停训练" : "开始训练";
}

function getMoneyRatePerSecond() {
  const salary = Math.max(0, Number(state.salaryMonthly) || 0);
  return salary / 22 / 8 / 3600;
}

function getEarnedAmount() {
  const completedFocus = state.stats?.focusSeconds || 0;
  const activeFocus = state.mode === "WORK" ? Math.max(0, state.duration - state.timeLeft) : 0;
  return (completedFocus + activeFocus) * getMoneyRatePerSecond();
}

function renderMoney() {
  const rate = getMoneyRatePerSecond();
  const earned = getEarnedAmount();
  const moneyText = `¥${earned.toFixed(2)}`;
  earningAmount.textContent = moneyText;
  earningRate.textContent = `约 ¥${rate.toFixed(3)} / 秒`;
  earningState.textContent = state.running && state.mode === "WORK" ? "赚钱中" : state.mode === "REST" ? "回血中" : "待机攒气";

  if (moneyText !== state.lastMoneyText) {
    earningAmount.classList.remove("is-pop");
    void earningAmount.offsetWidth;
    earningAmount.classList.add("is-pop");
    state.lastMoneyText = moneyText;
  }
}

function renderVibeState() {
  meritCount.textContent = `功德 ${state.merit}`;
  fishHits.textContent = `今日 ${state.fishHits} 响`;
  ticketCount.textContent = `${state.restTickets} 张`;
  useTicket.disabled = state.restTickets <= 0;
}

function renderOffworkCountdown() {
  const [hour = "18", minute = "00"] = state.offworkAt.split(":");
  const now = new Date();
  const target = new Date(now);
  target.setHours(Number(hour), Number(minute), 0, 0);
  if (target < now) target.setDate(target.getDate() + 1);

  const diffSeconds = Math.max(0, Math.floor((target - now) / 1000));
  const hours = Math.floor(diffSeconds / 3600);
  const mins = Math.floor((diffSeconds % 3600) / 60);
  const secs = diffSeconds % 60;
  offworkCountdown.textContent = `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function showFloat(text, origin) {
  const bubble = document.createElement("span");
  bubble.className = "float-text";
  bubble.textContent = text;
  const rect = origin?.getBoundingClientRect?.();
  bubble.style.setProperty("--float-left", `${rect ? rect.left + rect.width / 2 : window.innerWidth / 2}px`);
  bubble.style.setProperty("--float-top", `${rect ? rect.top : window.innerHeight / 2}px`);
  document.body.append(bubble);
  window.setTimeout(() => bubble.remove(), 1300);
}

function showRageLine(text = rageLines[Math.floor(Math.random() * rageLines.length)]) {
  const item = document.createElement("span");
  item.className = "rage-marquee";
  item.textContent = text;
  item.style.setProperty("--rage-top", `${Math.round(80 + Math.random() * Math.max(120, window.innerHeight * 0.38))}px`);
  document.body.append(item);
  window.setTimeout(() => item.remove(), 4300);
}

function spawnCoin() {
  if (state.bossMode || !coinLayer) return;
  const coin = document.createElement("span");
  coin.className = "coin";
  coin.textContent = "¥";
  coin.style.setProperty("--coin-left", `${18 + Math.random() * 64}%`);
  coin.style.setProperty("--coin-drift", `${Math.round(-90 + Math.random() * 180)}px`);
  coinLayer.append(coin);
  window.setTimeout(() => coin.remove(), 1700);
}

function playWoodfishSound() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(186, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(92, context.currentTime + 0.12);
    gain.gain.setValueAtTime(0.15, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.18);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.19);
    oscillator.onended = () => context.close();
  } catch {
    // Audio is optional; browsers may block it before user activation.
  }
}

function populateWheelPresetSelect() {
  wheelPresetSelect.textContent = "";
  const customOption = document.createElement("option");
  customOption.value = CUSTOM_PRESET_ID;
  customOption.textContent = "自定义当前";
  wheelPresetSelect.append(customOption);

  for (const preset of wheelPresets) {
    const option = document.createElement("option");
    option.value = preset.id;
    option.textContent = preset.label;
    wheelPresetSelect.append(option);
  }
}

function previewWheelItems() {
  return state.wheelItems
    .slice(0, 4)
    .map((item) => item.title)
    .join(" · ");
}

function setWheelPreset(presetId, options = {}) {
  const { save = true } = options;
  const preset = getWheelPreset(presetId);
  state.wheelPresetId = preset.id;
  state.wheelBasePresetId = preset.id;
  state.wheelItems = cloneWheelItems(preset.items);
  state.wheel.angle = -Math.PI / 2;
  state.wheel.omega = 0;
  state.wheel.spinning = false;
  state.wheel.chosenIndex = -1;
  wheelState.textContent = "待命";
  wheelResult.textContent = previewWheelItems();
  renderWheelControls();
  if (save) saveWheelConfig();
}

function setWheelCustom(options = {}) {
  const { immediate = false } = options;
  state.wheelPresetId = CUSTOM_PRESET_ID;
  state.wheel.chosenIndex = -1;
  wheelPresetSelect.value = CUSTOM_PRESET_ID;
  wheelResult.textContent = previewWheelItems();
  if (immediate) {
    saveWheelConfig();
  } else {
    queueSaveWheelConfig();
  }
}

function createWheelItem(title) {
  const index = state.wheelItems.length;
  return {
    id: `custom-${Date.now()}-${index}`,
    title,
    text: title,
    color: wheelColors[index % wheelColors.length],
  };
}

function truncateLabel(label, max = 6) {
  return label.length > max ? `${label.slice(0, max - 1)}…` : label;
}

function renderWheelControls() {
  if (!wheelPresetSelect.children.length) populateWheelPresetSelect();
  wheelPresetSelect.value = state.wheelPresetId;
  if (wheelPresetSelect.value !== state.wheelPresetId) wheelPresetSelect.value = CUSTOM_PRESET_ID;
  wheelCount.textContent = `${state.wheelItems.length} 项`;
  restoreWheelPreset.disabled = state.wheelPresetId !== CUSTOM_PRESET_ID && state.wheelBasePresetId === state.wheelPresetId;
  wheelOptionList.textContent = "";

  const fragment = document.createDocumentFragment();
  state.wheelItems.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "wheel-option-row";

    const chip = document.createElement("span");
    chip.className = "wheel-color-chip";
    chip.style.backgroundColor = item.color;

    const input = document.createElement("input");
    input.className = "wheel-option-input";
    input.value = item.title;
    input.maxLength = 24;
    input.dataset.index = index;
    input.setAttribute("aria-label", `轮盘选项 ${index + 1}`);

    const remove = document.createElement("button");
    remove.className = "mini-icon-btn";
    remove.type = "button";
    remove.textContent = "×";
    remove.dataset.index = index;
    remove.disabled = state.wheelItems.length <= 2;
    remove.setAttribute("aria-label", `移除 ${item.title}`);

    row.append(chip, input, remove);
    fragment.append(row);
  });

  wheelOptionList.append(fragment);
}

function syncPresets() {
  const work = String(Number(workMinutes.value));
  const rest = String(Number(restMinutes.value));
  presets.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.work === work && button.dataset.rest === rest);
  });
}

function resizeCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  const width = Math.max(1, Math.floor(rect.width * scale));
  const height = Math.max(1, Math.floor(rect.height * scale));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  return { width, height, scale };
}

const breathCtx = breathCanvas.getContext("2d");
const wheelCtx = wheelCanvas.getContext("2d");

function drawBreathing(now) {
  const { width, height } = resizeCanvas(breathCanvas);
  const cx = width / 2;
  const cy = height / 2;
  const min = Math.min(width, height);
  const elapsed = state.breathRunning ? (now - state.breathStart) / 1000 : 0;
  const t = ((elapsed % 12) + 12) % 12;
  const radius = min * (0.22 + 0.12 * Math.sin((2 * Math.PI * t) / 12 - Math.PI / 2));
  const outer = min * 0.42;
  const phase =
    t < 4
      ? { label: "吸气", left: 4 - t, hue: "45, 212, 191" }
      : t < 8
        ? { label: "停留", left: 8 - t, hue: "251, 191, 36" }
        : { label: "呼气", left: 12 - t, hue: "52, 211, 153" };

  breathCtx.clearRect(0, 0, width, height);
  breathCtx.save();
  breathCtx.translate(cx, cy);

  const halo = breathCtx.createRadialGradient(0, 0, radius * 0.2, 0, 0, outer);
  halo.addColorStop(0, `rgba(${phase.hue}, 0.32)`);
  halo.addColorStop(0.55, `rgba(${phase.hue}, 0.11)`);
  halo.addColorStop(1, "rgba(2, 6, 23, 0)");
  breathCtx.fillStyle = halo;
  breathCtx.beginPath();
  breathCtx.arc(0, 0, outer, 0, Math.PI * 2);
  breathCtx.fill();

  for (let i = 0; i < 3; i += 1) {
    breathCtx.strokeStyle = `rgba(${phase.hue}, ${0.2 - i * 0.045})`;
    breathCtx.lineWidth = Math.max(1, min * 0.006);
    breathCtx.beginPath();
    breathCtx.arc(0, 0, radius + i * min * 0.055, 0, Math.PI * 2);
    breathCtx.stroke();
  }

  const bubble = breathCtx.createRadialGradient(-radius * 0.26, -radius * 0.28, radius * 0.1, 0, 0, radius);
  bubble.addColorStop(0, "rgba(255, 255, 255, 0.82)");
  bubble.addColorStop(0.22, `rgba(${phase.hue}, 0.72)`);
  bubble.addColorStop(1, "rgba(13, 148, 136, 0.16)");
  breathCtx.fillStyle = bubble;
  breathCtx.beginPath();
  breathCtx.arc(0, 0, radius, 0, Math.PI * 2);
  breathCtx.fill();

  breathCtx.restore();
  breathPhase.textContent = phase.label;
  breathSeconds.textContent = Math.max(1, Math.ceil(phase.left));
  breathCounter.textContent = state.breathRunning ? "运行中" : "4-4-4";
}

function drawWheel(now) {
  const { width, height } = resizeCanvas(wheelCanvas);
  const wheel = state.wheel;
  const items = state.wheelItems;
  const dt = Math.min(0.04, (now - wheel.lastFrame) / 1000 || 0);
  wheel.lastFrame = now;

  if (items.length < 2) {
    wheelCtx.clearRect(0, 0, width, height);
    return;
  }

  if (wheel.spinning) {
    wheel.angle += wheel.omega * dt;
    wheel.omega *= Math.exp(-1.75 * dt);
    if (Math.abs(wheel.omega) < 0.22) {
      wheel.spinning = false;
      wheel.omega = 0;
      const index = selectedWheelIndex(wheel.angle);
      wheel.chosenIndex = index;
      wheelResult.textContent = `${items[index].title} · ${items[index].text || items[index].title}`;
      wheelState.textContent = "完成";
    }
  }

  wheelCtx.clearRect(0, 0, width, height);
  const cx = width / 2;
  const cy = height / 2 + height * 0.03;
  const radius = Math.min(width, height) * 0.36;
  const arc = (Math.PI * 2) / items.length;
  const labelFontSize = Math.max(8, Math.min(14, radius * (items.length > 24 ? 0.075 : 0.095)));

  wheelCtx.save();
  wheelCtx.translate(cx, cy);
  wheelCtx.rotate(wheel.angle);

  items.forEach((item, index) => {
    wheelCtx.beginPath();
    wheelCtx.moveTo(0, 0);
    wheelCtx.arc(0, 0, radius, index * arc, (index + 1) * arc);
    wheelCtx.closePath();
    wheelCtx.fillStyle = item.color;
    wheelCtx.globalAlpha = index === wheel.chosenIndex && !wheel.spinning ? 0.96 : 0.78;
    wheelCtx.fill();
    wheelCtx.globalAlpha = 1;
    wheelCtx.strokeStyle = "rgba(2, 6, 23, 0.42)";
    wheelCtx.lineWidth = 2;
    wheelCtx.stroke();

    wheelCtx.save();
    wheelCtx.rotate(index * arc + arc / 2);
    wheelCtx.textAlign = "right";
    wheelCtx.textBaseline = "middle";
    wheelCtx.fillStyle = "#082f49";
    wheelCtx.font = `700 ${labelFontSize}px ui-sans-serif, system-ui`;
    wheelCtx.fillText(truncateLabel(item.title, items.length > 24 ? 5 : 6), radius * 0.9, 0);
    wheelCtx.restore();
  });

  wheelCtx.beginPath();
  wheelCtx.arc(0, 0, radius * 0.18, 0, Math.PI * 2);
  wheelCtx.fillStyle = "rgba(2, 6, 23, 0.82)";
  wheelCtx.fill();
  wheelCtx.strokeStyle = "rgba(255, 255, 255, 0.22)";
  wheelCtx.stroke();
  wheelCtx.restore();

  wheelCtx.save();
  wheelCtx.translate(cx, cy - radius - 8);
  wheelCtx.fillStyle = "#e0f2fe";
  wheelCtx.beginPath();
  wheelCtx.moveTo(0, 0);
  wheelCtx.lineTo(-13, -22);
  wheelCtx.lineTo(13, -22);
  wheelCtx.closePath();
  wheelCtx.fill();
  wheelCtx.restore();
}

function selectedWheelIndex(angle) {
  const arc = (Math.PI * 2) / state.wheelItems.length;
  const pointerAngle = -Math.PI / 2;
  const normalized = ((pointerAngle - angle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
  return Math.floor(normalized / arc) % state.wheelItems.length;
}

function animationLoop(now) {
  drawBreathing(now);
  drawWheel(now);
  renderMoney();
  renderOffworkCountdown();
  if (state.running && state.mode === "WORK" && now - state.lastCoinAt > 760) {
    spawnCoin();
    state.lastCoinAt = now;
  }
  requestAnimationFrame(animationLoop);
}

function startWheel() {
  if (state.wheelItems.length < 2) return;
  const wheel = state.wheel;
  wheel.spinning = true;
  wheel.chosenIndex = -1;
  wheel.lastFrame = performance.now();
  wheel.omega = 8 + Math.random() * 5.5;
  wheelState.textContent = "旋转";
  wheelResult.textContent = " ";
}

toggleTimer.addEventListener("click", () => {
  worker.postMessage({ type: state.running ? "pause" : "start" });
});

resetTimer.addEventListener("click", () => {
  worker.postMessage({ type: "reset" });
  setBreathRunning(false);
});

skipTimer.addEventListener("click", () => {
  worker.postMessage({ type: "skip" });
  pickCaption();
});

focusView.addEventListener("click", () => {
  app.classList.toggle("is-immersive");
});

toggleBreath.addEventListener("click", () => {
  setBreathRunning(!state.breathRunning);
});

spinWheel.addEventListener("click", startWheel);

salaryInput.addEventListener("input", () => {
  state.salaryMonthly = Math.max(0, Math.min(999999, Number(salaryInput.value) || 0));
  renderMoney();
  queueSaveAppSettings();
});

offworkTime.addEventListener("change", () => {
  state.offworkAt = offworkTime.value || "18:00";
  renderOffworkCountdown();
  saveAppSettings();
});

woodfishButton.addEventListener("click", () => {
  state.merit += 1;
  state.fishHits += 1;
  const text = ritualLines[Math.floor(Math.random() * ritualLines.length)];
  ritualLine.textContent = text;
  playWoodfishSound();
  renderVibeState();
  showFloat("功德 +1", woodfishButton);
  saveAppSettings();
});

useTicket.addEventListener("click", () => {
  if (state.restTickets <= 0) return;
  state.restTickets -= 1;
  setBreathRunning(true);
  vibeLine.textContent = "回血券已核销，身体优先级临时置顶。";
  renderVibeState();
  showFloat("回血 +1", useTicket);
  saveAppSettings();
});

rageButton.addEventListener("click", () => {
  const text = rageLines[Math.floor(Math.random() * rageLines.length)];
  vibeLine.textContent = text;
  showRageLine(text);
});

statusButton.addEventListener("click", () => {
  const current = worksona.textContent;
  const nextPool = worksonas.filter((item) => item !== current);
  const next = nextPool[Math.floor(Math.random() * nextPool.length)];
  worksona.textContent = next;
  vibeLine.textContent = `当前人设：${next}`;
});

luckButton.addEventListener("click", () => {
  const text = luckLines[Math.floor(Math.random() * luckLines.length)];
  vibeLine.textContent = text;
  showFloat("签文已出", luckButton);
});

bossToggle.addEventListener("click", () => {
  state.bossMode = !state.bossMode;
  app.classList.toggle("is-boss", state.bossMode);
  bossToggle.textContent = state.bossMode ? "恢复" : "老板键";
  vibeLine.textContent = state.bossMode ? "已切换会议纪要模式。" : "牛马皮肤恢复，继续搞钱。";
});

wheelPresetSelect.addEventListener("change", () => {
  if (wheelPresetSelect.value === CUSTOM_PRESET_ID) {
    state.wheelPresetId = CUSTOM_PRESET_ID;
    renderWheelControls();
    saveWheelConfig();
    return;
  }
  setWheelPreset(wheelPresetSelect.value);
});

wheelAddForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = wheelNewOption.value.trim();
  if (!title) return;
  state.wheelItems.push(createWheelItem(title));
  wheelNewOption.value = "";
  setWheelCustom({ immediate: true });
  renderWheelControls();
});

restoreWheelPreset.addEventListener("click", () => {
  setWheelPreset(state.wheelBasePresetId || wheelPresets[0].id);
});

wheelOptionList.addEventListener("input", (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || !input.classList.contains("wheel-option-input")) return;
  const index = Number(input.dataset.index);
  if (!Number.isInteger(index) || !state.wheelItems[index]) return;
  const title = input.value.trim() || `选项 ${index + 1}`;
  state.wheelItems[index].title = title;
  state.wheelItems[index].text = title;
  setWheelCustom();
});

wheelOptionList.addEventListener("click", (event) => {
  const button = event.target;
  if (!(button instanceof HTMLButtonElement) || !button.classList.contains("mini-icon-btn")) return;
  const index = Number(button.dataset.index);
  if (!Number.isInteger(index) || state.wheelItems.length <= 2) return;
  state.wheelItems.splice(index, 1);
  state.wheelItems.forEach((item, itemIndex) => {
    item.color = item.color || wheelColors[itemIndex % wheelColors.length];
  });
  setWheelCustom({ immediate: true });
  renderWheelControls();
});

for (const input of [workMinutes, restMinutes]) {
  input.addEventListener("change", () => {
    input.value = Math.round(Math.max(Number(input.min), Math.min(Number(input.max), Number(input.value) || Number(input.min))));
    syncPresets();
    configureTimer();
  });
}

presets.forEach((button) => {
  button.addEventListener("click", () => {
    workMinutes.value = button.dataset.work;
    restMinutes.value = button.dataset.rest;
    syncPresets();
    configureTimer();
  });
});

window.addEventListener("keydown", (event) => {
  const target = event.target;
  const editing = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
  if (editing) return;

  if (event.code === "Space") {
    event.preventDefault();
    worker.postMessage({ type: state.running ? "pause" : "start" });
  }

  if (event.key === "Escape") {
    app.classList.remove("is-immersive");
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
});

window.addEventListener("resize", () => {
  resizeCanvas(breathCanvas);
  resizeCanvas(wheelCanvas);
});

loadStats();
loadWheelConfig();
loadAppSettings();
configureTimer();
pickCaption();
renderTimer();
requestAnimationFrame(animationLoop);
