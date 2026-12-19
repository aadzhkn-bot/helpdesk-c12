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
      return new Response(getAdminPage(), { headers: { "Content-Type": "text/html; charset=utf-8" } });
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
      const gh = await fetch("https://raw.githubusercontent." + "com/aadzhkn-bot/helpdesk-c12/main/www/index.html?t=" + Date.now());
      if (gh.ok) {
        const html = await gh.text();
        return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
      }
    } catch (e) {}

    return new Response("يرجى التأكد من رفع ملف www/index.html", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
};
function getAdminPage() {
  const sOpen = "<" + "script>";
  const sClose = "</" + "script>";
  return [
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
    '</div></div><div id="list"></div></div>',
    sOpen,
    'let CFG={enabled:1,title:"",adText:"",contactUrl:"",logoText:"C12"};',
    'function genCode(){document.getElementById("codeInput").value="C12-"+Math.random().toString(36).substring(2,8).toUpperCase();}',
    'async function api(p){const r=await fetch("/api/admin",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(p)});return await r.json();}',
    'async function load(){const res=await api({cmd:"get"});if(res.ok)render(res);}',
    'function render(res){CFG=res.config||CFG;["appTitle","adText","contactUrl","logoText"].forEach(k=>{if(document.activeElement.id!==k)document.getElementById(k).value=CFG[k]||"";});const enabled=CFG.enabled!==0;const btn=document.getElementById("appToggleBtn");btn.textContent=enabled?"التطبيق: يعمل (إيقاف)":"التطبيق: متوقف (تشغيل)";btn.className=enabled?"btn-green":"btn-red";const list=document.getElementById("list");list.innerHTML="";Object.entries(res.codes||{}).forEach(([code,d])=>{const on=d.lastSeen&&(res.now-d.lastSeen<25000);const active=d.active!==0;const card=document.createElement("div");card.className="card";card.innerHTML="<div style=\'display:flex;justify-content:space-between;align-items:center\'><strong style=\'font-size:16px;color:#38bdf8\'>"+code+"</strong><span class=\'"+(on?"status-on":"status-off")+"\'>"+(on?"🟢 متصل الآن":"🔴 غير متصل")+"</span></div><div style=\'font-size:13px;margin-top:6px;color:#cbd5e1\'>الجهاز: <strong>"+(d.deviceName||"لم يُفعّل بعد")+"</strong><br>IP: <strong>"+(d.ip||"-")+"</strong> | الحالة: <strong>"+(active?"مفعل":"موقوف")+"</strong></div>";const actDiv=document.createElement("div");actDiv.className="actions";const bCopy=document.createElement("button");bCopy.className="btn-gray";bCopy.textContent="نسخ الكود";bCopy.onclick=()=>{navigator.clipboard.writeText(code);alert("تم نسخ الكود");};const bReset=document.createElement("button");bReset.className="btn-amber";bReset.textContent="إعادة تنشيط";bReset.onclick=()=>act("resetCode",code);const bTog=document.createElement("button");bTog.className=active?"btn-red":"btn-green";bTog.textContent=active?"إيقاف الكود":"تشغيل الكود";bTog.onclick=()=>act("toggleCode",code);const bDel=document.createElement("button");bDel.className="btn-red";bDel.textContent="حذف";bDel.onclick=()=>act("deleteCode",code);actDiv.append(bCopy,bReset,bTog,bDel);card.appendChild(actDiv);list.appendChild(card);});}',
    'async function createCode(){const c=document.getElementById("codeInput").value;const res=await api({cmd:"create",code:c});if(!res.ok)return alert(res.msg);document.getElementById("codeInput").value="";render(res);}',
    'async function act(cmd,code){const res=await api({cmd,code});if(res.ok)render(res);}',
    'async function saveConfig(){const res=await api({cmd:"saveConfig",enabled:CFG.enabled!==0,title:document.getElementById("appTitle").value,adText:document.getElementById("adText").value,contactUrl:document.getElementById("contactUrl").value,logoText:document.getElementById("logoText").value});if(res.ok){alert("تم الحفظ");render(res);}}',
    'async function toggleApp(){const res=await api({cmd:"saveConfig",enabled:CFG.enabled===0,title:CFG.title,adText:CFG.adText,contactUrl:CFG.contactUrl,logoText:CFG.logoText});if(res.ok)render(res);}',
    'load();setInterval(load,6000);',
    sClose,
    '</body></html>'
  ].join('\n');
}
