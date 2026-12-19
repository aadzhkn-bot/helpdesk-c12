const adminHtml = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>لوحة التحكم</title><style>body{font-family:Tahoma;background:#0b132b;color:#fff;padding:15px;max-width:600px;margin:auto}.card{background:#1e293b;padding:15px;border-radius:15px;margin-bottom:15px;border:1px solid #38bdf8}input,button{width:100%;padding:11px;margin:6px 0;border-radius:10px;border:none;font-size:15px}button{background:#0284c7;color:#fff;font-weight:bold}table{width:100%;margin-top:10px}td,th{border-bottom:1px solid #334155;padding:8px;text-align:right}</style></head><body><h2>لوحة تحكم علوشي</h2><div class="card"><h3>إعدادات التطبيق</h3><input id="t" placeholder="العنوان"><input id="a" placeholder="الشريط"><input id="c" placeholder="الرابط"><input id="l" placeholder="الشعار"><button onclick="saveSet()">حفظ</button></div><div class="card"><h3>الأكواد</h3><input id="nc" placeholder="كود جديد"><button onclick="addCode()">إضافة</button><table id="tb"></table></div><script>async function load(){const r=await fetch("/api/admin/data").then(x=>x.json());t.value=r.set.title||"";a.value=r.set.adText||"";c.value=r.set.contactUrl||"";l.value=r.set.logoText||"";tb.innerHTML=r.codes.map(x=>"<tr><td>"+x.code+"</td><td>"+(x.deviceName||"جديد")+"</td><td><button style=background:#e11d48 onclick=delCode(this.dataset.c) data-c="+x.code+">حذف</button></td></tr>").join("")}async function saveSet(){await fetch("/api/admin/settings",{method:"POST",body:JSON.stringify({title:t.value,adText:a.value,contactUrl:c.value,logoText:l.value})});alert("تم")}async function addCode(){if(!nc.value)return;await fetch("/api/admin/code",{method:"POST",body:JSON.stringify({action:"add",code:nc.value})});nc.value="";load()}async function delCode(x){await fetch("/api/admin/code",{method:"POST",body:JSON.stringify({action:"del",code:x})});load()}load()</script></body></html>';

const vipStyle = '<style>.res-card{background:linear-gradient(145deg,#fff,#f0f9ff)!important;border:1.5px solid #bae6fd!important;border-right:6px solid #0284c7!important}.res-info-box>div{padding:8px 10px!important;border-radius:10px!important}.res-info-box>div:nth-child(1){background:#eff6ff!important;border-right:4px solid #3b82f6}.res-info-box>div:nth-child(2){background:#ecfdf5!important;border-right:4px solid #10b981}.res-info-box>div:nth-child(3){background:#fffbeb!important;border-right:4px solid #f59e0b}.res-info-box>div:nth-child(4){background:#f5f3ff!important;border-right:4px solid #8b5cf6}.det-summary{background:linear-gradient(145deg,#fff,#fefce8)!important;border:1.5px solid #fde047!important}.det-summary>div{padding:8px 10px!important;border-radius:10px!important}.det-summary>div:nth-child(1){background:#eff6ff!important;border-right:4px solid #2563eb}.det-summary>div:nth-child(2){background:#ecfdf5!important;border-right:4px solid #059669}.det-summary>div:nth-child(3){background:#fffbeb!important;border-right:4px solid #d97706}.det-summary>div:nth-child(4){background:#f5f3ff!important;border-right:4px solid #7c3aed}.det-summary>div:nth-child(5){background:#ecfeff!important;border-right:4px solid #0891b2}.det-summary>div:nth-child(6){background:#fff1f2!important;border-right:4px solid #e11d48}</style></head>';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/admin") return new Response(adminHtml, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    if (url.pathname === "/api/verify" && request.method === "POST") {
      const b = await request.json();
      const row = await env.DB.prepare("SELECT * FROM codes WHERE code = ?").bind(b.code).first();
      if (!row || row.status !== "active") return Response.json({ ok: false, msg: "كود التفعيل غير صحيح" });
      if (row.deviceId && row.deviceId !== b.deviceId) return Response.json({ ok: false, msg: "مستخدم على جهاز آخر" });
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
    const r = await fetch("https://raw.githubusercontent." + "com/aadzhkn-bot/helpdesk-c12/main/www/index.html");
    let page = await r.text();
    page = page.replace('</head>', vipStyle);
    page = page.replace('const SERVER = "https://workers.dev";', 'const SERVER = "";');
    page = page.replace('if (window.AndroidBridge) return JSON.parse(window.AndroidBridge.query(sql, JSON.stringify(params || [])));', 'if (window.AndroidBridge) return JSON.parse(window.AndroidBridge.query(sql, JSON.stringify(params || []))); const rq = await fetch("/api/query", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({sql, params: params||[]})}); return await rq.json();');
    return new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
};
