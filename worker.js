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

    return new Response(APP_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } });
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
const APP_HTML = [
  '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">',
  '<title>بوابة الاستعلام - Code 12</title><style>',
  '*{box-sizing:border-box;font-family:Tahoma,Arial,sans-serif}',
  'body{margin:0;background:#f1f5f9;color:#0f172a;padding-bottom:35px}',
  '.ticker-wrap{background:#0b132b;padding:8px 0;overflow:hidden;white-space:nowrap;border-bottom:2px solid #38bdf8}',
  '.ticker-text{display:inline-block;padding-right:100%;animation:scrollLeftToRight 16s linear infinite;font-size:14px;font-weight:bold;background:linear-gradient(90deg,#38bdf8,#fbbf24,#4ade80,#f472b6);-webkit-background-clip:text;-webkit-text-fill-color:transparent}',
  '@keyframes scrollLeftToRight{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}',
  'header{background:linear-gradient(135deg,#0b132b 0%,#1e3a8a 60%,#0284c7 100%);color:#fff;padding:13px 15px;display:flex;align-items:center;justify-content:space-between;box-shadow:0 4px 14px rgba(11,19,43,.25);border-bottom:2.5px solid #f59e0b}',
  '.brand-right{display:flex;align-items:center;gap:11px}',
  '.logo-circle{width:46px;height:46px;border-radius:50%;background:#0b132b;border:2.5px solid #38bdf8;box-shadow:0 0 12px rgba(56,189,248,.7);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:16px;color:#38bdf8;flex-shrink:0;overflow:hidden}',
  '.logo-circle img{width:100%;height:100%;object-fit:cover}',
  '.header-title{font-size:17px;font-weight:bold;color:#fff;margin:0}',
  '.header-badge{background:rgba(255,255,255,.16);color:#fde047;padding:3px 10px;border-radius:12px;font-size:11px;font-weight:bold;display:inline-block;margin-top:3px}',
  '.header-btns{display:flex;gap:7px}',
  '.btn-top-contact{background:#10b981;color:#fff;text-decoration:none;padding:8px 13px;border-radius:20px;font-size:12px;font-weight:bold}',
  '.btn-top-lock{background:#e11d48;color:#fff;border:none;padding:8px 13px;border-radius:20px;font-size:12px;font-weight:bold;cursor:pointer}',
  '.container{padding:14px;max-width:680px;margin:auto}',
  '.lock-screen{position:fixed;inset:0;background:radial-gradient(circle at top,#1e3a8a,#0b132b 80%);color:#fff;z-index:2000;display:flex;align-items:center;justify-content:center;padding:20px}',
  '.lock-box{background:rgba(15,23,42,.95);padding:26px 20px;border-radius:22px;width:100%;max-width:400px;text-align:center;box-shadow:0 15px 35px rgba(0,0,0,.55);border:1.5px solid rgba(56,189,248,.45)}',
  '.lock-logo{width:72px;height:72px;border-radius:50%;margin:0 auto 12px;background:#0b132b;border:3px solid #38bdf8;box-shadow:0 0 18px rgba(56,189,248,.65);display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:900;color:#38bdf8;overflow:hidden}',
  '.lock-logo img{width:100%;height:100%;object-fit:cover}',
  '.lock-box h2{margin:0 0 6px;color:#fbbf24;font-size:21px}',
  '.lock-box p{font-size:13px;color:#cbd5e1;margin-bottom:16px}',
  '.lock-box input{width:100%;padding:13px;border-radius:12px;border:2px solid #334155;background:#0b132b;color:#fff;text-align:center;font-size:17px;font-weight:bold;margin-bottom:12px;outline:none}',
  '.btn-act{width:100%;padding:13px;border-radius:12px;border:none;background:linear-gradient(135deg,#2563eb,#0284c7);color:#fff;font-size:16px;font-weight:bold;cursor:pointer}',
  '.btn-contact-lock{display:inline-block;width:100%;margin-top:10px;padding:11px;border-radius:12px;background:#059669;color:#fff;text-decoration:none;font-size:14px;font-weight:bold}',
  '.lock-msg{color:#fda4af;font-size:13px;margin-top:10px;min-height:18px}',
  '.gov-strip-label{font-size:12px;font-weight:bold;color:#0284c7;margin-bottom:7px;display:block}',
  '.gov-strip{display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;margin-bottom:10px;-webkit-overflow-scrolling:touch}',
  '.gov-pill-btn{flex-shrink:0;background:#e2e8f0;color:#1e293b;border:1.5px solid #cbd5e1;padding:8px 16px;border-radius:20px;font-size:13px;font-weight:bold;cursor:pointer}',
  '.gov-pill-btn.active{background:linear-gradient(135deg,#0b132b,#1d4ed8);color:#fbbf24;border-color:#38bdf8}',
  '.search-card{background:#fff;border-radius:20px;padding:16px;box-shadow:0 6px 20px rgba(15,23,42,.07);border:1px solid #e2e8f0}',
  '.field-lbl{font-size:12px;font-weight:bold;margin-bottom:4px;display:block}',
  '.c-blue{color:#0284c7}.c-amber{color:#d97706}.c-teal{color:#0d9488}.c-rose{color:#e11d48}',
  '.input-field{width:100%;padding:12px 13px;border:1.5px solid #cbd5e1;border-radius:13px;font-size:14px;background:#f8fafc;color:#0f172a;outline:none;margin-bottom:11px}',
  '.row-2{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:11px}',
  '.row-2 .input-field{margin-bottom:0}',
  '.btn-submit{width:100%;padding:14px;border:none;border-radius:15px;background:linear-gradient(135deg,#0284c7,#0d9488);color:#fff;font-size:16px;font-weight:bold;cursor:pointer}',
  '</style></head><body>',
  '<div class="lock-screen" id="lockScreen"><div class="lock-box">',
  '<div class="lock-logo" id="lockLogo">C12</div><h2>تفعيل التطبيق</h2>',
  '<p id="devPreview">أدخل كود التفعيل الخاص بك</p>',
  '<input type="text" id="actCode" placeholder="أدخل كود التفعيل هنا...">',
  '<button class="btn-act" onclick="activateApp()">تفعيل ودخول</button>',
  '<a class="btn-contact-lock" id="lockContactBtn" href="https://t.me" target="_blank">تواصل للحصول على كود التفعيل</a>',
  '<div class="lock-msg" id="lockMsg"></div></div></div>',
  '<div class="ticker-wrap"><div class="ticker-text" id="adTicker">تم تصميم التطبيق بواسطة شركة CODE 12 للبرمجيات - المهندس علوشي</div></div>',
  '<header><div class="brand-right"><div class="logo-circle" id="appLogo">C12</div>',
  '<div><h1 class="header-title" id="appTitle">بوابة الاستعلام</h1><span class="header-badge" id="modeBadge">أوفلاين (شامل)</span></div></div>',
  '<div class="header-btns"><a class="btn-top-contact" id="mainContactBtn" href="https://t.me" target="_blank">تواصل</a>',
  '<button class="btn-top-lock" onclick="localStorage.removeItem(\'verifiedCode\');location.reload()">خروج</button></div></header>',
  '<div class="container"><div class="search-card">',
  '<span class="gov-strip-label">نطاق البحث (اسحب الشريط لاختيار المحافظة):</span>',
  '<div class="gov-strip" id="govStrip"></div>',
  '<span class="field-lbl c-blue">الاسم الثلاثي</span>',
  '<input type="text" class="input-field" id="fullName" placeholder="الاسم الأول والأب والجد...">',
  '<div class="row-2"><div><span class="field-lbl c-amber">رقم الناخب</span><input type="number" class="input-field" id="voterId" placeholder="رقم الناخب"></div>',
  '<div><span class="field-lbl c-teal">رقم العائلة</span><input type="number" class="input-field" id="famNo" placeholder="رقم العائلة"></div></div>',
  '<span class="field-lbl c-rose">مركز التموين / التسجيل</span>',
  '<input type="text" class="input-field" id="vrcSearch" placeholder="رقم أو اسم مركز التموين">',
  '<button class="btn-submit" onclick="alert(\'الواجهة متصلة بالخادم بنجاح! القاعدة تعمل أوفلاين داخل ملف الـ APK.\')">موافق (بحث)</button>',
  '</div></div><script>',
  'const SERVER="https://workers.dev";',
  'let DEV_ID=localStorage.getItem("devId")||("DEV-"+Math.random().toString(36).substring(2,12));',
  'localStorage.setItem("devId",DEV_ID);',
  'let DEV_NAME=(navigator.userAgent.match(/\\(([^)]+)\\)/)||[])[1]||navigator.platform;',
  'document.getElementById("devPreview").textContent="الجهاز: "+DEV_NAME;',
  'const GOVS=["كل العراق (شامل)","بغداد","البصرة","نينوى","النجف","كربلاء","بابل","الأنبار","ديالى","صلاح الدين","كركوك","ذي قار","ميسان","واسط","القادسية","المثنى","أربيل","السليمانية","دهوك"];',
  'const strip=document.getElementById("govStrip");',
  'GOVS.forEach((g,i)=>{const b=document.createElement("button");b.className="gov-pill-btn"+(i===0?" active":"");b.textContent=g;b.onclick=()=>{document.querySelectorAll(".gov-pill-btn").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.getElementById("modeBadge").textContent=g;};strip.appendChild(b);});',
  'async function verify(code,action){try{const r=await fetch(SERVER+"/api/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code,deviceId:DEV_ID,deviceName:DEV_NAME,action})});return await r.json();}catch(e){return{ok:false,msg:"خطأ اتصال"};}}',
  'async function activateApp(){const code=document.getElementById("actCode").value.trim();if(!code)return;document.getElementById("lockMsg").textContent="جاري التحقق...";const res=await verify(code,"online");if(res.ok){localStorage.setItem("verifiedCode",code);if(res.title)document.getElementById("appTitle").textContent=res.title;if(res.adText)document.getElementById("adTicker").textContent=res.adText;if(res.contactUrl){document.getElementById("lockContactBtn").href=res.contactUrl;document.getElementById("mainContactBtn").href=res.contactUrl;}if(res.logoUrl){const img="<img src=\\""+res.logoUrl+"\\">";document.getElementById("appLogo").innerHTML=img;document.getElementById("lockLogo").innerHTML=img;}document.getElementById("lockScreen").style.display="none";setInterval(async()=>{const u=await verify(code,"online");if(!u.ok){document.getElementById("lockScreen").style.display="flex";document.getElementById("lockMsg").textContent=u.msg;}},12000);}else{document.getElementById("lockMsg").textContent=res.msg;}}',
  'window.onload=()=>{const s=localStorage.getItem("verifiedCode");if(s){document.getElementById("actCode").value=s;activateApp();}};',
  '</script></body></html>'
].join('\n');
