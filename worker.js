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

    let config = JSON.parse((await env.KV.get("APP_CONFIG")) || '{"enabled":true,"title":"بوابة الاستعلام","adText":"تم تصميم التطبيق بواسطة شركة CODE 12 للبرمجيات - المهندس علوشي","contactUrl":"https://t.me","logoUrl":""}');
    let codes = JSON.parse((await env.KV.get("CODES_DB")) || "{}");

    if (url.pathname === "/admin") {
      return new Response(ADMIN_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    }

    if (url.pathname === "/api/verify" && request.method === "POST") {
      const body = await request.json();
      const { code, deviceId, deviceName, action } = body;

      if (!config.enabled) {
        return Response.json({ ok: false, msg: "التطبيق متوقف حالياً من الإدارة" }, { headers: cors });
      }
      const item = codes[code];
      if (!item) {
        return Response.json({ ok: false, msg: "كود التفعيل غير صحيح" }, { headers: cors });
      }
      if (!item.active) {
        return Response.json({ ok: false, msg: "تم إيقاف هذا الكود من الإدارة" }, { headers: cors });
      }
      if (item.deviceId && item.deviceId !== deviceId) {
        return Response.json({ ok: false, msg: "هذا الكود مستخدم ومقفل على جهاز آخر" }, { headers: cors });
      }

      item.deviceId = deviceId;
      item.deviceName = deviceName || item.deviceName || "جهاز غير معروف";
      item.ip = ip;
      item.lastSeen = action === "offline" ? 0 : Date.now();
      codes[code] = item;
      await env.KV.put("CODES_DB", JSON.stringify(codes));

      return Response.json({
        ok: true,
        title: config.title,
        adText: config.adText,
        contactUrl: config.contactUrl,
        logoUrl: config.logoUrl
      }, { headers: cors });
    }

    if (url.pathname === "/api/admin" && request.method === "POST") {
      const body = await request.json();
      if (body.pass !== "11111111") {
        return Response.json({ ok: false, msg: "كلمة مرور الإدارة خاطئة" }, { headers: cors });
      }

      if (body.cmd === "get") {
        return Response.json({ ok: true, config, codes, now: Date.now() }, { headers: cors });
      }
      if (body.cmd === "create") {
        const newCode = body.code.trim();
        if (!newCode) return Response.json({ ok: false, msg: "أدخل الكود" }, { headers: cors });
        codes[newCode] = { active: true, deviceId: "", deviceName: "", ip: "", lastSeen: 0, created: Date.now() };
      }
      if (body.cmd === "toggleCode") {
        if (codes[body.code]) codes[body.code].active = !codes[body.code].active;
      }
      if (body.cmd === "resetCode") {
        if (codes[body.code]) {
          codes[body.code].deviceId = "";
          codes[body.code].deviceName = "";
          codes[body.code].ip = "";
          codes[body.code].lastSeen = 0;
        }
      }
      if (body.cmd === "deleteCode") {
        delete codes[body.code];
      }
      if (body.cmd === "saveConfig") {
        config.enabled = body.enabled;
        config.title = body.title || config.title;
        config.adText = body.adText || config.adText;
        config.contactUrl = body.contactUrl || config.contactUrl;
        config.logoUrl = body.logoUrl !== undefined ? body.logoUrl : config.logoUrl;
        await env.KV.put("APP_CONFIG", JSON.stringify(config));
      }

      await env.KV.put("CODES_DB", JSON.stringify(codes));
      return Response.json({ ok: true, config, codes, now: Date.now() }, { headers: cors });
    }

    const htmlRes = await fetch("https://githubusercontent.com");
    const html = await htmlRes.text();
    return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
};
const ADMIN_HTML = [
  '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
  '<title>لوحة تحكم Code 12</title><style>',
  'body{font-family:Tahoma,Arial;background:#0b132b;color:#f8fafc;margin:0;padding:14px}',
  '.box{max-width:700px;margin:auto;background:#1c2541;padding:16px;border-radius:16px;box-shadow:0 4px 18px rgba(0,0,0,.45);border:1px solid #334155}',
  'h2{margin:0 0 14px;color:#38bdf8;font-size:18px}.row{display:flex;gap:8px;margin-bottom:9px;flex-wrap:wrap}',
  'input{flex:1;min-width:140px;padding:10px;border-radius:8px;border:1px solid #475569;background:#0b132b;color:#fff;font-size:13px}',
  'button{padding:10px 14px;border:none;border-radius:8px;font-weight:bold;cursor:pointer;font-size:13px}',
  '.btn-blue{background:#0284c7;color:#fff}.btn-green{background:#059669;color:#fff}.btn-red{background:#e11d48;color:#fff}.btn-amber{background:#d97706;color:#fff}.btn-gray{background:#475569;color:#fff}',
  '.card{background:#0b132b;border:1px solid #334155;border-radius:12px;padding:12px;margin-top:10px}',
  '.status-on{color:#4ade80;font-weight:bold}.status-off{color:#fb7185;font-weight:bold}',
  '.actions{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}</style></head><body>',
  '<div class="box" id="loginBox"><h2>دخول لوحة تحكم Code 12</h2><div class="row">',
  '<input type="password" id="adminPass" placeholder="كلمة مرور الإدارة (11111111)">',
  '<button class="btn-blue" onclick="login()">دخول</button></div></div>',
  '<div class="box" id="panel" style="display:none"><h2>لوحة التحكم وإدارة الأجهزة (Code 12)</h2>',
  '<div class="card"><div class="row"><input type="text" id="appTitle" placeholder="عنوان التطبيق الرئيسي"></div>',
  '<div class="row"><input type="text" id="adText" placeholder="نص شريط الإعلان المتحرك"></div>',
  '<div class="row"><input type="text" id="contactUrl" placeholder="رابط التواصل (واتساب أو تليجرام)"></div>',
  '<div class="row"><input type="text" id="logoUrl" placeholder="رابط صورة اللوغو الدائري (اختياري)"></div>',
  '<div class="row"><button class="btn-blue" onclick="saveConfig()">حفظ الإعدادات</button>',
  '<button id="appToggleBtn" class="btn-green" onclick="toggleApp()">التطبيق: يعمل</button></div></div>',
  '<div class="card"><div class="row"><input type="text" id="codeInput" placeholder="اكتب كود اختياري أو اضغط توليد...">',
  '<button class="btn-amber" onclick="genCode()">توليد عشوائي</button>',
  '<button class="btn-green" onclick="createCode()">إنشاء الكود</button></div></div>',
  '<div id="list"></div></div><script>',
  'let PASS="",CFG={enabled:true,title:"",adText:"",contactUrl:"",logoUrl:""};',
  'function genCode(){document.getElementById("codeInput").value="C12-"+Math.random().toString(36).substring(2,8).toUpperCase();}',
  'async function api(p){p.pass=PASS;const r=await fetch("/api/admin",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(p)});return await r.json();}',
  'async function login(){PASS=document.getElementById("adminPass").value;const res=await api({cmd:"get"});if(!res.ok)return alert(res.msg);document.getElementById("loginBox").style.display="none";document.getElementById("panel").style.display="block";render(res);setInterval(async()=>{const u=await api({cmd:"get"});if(u.ok)render(u);},5000);}',
  'function render(res){CFG=res.config;["appTitle","adText","contactUrl","logoUrl"].forEach(k=>{if(document.activeElement.id!==k)document.getElementById(k).value=CFG[k]||"";});const btn=document.getElementById("appToggleBtn");btn.textContent=CFG.enabled?"التطبيق: يعمل (إيقاف)":"التطبيق: متوقف (تشغيل)";btn.className=CFG.enabled?"btn-green":"btn-red";const list=document.getElementById("list");list.innerHTML="";Object.entries(res.codes).forEach(([code,d])=>{const on=d.lastSeen&&(res.now-d.lastSeen<25000);list.innerHTML+="<div class=\\"card\\"><div style=\\"display:flex;justify-content:space-between;align-items:center\\"><strong style=\\"font-size:16px;color:#38bdf8\\">"+code+"</strong><span class=\\""+(on?"status-on":"status-off")+"\\">"+(on?"🟢 متصل الآن":"🔴 غير متصل")+"</span></div><div style=\\"font-size:13px;margin-top:6px;color:#cbd5e1\\">الجهاز الحقيقي: <strong>"+(d.deviceName||"لم يُفعّل بعد")+"</strong><br>IP الجهاز: <strong>"+(d.ip||"-")+"</strong> | حالة الكود: <strong>"+(d.active?"مفعل":"موقوف")+"</strong></div><div class=\\"actions\\"><button class=\\"btn-gray\\" onclick=\\"navigator.clipboard.writeText(\'"+code+"\');alert(\'تم نسخ الكود\')\\">نسخ الكود</button><button class=\\"btn-amber\\" onclick=\\"act(\'resetCode\',\'"+code+"\')\\">إعادة تنشيط الكود</button><button class=\\""+(d.active?"btn-red":"btn-green")+"\\" onclick=\\"act(\'toggleCode\',\'"+code+"\')\\">"+(d.active?"إيقاف الكود":"تشغيل الكود")+"</button><button class=\\"btn-red\\" onclick=\\"act(\'deleteCode\',\'"+code+"\')\\">حذف</button></div></div>";});}',
  'async function createCode(){const c=document.getElementById("codeInput").value;const res=await api({cmd:"create",code:c});if(!res.ok)return alert(res.msg);document.getElementById("codeInput").value="";render(res);}',
  'async function act(cmd,code){const res=await api({cmd,code});if(res.ok)render(res);}',
  'async function saveConfig(){const res=await api({cmd:"saveConfig",enabled:CFG.enabled,title:document.getElementById("appTitle").value,adText:document.getElementById("adText").value,contactUrl:document.getElementById("contactUrl").value,logoUrl:document.getElementById("logoUrl").value});if(res.ok){alert("تم الحفظ");render(res);}}',
  'async function toggleApp(){const res=await api({cmd:"saveConfig",enabled:!CFG.enabled,title:CFG.title,adText:CFG.adText,contactUrl:CFG.contactUrl,logoUrl:CFG.logoUrl});if(res.ok)render(res);}',
  '</script></body></html>'
].join('\n');
