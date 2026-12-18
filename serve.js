export default {
  async fetch(request) {
    const res = await fetch("https://githubusercontent.com");
    const html = await res.text();
    return new Response(html, {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
};
