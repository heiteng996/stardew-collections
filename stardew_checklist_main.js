import * as Y from "https://esm.run/yjs@13.6.10";
import { WebrtcProvider as P } from "https://cdn.skypack.dev/y-webrtc";

const ROOM = "stardew-collections-room-v4";
const STORAGE_KEY = `sv_state_${ROOM}`;
const doc = new Y.Doc();
let provider = null;

// ---- 初始化 WebRTC ----
const SIGNALING = ['wss://y-websocket-vwdn.onrender.com'];
try {
  provider = new P(ROOM, doc, { signaling: SIGNALING, peerOpts: { trickle: true } });
} catch (e) {
  console.warn("WebRTC 初始化失败（继续离线本地模式）：", e);
}

const yState = doc.getMap("state");

// ---- 本地存档 ----
function saveLocal() {
  const obj = typeof yState.toJSON === "function" ? yState.toJSON() : Object.fromEntries(yState.entries());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
}

function loadLocal() {
  try {
    const txt = localStorage.getItem(STORAGE_KEY);
    if (!txt) return;
    const obj = JSON.parse(txt);
    for (const k of Array.from(yState.keys())) yState.delete(k);
    for (const [k, v] of Object.entries(obj)) yState.set(k, v);
  } catch (e) {
    console.warn("本地存档读取失败：", e);
  }
}
loadLocal();
yState.observe(saveLocal);

// ---- 状态显示 ----
const statusEl = document.getElementById("status");
function setStatus(text) { if (statusEl) statusEl.textContent = text; }
setStatus("连接中…");
if (provider && provider.on) {
  provider.once("synced", () => saveLocal());
  provider.on("status", e => {
    setStatus(e.status === "connected" ? "✅ 已连接" : "🔌 断开连接");
  });
} else {
  setStatus("🧩 本地模式");
}
window.addEventListener("error", e => console.error(e.error || e.message));
window.addEventListener("unhandledrejection", e => console.error(e.reason));

// ---- 数据 ----
const D = [
  { area: "温室", unlock: "温室", bundles: [
    { title:"春夏秋收集包", items:[{name:"防风草",season:"春"},{name:"青豆",season:"春"},{name:"花椰菜",season:"春"},{name:"土豆",season:"春"},{name:"西红柿",season:"夏"},{name:"辣椒",season:"夏"},{name:"蓝莓",season:"夏"},{name:"甜瓜",season:"夏"},{name:"玉米",season:"秋"},{name:"茄子",season:"秋"},{name:"南瓜",season:"秋"},{name:"山药",season:"秋"}] },
    { title:"高品质作物收集包（多选3）→罐头瓶", required:3, items:[{name:"金星防风草(5)",season:"春"},{name:"金星甜瓜(5)",season:"夏"},{name:"金星玉米(5)",season:"夏秋"},{name:"金星南瓜(5)",season:"秋"}] },
    { title:"工匠收集包（多选6）→小桶", required:6, items:[{name:"松露油",note:"松露放入产油机制作"},{name:"布料",note:"织布机，回收湿透的报纸，木乃伊"},{name:"山羊奶酪",note:"压酪机"},{name:"奶酪",note:"压酪机"},{name:"蜂蜜",note:"蜂房"},{name:"果酱",note:"罐头瓶"},{name:"杏子",season:"春"},{name:"樱桃",season:"春"},{name:"橙子",season:"夏"},{name:"桃子",season:"夏"},{name:"苹果",season:"秋"},{name:"石榴",season:"秋"}] },
    { title:"动物收集包（多选5）→压酪机", required:5, items:[{name:"大壶牛奶"},{name:"棕色大鸡蛋"},{name:"大鸡蛋"},{name:"大瓶羊奶"},{name:"动物毛"},{name:"鸭蛋"}] }
  ]},
  { area: "矿车", unlock:"矿车", bundles:[
    { title:"地理学家", items:[{name:"石英"},{name:"地晶"},{name:"泪晶"},{name:"火水晶"}] },
    { title:"冒险家（多选2）", required:2, items:[{name:"史莱姆(99)"},{name:"蝙蝠翅膀(10)"},{name:"太阳精华"},{name:"暗影精华"}] },
    { title:"铁匠", items:[{name:"铜锭"},{name:"铁锭"},{name:"金锭"}] }
  ]},
  {
    area: "NPC友谊", unlock: "NPC友谊",
    bundles: [
      { title:"染料→种子生产机", items:[
        {name:"红叶卷心菜", season:"夏"}, {name:"向日葵", season:"夏秋"}, {name:"红蘑菇"}, {name:"海胆"}, {name:"鸭毛"},
        {name:"海蓝宝石"}
      ]},
      { title:"厨师→粉红蛋糕(3)", items:[ {name:"虞美人", season:"夏" }, {name:"蕨菜", loc:"秘密森林", season:"夏" }, {name:"枫糖浆"}, {name:"松露", note:"猪" }, {name:"生鱼寿司"}, {name:"煎鸡蛋"} ] },
      { title:"土地研究→回收机", items:[ {name:"鹦鹉螺", loc:"沙滩", season:"冬"}, {name:"紫蘑菇"}, {name:"鲢鱼",loc:"湖中/河流"}, {name:"冰封晶球",loc:"矿井40-79"} ] },
      { title:"饲料→加热器", required:2, items:[ {name:"小麦(10)",season:"夏秋"}, {name:"苹果(3)", season:"秋" }, {name:"干草(10)", note:"玛妮牧场购买" } ] },
      { title:"魔法师→金锭(5)", items:[ {name:"石榴", season:"秋" }, {name:"橡树树脂"}, {name:"果酒", note:"小桶" }, {name:"兔子的脚"} ] }
    ]
  },
  {
    area: "移除巨石", unlock: "移除巨石",
    bundles:[
      {
        title:"鱼",
        items:[
          {name:"太阳鱼", loc:"河中", season:"春夏", time:"6～19" },
          {name:"鲶鱼", loc:"河中", season:"春秋", note:"或者夏季雨天" },
          {name:"西鲱", loc:"河中", season:"春夏秋", note:"雨天" },
          {name:"鲤鱼", loc:"湖中", season:"春夏秋" },
          {name:"鳗鱼", loc:"海洋", season:"春秋", time:"16～26", note:"雨天" },
          {name:"沙丁鱼", loc:"海洋", season:"春秋冬", time:"6～19" },
          {name:"鲟鱼", loc:"湖中", season:"夏冬", time:"6～19" },
          {name:"河豚", loc:"海洋", season:"夏", time:"12～16" },
          {name:"红鲷鱼", loc:"海洋", season:"夏秋", time:"6～19", note:"雨天" },
          {name:"罗非鱼", loc:"海洋", season:"夏秋", time:"6～14" },
          {name:"金枪鱼", loc:"海洋", season:"夏冬", time:"6～19" },
          {name:"大眼鱼", loc:"河中", season:"秋", time:"12～26", note:"雨天" },
          {name:"虎纹鳟鱼", loc:"河中", season:"秋冬", time:"6～19" },
          {name:"鲷鱼", loc:"河中", time:"6～14" },
          {name:"大嘴鲈鱼", loc:"湖中", time:"6～19" },
          {name:"大头鱼", loc:"湖中" },
          {name:"鬼鱼", loc:"矿井" },
          {name:"沙鱼", loc:"沙漠" },
          {name:"木跃鱼", loc:"秘密森林" }
        ]
      },
      {
        title:"蟹笼（多选5）",
        required:5,
        items:[
          {name:"龙虾", note:"海洋" }, {name:"小龙虾", note:"淡水" }, {name:"螃蟹", note:"海洋" }, {name:"鸟蛤", note:"海洋" }, {name:"蚌", note:"海洋" }, 
          {name:"虾", note:"海洋" },{name:"蜗牛", note:"淡水" }, {name:"玉黍螺", note:"淡水" }, {name:"牡蛎", note:"海洋" }, {name:"蛤", note:"海洋" } 
        ]
      }
    ]
  },
  {
    area: "桥梁修理", unlock: "桥梁修理",
    bundles:[
      {
        title:"采集收集包",
        items:[
          { name:"野山葵", season:"春" },
          { name:"黄水仙", season:"春" },
          { name:"韭葱", season:"春" },
          { name:"蒲公英", season:"春" },
          { name:"葡萄", season:"夏" },
          { name:"香味浆果", season:"夏" },
          { name:"甜豌豆", season:"夏" },
          { name:"普通蘑菇", season:"秋" },
          { name:"野梅", season:"秋" },
          { name:"榛子", season:"秋" },
          { name:"黑莓", season:"秋" },
          { name:"冬根", season:"冬" },
          { name:"水晶果", season:"冬" },
          { name:"雪山药", season:"冬" },
          { name:"番红花", season:"冬" }
        ]
      },
      {
        title:"建筑收集包",
        items:[
          { name:"木材（99）" },
          { name:"木材（99）" },
          { name:"石头（99）" },
          { name:"硬木（10）" }
        ]
      },
      {
        title:"异国情调收集包（多选4）",
        items:[
          { name:"羊肚菌", loc:"秘密森林", season:"春" },
          { name:"椰子", loc:"沙漠" },
          { name:"仙人掌果子", loc:"沙漠" },
          { name:"山洞萝卜" },
          { name:"红蘑菇" },
          { name:"紫蘑菇" },
          { name:"枫糖浆" },
          { name:"橡树树脂" },
          { name:"松焦油" }
        ]
      }
    ]
  }
];

// ---- 安全季节函数 ----
const g = s => {
  if (!s) return "";
  return s.includes("春") ? "#ffe8ef"
    : s.includes("夏") ? "#fff7d6"
    : s.includes("秋") ? "#ffe5c0"
    : s.includes("冬") ? "#e5f3ff"
    : "";
};
const B = s => {
  if (!s) return "";
  const has = c => s.includes(c);
  const arr = [];
  if (has("春")) arr.push("🟢春");
  if (has("夏")) arr.push("🟡夏");
  if (has("秋")) arr.push("🟠秋");
  if (has("冬")) arr.push("🔵冬");
  return arr.join(" ");
};

// ---- 勾选状态 ----
const keyOf = (a,b,c)=>`${a}|${b}|${c}`;
const getChecked = k => yState.get(`${k}:checked`) === true;
const setChecked = (k,v) => yState.set(`${k}:checked`,!!v);

// ---- 导入导出 ----
document.getElementById("exportBtn").onclick = () => {
  const stateObj = typeof yState.toJSON === "function" ? yState.toJSON() : Object.fromEntries(yState.entries());
  const blob = new Blob([JSON.stringify({state:stateObj},null,2)], {type:"application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "stardew_checklist_backup.json";
  a.click();
};
document.getElementById("importBtn").onclick = async () => {
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = "application/json";
  inp.onchange = async () => {
    const obj = JSON.parse(await inp.files[0].text());
    if (obj.state) {
      for (const k of Array.from(yState.keys())) yState.delete(k);
      for (const [k,v] of Object.entries(obj.state)) yState.set(k,v);
    }
  };
  inp.click();
};
document.getElementById("resetBtn").onclick = () => {
  if (confirm("清空所有勾选？")) {
    for (const k of Array.from(yState.keys())) yState.delete(k);
    localStorage.removeItem(STORAGE_KEY);
  }
};

// ---- 渲染 ----
const grid = document.getElementById("grid");
const overall = document.getElementById("overall");
const q = document.getElementById("q");
q.addEventListener("input", render);
yState.observe(render);

function matchItem(it, term){
  if (!term) return true;
  const hay = [it.name,it.loc,it.weather,it.time,it.season,it.note].filter(Boolean).join(" ").toLowerCase();
  return hay.includes(term);
}

function render(){
  grid.innerHTML = "";
  const term = q.value.trim().toLowerCase();
  let totalNeed = 0, totalDone = 0;
  for (const area of D){
    const areaBundlesVisible = area.bundles.filter(b => b.items.some(it => matchItem(it, term)));
    if (!areaBundlesVisible.length) continue;

    const wrap = document.createElement("div");
    wrap.className = "area";
    const head = document.createElement("div");
    head.className = "areaHeader";
    const name = document.createElement("div");
    name.className = "areaName";
    name.textContent = area.area;
    head.appendChild(name);
    if (area.unlock){
      const badge = document.createElement("div");
      badge.className = "areaUnlock";
      badge.textContent = `完成此区 → 解锁：${area.unlock}`;
      head.appendChild(badge);
    }
    wrap.appendChild(head);

    let allBundlesDone = true;

    for (const b of area.bundles){
      const vis = b.items.filter(it => matchItem(it, term));
      if (!vis.length) continue;

      const need = Math.min(b.required ?? b.items.length, b.items.length);
      const doneCnt = b.items.reduce((n,it)=> n + (getChecked(keyOf(area.area,b.title,it.name))?1:0), 0);
      totalNeed += need;
      totalDone += Math.min(doneCnt, need);

      const bundle = document.createElement("div");
      bundle.className = "bundle";
      if (doneCnt >= need) bundle.classList.add("completed"); else allBundlesDone = false;

      const title = document.createElement("div");
      title.className = "bundleTitle";
      const left = document.createElement("div");
      left.style.display = "flex";
      left.style.gap = "8px";
      left.style.alignItems = "center";
      const tSpan = document.createElement("span");
      tSpan.textContent = b.title;
      left.appendChild(tSpan);
      if (b.required){
        const req = document.createElement("span");
        req.className = "bundleReq";
        req.textContent = `需要 ${need} 项`;
        left.appendChild(req);
      }
      title.appendChild(left);

      const right = document.createElement("div");
      const progress = document.createElement("span");
      progress.className = "count";
      progress.textContent = `${Math.min(doneCnt, need)}/${need}`;
      right.appendChild(progress);
      if (doneCnt >= need){
        const ok = document.createElement("span");
        ok.className = "bundleDone";
        ok.textContent = "完成";
        ok.style.marginLeft = "8px";
        right.appendChild(ok);
      }
      title.appendChild(right);
      bundle.appendChild(title);

      for (const it of vis){
        const k = keyOf(area.area, b.title, it.name);
        const shell = document.createElement("div");
        shell.className = "row";
        const bg = g(it.season);
        if (bg) shell.style.background = bg;

        const top = document.createElement("div");
        top.className = "rowTop";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = getChecked(k);
        cb.onchange = ()=> setChecked(k, cb.checked);
        const label = document.createElement("span");
        const seasonTxt = B(it.season);
        label.textContent = it.name + (seasonTxt ? `  ${seasonTxt}` : "");
        top.appendChild(cb);
        top.appendChild(label);
        shell.appendChild(top);

        const metaParts = [];
        if (it.loc) metaParts.push(`位置：${it.loc}`);
        if (it.weather) metaParts.push(`天气：${it.weather}`);
        if (it.time) metaParts.push(`时间：${it.time}`);
        if (it.note) metaParts.push(it.note);
        if (metaParts.length){
          const meta = document.createElement("div");
          meta.className = "meta";
          meta.textContent = metaParts.join("　");
          shell.appendChild(meta);
        }
        bundle.appendChild(shell);
      }

      wrap.appendChild(bundle);
    }

    wrap.classList.toggle("completed", allBundlesDone);
    grid.appendChild(wrap);
  }
  overall.textContent = `已完成 ${totalDone} / ${totalNeed}`;
}
render();
