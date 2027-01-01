/* ============================================================
   sw.js  —  O SITE SEM INTERNET
   Atualizado em 01/01/2027 às 17:05
   Com internet, sempre busca a versão nova. Sem internet, ou se a rede
   demorar mais de 5 segundos, abre a última cópia guardada.
   ============================================================ */

const GAVETA = "orgcavalo", ESPERA = 5000, PAGINAS = ["index.html", "estudo.html"];

// Ao instalar, guarda as duas páginas e tudo que elas carregam. As lições são guardadas quando alguém abre.
self.addEventListener("install", e => e.waitUntil((async () => {
  const gaveta = await caches.open(GAVETA); let html = "";
  for (const p of PAGINAS) { const r = await fetch(p, { cache: "reload" }).catch(() => null); if (r?.ok) { html += await r.clone().text(); await gaveta.put(p, r); } else if (p === "index.html") throw new Error("Sem a página inicial."); }
  const arquivos = [...html.matchAll(/(?:src|href)="((?:js|css|dados|img)\/[^"]+|manifest\.webmanifest)"/g)].map(m => m[1]);
  await Promise.all([...new Set([...arquivos, "css/fontes/archivo.woff2"])].map(a => gaveta.add(a).catch(() => {})));
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  const pedido = e.request, url = new URL(pedido.url), base = new URL("./", self.location).pathname;
  // Outros sites e envios passam direto.
  if (pedido.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(base)) return;
  const chave = pedido.mode === "navigate" ? base + (/\/estudo(\.html)?$/.test(url.pathname) ? "estudo.html" : "index.html") : url.pathname;
  e.respondWith((async () => {
    const gaveta = await caches.open(GAVETA), guardado = await gaveta.match(chave);
    // O Stockfish é grande e não muda com o mesmo nome: depois da primeira vez, vem da cópia.
    if (guardado && url.pathname.startsWith(base + "stockfish/")) return guardado;
    const rede = fetch(pedido).then(r => { if (r.ok && r.type === "basic") gaveta.put(chave, r.clone()); return r; });
    if (!guardado) return rede;
    return Promise.race([rede.then(r => r.ok ? r : guardado), new Promise(ok => setTimeout(() => ok(guardado), ESPERA))]).catch(() => guardado);
  })());
});
