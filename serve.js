export default {
  async fetch(request, env) {
    // جلب الملفات مباشرة من مجلد www المدمج في Cloudflare
    return env.ASSETS.fetch(request);
  }
};
