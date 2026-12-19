CREATE TABLE IF NOT EXISTS app_settings (
  id INTEGER PRIMARY KEY,
  enabled INTEGER DEFAULT 1,
  title TEXT DEFAULT 'علوشي',
  adText TEXT DEFAULT 'تم تصميم التطبيق بواسطة شركة CODE 12 للبرمجيات - المهندس علوشي',
  contactUrl TEXT DEFAULT 'https://t.me',
  logoText TEXT DEFAULT 'C12'
);

INSERT OR IGNORE INTO app_settings (id, enabled, title, adText, contactUrl, logoText)
VALUES (1, 1, 'علوشي', 'تم تصميم التطبيق بواسطة شركة CODE 12 للبرمجيات - المهندس علوشي', 'https://t.me', 'C12');

CREATE TABLE IF NOT EXISTS app_codes (
  code TEXT PRIMARY KEY,
  active INTEGER DEFAULT 1,
  deviceId TEXT DEFAULT '',
  deviceName TEXT DEFAULT '',
  ip TEXT DEFAULT '',
  lastSeen INTEGER DEFAULT 0,
  created INTEGER DEFAULT 0
);
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const ip = request.headers.get("CF-Connecting-IP") || "غير معروف";
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    if (url.pathname === "/admin") {
      return new Response(ADMIN_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    }

    if (url.pathname === "/api/verify" && request.method === "POST") {
      try {
        const body = await request.json();
        const { code, deviceId, deviceName, action } = body;
        const cfg = await env.DB.prepare("SELECT * FROM app_settings WHERE id = 1").first();
        if (cfg && cfg.enabled === 0) {
          return Response.json({ ok: false, msg: "التطبيق متوقف حالياً من الإدارة" }, { headers: cors });
        }
        const item = await env.DB.prepare("SELECT * FROM app_codes WHERE code = ?").bind(code).first();
        if (!item) return Response.json({ ok: false, msg: "كود التفعيل غير صحيح" }, { headers: cors });
        if (item.active === 0) return Response.json({ ok: false, msg: "تم إيقاف هذا الكود من الإدارة" }, { headers: cors });
        if (item.deviceId && item.deviceId !== deviceId) {
          return Response.json({ ok: false, msg: "هذا الكود مستخدم ومقفل على جهاز آخر" }, { headers: cors });
        }
        const lastSeen = action === "offline" ? 0 : Date.now();
        await env.DB.prepare("UPDATE app_codes SET deviceId=?, deviceName=?, ip=?, lastSeen=? WHERE code=?")
          .bind(deviceId, deviceName || item.deviceName || "جهاز غير معروف", ip, lastSeen, code).run();

        return Response.json({ ok: true, ...(cfg || {}) }, { headers: cors });
      } catch (e) {
        return Response.json({ ok: false, msg: e.message }, { headers: cors });
      }
    }

    if (url.pathname === "/api/config") {
      try {
        const cfg = await env.DB.prepare("SELECT * FROM app_settings WHERE id = 1").first();
        return Response.json({ ok: true, config: cfg || {} }, { headers: cors });
      } catch (e) {
        return Response.json({ ok: false, config: {} }, { headers: cors });
      }
    }

    if (url.pathname === "/api/query" && request.method === "POST") {
      try {
        const body = await request.json();
        const sql = (body.sql || "").trim();
        if (!sql.toUpperCase().startsWith("SELECT")) {
          return Response.json({ ok: false, error: "Only SELECT allowed", rows: [] }, { headers: cors });
        }
        const res = await env.DB.prepare(sql).bind(...(body.params || [])).all();
        return Response.json({ ok: true, rows: res.results || [] }, { headers: cors });
      } catch (e) {
        return Response.json({ ok: false, error: e.message, rows: [] }, { headers: cors });
      }
    }

    if (url.pathname === "/api/admin" && request.method === "POST") {
      try {
        const body = await request.json();
        if (body.cmd === "create") {
          const newCode = (body.code || "").trim();
          if (!newCode) return Response.json({ ok: false, msg: "أدخل الكود" }, { headers: cors });
          await env.DB.prepare("INSERT OR IGNORE INTO app_codes (code, active, created) VALUES (?, 1, ?)")
            .bind(newCode, Date.now()).run();
        }
        if (body.cmd === "toggleCode") {
          await env.DB.prepare("UPDATE app_codes SET active = CASE WHEN active=1 THEN 0 ELSE 1 END WHERE code=?")
            .bind(body.code).run();
        }
        if (body.cmd === "resetCode") {
          await env.DB.prepare("UPDATE app_codes SET deviceId='', deviceName='', ip='', lastSeen=0 WHERE code=?")
            .bind(body.code).run();
        }
        if (body.cmd === "deleteCode") {
          await env.DB.prepare("DELETE FROM app_codes WHERE code=?").bind(body.code).run();
        }
        if (body.cmd === "saveConfig") {
          await env.DB.prepare("UPDATE app_settings SET enabled=?, title=?, adText=?, contactUrl=?, logoText=? WHERE id=1")
            .bind(body.enabled ? 1 : 0, body.title || "علوشي", body.adText || "", body.contactUrl || "https://t.me", body.logoText || "C12").run();
        }

        const cfg = await env.DB.prepare("SELECT * FROM app_settings WHERE id = 1").first();
        const codesRes = await env.DB.prepare("SELECT * FROM app_codes ORDER BY created DESC").all();
        const codesMap = {};
        (codesRes.results || []).forEach(r => { codesMap[r.code] = r; });

        return Response.json({ ok: true, config: cfg || {}, codes: codesMap, now: Date.now() }, { headers: cors });
      } catch (e) {
        return Response.json({ ok: false, msg: e.message }, { headers: cors });
      }
    }

    try {
      const gh = await fetch("https://githubusercontent.com" + Date.now());
      if (gh.ok) {
        const html = await gh.text();
        return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
      }
    } catch (e) {}

    return new Response("يرجى التأكد من رفع ملف www/index.html في المستودع", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
};
const ADMIN_HTML = [
  '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
  '<title>لوحة تحكم Code 12</title><style>',
  'body{font-family:Tahoma,Arial;background:#0b132b;color:#f8fafc;margin:0;padding:14px}',
  '.box{max-width:700px;margin:auto;background:#1c2541;padding:16px;border-radius:16px;box-shadow:0 4px 18px rgba(0,0,0,.45);border:1px solid #38bdf8}',
  'h2{margin:0 0 14px;color:#38bdf8;font-size:18px}',
  '.row{display:flex;gap:8px;margin-bottom:9px;flex-wrap:wrap}',
  'input{flex:1;min-width:140px;padding:11px;border-radius:10px;border:1px solid #475569;background:#0b132b;color:#fff;font-size:13px}',
  'button{padding:11px 14px;border:none;border-radius:10px;font-weight:bold;cursor:pointer;font-size:13px}',
  '.btn-blue{background:#0284c7;color:#fff}.btn-green{background:#059669;color:#fff}.btn-red{background:#e11d48;color:#fff}.btn-amber{background:#d97706;color:#fff}.btn-gray{background:#475569;color:#fff}',
  '.card{background:#0b132b;border:1px solid #334155;border-radius:12px;padding:12px;margin-top:10px}',
  '.status-on{color:#4ade80;font-weight:bold}.status-off{color:#fb7185;font-weight:bold}',
  '.actions{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}',
  '</style></head><body><div class="box">',
  '<h2>لوحة التحكم وإدارة الأجهزة (Code 12) - دخول مباشر</h2>',
  '<div class="card">',
  '<div class="row"><input type="text" id="appTitle" placeholder="عنوان التطبيق الرئيسي (مثلاً: علوشي)"></div>',
  '<div class="row"><input type="text" id="adText" placeholder="نص شريط الإعلان المتحرك"></div>',
  '<div class="row"><input type="text" id="contactUrl" placeholder="رابط التواصل (واتساب أو تليجرام)"></div>',
  '<div class="row"><input type="text" id="logoText" placeholder="نص الشعار (مثلاً: C12)"></div>',
  '<div class="row"><button class="btn-blue" onclick="saveConfig()">حفظ الإعدادات</button>',
  '<button id="appToggleBtn" class="btn-green" onclick="toggleApp()">التطبيق: يعمل</button></div>',
  '</div>',
  '<div class="card"><div class="row">',
  '<input type="text" id="codeInput" placeholder="اكتب كود اختياري أو اضغط توليد...">',
  '<button class="btn-amber" onclick="genCode()">توليد عشوائي</button>',
  '<button class="btn-green" onclick="createCode()">إنشاء الكود</button>',
  '</div></div><div id="list"></div></div><script>',
  'let CFG={enabled:1,title:"",adText:"",contactUrl:"",logoText:"C12"};',
  'function genCode(){document.getElementById("codeInput").value="C12-"+Math.random().toString(36).substring(2,8).toUpperCase();}',
  'async function api(p){const r=await fetch("/api/admin",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(p)});return await r.json();}',
  'async function load(){const res=await api({cmd:"get"});if(res.ok)render(res);}',
  'function render(res){CFG=res.config||CFG;["appTitle","adText","contactUrl","logoText"].forEach(k=>{if(document.activeElement.id!==k)document.getElementById(k).value=CFG[k]||"";});const enabled=CFG.enabled!==0;const btn=document.getElementById("appToggleBtn");btn.textContent=enabled?"التطبيق: يعمل (إيقاف)":"التطبيق: متوقف (تشغيل)";btn.className=enabled?"btn-green":"btn-red";const list=document.getElementById("list");list.innerHTML="";Object.entries(res.codes||{}).forEach(([code,d])=>{const on=d.lastSeen&&(res.now-d.lastSeen<25000);const active=d.active!==0;list.innerHTML+="<div class=\\"card\\"><div style=\\"display:flex;justify-content:space-between;align-items:center\\"><strong style=\\"font-size:16px;color:#38bdf8\\">"+code+"</strong><span class=\\""+(on?"status-on":"status-off")+"\\">"+(on?"🟢 متصل الآن":"🔴 غير متصل")+"</span></div><div style=\\"font-size:13px;margin-top:6px;color:#cbd5e1\\">الجهاز: <strong>"+(d.deviceName||"لم يُفعّل بعد")+"</strong><br>IP: <strong>"+(d.ip||"-")+"</strong> | الحالة: <strong>"+(active?"مفعل":"موقوف")+"</strong></div><div class=\\"actions\\"><button class=\\"btn-gray\\" onclick=\\"navigator.clipboard.writeText(\'"+code+"\');alert(\'تم نسخ الكود\')\\">نسخ الكود</button><button class=\\"btn-amber\\" onclick=\\"act(\'resetCode\',\'"+code+"\')\\">إعادة تنشيط</button><button class=\\""+(active?"btn-red":"btn-green")+"\\" onclick=\\"act(\'toggleCode\',\'"+code+"\')\\">"+(active?"إيقاف الكود":"تشغيل الكود")+"</button><button class=\\"btn-red\\" onclick=\\"act(\'deleteCode\',\'"+code+"\')\\">حذف</button></div></div>";});}',
  'async function createCode(){const c=document.getElementById("codeInput").value;const res=await api({cmd:"create",code:c});if(!res.ok)return alert(res.msg);document.getElementById("codeInput").value="";render(res);}',
  'async function act(cmd,code){const res=await api({cmd,code});if(res.ok)render(res);}',
  'async function saveConfig(){const res=await api({cmd:"saveConfig",enabled:CFG.enabled!==0,title:document.getElementById("appTitle").value,adText:document.getElementById("adText").value,contactUrl:document.getElementById("contactUrl").value,logoText:document.getElementById("logoText").value});if(res.ok){alert("تم الحفظ");render(res);}}',
  'async function toggleApp(){const res=await api({cmd:"saveConfig",enabled:CFG.enabled===0,title:CFG.title,adText:CFG.adText,contactUrl:CFG.contactUrl,logoText:CFG.logoText});if(res.ok)render(res);}',
  'load();setInterval(load,6000);',
  '</script></body></html>'
].join('\n');
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>علوشي - بوابة الاستعلام</title>
<style>
  * { box-sizing: border-box; font-family: Tahoma, Arial, sans-serif; }
  body {
    margin: 0;
    background: linear-gradient(180deg, #e0f2fe 0%, #f1f5f9 35%, #eef2ff 100%);
    color: #0f172a;
    padding-bottom: 35px;
    min-height: 100vh;
  }
  .ticker-wrap {
    background: #0b132b; padding: 8px 0; overflow: hidden;
    white-space: nowrap; border-bottom: 3px solid #f59e0b;
  }
  .ticker-line {
    display: inline-flex; align-items: center; gap: 8px; padding-right: 100%;
    animation: scrollLeftToRight 16s linear infinite;
    font-size: 13px; font-weight: bold; color: #fff;
  }
  .ticker-badge {
    background: linear-gradient(135deg, #0284c7, #38bdf8); color: #fff; padding: 2px 10px;
    border-radius: 12px; font-size: 11px; font-weight: 900; border: 1px solid #fde047;
  }
  @keyframes scrollLeftToRight {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
  header {
    background: linear-gradient(135deg, #0052d4 0%, #2563eb 55%, #1d4ed8 100%);
    color: #fff; padding: 12px 14px; display: flex;
    align-items: center; justify-content: space-between;
    box-shadow: 0 4px 14px rgba(29, 78, 216, 0.32);
  }
  .brand-right { display: flex; align-items: center; gap: 9px; }
  .logo-box {
    min-width: 44px; height: 42px; padding: 0 8px; border-radius: 13px;
    background: #0b132b; border: 2px solid #38bdf8;
    box-shadow: 0 0 12px rgba(56, 189, 248, 0.7);
    display: flex; align-items: center; justify-content: center;
    font-weight: 900; font-size: 15px; color: #38bdf8; flex-shrink: 0;
  }
  .header-title { font-size: 20px; font-weight: bold; color: #fff; margin: 0; }
  .header-badge {
    background: rgba(255, 255, 255, 0.22); color: #fde047;
    padding: 3px 10px; border-radius: 14px; font-size: 11px; font-weight: bold;
  }
  .header-btns { display: flex; gap: 6px; }
  .btn-top-contact {
    background: linear-gradient(135deg, #10b981, #059669); color: #fff; text-decoration: none;
    padding: 7px 13px; border-radius: 20px; font-size: 12px; font-weight: bold;
    box-shadow: 0 2px 8px rgba(16, 185, 129, 0.35);
  }
  .btn-top-lock {
    background: linear-gradient(135deg, #f43f5e, #e11d48); color: #fff; border: none;
    padding: 7px 13px; border-radius: 20px; font-size: 12px; font-weight: bold; cursor: pointer;
    box-shadow: 0 2px 8px rgba(225, 29, 72, 0.35);
  }
  .challenge-bar {
    background: #0b132b; color: #fff; padding: 9px 14px;
    display: flex; justify-content: space-between; align-items: center;
    font-size: 13px; font-weight: bold; border-bottom: 2px solid #1e3a8a;
  }
  .search-counter-pill {
    background: linear-gradient(135deg, #10b981, #059669); color: #fff; padding: 4px 12px;
    border-radius: 14px; font-size: 12px; font-weight: bold;
  }
  .container { padding: 14px; max-width: 650px; margin: auto; }
  .search-card {
    background: linear-gradient(165deg, #ffffff 0%, #f0f9ff 100%);
    border-radius: 22px; padding: 16px;
    box-shadow: 0 8px 24px rgba(29, 78, 216, 0.12);
    border: 2px solid #93c5fd;
  }
  .scope-bar {
    display: flex; justify-content: center; align-items: center; gap: 8px;
    margin-bottom: 12px; font-size: 14px; font-weight: bold; color: #1d4ed8;
    background: #dbeafe; padding: 7px 12px; border-radius: 15px;
  }
  .btn-reset-gov {
    background: #e11d48; color: #fff; border: none;
    padding: 3px 10px; border-radius: 10px; font-size: 11px; font-weight: bold; cursor: pointer;
  }
  .input-pill {
    width: 100%; padding: 13px 16px; border: 2px solid #93c5fd;
    border-radius: 25px; font-size: 15px; background: #ffffff;
    color: #0f172a; outline: none; margin-bottom: 10px; text-align: center; font-weight: bold;
    transition: 0.2s;
  }
  .input-pill.in-voter { border-color: #c084fc; background: #faf5ff; }
  .input-pill.in-fam { border-color: #fbbf24; background: #fffbeb; }
  .input-pill.in-vrc { border-color: #34d399; background: #ecfdf5; }
  .input-pill:focus { border-color: #1d4ed8; background: #fff; box-shadow: 0 0 0 3px rgba(37,99,235,0.18); }
  .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-bottom: 12px; }
  .row-2 .input-pill { margin-bottom: 0; font-size: 13px; padding: 13px 8px; }
  .action-row { display: grid; grid-template-columns: 2.1fr 1fr; gap: 9px; }
  .btn-search-main {
    width: 100%; padding: 14px; border: none; border-radius: 25px;
    background: linear-gradient(135deg, #2563eb, #0052d4);
    color: #fff; font-size: 16px; font-weight: bold; cursor: pointer;
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
  }
  .btn-search-clear {
    width: 100%; padding: 14px; border: none; border-radius: 25px;
    background: linear-gradient(135deg, #f43f5e, #e11d48);
    color: #fff; font-size: 14px; font-weight: bold; cursor: pointer;
    box-shadow: 0 4px 12px rgba(225, 29, 72, 0.3);
  }
  .gov-section-title {
    text-align: center; font-size: 14px; font-weight: bold;
    color: #1e3a8a; margin: 18px 0 12px;
  }
  .gov-grid {
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px;
  }
  .gov-btn {
    background: linear-gradient(135deg, #1d4ed8, #0284c7); color: #fff; border: none;
    padding: 13px 6px; border-radius: 25px; font-size: 14px;
    font-weight: bold; cursor: pointer; transition: 0.15s;
    box-shadow: 0 3px 8px rgba(2, 132, 199, 0.25);
  }
  .gov-btn.active {
    background: linear-gradient(135deg, #0b132b, #1e3a8a); color: #fbbf24;
    border: 2px solid #f59e0b; transform: scale(1.03);
  }
  .gov-btn.span-full { grid-column: 1 / -1; }
  #screen2, #screen3 { display: none; }
  .top-nav-bar {
    display: flex; justify-content: space-between; align-items: center;
    background: #fff; padding: 11px 14px; border-radius: 18px;
    margin-bottom: 14px; box-shadow: 0 3px 12px rgba(0,0,0,0.08);
    border: 1.5px solid #bae6fd;
  }
  .btn-new-search {
    background: linear-gradient(135deg, #f43f5e, #e11d48); color: #fff; border: none;
    padding: 9px 16px; border-radius: 14px; font-size: 13px; font-weight: bold; cursor: pointer;
  }
  .count-pill { display: flex; align-items: center; gap: 8px; font-weight: bold; font-size: 15px; color: #0b132b; }
  .res-card {
    background: linear-gradient(160deg, #ffffff 0%, #f0f9ff 100%);
    border-radius: 20px; padding: 15px; margin-bottom: 14px;
    box-shadow: 0 6px 18px rgba(15, 23, 42, 0.1);
    border: 2px solid #7dd3fc; border-right: 7px solid #0284c7;
  }
  .res-card-head {
    display: flex; justify-content: space-between; align-items: flex-start;
    margin-bottom: 11px; padding-bottom: 8px; border-bottom: 1.5px dashed #bae6fd;
  }
  .res-fullname { font-size: 18px; font-weight: 900; color: #0b132b; line-height: 1.4; }
  .gov-pill {
    background: linear-gradient(135deg, #0284c7, #1d4ed8); color: #fff;
    padding: 5px 13px; border-radius: 14px; font-size: 12px; font-weight: bold; flex-shrink: 0;
  }
  .res-info-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px;
  }
  .info-chip {
    padding: 9px 11px; border-radius: 12px; font-size: 13px; font-weight: bold;
  }
  .info-chip.full { grid-column: 1 / -1; }
  .c-sky { background: #e0f2fe; color: #0369a1; border-right: 4px solid #0284c7; }
  .c-pink { background: #fce7f3; color: #9d174d; border-right: 4px solid #db2777; }
  .c-amber { background: #fef3c7; color: #92400e; border-right: 4px solid #d97706; }
  .c-emerald { background: #d1fae5; color: #065f46; border-right: 4px solid #059669; }
  .c-violet { background: #ede9fe; color: #5b21b6; border-right: 4px solid #7c3aed; }
  .c-cyan { background: #cffafe; color: #155e75; border-right: 4px solid #0891b2; }
  .btn-show-fam {
    width: 100%; padding: 13px; border: none; border-radius: 15px;
    background: linear-gradient(135deg, #1d4ed8, #0284c7);
    color: #fff; font-size: 15px; font-weight: bold; cursor: pointer;
    box-shadow: 0 4px 12px rgba(29, 78, 216, 0.3);
  }
  .det-summary {
    background: linear-gradient(145deg, #ffffff, #fefce8);
    border-radius: 18px; padding: 14px; margin-bottom: 14px;
    border: 2px solid #facc15; border-right: 7px solid #f59e0b;
    box-shadow: 0 5px 15px rgba(0,0,0,0.08);
    display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 13px;
  }
  .det-summary .full { grid-column: 1 / -1; }
  .det-box-item {
    padding: 9px 10px; border-radius: 11px; background: #f8fafc; border-right: 4px solid #0284c7;
  }
  .det-box-item.highlight-poll { background: #d1fae5; border-right: 5px solid #059669; }
  .det-box-item.highlight-addr { background: #dbeafe; border-right: 5px solid #2563eb; }
  .det-summary small { display: block; color: #475569; font-size: 11px; margin-bottom: 2px; font-weight: bold; }
  .det-summary strong { color: #0b132b; font-size: 14px; }
  .table-hint {
    font-size: 13px; color: #0052d4; font-weight: bold;
    margin-bottom: 8px; display: flex; justify-content: space-between;
  }
  .table-scroll-wrap {
    width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch;
    background: #fff; border-radius: 16px;
    box-shadow: 0 5px 16px rgba(15, 23, 42, 0.12); border: 2px solid #0284c7;
  }
  table.fam-table { width: 100%; border-collapse: collapse; font-size: 14px; text-align: right; }
  table.fam-table th {
    background: linear-gradient(135deg, #0b132b, #0052d4);
    color: #fbbf24; padding: 13px 12px; white-space: nowrap; font-weight: bold;
  }
  table.fam-table td {
    padding: 12px; border-bottom: 1.5px solid #e2e8f0;
    white-space: nowrap; color: #0f172a; font-weight: bold;
  }
  table.fam-table tr:nth-child(even) td { background: #e0f2fe; }
  table.fam-table tr.active-row td { background: #fef08a !important; }
  .btn-tbl-view {
    background: linear-gradient(135deg, #059669, #0d9488);
    color: #fff; border: none; padding: 7px 14px; border-radius: 10px;
    font-size: 13px; font-weight: bold; cursor: pointer;
  }
  .footer-badge { text-align: center; margin-top: 22px; }
  .footer-badge span {
    background: #0b132b; padding: 6px 22px; border-radius: 20px;
    font-size: 13px; font-weight: 900; color: #38bdf8; border: 1.5px solid #f59e0b;
    box-shadow: 0 3px 8px rgba(0,0,0,0.15);
  }
</style>
</head>
<body>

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
    <span class="header-badge" id="modeBadge">• أوفلاين (شامل)</span>
  </div>
  <div class="header-btns">
    <a class="btn-top-contact" id="mainContactBtn" href="https://t.me" target="_blank">💬 تواصل</a>
    <button class="btn-top-lock" onclick="resetAllFields(); goScreen(1);">🚪 خروج</button>
  </div>
</header>

<div class="challenge-bar">
  <span>🏆 تحدي البحث السريع (19 محافظة)</span>
  <span class="search-counter-pill" id="searchCounter">عمليات البحث: 0</span>
</div>

<div class="container">
  <div id="screen1">
    <div class="search-card">
      <div class="scope-bar">
        <span id="govScopeLabel">🌍 بحث عام في كافة المحافظات (أي فرد)</span>
        <button class="btn-reset-gov" id="clearGovBtn" style="display:none;" onclick="selectGov('', '🌍 بحث عام في كافة المحافظات (أي فرد)', null)">إلغاء ×</button>
      </div>

      <input type="text" class="input-pill" id="fullName" placeholder="👤 اكتب اسم الفرد أو الاسم الثلاثي...">
      <input type="number" class="input-pill in-voter" id="voterId" placeholder="🆔 رقم الناخب">

      <div class="row-2">
        <input type="number" class="input-pill in-fam" id="famNo" placeholder="💳 رقم البطاقة التموينية">
        <input type="text" class="input-pill in-vrc" id="vrcSearch" list="vrcList" placeholder="🏫 رقم مركز التموين">
      </div>
      <datalist id="vrcList"></datalist>

      <div class="action-row">
        <button class="btn-search-main" id="searchBtn" onclick="searchNow()">🔍 موافق (بحث)</button>
        <button type="button" class="btn-search-clear" onclick="resetAllFields()">🔄 بحث جديد</button>
      </div>
    </div>

    <div class="gov-section-title">يرجى اختيار المحافظة أو البحث العام مباشرة</div>
    <div class="gov-grid" id="govGrid"></div>
  </div>

  <div id="screen2">
    <div class="top-nav-bar">
      <button class="btn-new-search" onclick="goScreen(1)">🔄 بحث جديد</button>
      <div class="count-pill">
        <span id="resCountText">(0) نتيجة</span>
        <div class="logo-box" style="min-width:36px;height:30px;font-size:11px;border-radius:10px;">C12</div>
      </div>
    </div>
    <div id="resultsList"></div>
  </div>

  <div id="screen3">
    <div class="top-nav-bar">
      <button class="btn-new-search" onclick="goScreen(2)">⬅ رجوع للنتائج</button>
      <strong id="detPersonTitle" style="color:#0052d4;font-size:15px;">تفاصيل الفرد والعائلة</strong>
    </div>
    <div id="detSummaryBox"></div>
    <div class="table-hint">
      <span>جدول أفراد العائلة (جميع الأعمدة)</span>
      <span>اسحب الجدول يميناً ويساراً ⇄</span>
    </div>
    <div class="table-scroll-wrap">
      <table class="fam-table">
        <thead id="famTableHead"></thead>
        <tbody id="famTableBody"></tbody>
      </table>
    </div>
  </div>

  <div class="footer-badge"><span>CODE 12</span></div>
</div>
<script>
let SELECTED_GOV = "";
let SEARCH_COUNT = Number(localStorage.getItem("c12_search_count") || 0);
window.lastRows = [];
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

const COL_ARABIC = {
  PER_ID: "رقم الناخب",
  PER_FIRST: "الاسم الأول",
  PER_FATHER: "اسم الأب",
  PER_GRAND: "اسم الجد",
  PER_FOURTH: "الاسم الرابع",
  PER_SURNAME: "اللقب",
  PER_DOB: "المواليد",
  PER_BIRTH: "تاريخ الميلاد",
  PER_FAMNO: "رقم البطاقة التموينية",
  MOTHER_NAME: "اسم الأم",
  PER_MOTHER: "اسم الأم",
  MOTHER_FIRST: "اسم الأم الأول",
  MOTHER_FATHER: "أب الأم",
  MOTHER_GRAND: "جد الأم",
  GOV_MOT_ID: "رمز المحافظة",
  GovName: "المحافظة",
  VRC_ID: "رقم مركز التموين",
  VRC_NAME_AR: "مركز التموين / التسجيل",
  VRC_ADDRESS: "عنوان مركز التموين",
  PCNO: "رقم مركز الاقتراع",
  PC_NAME: "اسم مركز الاقتراع",
  PC_ADDRESS: "عنوان مركز الاقتراع",
  PSNO: "رقم المحطة",
  VoterSEQ: "التسلسل",
  VRC_DISTRICT_Name: "القضاء",
  VRC_SUBDISTRICT_Name: "الناحية",
  MAH: "محلة",
  ZUQ: "زقاق",
  DAR: "دار",
  Rigestered_Case: "حالة التسجيل",
  VoterCard_Status: "حالة البطاقة"
};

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
  document.getElementById("modeBadge").textContent = id ? ("• " + label.replace("📍 ", "")) : "• أوفلاين (شامل)";
  document.getElementById("clearGovBtn").style.display = id ? "inline-block" : "none";
  document.querySelectorAll(".gov-btn").forEach(function(b) { b.classList.remove("active"); });
  if (btnEl) btnEl.classList.add("active");
}

function resetAllFields() {
  document.getElementById("fullName").value = "";
  document.getElementById("voterId").value = "";
  document.getElementById("famNo").value = "";
  document.getElementById("vrcSearch").value = "";
  selectGov("", "🌍 بحث عام في كافة المحافظات (أي فرد)", null);
}

function goScreen(num) {
  document.getElementById("screen1").style.display = num === 1 ? "block" : "none";
  document.getElementById("screen2").style.display = num === 2 ? "block" : "none";
  document.getElementById("screen3").style.display = num === 3 ? "block" : "none";
  window.scrollTo(0, 0);
}

async function dbQuery(sql, params) {
  if (window.AndroidBridge && window.AndroidBridge.query) {
    return JSON.parse(window.AndroidBridge.query(sql, JSON.stringify(params || [])));
  }
  const res = await fetch("/api/query", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sql: sql, params: params || [] })
  });
  const data = await res.json();
  return data.rows || [];
}

function getFullName(r) {
  return [r.PER_FIRST, r.PER_FATHER, r.PER_GRAND, r.PER_FOURTH, r.PER_SURNAME].filter(Boolean).join(" ") || "-";
}

function getMotherFullName(r) {
  if (r.MOTHER_NAME) return r.MOTHER_NAME;
  if (r.PER_MOTHER) return r.PER_MOTHER;
  const parts = [r.MOTHER_FIRST, r.MOTHER_FATHER, r.MOTHER_GRAND].filter(Boolean);
  return parts.length ? parts.join(" ") : "غير متوفر";
}

function getFullDOB(r) {
  return r.PER_BIRTH || r.PER_DOB || "-";
}

function getExactAddress(r) {
  const geo = [r.GovName, r.VRC_DISTRICT_Name, r.VRC_SUBDISTRICT_Name].filter(Boolean).join(" / ");
  const mzd = [
    r.MAH !== undefined ? ("محلة " + r.MAH) : "",
    r.ZUQ !== undefined ? ("زقاق " + r.ZUQ) : "",
    r.DAR !== undefined ? ("دار " + r.DAR) : ""
  ].filter(Boolean).join(" / ");
  const extra = r.PC_ADDRESS || r.VRC_ADDRESS || "";
  return [geo, mzd, extra].filter(Boolean).join(" - ") || "غير محدد";
}
async function loadRemoteSettings() {
  try {
    const r = await fetch("/api/config").then(x => x.json());
    if (r && r.config) {
      if (r.config.title) document.getElementById("appTitle").textContent = r.config.title;
      if (r.config.adText) document.getElementById("adTicker").textContent = r.config.adText;
      if (r.config.contactUrl) document.getElementById("mainContactBtn").href = r.config.contactUrl;
      if (r.config.logoText) {
        document.getElementById("appLogo").textContent = r.config.logoText;
        document.getElementById("tickerLogo").textContent = r.config.logoText;
      }
    }
  } catch (e) {}
}

async function initVRCList() {
  try {
    const vrcs = await dbQuery("SELECT VRC_ID, VRC_NAME_AR FROM VRC_HD ORDER BY VRC_NAME_AR LIMIT 500");
    const dl = document.getElementById("vrcList");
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

  if (!nameTxt && !voterTxt && !famTxt && !vrcTxt) {
    return alert("يرجى إدخال الاسم الثلاثي أو رقم الناخب أو رقم البطاقة التموينية");
  }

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

  const btn = document.getElementById("searchBtn");
  btn.textContent = "⏳ جاري البحث...";
  btn.disabled = true;

  try {
    const sql = "SELECT p.*, (SELECT COUNT(*) FROM PersonHD p2 WHERE p2.PER_FAMNO = p.PER_FAMNO AND p2.VRC_ID = p.VRC_ID) AS FAM_COUNT, g.GovName, c.VRC_DISTRICT_Name, c.VRC_SUBDISTRICT_Name, v.VRC_NAME_AR, v.VRC_ADDRESS, pc.PC_NAME, pc.PC_ADDRESS, rc.Rigestered_Case, vc.VoterCard_Status FROM PersonHD p LEFT JOIN GovernorateHD g ON p.GOV_MOT_ID = g.GovNo LEFT JOIN Comp c ON p.VRC_ID = c.VRC_ID LEFT JOIN VRC_HD v ON p.VRC_ID = v.VRC_ID LEFT JOIN PC_HD pc ON p.PCNO = pc.PCNO LEFT JOIN Rigestered_CaseTB rc ON p.Rigestered_CaseID = rc.Rigestered_CaseID LEFT JOIN VoterCard_StatusTB vc ON p.VoterCard_StatusID = vc.VoterCard_StatusID WHERE " + where.join(" AND ") + " LIMIT 60";

    const rows = await dbQuery(sql, params);
    SEARCH_COUNT++;
    localStorage.setItem("c12_search_count", SEARCH_COUNT);
    document.getElementById("searchCounter").textContent = "عمليات البحث: " + SEARCH_COUNT;

    window.lastRows = rows;
    document.getElementById("resCountText").textContent = "(" + rows.length + ") نتيجة";
    const list = document.getElementById("resultsList");
    list.innerHTML = "";

    if (!rows.length) {
      list.innerHTML = '<div class="res-card" style="text-align:center;color:#e11d48;font-weight:bold;">لا توجد نتائج مطابقة لبحثك</div>';
      goScreen(2);
      return;
    }

    rows.forEach(function(r, idx) {
      const card = document.createElement("div");
      card.className = "res-card";
      card.innerHTML =
        '<div class="res-card-head">' +
          '<div class="res-fullname">' + getFullName(r) + '</div>' +
          '<span class="gov-pill">' + (r.GovName || "-") + '</span>' +
        '</div>' +
        '<div class="res-info-grid">' +
          '<div class="info-chip c-sky">📅 المواليد: <strong>' + getFullDOB(r) + '</strong></div>' +
          '<div class="info-chip c-pink">👩 الأم: <strong>' + getMotherFullName(r) + '</strong></div>' +
          '<div class="info-chip c-amber">💳 البطاقة التموينية: <strong>' + (r.PER_FAMNO || "-") + '</strong></div>' +
          '<div class="info-chip c-violet">🆔 رقم الناخب: <strong>' + (r.PER_ID || "-") + '</strong></div>' +
          '<div class="info-chip c-emerald full">🏫 مركز التموين: <strong>' + (r.VRC_ID || "-") + ' - ' + (r.VRC_NAME_AR || "-") + '</strong></div>' +
          '<div class="info-chip c-cyan full">📍 العنوان: <strong>' + getExactAddress(r) + '</strong></div>' +
        '</div>';
      const detBtn = document.createElement("button");
      detBtn.className = "btn-show-fam";
      detBtn.textContent = "عرض التفاصيل (" + (r.FAM_COUNT || "العائلة") + ")";
      detBtn.onclick = function() { openFamilyTable(idx); };
      card.appendChild(detBtn);
      list.appendChild(card);
    });

    goScreen(2);
  } catch (err) {
    alert("حدث خطأ أثناء البحث: " + err.message);
  } finally {
    btn.textContent = "🔍 موافق (بحث)";
    btn.disabled = false;
  }
}

function showMemberSummary(r) {
  document.getElementById("detPersonTitle").textContent = getFullName(r);
  const box = document.getElementById("detSummaryBox");
  box.innerHTML = "";

  const wrap = document.createElement("div");
  wrap.className = "det-summary";

  const primaryFields = [
    { label: "👤 الاسم الكامل", val: getFullName(r), full: true },
    { label: "👩 اسم الأم الثلاثي", val: getMotherFullName(r), full: false },
    { label: "📅 المواليد الكاملة", val: getFullDOB(r), full: false },
    { label: "🗳️ مركز الاقتراع (الاسم والرقم)", val: (r.PC_NAME || "-") + " (" + (r.PCNO || "-") + ")", full: true, cls: "highlight-poll" },
    { label: "📍 عنوان مركز الاقتراع والعنوان الدقيق", val: getExactAddress(r), full: true, cls: "highlight-addr" },
    { label: "🏫 مركز التموين / التسجيل", val: (r.VRC_NAME_AR || "-") + " (" + (r.VRC_ID || "-") + ")", full: false },
    { label: "💳 رقم البطاقة التموينية", val: r.PER_FAMNO || "-", full: false },
    { label: "🆔 رقم الناخب", val: r.PER_ID || "-", full: false },
    { label: "🔢 المحطة والتسلسل", val: "محطة " + (r.PSNO || "-") + " / تسلسل " + (r.VoterSEQ || "-"), full: false },
    { label: "📋 حالة التسجيل والبطاقة", val: (r.Rigestered_Case || "-") + " | " + (r.VoterCard_Status || "-"), full: true }
  ];

  primaryFields.forEach(function(f) {
    const d = document.createElement("div");
    d.className = "det-box-item" + (f.full ? " full" : "") + (f.cls ? (" " + f.cls) : "");
    d.innerHTML = "<small>" + f.label + "</small><strong>" + f.val + "</strong>";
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

  const thead = document.getElementById("famTableHead");
  const tbody = document.getElementById("famTableBody");
  thead.innerHTML = "";
  tbody.innerHTML = '<tr><td style="text-align:center;padding:20px;">جاري جلب جميع بيانات وأعمدة أفراد العائلة...</td></tr>';

  const members = await dbQuery("SELECT p.*, g.GovName, c.VRC_DISTRICT_Name, c.VRC_SUBDISTRICT_Name, v.VRC_NAME_AR, v.VRC_ADDRESS, pc.PC_NAME, pc.PC_ADDRESS, rc.Rigestered_Case, vc.VoterCard_Status FROM PersonHD p LEFT JOIN GovernorateHD g ON p.GOV_MOT_ID = g.GovNo LEFT JOIN Comp c ON p.VRC_ID = c.VRC_ID LEFT JOIN VRC_HD v ON p.VRC_ID = v.VRC_ID LEFT JOIN PC_HD pc ON p.PCNO = pc.PCNO LEFT JOIN Rigestered_CaseTB rc ON p.Rigestered_CaseID = rc.Rigestered_CaseID LEFT JOIN VoterCard_StatusTB vc ON p.VoterCard_StatusID = vc.VoterCard_StatusID WHERE p.PER_FAMNO = ? AND p.VRC_ID = ? ORDER BY p.PER_DOB ASC", [r.PER_FAMNO, r.VRC_ID]);

  window.famMembersList = members;
  if (!members.length) {
    tbody.innerHTML = '<tr><td>لا توجد بيانات</td></tr>';
    return;
  }

  const allKeys = Object.keys(members[0]);
  const headTr = document.createElement("tr");
  headTr.innerHTML = "<th>عرض</th><th>ت</th>" + allKeys.map(k => "<th>" + (COL_ARABIC[k] || k) + "</th>").join("");
  thead.appendChild(headTr);

  tbody.innerHTML = "";
  members.forEach(function(m, i) {
    const tr = document.createElement("tr");
    if (String(m.PER_ID) === String(r.PER_ID)) tr.className = "active-row";

    const tdBtn = document.createElement("td");
    const btn = document.createElement("button");
    btn.className = "btn-tbl-view";
    btn.textContent = "عرض";
    btn.onclick = function() { selectFamilyMember(i); };
    tdBtn.appendChild(btn);
    tr.appendChild(tdBtn);

    const tdSeq = document.createElement("td");
    tdSeq.textContent = i + 1;
    tr.appendChild(tdSeq);

    allKeys.forEach(function(k) {
      const td = document.createElement("td");
      td.textContent = (m[k] !== null && m[k] !== undefined && m[k] !== "") ? m[k] : "-";
      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });
}

window.onload = function() {
  document.getElementById("searchCounter").textContent = "عمليات البحث: " + SEARCH_COUNT;
  renderGovGrid();
  loadRemoteSettings();
  initVRCList();
};
</script>
</body>
</html>
