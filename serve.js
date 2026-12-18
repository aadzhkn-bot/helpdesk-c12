import html from "./www/index.html";

export default {
  async fetch() {
    return new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
      },
    });
  },
};
