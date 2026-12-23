/* ============================================================
   js/planilha.js  —  PONTE ENTRE O SITE E A PLANILHA DO GOOGLE
   Atualizado em 23/12/2026 às 09:32
   Primeiro mostra na hora a última cópia guardada. Depois busca a
   planilha ao vivo e troca os números, se algo mudou.
   ============================================================ */

// Nomes de coluna aceitos (sem acento, sem espaço, em minúsculas).
// Renomeou uma coluna na planilha? Acrescente o nome novo aqui.
const COLUNAS = {
  posicao:        ["posicao", "pos", "colocacao"],
  jogador:        ["jogador", "nome", "membro"],
  titulos:        ["titulos", "titulo", "medalhas"],
  pontos:         ["pontos", "pts"],
  vitorias:       ["vitorias", "v"],
  empates:        ["empates", "e"],
  derrotas:       ["derrotas", "d"],
  torneios:       ["torneios"],
  partidas:       ["partidas", "jogos"],
  aproveitamento: ["aproveitamento", "aproveit", "aprov"]
};

const CHAVE_COPIA = "orgcavalo-ranking";

// Transforma o texto CSV em linhas e células, respeitando aspas.
function lerCsv(texto) {
  const linhas = [];
  let linha = [], celula = "", dentroDeAspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (dentroDeAspas) {
      if (c === '"' && texto[i + 1] === '"') { celula += '"'; i++; }
      else if (c === '"') dentroDeAspas = false;
      else celula += c;
    }
    else if (c === '"') dentroDeAspas = true;
    else if (c === ",") { linha.push(celula.trim()); celula = ""; }
    else if (c === "\n") { linha.push(celula.trim()); linhas.push(linha); linha = []; celula = ""; }
    else if (c !== "\r") celula += c;
  }
  if (celula || linha.length) { linha.push(celula.trim()); linhas.push(linha); }
  return linhas;
}

// "0,5" vira 0.5 e "80,00%" vira 80.
function numero(texto) {
  const n = parseFloat(String(texto || "").replace("%", "").replace(",", "."));
  return isNaN(n) ? 0 : n;
}

// Transforma o CSV em uma lista de jogadores.
function montarRanking(csv) {
  const [cabecalho = [], ...linhas] = lerCsv(csv);
  const nomes = cabecalho.map(simplificar);
  const onde = {};
  for (const [campo, aceitos] of Object.entries(COLUNAS)) onde[campo] = nomes.findIndex(n => aceitos.includes(n));

  const faltando = ["jogador", "pontos", "vitorias", "empates", "derrotas"].filter(c => onde[c] < 0);
  if (faltando.length) throw new Error("Coluna não encontrada na planilha: " + faltando.join(", "));

  const pegar = (linha, campo) => onde[campo] >= 0 ? (linha[onde[campo]] || "") : "";
  return linhas.filter(l => pegar(l, "jogador")).map((l, ordem) => {
    const v = numero(pegar(l, "vitorias")), e = numero(pegar(l, "empates")), d = numero(pegar(l, "derrotas"));
    const pontos = numero(pegar(l, "pontos"));
    const partidas = pegar(l, "partidas") ? numero(pegar(l, "partidas")) : v + e + d;
    const aprov = pegar(l, "aproveitamento");
    return {
      ordem,
      posicao: parseInt(pegar(l, "posicao"), 10) || null,
      jogador: pegar(l, "jogador"),
      titulos: pegar(l, "titulos"),
      pontos, vitorias: v, empates: e, derrotas: d, partidas,
      torneios: numero(pegar(l, "torneios")),
      aproveitamento: aprov ? numero(aprov) : (partidas ? pontos / partidas * 100 : 0)
    };
  });
}

// Cópia mais nova entre a do navegador e a do projeto (ranking-reserva.js).
function rankingGuardado() {
  const copias = [];
  try { copias.push(JSON.parse(localStorage.getItem(CHAVE_COPIA))); } catch { /* sem cópia no navegador */ }
  if (typeof RANKING_RESERVA !== "undefined") copias.push({ csv: RANKING_RESERVA.csv, quando: RANKING_RESERVA.geradoEm });
  copias.sort((a, b) => lerData(b?.quando) - lerData(a?.quando));
  for (const c of copias) {
    try { return { linhas: montarRanking(c.csv), quando: c.quando }; } catch { /* cópia inválida: tenta a próxima */ }
  }
  return { linhas: [], quando: "" };
}

// Busca a planilha ao vivo. Dá erro se ela não abrir em 12 segundos.
async function buscarPlanilha() {
  const resposta = await fetch(CONFIG.planilhaCsv, { cache: "no-store", signal: AbortSignal.timeout(12000) });
  if (!resposta.ok) throw new Error("a planilha respondeu com erro " + resposta.status);
  const csv = await resposta.text(), linhas = montarRanking(csv), quando = escreverData(new Date());
  try { localStorage.setItem(CHAVE_COPIA, JSON.stringify({ csv, quando })); } catch { /* sem espaço: tudo bem */ }
  return { linhas, quando, csv };
}
