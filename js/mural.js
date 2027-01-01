/* ============================================================
   js/mural.js  —  MURAL, CLUBE E INSTALAÇÃO DO APLICATIVO
   Atualizado em 01/01/2027 às 07:33
   O aplicativo é este mesmo site, instalado na tela do celular ou do
   computador. sw.js guarda uma cópia para abrir sem internet.
   ============================================================ */

const NO_APP = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
document.documentElement.classList.toggle("app", NO_APP);

// ---------- 1. Mural, jogo aberto e desafio, no Início ----------
const recadosDoMural = () => (typeof MURAL !== "undefined" ? MURAL : []).filter(r => { const de = lerData(r.desde), ate = lerData(r.ate); return r.texto && (!de || Date.now() >= de.getTime()) && (!ate || Date.now() < ate.getTime() + 86400000); });
function mostrarMural() {
  const recados = recadosDoMural(), semana = EU.membro && acharExercicio(DADOS_ESCOLA.semana?.id), abertos = EU.membro ? meusJogosAbertos() : [], feito = semana && lerProgresso().feitos[semana.id] === 1;
  document.getElementById("secao-mural").hidden = !recados.length && !semana && !abertos.length;
  preencher("mural", abertos.length > 0 && criar("div", {}, criar("h2", { texto: "Seu próximo jogo" }), proximoJogo()),
    recados.length > 0 && criar("div", {}, criar("h2", { texto: "Mural do clube" }), criar("ul", { classe: "recados" }, recados.map(r => criar("li", {}, criar("p", { texto: r.texto }), criar("p", { classe: "desde" }, r.desde || "", " ", linkExterno(r.link, "seguir", "Saiba mais") || ""))))),
    semana && criar("div", {}, criar("h2", { texto: "Desafio da semana" }), criar("div", { classe: "previa-desafio" }, miniTabuleiro(semana.fen), criar("div", {}, criar("p", {}, corDaCasa(lerFen(semana.fen).brancas), ` ${lerFen(semana.fen).brancas ? "Brancas" : "Pretas"} jogam. ${semana.tema === "mate" ? `Mate em ${(semana.lances.length + 1) / 2}.` : "Ache o melhor lance."}`), feito && criar("p", { classe: "v", texto: "Você já resolveu." }), criar("button", { type: "button", classe: "botao", aoClicar: () => { location.hash = "#treinar"; setTimeout(() => treinar("semana", semana), 30); } }, feito ? "Rever" : "Resolver")))));
}
function miniTabuleiro(fen) {
  const { casas, brancas } = lerFen(fen), ordem = [...Array(64).keys()]; if (!brancas) ordem.reverse();
  return criar("div", { classe: "tabuleiro-partida mini", "aria-hidden": "true" }, ordem.map(i => criar("span", { classe: "casa" + ((Math.floor(i / 8) + i) % 2 ? " escura" : "") }, casas[i] ? desenharPeca(casas[i]) : "")));
}

// ---------- 2. Instalar o aplicativo ----------
let convite = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); convite = e; mostrarInstalar(); });
window.addEventListener("appinstalled", () => { convite = null; mostrarInstalar(true); });
const ehIphone = /iphone|ipad|ipod/i.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
function mostrarInstalar(pronto) {
  const lugares = document.querySelectorAll("[data-instalar]");
  lugares.forEach(l => { l.hidden = NO_APP; l.replaceChildren(pronto ? criar("p", { classe: "v", texto: "Aplicativo instalado. Procure o ícone do cavalo." }) : criar("button", { type: "button", classe: "botao contorno", aoClicar: instalar }, "Instalar o aplicativo")); });
}
async function instalar() {
  if (convite) { const c = convite; convite = null; c.prompt(); await c.userChoice; return; }
  const j = document.getElementById("area-membro"); devolverTabuleiro();
  const passos = ehIphone ? ["Abra este site no Safari.", "Toque em Compartilhar, o quadrado com a seta para cima.", "Escolha Adicionar à Tela de Início e confirme.", "Abra pelo ícone do cavalo e entre com o seu ID-OC mais uma vez."] : ["Abra este site no Chrome.", "Toque no menu, os três pontinhos no alto.", "Escolha Instalar aplicativo, ou Adicionar à tela inicial.", "Abra pelo ícone do cavalo."];
  j.replaceChildren(criar("button", { type: "button", classe: "fechar", "aria-label": "Fechar", aoClicar: () => j.close() }, "×"), criar("h2", { id: "area-titulo", texto: "Instalar o aplicativo" }), criar("p", { classe: "apoio", texto: `É grátis e se atualiza sozinho. No ${ehIphone ? "iPhone ou iPad" : "Android ou no computador"}:` }), criar("ol", { classe: "passos-instalar" }, passos.map(t => criar("li", { texto: t }))));
  if (!j.open) j.showModal();
}

// ---------- 3. Funcionar sem internet ----------
// Só no endereço de verdade: a prévia e o arquivo aberto no computador ficam de fora.
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && window.top === window) window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(e => console.warn("Sem modo offline:", e.message)));
function mostrarConexao() { document.getElementById("sem-internet").hidden = navigator.onLine; }
window.addEventListener("online", mostrarConexao); window.addEventListener("offline", mostrarConexao);
