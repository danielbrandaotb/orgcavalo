/* ============================================================
   js/planilha.js  —  PONTE ENTRE O SITE E A PLANILHA DO GOOGLE
   ------------------------------------------------------------
   Versão 2.0 — 22/12/2026 às 20:52
   O QUE FAZ: baixa a planilha, entende as colunas PELO NOME e
              entrega uma lista pronta para o site desenhar.
   ORDEM DE BUSCA:
     1º planilha ao vivo
     2º última cópia guardada no navegador do visitante
     3º dados/ranking-reserva.js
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

// Busca o ranking. Devolve { linhas, origem, quando }.
async function buscarRanking() {
  try {
    const controle = new AbortController();
    const relogio = setTimeout(() => controle.abort(), 12000); // desiste após 12 s
    const resposta = await fetch(CONFIG.planilhaCsv, { cache: "no-store", signal: controle.signal });
    if (!resposta.ok) throw new Error("A planilha respondeu com erro " + resposta.status);
    const csv = await resposta.text();
    clearTimeout(relogio);
    const linhas = montarRanking(csv);
    const quando = escreverData(new Date());
    try { localStorage.setItem(CHAVE_COPIA, JSON.stringify({ csv, quando })); } catch { /* navegador sem espaço: tudo bem */ }
    return { linhas, origem: "planilha", quando, csv };
  } catch (erro) {
    console.warn("Ranking ao vivo indisponível:", erro.message);
    try {
      const copia = JSON.parse(localStorage.getItem(CHAVE_COPIA));
      if (copia) return { linhas: montarRanking(copia.csv), origem: "copia", quando: copia.quando, erro: erro.message };
    } catch { /* cópia inválida: segue para a reserva */ }
    if (typeof RANKING_RESERVA !== "undefined") {
      return { linhas: montarRanking(RANKING_RESERVA.csv), origem: "copia", quando: RANKING_RESERVA.geradoEm, erro: erro.message };
    }
    return { linhas: [], origem: "erro", quando: "", erro: erro.message };
  }
}
