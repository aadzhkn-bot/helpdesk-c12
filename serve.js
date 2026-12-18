export default {
  async fetch() {
    const u = "https://raw.githubusercontent." + "com/aadzhkn-bot/helpdesk-c12/main/www/index.html";
    const r = await fetch(u);
    return new Response(await r.text(), {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
};
