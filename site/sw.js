/* Altive — service worker: visitas seguintes quase instantâneas e páginas já vistas disponíveis sem rede.
 * - Páginas (HTML e dados de navegação): rede primeiro, para estarem sempre atualizadas; sem rede, a cópia guardada.
 * - Código e estilos do Next (/_next/static/, nomes com impressão digital, nunca mudam): memória primeiro.
 * - Imagens e fontes: mostra a cópia guardada e atualiza-a em segundo plano.
 * - Vídeos: não passam por aqui (o navegador pede-os aos bocados e trata disso sozinho). */
const VERSAO = "altive-v1";
const ESTATICO = VERSAO + "-estatico", MEDIA = VERSAO + "-media", PAGINAS = VERSAO + "-paginas";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (!k.startsWith(VERSAO)) await caches.delete(k);
    await self.clients.claim();
  })());
});

const guardar = async (cache, pedido, resposta) => {
  if (resposta && resposta.ok && resposta.type === "basic") (await caches.open(cache)).put(pedido, resposta.clone());
  return resposta;
};

self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || r.headers.has("range")) return;
  const url = new URL(r.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  const p = url.pathname;
  if (p.includes("/video/") || p.endsWith("/sw.js")) return;

  if (p.includes("/_next/static/")) {
    e.respondWith(caches.match(r).then((c) => c || fetch(r).then((res) => guardar(ESTATICO, r, res))));
    return;
  }
  if (/\.(webp|avif|png|jpe?g|svg|woff2|ico)$/.test(p)) {
    e.respondWith(caches.match(r).then((c) => {
      const rede = fetch(r).then((res) => guardar(MEDIA, r, res)).catch(() => c);
      return c || rede;
    }));
    return;
  }
  if (r.mode === "navigate" || p.endsWith(".txt") || p.endsWith("/")) {
    e.respondWith(fetch(r).then((res) => guardar(PAGINAS, r, res)).catch(async () => (await caches.match(r, { ignoreSearch: r.mode === "navigate" })) || Response.error()));
  }
});
