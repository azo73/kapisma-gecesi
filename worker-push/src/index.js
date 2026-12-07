// CORE anında bildirim Worker'ı: Cloudflare cron (her 15 dakika) ile çalışır. Kurulum için worker-push/README.md.
import { runOnce } from './run.js';

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(
      runOnce(env, event.scheduledTime || Date.now()).then((stats) => {
        // Kişisel veri yazılmaz; yalnızca sayılar (Cloudflare panelinde Logs bölümünde görünür)
        console.log(JSON.stringify(stats));
      })
    );
  },
  // Dışarıdan çağrılara cevap verilmez (yalnızca zamanlayıcı kullanılır)
  async fetch() {
    return new Response('Not found', { status: 404 });
  }
};
