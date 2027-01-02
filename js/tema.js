/* ============================================================
   js/tema.js  —  TEMA DO SITE
   Atualizado em 02/01/2027 às 11:44
   Roda antes de a página aparecer, para não piscar.
   Ordem: escolha do visitante > temaPadrao de dados/config.js.
   O botão de sol e lua troca entre Clube e Clube claro. As outras cores
   ficam em Personalizar, só para membros, e são versões do tema escuro.
   ============================================================ */

const CHAVE_TEMA = "orgcavalo-tema", CHAVE_COR = "orgcavalo-cor";
// [nome, fundo, destaque]. As outras cores de cada um estão em css/estilo.css, parte 1.
const TEMAS_SITE = { escuro: ["Clube", "#000000", "#f2c230"], claro: ["Clube claro", "#ffffff", "#f2c230"], noite: ["Noite", "#07101f", "#7cc4ff"], mata: ["Mata", "#06130c", "#8fd694"], vinho: ["Vinho", "#17060c", "#ff9db0"], grafite: ["Grafite", "#1b1c1e", "#ffffff"] };
const ehCor = c => Object.hasOwn(TEMAS_SITE, c) && c !== "escuro" && c !== "claro";
const lerDoAparelho = chave => { try { return localStorage.getItem(chave) || ""; } catch { return ""; /* navegador sem armazenamento */ } };
const gravarNoAparelho = (chave, valor) => { try { if (valor) localStorage.setItem(chave, valor); else localStorage.removeItem(chave); } catch { /* vale só nesta visita */ } };

function aplicarTema(tema, cor = document.documentElement.dataset.cor || "") {
  const raiz = document.documentElement; if (tema === "claro" || !ehCor(cor)) cor = "";
  raiz.dataset.tema = tema; if (cor) raiz.dataset.cor = cor; else delete raiz.dataset.cor;
  // A cor de destaque escolhida no painel vale nos dois temas do Clube.
  if (!cor && typeof CONFIG !== "undefined" && /^#[0-9a-f]{6}$/i.test(CONFIG.corDestaque || "")) raiz.style.setProperty("--destaque", CONFIG.corDestaque); else raiz.style.removeProperty("--destaque");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", TEMAS_SITE[cor || tema][1]);
  document.querySelectorAll(".botao-tema").forEach(b => {
    b.setAttribute("aria-label", tema === "claro" ? "Mudar para o tema escuro" : "Mudar para o tema claro");
  });
}

function temaInicial() {
  const salvo = lerDoAparelho(CHAVE_TEMA);
  if (salvo === "claro" || salvo === "escuro") return salvo;
  return typeof CONFIG !== "undefined" && CONFIG.temaPadrao === "claro" ? "claro" : "escuro";
}

// Sol e lua: só os dois do Clube.
function alternarTema() { escolherTema(document.documentElement.dataset.tema === "claro" ? "escuro" : "claro"); }
function escolherTema(id) {
  const cor = ehCor(id) ? id : "", tema = cor ? "escuro" : id;
  gravarNoAparelho(CHAVE_TEMA, tema); gravarNoAparelho(CHAVE_COR, cor); aplicarTema(tema, cor);
}
const temaAtual = () => document.documentElement.dataset.cor || document.documentElement.dataset.tema;
// Quem não entrou fica com os temas do Clube. A escolha continua guardada para quando a pessoa voltar.
function corDoMembro(dentro) { const raiz = document.documentElement, cor = dentro ? lerDoAparelho(CHAVE_COR) : ""; if ((raiz.dataset.cor || "") !== cor) aplicarTema(raiz.dataset.tema, cor); }

// "orgcavalo-id" só existe para quem entrou; js/entrar.js confere logo depois.
aplicarTema(temaInicial(), lerDoAparelho("orgcavalo-id") ? lerDoAparelho(CHAVE_COR) : "");
