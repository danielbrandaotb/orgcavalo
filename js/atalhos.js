/* ============================================================
   js/atalhos.js  —  TECLAS, MODO FOCO E TELA ACESA
   Atualizado em 02/01/2027 às 11:44
   Uma tecla faz o mesmo que um botão que já está na tela. Por isso, no
   Pra valer e durante um torneio, A e D não fazem nada: o botão não existe.
   As setas para os lados são de js/jogar.js, analise.js e mostrar-partida.js.
   ============================================================ */

// ---------- 1. Qual tabuleiro está na tela ----------
function telaDoTabuleiro() {
  const janela = document.querySelector("dialog[open]"), secao = document.getElementById("secao-partida");
  if (janela) return secao && janela.contains(secao) ? "partida" : "";
  if (document.getElementById("curso")) return document.querySelector("#curso .tabuleiro-partida") ? "escola" : "";
  const treinar = document.getElementById("aba-treinar");
  if (treinar && !treinar.hidden) return naTelaDoJogo() ? "jogo" : naAnalise() ? "analise" : "";
  // No Início, só quando a partida em destaque está à vista.
  const mesa = secao?.querySelector(".mesa"), r = mesa?.getBoundingClientRect(); return r?.height && r.top < innerHeight * .7 && r.bottom > innerHeight * .3 ? "partida" : "";
}

// ---------- 2. Modo foco ----------
// Só nomes, peças capturadas, relógio e tabuleiro. O desenho está em css/estilo.css, parte 9D.
const emFoco = () => document.documentElement.classList.contains("modo-foco");
function mudarFoco(sim = !emFoco()) {
  if (sim === emFoco()) return; const tela = telaDoTabuleiro(); if (sim && !["jogo", "analise", "partida"].includes(tela)) return;
  document.documentElement.classList.toggle("modo-foco", sim); rotularFoco();
}
function rotularFoco() { document.querySelectorAll(".botao-foco").forEach(b => { const texto = emFoco() ? "Sair do foco" : "Modo foco"; b.setAttribute("aria-pressed", String(emFoco())); if (b.lastChild.textContent !== texto) b.lastChild.textContent = texto; }); }
// O botão é refeito a cada lance: o nome dele acompanha.
new MutationObserver(() => { if (emFoco()) rotularFoco(); }).observe(document.body, { childList: true, subtree: true });
window.addEventListener("hashchange", () => mudarFoco(false));
document.getElementById("area-membro").addEventListener("close", () => mudarFoco(false));

// ---------- 3. Teclas ----------
const LISTA_TECLAS = [["X", "Virar o tabuleiro"], ["Z", "Ligar ou desligar o modo foco", "site"], ["Esc", "Sair do modo foco", "site"], ["← →", "Lance anterior e próximo"], ["↑ ↓", "Primeiro e último lance", "site"], ["A", "Mostrar a ameaça", "site"], ["D", "Dica, no modo Treino", "site"], ["Home End", "Começo e fim da parte", "escola"], ["?", "Abrir esta lista"]];
function mostrarTeclas() {
  const aqui = document.getElementById("curso") ? "escola" : "site", d = criar("dialog", { classe: "janela-teclas", "aria-labelledby": "teclas-titulo" });
  d.append(criar("button", { type: "button", classe: "fechar", "aria-label": "Fechar", aoClicar: () => d.close() }, "×"), criar("h2", { id: "teclas-titulo", texto: "Teclas" }), criar("dl", { classe: "lista-teclas" }, LISTA_TECLAS.filter(x => !x[2] || x[2] === aqui).map(([t, texto]) => criar("div", {}, criar("dt", {}, t.split(" ").map(k => criar("kbd", { texto: k }))), criar("dd", { texto })))));
  d.addEventListener("click", e => { if (e.target === d) d.close(); }); d.addEventListener("close", () => d.remove()); document.body.append(d); d.showModal();
}
function irParaLance(tela, n) {
  if (tela === "jogo") { if (!JOGO.pergunta) { JOGO.resumo = false; verLance(n); } } else if (tela === "analise") irNaAnalise(n); else if (tela === "partida") passarPara(n);
}
const apertar = seletor => { const b = document.querySelector(seletor); if (b && !b.disabled) b.click(); };
const TECLAS = {
  x: tela => { if (tela === "jogo") apertar('[data-foco="mesa-virar"]'); else if (tela === "analise") { LIVRE.baixo = !LIVRE.baixo; mostrarAnalise(); } else if (tela === "partida") apertar("#partida-virar"); else if (document.querySelector("#curso .virar")) apertar("#curso .virar"); else CASA.virar?.(); },
  z: () => mudarFoco(),
  a: tela => apertar(tela === "partida" ? '#partida-teste [data-foco="ameaca"]' : '#treino [data-foco="ameaca"]'),
  d: tela => { if (tela === "jogo") apertar('.tela-jogo [data-foco="dica"]'); },
  ArrowUp: tela => irParaLance(tela, 0), ArrowDown: tela => irParaLance(tela, Infinity)
};
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented || e.target.closest?.("input, select, textarea, [contenteditable]")) return;
  const tecla = e.key.length === 1 ? e.key.toLowerCase() : e.key, tela = telaDoTabuleiro();
  // Esc sai do foco antes de fechar a janela da partida.
  if (tecla === "Escape") { if (emFoco() && tela) { e.preventDefault(); mudarFoco(false); } return; }
  if (!tela) return; if (tecla === "?") { e.preventDefault(); mostrarTeclas(); return; }
  const lado = ["ArrowUp", "ArrowDown"].includes(tecla); if (!Object.hasOwn(TECLAS, tecla) || tela === "escola" && tecla !== "x" || e.repeat && !lado) return;
  // No Início, as setas para cima e para baixo continuam rolando a página. O gráfico tem as teclas dele.
  if (lado && (e.target.closest?.('[role="slider"], [role="radiogroup"]') || tela === "partida" && !emFoco() && !document.querySelector("dialog[open]"))) return;
  e.preventDefault(); TECLAS[tecla](tela);
});
// No modo foco do Início, as setas para os lados valem na página toda.
document.addEventListener("keydown", e => { if (!emFoco() || e.defaultPrevented || !["ArrowLeft", "ArrowRight"].includes(e.key) || telaDoTabuleiro() !== "partida" || document.querySelector("dialog[open]") || document.getElementById("secao-partida").contains(e.target)) return; e.preventDefault(); passarPara(REVISAO.atual + (e.key === "ArrowRight" ? 1 : -1)); });

// ---------- 4. Tela acesa ----------
// No celular, a tela não apaga durante a partida. Sem relógio, solta depois de 10 minutos parada.
const ACESA = { trava: null, pedindo: false, mexeu: Date.now() };
async function cuidarDaTela() {
  if (!navigator.wakeLock || !matchMedia("(pointer: coarse)").matches || typeof JOGO === "undefined") return;
  const aba = document.getElementById("aba-treinar"), quer = () => Boolean(JOGO.p && !JOGO.p.fim && naTelaDoJogo() && !aba.hidden && !document.hidden && (JOGO.p.ritmo || Date.now() - ACESA.mexeu < 600000));
  if (!quer()) { const t = ACESA.trava; ACESA.trava = null; t?.release().catch(() => {}); return; }
  if (ACESA.trava || ACESA.pedindo) return; ACESA.pedindo = true;
  try { const t = await navigator.wakeLock.request("screen"); ACESA.trava = t; t.addEventListener("release", () => { if (ACESA.trava === t) ACESA.trava = null; }); } catch { /* bateria fraca ou aparelho sem suporte: a tela apaga como sempre */ }
  ACESA.pedindo = false; if (!quer()) cuidarDaTela();
}
document.addEventListener("pointerdown", () => { ACESA.mexeu = Date.now(); cuidarDaTela(); }, { passive: true });
document.addEventListener("visibilitychange", cuidarDaTela); window.addEventListener("hashchange", () => setTimeout(cuidarDaTela)); setInterval(cuidarDaTela, 30000);
