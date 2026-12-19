const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>علوشي - بوابة الاستعلام</title>
<link href="https://googleapis.com" rel="stylesheet">
<style>
  * { box-sizing: border-box; font-family: 'Cairo', Tahoma, sans-serif; }
  body { margin: 0; background: #eef2f6; color: #0f172a; padding-bottom: 35px; }
  .ticker-wrap { background: linear-gradient(90deg, #090d16, #1e293b); padding: 8px 0; overflow: hidden; white-space: nowrap; border-bottom: 2px solid #38bdf8; }
  .ticker-line { display: inline-flex; align-items: center; gap: 8px; padding-right: 100%; animation: scrollLeftToRight 16s linear infinite; font-size: 13px; font-weight: 700; color: #f8fafc; }
  .ticker-badge { background: linear-gradient(135deg, #0284c7, #38bdf8); color: #fff; padding: 2px 10px; border-radius: 12px; font-size: 11px; font-weight: 900; }
  @keyframes scrollLeftToRight { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
  header { background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 65%, #0284c7 100%); color: #fff; padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 6px 18px rgba(15, 23, 42, 0.25); border-bottom-left-radius: 22px; border-bottom-right-radius: 22px; }
  .brand-right { display: flex; align-items: center; gap: 10px; }
  .logo-box { min-width: 46px; height: 44px; padding: 0 9px; border-radius: 14px; background: #090d16; border: 2px solid #fbbf24; box-shadow: 0 0 12px rgba(251, 191, 36, 0.5); display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 16px; color: #fbbf24; flex-shrink: 0; }
  .header-title { font-size: 20px; font-weight: 900; color: #fff; margin: 0; }
  .header-badge { background: rgba(255, 255, 255, 0.16); color: #fde047; padding: 3px 10px; border-radius: 14px; font-size: 11px; font-weight: 700; border: 1px solid rgba(253, 224, 71, 0.3); }
  .header-btns { display: flex; gap: 7px; }
  .btn-top-contact { background: linear-gradient(135deg, #059669, #10b981); color: #fff; text-decoration: none; padding: 7px 13px; border-radius: 20px; font-size: 12px; font-weight: 700; }
  .btn-top-lock { background: linear-gradient(135deg, #be123c, #e11d48); color: #fff; border: none; padding: 7px 13px; border-radius: 20px; font-size: 12px; font-weight: 700; cursor: pointer; }
  .container { padding: 15px; max-width: 650px; margin: auto; }
  .lock-screen { position: fixed; inset: 0; background: radial-gradient(circle at top, #1e3a8a, #090d16 85%); color: #fff; z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px; }
  .lock-box { background: rgba(15, 23, 42, 0.96); padding: 28px 22px; border-radius: 24px; width: 100%; max-width: 400px; text-align: center; box-shadow: 0 20px 40px rgba(0,0,0,0.6); border: 1.5px solid rgba(251, 191, 36, 0.45); }
  .lock-logo { min-width: 76px; height: 66px; padding: 0 15px; border-radius: 20px; margin: 0 auto 14px; background: #090d16; border: 3px solid #fbbf24; box-shadow: 0 0 20px rgba(251, 191, 36, 0.55); display: inline-flex; align-items: center; justify-content: center; font-size: 25px; font-weight: 900; color: #fbbf24; }
  .lock-box h2 { margin: 0 0 6px; color: #fbbf24; font-size: 22px; font-weight: 900; }
  .lock-box p { font-size: 13px; color: #cbd5e1; margin-bottom: 16px; }
  .lock-box input { width: 100%; padding: 13px; border-radius: 14px; border: 2px solid #334155; background: #090d16; color: #fff; text-align: center; font-size: 17px; font-weight: 700; margin-bottom: 12px; outline: none; }
  .btn-act { width: 100%; padding: 13px; border-radius: 14px; border: none; background: linear-gradient(135deg, #2563eb, #0284c7); color: #fff; font-size: 16px; font-weight: 900; cursor: pointer; }
  .btn-contact-lock { display: inline-block; width: 100%; margin-top: 10px; padding: 11px; border-radius: 14px; background: linear-gradient(135deg, #059669, #10b981); color: #fff; text-decoration: none; font-size: 14px; font-weight: 700; }
  .lock-msg { color: #fda4af; font-size: 13px; margin-top: 10px; min-height: 18px; }
  .search-card { background: #fff; border-radius: 24px; padding: 18px; box-shadow: 0 10px 25px rgba(15, 23, 42, 0.08); border: 1.5px solid #e2e8f0; }
  .scope-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; font-size: 14px; font-weight: 900; color: #1d4ed8; background: #eff6ff; padding: 8px 14px; border-radius: 14px; }
  .btn-reset-gov { background: #fee2e2; color: #e11d48; border: none; padding: 4px 10px; border-radius: 10px; font-size: 12px; font-weight: 700; cursor: pointer; }
  .input-pill { width: 100%; padding: 12px 16px; border: 1.5px solid #cbd5e1; border-radius: 16px; font-size: 15px; background: #f8fafc; color: #0f172a; outline: none; margin-bottom: 10px; text-align: center; font-weight: 700; transition: 0.2s; }
  .input-pill:focus { border-color: #2563eb; background: #fff; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15); }
  .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-bottom: 13px; }
  .row-2 .input-pill { margin-bottom: 0; font-size: 13px; padding: 12px 10px; }
  .action-row { display: grid; grid-template-columns: 2.2fr 1fr; gap: 9px; }
  .btn-search-main { padding: 13px; border: none; border-radius: 16px; background: linear-gradient(135deg, #1d4ed8, #0284c7); color: #fff; font-size: 16px; font-weight: 900; cursor: pointer; box-shadow: 0 5px 15px rgba(29, 78, 216, 0.3); }
  .btn-search-clear { padding: 13px; border: none; border-radius: 16px; background: linear-gradient(135deg, #be123c, #e11d48); color: #fff; font-size: 14px; font-weight: 700; cursor: pointer; }
  .gov-section-title { text-align: center; font-size: 14px; font-weight: 900; color: #1e293b; margin: 18px 0 12px; }
  .gov-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; }
  .gov-btn { background: linear-gradient(135deg, #1e40af, #2563eb); color: #fff; border: none; padding: 12px 6px; border-radius: 16px; font-size: 14px; font-weight: 700; cursor: pointer; box-shadow: 0 4px 10px rgba(30, 64, 175, 0.2); transition: 0.15s; }
  .gov-btn.active { background: linear-gradient(135deg, #090d16, #1e293b); color: #fbbf24; border: 2px solid #fbbf24; box-shadow: 0 0 14px rgba(251, 191, 36, 0.45); transform: scale(1.03); }
  .gov-btn.span-full { grid-column: 1 / -1; }
  #screen2, #screen3 { display: none; }
  .top-nav-bar { display: flex; justify-content: space-between; align-items: center; background: #fff; padding: 11px 15px; border-radius: 18px; margin-bottom: 14px; box-shadow: 0 4px 12px rgba(0,0,0,0.06); }
  .btn-new-search { background: linear-gradient(135deg, #be123c, #e11d48); color: #fff; border: none; padding: 8px 16px; border-radius: 14px; font-size: 13px; font-weight: 700; cursor: pointer; }
  .count-pill { display: flex; align-items: center; gap: 8px; font-weight: 900; font-size: 14px; color: #0f172a; }
  .res-card { background: linear-gradient(145deg, #ffffff, #f0f9ff); border-radius: 22px; padding: 16px; margin-bottom: 15px; box-shadow: 0 8px 22px rgba(2, 132, 199, 0.14); border: 1.5px solid #bae6fd; border-right: 6px solid #0284c7; }
  .res-card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1.5px dashed #cbd5e1; }
  .res-fullname { font-size: 18px; font-weight: 900; color: #0c4a6e; }
  .gov-pill { background: linear-gradient(135deg, #0284c7, #2563eb); color: #fff; padding: 4px 14px; border-radius: 16px; font-size: 12px; font-weight: 700; }
  .res-info-box { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; font-size: 13px; margin-bottom: 13px; }
  .res-info-box > div { padding: 9px 11px; border-radius: 12px; color: #1e293b; }
  .res-info-box > div:nth-child(1) { border-right: 4px solid #3b82f6; background: #eff6ff; }
  .res-info-box > div:nth-child(2) { border-right: 4px solid #10b981; background: #ecfdf5; }
  .res-info-box > div:nth-child(3) { border-right: 4px solid #f59e0b; background: #fffbeb; }
  .res-info-box > div:nth-child(4) { border-right: 4px solid #8b5cf6; background: #f5f3ff; }
  .res-info-box .full-line { grid-column: 1 / -1; background: #f8fafc; border-right: 4px solid #0ea5e9; border: 1px solid #e2e8f0; }
  .btn-show-fam { width: 100%; padding: 12px; border: none; border-radius: 15px; background: linear-gradient(135deg, #0284c7, #1d4ed8); color: #fff; font-size: 15px; font-weight: 900; cursor: pointer; box-shadow: 0 4px 12px rgba(29, 78, 216, 0.3); }
  .det-summary { background: linear-gradient(145deg, #ffffff, #fefce8); border-radius: 20px; padding: 14px; margin-bottom: 15px; border: 1.5px solid #fde047; box-shadow: 0 6px 16px rgba(245, 158, 11, 0.15); display: grid; grid-template-columns: 1fr 1fr; gap: 9px; font-size: 13px; }
  .det-summary > div { padding: 9px 11px; border-radius: 12px; }
  .det-summary > div:nth-child(1) { border-right: 4px solid #2563eb; background: #eff6ff; }
  .det-summary > div:nth-child(2) { border-right: 4px solid #059669; background: #ecfdf5; }
  .det-summary > div:nth-child(3) { border-right: 4px solid #d97706; background: #fffbeb; }
  .det-summary > div:nth-child(4) { border-right: 4px solid #7c3aed; background: #f5f3ff; }
  .det-summary > div:nth-child(5) { border-right: 4px solid #0891b2; background: #ecfeff; }
  .det-summary > div:nth-child(6) { border-right: 4px solid #e11d48; background: #fff1f2; }
  .det-summary .full { grid-column: 1 / -1; }
  .det-summary small { display: block; color: #475569; font-size: 11px; margin-bottom: 2px; font-weight: 700; }
  .det-summary strong { color: #0f172a; font-size: 14px; font-weight: 900; }
  .btn-copy-person { grid-column: 1 / -1; padding: 11px; border: none; border-radius: 12px; background: linear-gradient(135deg, #059669, #10b981); color: #fff; font-size: 14px; font-weight: 900; cursor: pointer; margin-top: 4px; }
  .table-hint { font-size: 13px; color: #1d4ed8; font-weight: 900; margin-bottom: 8px; display: flex; justify-content: space-between; }
  .table-scroll-wrap { width: 100%; overflow-x: auto; background: #fff; border-radius: 18px; border: 2px solid #38bdf8; box-shadow: 0 6px 18px rgba(2, 132, 199, 0.12); }
  table.fam-table { width: 100%; min-width: 780px; border-collapse: collapse; font-size: 14px; text-align: right; }
  table.fam-table th { background: linear-gradient(135deg, #090d16, #1d4ed8); color: #fbbf24; padding: 14px 12px; white-space: nowrap; font-weight: 900; }
  table.fam-table td { padding: 13px 12px; border-bottom: 1.5px solid #e2e8f0; white-space: nowrap; font-weight: 700; }
  table.fam-table tr:nth-child(even) td { background: #f8fafc; }
  table.fam-table tr.active-row td { background: #fef3c7 !important; }
  .btn-tbl-view { background: linear-gradient(135deg, #059669, #10b981); color: #fff; border: none; padding: 6px 14px; border-radius: 10px; font-weight: 700; cursor: pointer; }
  .st-ok { background: #dcfce7; color: #15803d; padding: 4px 10px; border-radius: 10px; font-size: 12px; }
  .st-no { background: #ffe4e6; color: #be123c; padding: 4px 10px; border-radius: 10px; font-size: 12px; }
  .footer-badge { text-align: center; margin-top: 22px; }
  .footer-badge span { background: #fff; padding: 6px 18px; border-radius: 20px; font-size: 13px; font-weight: 900; box-shadow: 0 3px 10px rgba(0,0,0,0.06); }
</style>
</head>
<body>
<div class="lock-screen" id="lockScreen">
  <div class="lock-box">
    <div class="lock-logo" id="lockLogo">C12</div>
    <h2>تفعيل التطبيق</h2>
    <p id="devPreview">أدخل كود التفعيل الخاص بك</p>
    <input type="text" id="actCode" placeholder="أدخل كود التفعيل هنا...">
    <button class="btn-act" onclick="activateApp()">تفعيل ودخول</button>
    <a class="btn-contact-lock" id="lockContactBtn" href="https://t.me" target="_blank">تواصل للحصول على كود التفعيل</a>
    <div class="lock-msg" id="lockMsg"></div>
  </div>
</div>
<div class="ticker-wrap"><div class="ticker-line"><span class="ticker-badge" id="tickerLogo">C12</span><span id="adTicker">تم تصميم التطبيق بواسطة شركة CODE 12 للبرمجيات - المهندس علوشي</span></div></div>
<header>
  <div class="brand-right"><div class="logo-box" id="appLogo">C12</div><h1 class="header-title" id="appTitle">علوشي</h1><span class="header-badge" id="modeBadge">أونلاين (VIP)</span></div>
  <div class="header-btns"><a class="btn-top-contact" id="mainContactBtn" href="https://t.me" target="_blank">تواصل</a><button class="btn-top-lock" onclick="lockNow()">خروج</button></div>
</header>
<div class="container">
  <div id="screen1">
    <div class="search-card">
      <div class="scope-bar"><span id="govScopeLabel">🌍 بحث عام في كافة المحافظات</span><button class="btn-reset-gov" id="clearGovBtn" style="display:none;" onclick="selectGov('', '🌍 بحث عام في كافة المحافظات', null)">إلغاء المحافظة ×</button></div>
      <input type="text" class="input-pill" id="fullName" placeholder="👤 اكتب اسم الفرد أو الاسم الثلاثي...">
      <input type="number" class="input-pill" id="voterId" placeholder="🆔 رقم الناخب">
      <div class="row-2"><input type="number" class="input-pill" id="famNo" placeholder="👨‍👩‍👧‍👦 رقم العائلة"><input type="text" class="input-pill" id="vrcSearch" list="vrcList" placeholder="🏫 رقم مركز التموين"></div>
      <datalist id="vrcList"></datalist>
      <div class="action-row"><button class="btn-search-main" onclick="searchNow()">🔍 موافق (بحث)</button><button class="btn-search-clear" onclick="resetAllFields()">بحث جديد</button></div>
    </div>
    <div class="gov-section-title">📍 يرجى اختيار المحافظة أو البحث العام مباشرة</div>
    <div class="gov-grid" id="govGrid"></div>
  </div>
  <div id="screen2">
    <div class="top-nav-bar"><button class="btn-new-search" onclick="goScreen(1)">بحث جديد</button><div class="count-pill"><span id="resCountText">(0) نتيجة</span><div class="logo-box" style="min-width:34px;height:30px;font-size:11px;border-radius:10px;">C12</div></div></div>
    <div id="resultsList"></div>
  </div>
  <div id="screen3">
    <div class="top-nav-bar"><button class="btn-new-search" onclick="goScreen(2)">رجوع للنتائج</button><strong id="detPersonTitle" style="color:#1d4ed8;font-size:15px;">تفاصيل العائلة</strong></div>
    <div id="detSummaryBox"></div>
    <div class="table-hint"><span>👨‍👩‍👧‍👦 جدول أفراد العائلة بالكامل</span><span>اسحب يميناً ويساراً ⇄</span></div>
    <div class="table-scroll-wrap"><table class="fam-table"><thead><tr><th>عرض</th><th>ت</th><th>الاسم الكامل</th><th>المواليد</th><th>رقم الناخب</th><th>مركز التموين</th><th>حالة البطاقة</th></tr></thead><tbody id="famTableBody"></tbody></table></div>
  </div>
  <div class="footer-badge"><span>CODE 12</span></div>
</div>
<script>
const SERVER = "";
let DEV_ID = localStorage.getItem("devId") || ("DEV-" + Math.random().toString(36).substring(2,12));
localStorage.setItem("devId", DEV_ID);
let DEV_NAME = "Web/Android";
let SELECTED_GOV = "";
window.famMembersList = [];

const ORDERED_GOVS = [
  {id: "24", name: "مثنى"}, {id: "25", name: "نجف"}, {id: "13", name: "نينوى"},
  {id: "28", name: "ميسان"}, {id: "11", name: "اربيل"}, {id: "16", name: "دهوك"},
  {id: "21", name: "ديالى"}, {id: "14", name: "كركوك"}, {id: "15", name: "سليمانية"},
  {id: "27", name: "كربلاء"}, {id: "18", name: "صلاح الدين"}, {id: "26", name: "قادسية"},
  {id: "23", name: "بابل"}, {id: "22", name: "بغداد"}, {id: "31", name: "واسط"},
  {id: "18", name: "بلد"}, {id: "32", name: "بصرة"}, {id: "33", name: "ذي قار"},
  {id: "19", name: "الانبار", full: true}
];

function renderGovGrid() {
  const grid = document.getElementById("govGrid");
  grid.innerHTML = "";
  ORDERED_GOVS.forEach(function(g) {
    const b = document.createElement("button");
    b.className = "gov-btn" + (g.full ? " span-full" : "");
    b.textContent = g.name;
    b.onclick = function() { selectGov(g.id, "📍 محافظة " + g.name, b); };
    grid.appendChild(b);
  });
}

function selectGov(id, label, btnEl) {
  SELECTED_GOV = id;
  document.getElementById("govScopeLabel").textContent = label;
  document.getElementById("modeBadge").textContent = id ? label : "أونلاين (VIP)";
  document.getElementById("clearGovBtn").style.display = id ? "inline-block" : "none";
  document.querySelectorAll(".gov-btn").forEach(function(b) { b.classList.remove("active"); });
  if (btnEl) btnEl.classList.add("active");
}

function resetAllFields() {
  document.getElementById("fullName").value = "";
  document.getElementById("voterId").value = "";
  document.getElementById("famNo").value = "";
  document.getElementById("vrcSearch").value = "";
  selectGov("", "🌍 بحث عام في كافة المحافظات", null);
}

function goScreen(num) {
  document.getElementById("screen1").style.display = num === 1 ? "block" : "none";
  document.getElementById("screen2").style.display = num === 2 ? "block" : "none";
  document.getElementById("screen3").style.display = num === 3 ? "block" : "none";
  window.scrollTo(0, 0);
}

function lockNow() {
  localStorage.removeItem("verifiedCode");
  document.getElementById("lockScreen").style.display = "flex";
}

function getDeviceInfo() {
  if (window.AndroidBridge && window.AndroidBridge.getDeviceInfo) {
    const info = JSON.parse(window.AndroidBridge.getDeviceInfo());
    DEV_ID = info.id || DEV_ID;
    DEV_NAME = info.name || DEV_NAME;
  } else {
    const m = navigator.userAgent.match(/\(([^)]+)\)/);
    DEV_NAME = m ? m[1] : navigator.platform;
  }
  document.getElementById("devPreview").textContent = "الجهاز: " + DEV_NAME;
}

function applyRemoteBranding(res) {
  if (res.title) document.getElementById("appTitle").textContent = res.title;
  if (res.adText) document.getElementById("adTicker").textContent = res.adText;
  if (res.contactUrl) {
    document.getElementById("lockContactBtn").href = res.contactUrl;
    document.getElementById("mainContactBtn").href = res.contactUrl;
  }
  if (res.logoText) {
    document.getElementById("appLogo").textContent = res.logoText;
    document.getElementById("lockLogo").textContent = res.logoText;
    document.getElementById("tickerLogo").textContent = res.logoText;
  }
}

async function verifyWithServer(code) {
  try {
    const r = await fetch(SERVER + "/api/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code, deviceId: DEV_ID, deviceName: DEV_NAME })
    });
    return await r.json();
  } catch (e) {
    return { ok: false, msg: "خطأ في الاتصال بالسيرفر" };
  }
}

async function activateApp() {
  const code = document.getElementById("actCode").value.trim();
  if (!code) return;
  document.getElementById("lockMsg").textContent = "جاري التحقق...";
  const res = await verifyWithServer(code);
  if (res.ok) {
    localStorage.setItem("verifiedCode", code);
    applyRemoteBranding(res);
    document.getElementById("lockScreen").style.display = "none";
    initDB();
  } else {
    document.getElementById("lockMsg").textContent = res.msg;
  }
}

async function dbQuery(sql, params) {
  if (window.AndroidBridge) return JSON.parse(window.AndroidBridge.query(sql, JSON.stringify(params || [])));
  const r = await fetch(SERVER + "/api/query", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sql: sql, params: params || [] })
  });
  return await r.json();
}
async function initDB() {
  try {
    const vrcs = await dbQuery("SELECT VRC_ID, VRC_NAME_AR FROM VRC_HD ORDER BY VRC_NAME_AR");
    const dl = document.getElementById("vrcList");
    dl.innerHTML = "";
    vrcs.forEach(function(v) {
      const opt = document.createElement("option");
      opt.value = v.VRC_ID + " - " + v.VRC_NAME_AR;
      dl.appendChild(opt);
    });
  } catch (e) {}
}

async function searchNow() {
  const nameTxt = document.getElementById("fullName").value.trim();
  const voterTxt = document.getElementById("voterId").value.trim();
  const famTxt = document.getElementById("famNo").value.trim();
  const vrcTxt = document.getElementById("vrcSearch").value.trim();
  if (!nameTxt && !voterTxt && !famTxt && !vrcTxt) return alert("يرجى إدخال الاسم أو رقم الناخب أو العائلة");

  let where = [], params = [];
  if (SELECTED_GOV) { where.push("p.GOV_MOT_ID = ?"); params.push(SELECTED_GOV); }
  if (voterTxt) { where.push("p.PER_ID = ?"); params.push(voterTxt); }
  if (nameTxt) {
    const parts = nameTxt.split(/\s+/);
    if (parts[0]) { where.push("p.PER_FIRST LIKE ?"); params.push(parts[0] + "%"); }
    if (parts[1]) { where.push("p.PER_FATHER LIKE ?"); params.push(parts[1] + "%"); }
    if (parts[2]) { where.push("p.PER_GRAND LIKE ?"); params.push(parts[2] + "%"); }
  }
  if (famTxt) { where.push("p.PER_FAMNO = ?"); params.push(famTxt); }
  if (vrcTxt) {
    const vrcCode = vrcTxt.split("-")[0].trim();
    if (/^\d+$/.test(vrcCode)) { where.push("p.VRC_ID = ?"); params.push(vrcCode); }
    else { where.push("v.VRC_NAME_AR LIKE ?"); params.push("%" + vrcTxt + "%"); }
  }

  const sql = "SELECT p.PER_ID, p.PER_FIRST, p.PER_FATHER, p.PER_GRAND, p.PER_DOB, p.PER_FAMNO, p.VRC_ID, p.PCNO, p.PSNO, p.VoterSEQ, g.GovName, c.VRC_DISTRICT_Name, c.VRC_SUBDISTRICT_Name, v.VRC_NAME_AR, v.VRC_ADDRESS, pc.PC_NAME, pc.PC_ADDRESS, rc.Rigestered_Case, vc.VoterCard_Status FROM PersonHD p LEFT JOIN GovernorateHD g ON p.GOV_MOT_ID = g.GovNo LEFT JOIN Comp c ON p.VRC_ID = c.VRC_ID LEFT JOIN VRC_HD v ON p.VRC_ID = v.VRC_ID LEFT JOIN PC_HD pc ON p.PCNO = pc.PCNO LEFT JOIN Rigestered_CaseTB rc ON p.Rigestered_CaseID = rc.Rigestered_CaseID LEFT JOIN VoterCard_StatusTB vc ON p.VoterCard_StatusID = vc.VoterCard_StatusID WHERE " + where.join(" AND ") + " LIMIT 60";

  const rows = await dbQuery(sql, params);
  window.lastRows = rows;
  document.getElementById("resCountText").textContent = "(" + rows.length + ") نتيجة";
  const list = document.getElementById("resultsList");
  list.innerHTML = "";

  rows.forEach(function(r, idx) {
    const area = [r.VRC_DISTRICT_Name, r.VRC_SUBDISTRICT_Name].filter(Boolean).join(" / ") || "-";
    const card = document.createElement("div");
    card.className = "res-card";
    card.innerHTML = '<div class="res-card-head"><div class="res-fullname">👤 ' + (r.PER_FIRST||"") + ' ' + (r.PER_FATHER||"") + ' ' + (r.PER_GRAND||"") + '</div><span class="gov-pill">' + (r.GovName||"-") + '</span></div><div class="res-info-box"><div>🎂 المواليد: <strong>' + (r.PER_DOB||"-") + '</strong></div><div>🆔 الناخب: <strong>' + (r.PER_ID||"-") + '</strong></div><div>👨‍👩‍👧‍👦 العائلة: <strong>' + (r.PER_FAMNO||"-") + '</strong></div><div>🏢 المركز: <strong>' + (r.VRC_ID||"-") + '</strong></div><div class="full-line">🏫 التموين: <strong>' + (r.VRC_NAME_AR||"-") + '</strong></div><div class="full-line">📍 العنوان: <strong>' + area + '</strong></div></div>';
    const btn = document.createElement("button");
    btn.className = "btn-show-fam";
    btn.textContent = "📋 عرض التفاصيل وأفراد العائلة";
    btn.onclick = function() { openFamilyTable(idx); };
    card.appendChild(btn);
    list.appendChild(card);
  });
  goScreen(2);
}

function showMemberSummary(r) {
  const fullName = (r.PER_FIRST||"") + " " + (r.PER_FATHER||"") + " " + (r.PER_GRAND||"");
  document.getElementById("detPersonTitle").textContent = fullName;
  const area = [r.GovName, r.VRC_DISTRICT_Name, r.VRC_SUBDISTRICT_Name].filter(Boolean).join(" - ") || "غير محدد";
  const exactAddr = r.PC_ADDRESS || r.VRC_ADDRESS || "غير متوفر";
  const box = document.getElementById("detSummaryBox");
  box.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "det-summary";
  const fields = [
    { label: "📍 المحافظة / القضاء / المحلة", val: area, full: true },
    { label: "🏫 مركز التموين", val: (r.VRC_NAME_AR||"-") + " (" + (r.VRC_ID||"-") + ")", full: false },
    { label: "🗳️ مركز الاقتراع", val: (r.PC_NAME||"-") + " (" + (r.PCNO||"-") + ")", full: false },
    { label: "🧭 الموقع الدقيق وأقرب نقطة دالة", val: exactAddr, full: true },
    { label: "🔢 المحطة والتسلسل", val: "محطة " + (r.PSNO||"-") + " / تسلسل " + (r.VoterSEQ||"-"), full: false },
    { label: "💳 حالة البطاقة", val: (r.VoterCard_Status||"-"), full: false }
  ];
  fields.forEach(function(f) {
    const d = document.createElement("div");
    if (f.full) d.className = "full";
    d.innerHTML = "<small>" + f.label + "</small><strong>" + f.val + "</strong>";
    wrap.appendChild(d);
  });
  const copyBtn = document.createElement("button");
  copyBtn.className = "btn-copy-person";
  copyBtn.textContent = "📋 نسخ معلومات الفرد لإرسالها";
  copyBtn.onclick = function() {
    const txt = "👤 الاسم: " + fullName + "\n🎂 المواليد: " + (r.PER_DOB||"-") + "\n🆔 رقم الناخب: " + (r.PER_ID||"-") + "\n👨‍👩‍👧‍👦 رقم العائلة: " + (r.PER_FAMNO||"-") + "\n📍 المنطقة: " + area + "\n🏫 مركز التموين: " + (r.VRC_NAME_AR||"-") + "\n🗳️ مركز الاقتراع: " + (r.PC_NAME||"-") + " (" + exactAddr + ")";
    navigator.clipboard.writeText(txt);
    copyBtn.textContent = "✅ تم النسخ بنجاح!";
    setTimeout(function() { copyBtn.textContent = "📋 نسخ معلومات الفرد لإرسالها"; }, 2000);
  };
  wrap.appendChild(copyBtn);
  box.appendChild(wrap);
}

window.selectFamilyMember = function(mIdx) {
  const m = window.famMembersList[mIdx];
  if (!m) return;
  showMemberSummary(m);
  document.querySelectorAll("#famTableBody tr").forEach(function(tr, i) { tr.classList.toggle("active-row", i === mIdx); });
  window.scrollTo({ top: 0, behavior: "smooth" });
};

async function openFamilyTable(idx) {
  const r = window.lastRows[idx];
  goScreen(3);
  showMemberSummary(r);
  const tbody = document.getElementById("famTableBody");
  tbody.innerHTML = "<tr><td colspan='7' style='text-align:center'>جاري الجلب...</td></tr>";
  const members = await dbQuery("SELECT p.PER_ID, p.PER_FIRST, p.PER_FATHER, p.PER_GRAND, p.PER_DOB, p.PER_FAMNO, p.VRC_ID, p.PCNO, p.PSNO, p.VoterSEQ, g.GovName, c.VRC_DISTRICT_Name, c.VRC_SUBDISTRICT_Name, v.VRC_NAME_AR, v.VRC_ADDRESS, pc.PC_NAME, pc.PC_ADDRESS, rc.Rigestered_Case, vc.VoterCard_Status FROM PersonHD p LEFT JOIN GovernorateHD g ON p.GOV_MOT_ID = g.GovNo LEFT JOIN Comp c ON p.VRC_ID = c.VRC_ID LEFT JOIN VRC_HD v ON p.VRC_ID = v.VRC_ID LEFT JOIN PC_HD pc ON p.PCNO = pc.PCNO LEFT JOIN Rigestered_CaseTB rc ON p.Rigestered_CaseID = rc.Rigestered_CaseID LEFT JOIN VoterCard_StatusTB vc ON p.VoterCard_StatusID = vc.VoterCard_StatusID WHERE p.PER_FAMNO = ? AND p.VRC_ID = ? ORDER BY p.PER_DOB ASC", [r.PER_FAMNO, r.VRC_ID]);
  window.famMembersList = members;
  tbody.innerHTML = "";
  members.forEach(function(m, i) {
    const tr = document.createElement("tr");
    if (m.PER_ID === r.PER_ID) tr.className = "active-row";
    const st = m.Rigestered_Case || "-";
    const tdBtn = document.createElement("td");
    const btn = document.createElement("button");
    btn.className = "btn-tbl-view";
    btn.textContent = "عرض";
    btn.onclick = function() { window.selectFamilyMember(i); };
    tdBtn.appendChild(btn);
    tr.appendChild(tdBtn);
    tr.insertAdjacentHTML("beforeend", "<td>" + (i+1) + "</td><td>" + (m.PER_FIRST||"") + " " + (m.PER_FATHER||"") + " " + (m.PER_GRAND||"") + "</td><td>" + (m.PER_DOB||"-") + "</td><td>" + (m.PER_ID||"-") + "</td><td>" + (m.VRC_NAME_AR||"-") + "</td><td><span class='" + (st.includes("غير")?"st-no":"st-ok") + "'>" + st + "</span></td>");
    tbody.appendChild(tr);
  });
}

window.onload = async function() {
  renderGovGrid();
  getDeviceInfo();
  const saved = localStorage.getItem("verifiedCode");
  if (saved) { document.getElementById("actCode").value = saved; await activateApp(); }
};
</script>
</body>
</html>`;
const adminHtml = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>لوحة التحكم - CODE 12</title>
<style>
body{font-family:Tahoma;background:#0b132b;color:#fff;padding:15px;max-width:600px;margin:auto}
.card{background:#1e293b;padding:15px;border-radius:15px;margin-bottom:15px;border:1px solid #38bdf8}
input,button{width:100%;padding:11px;margin:6px 0;border-radius:10px;border:none;font-size:15px}
button{background:#0284c7;color:#fff;font-weight:bold;cursor:pointer}
.btn-del{background:#e11d48;width:auto;padding:5px 10px;font-size:12px}
table{width:100%;border-collapse:collapse;font-size:13px;margin-top:10px}
td,th{border-bottom:1px solid #334155;padding:8px;text-align:right}
</style></head>
<body>
<h2>لوحة تحكم علوشي (C12)</h2>
<div class="card">
  <h3>إعدادات التطبيق</h3>
  <input id="t" placeholder="عنوان التطبيق (علوشي)">
  <input id="a" placeholder="نص الشريط المتحرك">
  <input id="c" placeholder="رابط التواصل (تليجرام)">
  <input id="l" placeholder="نص الشعار (C12)">
  <button onclick="saveSet()">حفظ الإعدادات</button>
</div>
<div class="card">
  <h3>توليد كود تفعيل جديد</h3>
  <input id="nc" placeholder="اكتب كود جديد (مثلاً: ALI2026)">
  <button onclick="addCode()">إضافة الكود</button>
  <table><thead><tr><th>الكود</th><th>الجهاز</th><th>إجراء</th></tr></thead><tbody id="tb"></tbody></table>
</div>
<script>
async function load(){
  const r = await fetch('/api/admin/data').then(x=>x.json());
  document.getElementById('t').value = r.set.title||'';
  document.getElementById('a').value = r.set.adText||'';
  document.getElementById('c').value = r.set.contactUrl||'';
  document.getElementById('l').value = r.set.logoText||'';
  document.getElementById('tb').innerHTML = r.codes.map(x=>'<tr><td>'+x.code+'</td><td>'+(x.deviceName||'غير مفعل')+'</td><td><button class="btn-del" onclick="delCode(\\''+x.code+'\\')">حذف</button></td></tr>').join('');
}
async function saveSet(){
  await fetch('/api/admin/settings',{method:'POST',body:JSON.stringify({title:t.value,adText:a.value,contactUrl:c.value,logoText:l.value})});
  alert('تم الحفظ');
}
async function addCode(){
  if(!nc.value) return;
  await fetch('/api/admin/code',{method:'POST',body:JSON.stringify({action:'add',code:nc.value})});
  nc.value=''; load();
}
async function delCode(c){
  await fetch('/api/admin/code',{method:'POST',body:JSON.stringify({action:'del',code:c})});
  load();
}
load();
</script></body></html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/admin") return new Response(adminHtml, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    if (url.pathname === "/api/verify" && request.method === "POST") {
      const b = await request.json();
      const row = await env.DB.prepare("SELECT * FROM codes WHERE code = ?").bind(b.code).first();
      if (!row || row.status !== "active") return Response.json({ ok: false, msg: "كود التفعيل غير صحيح أو محظور" });
      if (row.deviceId && row.deviceId !== b.deviceId) return Response.json({ ok: false, msg: "الكود مستخدم على جهاز آخر" });
      if (!row.deviceId) await env.DB.prepare("UPDATE codes SET deviceId = ?, deviceName = ? WHERE code = ?").bind(b.deviceId, b.deviceName, b.code).run();
      const set = await env.DB.prepare("SELECT * FROM settings WHERE id = 1").first();
      return Response.json({ ok: true, ...set });
    }
    if (url.pathname === "/api/query" && request.method === "POST") {
      const b = await request.json();
      if (!b.sql.trim().toUpperCase().startsWith("SELECT")) return Response.json([]);
      const res = await env.DB.prepare(b.sql).bind(...(b.params || [])).all();
      return Response.json(res.results || []);
    }
    if (url.pathname === "/api/admin/data") {
      const set = await env.DB.prepare("SELECT * FROM settings WHERE id = 1").first();
      const codes = await env.DB.prepare("SELECT * FROM codes").all();
      return Response.json({ set: set || {}, codes: codes.results || [] });
    }
    if (url.pathname === "/api/admin/settings" && request.method === "POST") {
      const b = await request.json();
      await env.DB.prepare("UPDATE settings SET title=?, adText=?, contactUrl=?, logoText=? WHERE id=1").bind(b.title, b.adText, b.contactUrl, b.logoText).run();
      return Response.json({ ok: true });
    }
    if (url.pathname === "/api/admin/code" && request.method === "POST") {
      const b = await request.json();
      if (b.action === "add") await env.DB.prepare("INSERT OR IGNORE INTO codes (code, status) VALUES (?, 'active')").bind(b.code).run();
      if (b.action === "del") await env.DB.prepare("DELETE FROM codes WHERE code = ?").bind(b.code).run();
      return Response.json({ ok: true });
    }
    return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
};
