/* ============================================================
   js/novidades.js  —  RESULTADOS NOVOS SEM RECARREGAR A PÁGINA
   Atualizado em 01/01/2027 às 15:20
   Com um torneio ao vivo, confere os dados a cada minuto. Nos outros
   dias, a cada 10 minutos. Só redesenha quando algo mudou.
   ============================================================ */

const DADOS = { ranking: typeof RANKING_TABELA !== "undefined" ? RANKING_TABELA : { atualizadoEm: "", formatos: [], celulas: [] } };
const VIGIADOS = { "dados/torneios.js": "TORNEIOS", "dados/ranking.js": "RANKING_TABELA" }, textoAntes = {};

async function buscarNovidades(avisar) {
  const aviso = document.getElementById("ranking-aviso");
  let mudou = false;
  try {
    for (const [arquivo, nome] of Object.entries(VIGIADOS)) {
      const r = await fetch(arquivo, { cache: "no-store" });
      if (!r.ok) throw new Error("erro " + r.status);
      const texto = await r.text();
      if (textoAntes[arquivo] !== undefined && textoAntes[arquivo] !== texto) {
        const novo = new Function(`${texto}\n;return ${nome};`)();
        if (nome === "TORNEIOS") LISTA_TORNEIOS.splice(0, Infinity, ...novo); else DADOS.ranking = novo;
        mudou = true;
      }
      textoAntes[arquivo] = texto;
    }
  } catch { if (avisar) { aviso.textContent = "Sem conexão agora. Tente de novo em instantes."; return; } }
  if (mudou) { mostrarMural(); mostrarTorneios(); mostrarMembros(); mostrarChaveamento(); }
  if (mudou || avisar) atualizarRanking();
}

function prepararNovidades() {
  buscarNovidades();
  let minutos = 0;
  setInterval(() => {
    minutos++;
    if (document.hidden) return;
    if (minutos % 10 === 0 || LISTA_TORNEIOS.some(t => situacaoTorneio(t) === "aovivo")) buscarNovidades();
  }, 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) buscarNovidades(); });
}
