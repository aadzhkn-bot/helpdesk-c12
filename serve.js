const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>علوشي - بوابة الاستعلام</title>
<style>
  * { box-sizing: border-box; font-family: Tahoma, Arial, sans-serif; }
  body { margin: 0; background: #f1f5f9; color: #0f172a; padding-bottom: 30px; }
  .ticker-wrap { background: #0b132b; padding: 7px 0; overflow: hidden; white-space: nowrap; border-bottom: 2px solid #38bdf8; }
  .ticker-line { display: inline-flex; align-items: center; gap: 8px; padding-right: 100%; animation: scrollLeftToRight 16s linear infinite; font-size: 13px; font-weight: bold; color: #fff; }
  .ticker-badge { background: #0284c7; color: #fff; padding: 2px 9px; border-radius: 12px; font-size: 11px; font-weight: 900; border: 1px solid #38bdf8; }
  @keyframes scrollLeftToRight { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
  header { background: linear-gradient(135deg, #0052d4 0%, #2563eb 60%, #1d4ed8 100%); color: #fff; padding: 12px 14px; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 4px 12px rgba(29, 78, 216, 0.28); }
  .brand-right { display: flex; align-items: center; gap: 9px; }
  .logo-box { min-width: 44px; height: 42px; padding: 0 8px; border-radius: 13px; background: #0b132b; border: 2px solid #38bdf8; box-shadow: 0 0 10px rgba(56, 189, 248, 0.6); display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 15px; color: #38bdf8; flex-shrink: 0; }
  .header-title { font-size: 19px; font-weight: bold; color: #fff; margin: 0; }
  .header-badge { background: rgba(255, 255, 255, 0.22); color: #fde047; padding: 3px 10px; border-radius: 14px; font-size: 11px; font-weight: bold; }
  .header-btns { display: flex; gap: 6px; }
  .btn-top-contact { background: #10b981; color: #fff; text-decoration: none; padding: 7px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; }
  .btn-top-lock { background: #e11d48; color: #fff; border: none; padding: 7px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; cursor: pointer; }
  .container { padding: 14px; max-width: 650px; margin: auto; }
  .lock-screen { position: fixed; inset: 0; background: radial-gradient(circle at top, #1e3a8a, #0b132b 80%); color: #fff; z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px; }
  .lock-box { background: rgba(15, 23, 42, 0.95); padding: 26px 20px; border-radius: 22px; width: 100%; max-width: 400px; text-align: center; box-shadow: 0 15px 35px rgba(0,0,0,0.55); border: 1.5px solid rgba(56, 189, 248, 0.45); }
  .lock-logo { min-width: 72px; height: 64px; padding: 0 14px; border-radius: 18px; margin: 0 auto 12px; background: #0b132b; border: 3px solid #38bdf8; box-shadow: 0 0 18px rgba(56, 189, 248, 0.65); display: inline-flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 900; color: #38bdf8; }
  .lock-box h2 { margin: 0 0 6px; color: #fbbf24; font-size: 21px; }
  .lock-box p { font-size: 13px; color: #cbd5e1; margin-bottom: 16px; }
  .lock-box input { width: 100%; padding: 13px; border-radius: 12px; border: 2px solid #334155; background: #0b132b; color: #fff; text-align: center; font-size: 17px; font-weight: bold; margin-bottom: 12px; outline: none; }
  .btn-act { width: 100%; padding: 13px; border-radius: 12px; border: none; background: linear-gradient(135deg, #2563eb, #0284c7); color: #fff; font-size: 16px; font-weight: bold; cursor: pointer; }
  .btn-contact-lock { display: inline-block; width: 100%; margin-top: 10px; padding: 11px; border-radius: 12px; background: #059669; color: #fff; text-decoration: none; font-size: 14px; font-weight: bold; }
  .lock-msg { color: #fda4af; font-size: 13px; margin-top: 10px; min-height: 18px; }
  .search-card { background: #fff; border-radius: 22px; padding: 16px; box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08); border: 1px solid #e2e8f0; }
  .scope-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 11px; font-size: 14px; font-weight: bold; color: #1d4ed8; }
  .btn-reset-gov { background: #fee2e2; color: #e11d48; border: none; padding: 4px 10px; border-radius: 10px; font-size: 12px; font-weight: bold; cursor: pointer; }
  .input-pill { width: 100%; padding: 13px 16px; border: 1.5px solid #cbd5e1; border-radius: 25px; font-size: 15px; background: #f8fafc; color: #0f172a; outline: none; margin-bottom: 10px; text-align: center; font-weight: bold; }
  .input-pill:focus { border-color: #1d4ed8; background: #fff; }
  .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-bottom: 12px; }
  .row-2 .input-pill { margin-bottom: 0; font-size: 13px; padding: 12px 10px; }
  .action-row { display: grid; grid-template-columns: 2.2fr 1fr; gap: 9px; }
  .btn-search-main { padding: 14px; border: none; border-radius: 25px; background: linear-gradient(135deg, #1d4ed8, #0052d4); color: #fff; font-size: 16px; font-weight: bold; cursor: pointer; }
  .btn-search-clear { padding: 14px; border: none; border-radius: 25px; background: #e11d48; color: #fff; font-size: 14px; font-weight: bold; cursor: pointer; }
  .gov-section-title { text-align: center; font-size: 14px; font-weight: bold; color: #1e293b; margin: 18px 0 12px; }
  .gov-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; }
  .gov-btn { background: #0052d4; color: #fff; border: none; padding: 13px 6px; border-radius: 25px; font-size: 14px; font-weight: bold; cursor: pointer; transition: 0.15s; }
  .gov-btn.active { background: #0b132b; color: #fbbf24; border: 2px solid #38bdf8; transform: scale(1.03); }
  .gov-btn.span-full { grid-column: 1 / -1; }
  #screen2, #screen3 { display: none; }
  .top-nav-bar { display: flex; justify-content: space-between; align-items: center; background: #fff; padding: 11px 14px; border-radius: 18px; margin-bottom: 14px; box-shadow: 0 3px 10px rgba(0,0,0,0.06); }
  .btn-new-search { background: #e11d48; color: #fff; border: none; padding: 9px 16px; border-radius: 14px; font-size: 13px; font-weight: bold; cursor: pointer; }
  .count-pill { display: flex; align-items: center; gap: 8px; font-weight: bold; font-size: 14px; color: #0b132b; }
  .res-card { background: #fff; border-radius: 20px; padding: 15px; margin-bottom: 13px; box-shadow: 0 4px 15px rgba(15, 23, 42, 0.07); border-right: 5px solid #0052d4; }
  .res-card-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px; }
  .res-fullname { font-size: 17px; font-weight: bold; color: #0b132b; }
  .gov-pill { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; padding: 4px 12px; border-radius: 14px; font-size: 12px; font-weight: bold; }
  .res-info-box { background: #f8fafc; border-radius: 14px; padding: 11px; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 14px; color: #334155; margin-bottom: 12px; }
  .res-info-box .full-line { grid-column: 1 / -1; }
  .btn-show-fam { width: 100%; padding: 12px; border: none; border-radius: 14px; background: linear-gradient(135deg, #0052d4, #1d4ed8); color: #fff; font-size: 15px; font-weight: bold; cursor: pointer; }
  .det-summary { background: #fff; border-radius: 18px; padding: 14px; margin-bottom: 14px; border-right: 5px solid #f59e0b; box-shadow: 0 3px 10px rgba(0,0,0,0.05); display: grid; grid-template-columns: 1fr 1fr; gap: 9px; font-size: 14px; }
  .det-summary .full { grid-column: 1 / -1; }
  .det-summary small { display: block; color: #64748b; font-size: 11px; margin-bottom: 2px; }
  .det-summary strong { color: #0b132b; }
  .table-hint { font-size: 13px; color: #0052d4; font-weight: bold; margin-bottom: 8px; display: flex; justify-content: space-between; }
  .table-scroll-wrap { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; background: #fff; border-radius: 16px; box-shadow: 0 5px 16px rgba(15, 23, 42, 0.1); border: 2px solid #38bdf8; }
  table.fam-table { width: 100%; min-width: 780px; border-collapse: collapse; font-size: 15px; text-align: right; }
  table.fam-table th { background: linear-gradient(135deg, #0b132b, #0052d4); color: #fbbf24; padding: 14px 12px; white-space: nowrap; font-size: 15px; font-weight: bold; }
  table.fam-table td { padding: 13px 12px; border-bottom: 1.5px solid #e2e8f0; white-space: nowrap; color: #0f172a; font-weight: bold; }
  table.fam-table tr:nth-child(even) td { background: #eff6ff; }
  table.fam-table tr.active-row td { background: #fef3c7 !important; }
  .btn-tbl-view { background: linear-gradient(135deg, #059669, #0d9488); color: #fff; border: none; padding: 7px 15px; border-radius: 10px; font-size: 14px; font-weight: bold; cursor: pointer; }
  .st-ok { color: #059669; }
  .st-no { color: #e11d48; }
  .footer-badge { text-align: center; margin-top: 22px; }
  .footer-badge span { background: #fff; padding: 6px 18px; border-radius: 20px; font-size: 13px; font-weight: bold; color: #0b132b; box-shadow: 0 2px 6px rgba(0,0,0,0.08); }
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

<div class="ticker-wrap">
  <div class="ticker-line">
    <span class="ticker-badge" id="tickerLogo">C12</span>
    <span id="adTicker">تم تصميم التطبيق بواسطة شركة CODE 12 للبرمجيات - المهندس علوشي</span>
  </div>
</div>

<header>
  <div class="brand-right">
    <div class="logo-box" id="appLogo">C12</div>
    <h1 class="header-title" id="appTitle">علوشي</h1>
    <span class="header-badge" id="modeBadge">أوفلاين (شامل)</span>
  </div>
  <div class="header-btns">
    <a class="btn-top-contact" id="mainContactBtn" href="https://t.me" target="_blank">تواصل</a>
    <button class="btn-top-lock" onclick="lockNow()">خروج</button>
  </div>
</header>

<div class="container">
  <div id="screen1">
    <div class="search-card">
      <div class="scope-bar">
        <span id="govScopeLabel">بحث عام في كافة المحافظات</span>
        <button class="btn-reset-gov" id="clearGovBtn" style="display:none;" onclick="selectGov('', 'بحث عام في كافة المحافظات', null)">إلغاء المحافظة ×</button>
      </div>
      <input type="text" class="input-pill" id="fullName" placeholder="اكتب اسم الفرد أو الاسم الثلاثي...">
      <input type="number" class="input-pill" id="voterId" placeholder="رقم الناخب">
      <div class="row-2">
        <input type="number" class="input-pill" id="famNo" placeholder="رقم العائلة">
        <input type="text" class="input-pill" id="vrcSearch" list="vrcList" placeholder="رقم مركز التموين">
      </div>
      <datalist id="vrcList"></datalist>
      <div class="action-row">
        <button class="btn-search-main" onclick="searchNow()">موافق (بحث)</button>
        <button class="btn-search-clear" onclick="resetAllFields()">بحث جديد</button>
      </div>
    </div>
    <div class="gov-section-title">يرجى اختيار المحافظة أو البحث العام مباشرة</div>
    <div class="gov-grid" id="govGrid"></div>
  </div>

  <div id="screen2">
    <div class="top-nav-bar">
      <button class="btn-new-search" onclick="goScreen(1)">بحث جديد</button>
      <div class="count-pill">
        <span id="resCountText">(0) نتيجة</span>
        <div class="logo-box" style="min-width:34px;height:30px;font-size:11px;border-radius:10px;">C12</div>
      </div>
    </div>
    <div id="resultsList"></div>
  </div>

  <div id="screen3">
    <div class="top-nav-bar">
      <button class="btn-new-search" onclick="goScreen(2)">رجوع للنتائج</button>
      <strong id="detPersonTitle" style="color:#0052d4;font-size:15px;">تفاصيل العائلة</strong>
    </div>
    <div id="detSummaryBox"></div>
    <div class="table-hint">
      <span>جدول أفراد العائلة بالكامل</span>
      <span>اسحب الجدول يميناً ويساراً ⇄</span>
    </div>
    <div class="table-scroll-wrap">
      <table class="fam-table">
        <thead>
          <tr>
            <th>عرض</th>
            <th>ت</th>
            <th>الاسم الكامل</th>
            <th>المواليد</th>
            <th>رقم الناخب</th>
            <th>مركز التموين</th>
            <th>حالة البطاقة</th>
          </tr>
        </thead>
        <tbody id="famTableBody"></tbody>
      </table>
    </div>
  </div>
  <div class="footer-badge"><span>CODE 12</span></div>
</div>
<script>
const SERVER = "https://workers.dev";
let DEV_ID = localStorage.getItem("devId") || ("DEV-" + Math.random().toString(36).substring(2,12));
localStorage.setItem("devId", DEV_ID);
let DEV_NAME = "Android Device";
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
    b.onclick = function() { selectGov(g.id, "محافظة " + g.name, b); };
    grid.appendChild(b);
  });
}

function selectGov(id, label, btnEl) {
  SELECTED_GOV = id;
  document.getElementById("govScopeLabel").textContent = label;
  document.getElementById("modeBadge").textContent = id ? label : "أوفلاين (شامل)";
  document.getElementById("clearGovBtn").style.display = id ? "inline-block" : "none";
  document.querySelectorAll(".gov-btn").forEach(function(b) { b.classList.remove("active"); });
  if (btnEl) btnEl.classList.add("active");
}

function resetAllFields() {
  document.getElementById("fullName").value = "";
  document.getElementById("voterId").value = "";
  document.getElementById("famNo").value = "";
  document.getElementById("vrcSearch").value = "";
  selectGov("", "بحث عام في كافة المحافظات", null);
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
  const logoTxt = res.logoText || res.logo || "";
  if (logoTxt) {
    document.getElementById("appLogo").textContent = logoTxt;
    document.getElementById("lockLogo").textContent = logoTxt;
    document.getElementById("tickerLogo").textContent = logoTxt;
  }
}

async function verifyWithServer(code, action) {
  try {
    const r = await fetch(SERVER + "/api/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code, deviceId: DEV_ID, deviceName: DEV_NAME, app: "voter", action: action || "online" })
    });
    return await r.json();
  } catch (e) {
    if (localStorage.getItem("verifiedCode") === code && action === "online") return { ok: true, offline: true };
    return { ok: false, msg: "يرجى الاتصال بالإنترنت للتحقق من التفعيل" };
  }
}
async function activateApp() {
  const code = document.getElementById("actCode").value.trim();
  if (!code) return;
  document.getElementById("lockMsg").textContent = "جاري التحقق...";
  const res = await verifyWithServer(code, "online");
  if (res.ok) {
    localStorage.setItem("verifiedCode", code);
    applyRemoteBranding(res);
    document.getElementById("lockScreen").style.display = "none";
    startHeartbeat(code);
    initDB();
  } else {
    document.getElementById("lockMsg").textContent = res.msg;
  }
}

function startHeartbeat(code) {
  if (window.hbTimer) clearInterval(window.hbTimer);
  window.hbTimer = setInterval(async function() {
    const saved = localStorage.getItem("verifiedCode");
    if (!saved) return;
    const res = await verifyWithServer(saved, "online");
    if (!res.ok && !res.offline) {
      document.getElementById("lockScreen").style.display = "flex";
      document.getElementById("lockMsg").textContent = res.msg;
    } else if (res.ok) {
      document.getElementById("lockScreen").style.display = "none";
      applyRemoteBranding(res);
    }
  }, 10000);
}

async function dbQuery(sql, params) {
  if (window.AndroidBridge) return JSON.parse(window.AndroidBridge.query(sql, JSON.stringify(params || [])));
  return [];
}

async function initDB() {
  setTimeout(async function() {
    try {
      const vrcs = await dbQuery("SELECT VRC_ID, VRC_NAME_AR FROM VRC_HD ORDER BY VRC_NAME_AR");
      const dl = document.getElementById("vrcList");
      vrcs.forEach(function(v) {
        const opt = document.createElement("option");
        opt.value = v.VRC_ID + " - " + v.VRC_NAME_AR;
        dl.appendChild(opt);
      });
    } catch (e) {}
  }, 300);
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
    card.innerHTML = '<div class="res-card-head"><div class="res-fullname">' + (r.PER_FIRST||"") + ' ' + (r.PER_FATHER||"") + ' ' + (r.PER_GRAND||"") + '</div><span class="gov-pill">' + (r.GovName||"-") + '</span></div><div class="res-info-box"><div>المواليد: <strong>' + (r.PER_DOB||"-") + '</strong></div><div>رقم الناخب: <strong>' + (r.PER_ID||"-") + '</strong></div><div>العائلة: <strong>' + (r.PER_FAMNO||"-") + '</strong></div><div>المركز: <strong>' + (r.VRC_ID||"-") + '</strong></div><div class="full-line">مركز التموين: <strong>' + (r.VRC_NAME_AR||"-") + '</strong></div><div class="full-line">العنوان: <strong>' + area + '</strong></div></div>';
    const btn = document.createElement("button");
    btn.className = "btn-show-fam";
    btn.textContent = "عرض التفاصيل وأفراد العائلة";
    btn.onclick = function() { openFamilyTable(idx); };
    card.appendChild(btn);
    list.appendChild(card);
  });
  goScreen(2);
}
function showMemberSummary(r) {
  document.getElementById("detPersonTitle").textContent = (r.PER_FIRST||"") + " " + (r.PER_FATHER||"") + " " + (r.PER_GRAND||"");
  const area = [r.GovName, r.VRC_DISTRICT_Name, r.VRC_SUBDISTRICT_Name].filter(Boolean).join(" - ") || "غير محدد";
  const exactAddr = r.PC_ADDRESS || r.VRC_ADDRESS || "غير متوفر";

  const box = document.getElementById("detSummaryBox");
  box.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "det-summary";

  const fields = [
    { label: "المحافظة / القضاء / المحلة", val: area, full: true },
    { label: "مركز التسجيل / التموين", val: (r.VRC_NAME_AR||"-") + " (" + (r.VRC_ID||"-") + ")", full: false },
    { label: "مركز الاقتراع", val: (r.PC_NAME||"-") + " (" + (r.PCNO||"-") + ")", full: false },
    { label: "الموقع الدقيق وأقرب نقطة دالة", val: exactAddr, full: true },
    { label: "المحطة والتسلسل", val: "محطة " + (r.PSNO||"-") + " / تسلسل " + (r.VoterSEQ||"-"), full: false },
    { label: "حالة البطاقة", val: (r.VoterCard_Status||"-"), full: false }
  ];

  fields.forEach(function(f) {
    const d = document.createElement("div");
    if (f.full) d.className = "full";
    const s = document.createElement("small");
    s.textContent = f.label;
    const st = document.createElement("strong");
    st.textContent = f.val;
    d.appendChild(s);
    d.appendChild(st);
    wrap.appendChild(d);
  });
  box.appendChild(wrap);
}

function selectFamilyMember(mIdx) {
  const m = window.famMembersList[mIdx];
  if (!m) return;
  showMemberSummary(m);
  document.querySelectorAll("#famTableBody tr").forEach(function(tr, i) {
    tr.classList.toggle("active-row", i === mIdx);
  });
  window.scrollTo(0, 0);
}

async function openFamilyTable(idx) {
  const r = window.lastRows[idx];
  goScreen(3);
  showMemberSummary(r);

  const tbody = document.getElementById("famTableBody");
  tbody.innerHTML = "";
  const loadTr = document.createElement("tr");
  const loadTd = document.createElement("td");
  loadTd.colSpan = 7;
  loadTd.style.textAlign = "center";
  loadTd.textContent = "جاري جلب أفراد العائلة...";
  loadTr.appendChild(loadTd);
  tbody.appendChild(loadTr);

  const members = await dbQuery("SELECT p.PER_ID, p.PER_FIRST, p.PER_FATHER, p.PER_GRAND, p.PER_DOB, p.PER_FAMNO, p.VRC_ID, p.PCNO, p.PSNO, p.VoterSEQ, g.GovName, c.VRC_DISTRICT_Name, c.VRC_SUBDISTRICT_Name, v.VRC_NAME_AR, v.VRC_ADDRESS, pc.PC_NAME, pc.PC_ADDRESS, rc.Rigestered_Case, vc.VoterCard_Status FROM PersonHD p LEFT JOIN GovernorateHD g ON p.GOV_MOT_ID = g.GovNo LEFT JOIN Comp c ON p.VRC_ID = c.VRC_ID LEFT JOIN VRC_HD v ON p.VRC_ID = v.VRC_ID LEFT JOIN PC_HD pc ON p.PCNO = pc.PCNO LEFT JOIN Rigestered_CaseTB rc ON p.Rigestered_CaseID = rc.Rigestered_CaseID LEFT JOIN VoterCard_StatusTB vc ON p.VoterCard_StatusID = vc.VoterCard_StatusID WHERE p.PER_FAMNO = ? AND p.VRC_ID = ? ORDER BY p.PER_DOB ASC", [r.PER_FAMNO, r.VRC_ID]);

  window.famMembersList = members;
  tbody.innerHTML = "";
  members.forEach(function(m, i) {
    const tr = document.createElement("tr");
    if (m.PER_ID === r.PER_ID) tr.className = "active-row";

    const tdBtn = document.createElement("td");
    const btn = document.createElement("button");
    btn.className = "btn-tbl-view";
    btn.textContent = "عرض";
    btn.onclick = function() { selectFamilyMember(i); };
    tdBtn.appendChild(btn);
    tr.appendChild(tdBtn);

    const st = m.Rigestered_Case || "-";
    const vals = [
      String(i + 1),
      (m.PER_FIRST||"") + " " + (m.PER_FATHER||"") + " " + (m.PER_GRAND||""),
      m.PER_DOB || "-",
      m.PER_ID || "-",
      m.VRC_NAME_AR || "-",
      st
    ];

    vals.forEach(function(val, cIdx) {
      const td = document.createElement("td");
      td.textContent = val;
      if (cIdx === 5) td.className = st.includes("غير") ? "st-no" : "st-ok";
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}

window.onload = async function() {
  renderGovGrid();
  getDeviceInfo();
  const saved = localStorage.getItem("verifiedCode");
  if (saved) {
    document.getElementById("actCode").value = saved;
    await activateApp();
  }
};
</script>
</body>
</html>`;

export default {
  async fetch() {
    return new Response(html, {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
};
