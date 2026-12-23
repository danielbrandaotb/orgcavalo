/* ============================================================
   js/site.js  —  LIGA O SITE (último arquivo a rodar)
   ------------------------------------------------------------
   Versão 2.0 — 22/12/2026 às 20:52
   O QUE FAZ: controla as abas, preenche os links e chama os
              outros arquivos na ordem certa.
   PARA CRIAR UMA ABA: veja o capítulo "Criar uma aba" do guia.
   ============================================================ */

const ABAS = {
  inicio:   "Organização Cavalo — Clube de Xadrez Online",
  membros:  "Membros — Organização Cavalo",
  ranking:  "Ranking — Organização Cavalo",
  torneios: "Torneios — Organização Cavalo"
};

// O endereço decide a aba: .../orgcavalo/#ranking abre o Ranking.
function abrirAba() {
  const pedida = location.hash.slice(1);
  const aba = ABAS[pedida] ? pedida : "inicio";
  document.querySelectorAll(".aba").forEach(s => { s.hidden = s.id !== "aba-" + aba; });
  document.querySelectorAll("#menu a").forEach(a => {
    if (a.hash === "#" + aba) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  document.title = ABAS[aba];
  window.scrollTo(0, 0);
}

// Todo elemento com data-link="whatsapp" recebe CONFIG.links.whatsapp.
function preencherLinks() {
  document.querySelectorAll("[data-link]").forEach(a => {
    const url = CONFIG.links[a.dataset.link];
    if (url) a.href = url; else a.hidden = true;
  });
  document.getElementById("rodape-versao").textContent = `Versão ${CONFIG.versao} · ${CONFIG.atualizadoEm}`;
}

// ---------- Ordem de execução ----------
window.addEventListener("hashchange", abrirAba);
document.getElementById("perfil").addEventListener("click", e => { if (e.target.id === "perfil") e.target.close(); });

abrirAba();             // 1. mostra a aba certa
preencherLinks();       // 2. links e versão
mostrarTorneios();      // 3. torneios
mostrarMembros();       // 4. membros e medalhas
recomecarTabuleiro();   // 5. desafio do cavalo
document.getElementById("tabuleiro-recomecar").addEventListener("click", recomecarTabuleiro);
prepararRanking();      // 6. busca e ordenação
atualizarRanking();     // 7. planilha (chega por último, pela internet)
setInterval(atualizarRelogios, 1000);
