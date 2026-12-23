/* ============================================================
   js/tema.js  —  TEMA ESCURO OU CLARO
   Atualizado em 23/12/2026 às 09:32
   Roda antes de a página aparecer, para não piscar.
   Ordem: escolha do visitante > temaPadrao de dados/config.js.
   ============================================================ */

const CHAVE_TEMA = "orgcavalo-tema";

function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", tema === "claro" ? "#ffffff" : "#000000");
  document.querySelectorAll(".botao-tema").forEach(b => {
    b.setAttribute("aria-label", tema === "claro" ? "Mudar para o tema escuro" : "Mudar para o tema claro");
  });
}

function temaInicial() {
  try {
    const salvo = localStorage.getItem(CHAVE_TEMA);
    if (salvo === "claro" || salvo === "escuro") return salvo;
  } catch { /* navegador sem armazenamento */ }
  return typeof CONFIG !== "undefined" && CONFIG.temaPadrao === "claro" ? "claro" : "escuro";
}

function alternarTema() {
  const novo = document.documentElement.dataset.tema === "claro" ? "escuro" : "claro";
  try { localStorage.setItem(CHAVE_TEMA, novo); } catch { /* vale só nesta visita */ }
  aplicarTema(novo);
}

aplicarTema(temaInicial());
if (typeof CONFIG !== "undefined" && /^#[0-9a-f]{6}$/i.test(CONFIG.corDestaque || "")) {
  document.documentElement.style.setProperty("--destaque", CONFIG.corDestaque);
}
