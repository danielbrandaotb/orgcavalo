/* ============================================================
   js/temporada.js  —  TEMPORADAS, SUPER OC E CALENDÁRIO
   Atualizado em 01/01/2027 às 15:20
   A temporada vai de setembro a agosto, seguindo o aniversário do
   clube (13/09/2026). Os pontos recomeçam a cada uma. Pódios, insígnias
   e Hall da Fama não zeram. O Super OC reúne os classificados e não
   vale ponto. Tudo isso fica em dados/ranking.js.
   ============================================================ */

const PRIMEIRA_TEMPORADA = "26-27", VAGAS_SUPER = 8;
// De onde vem o ranking. Função, para sempre pegar o mais novo.
let rankingDoClube = () => DADOS.ranking;

// "26-27" é de setembro de 2026 a agosto de 2027.
const anoDaTemporada = nome => 2000 + Number(String(nome).slice(0, 2));
const nomeDaTemporada = ano => `${String(ano).slice(-2)}-${String(ano + 1).slice(-2)}`;
const temporadaDe = data => { const [, mes, ano] = escreverData(data).split(" ")[0].split("/").map(Number); return nomeDaTemporada(mes >= 9 ? ano : ano - 1); };
const proximaTemporada = nome => nomeDaTemporada(anoDaTemporada(nome) + 1);
const periodoDaTemporada = nome => `setembro de ${anoDaTemporada(nome)} a agosto de ${anoDaTemporada(nome) + 1}`;
const fimDaTemporada = nome => lerData(`01/09/${anoDaTemporada(nome) + 1} 00:00`);
const temporadaAtual = () => rankingDoClube().temporada || PRIMEIRA_TEMPORADA;
const temporadasEncerradas = () => rankingDoClube().temporadas || [];

const ehSuper = t => t.tipo === "super";
const valeRanking = t => t.valeRanking !== false && !ehSuper(t);
// "da 3ª Edição", mas "do Super OC 26-27".
const comArtigo = (artigo, t) => `${ehSuper(t) ? { da: "do", na: "no", a: "o", A: "O" }[artigo] : artigo} ${nomeCurto(t)}`;

// Quem foi campeão de alguma edição, pelos resultados enviados ao ranking.
const campeoesDosEnvios = envios => Object.values(envios || {}).map(e => (e.podio || [])[0]).filter(Boolean);
// Campeões primeiro, depois a ordem do ranking, até encher as vagas.
function classificados(nomes, campeoes, vagas = VAGAS_SUPER) {
  const campeao = n => campeoes.some(c => mesmaPessoa(c, n)), certos = nomes.filter(campeao).slice(0, vagas);
  const resto = nomes.filter(n => !campeao(n)), entram = [...certos, ...resto.slice(0, Math.max(0, vagas - certos.length))];
  return { entram: nomes.filter(n => entram.includes(n)), espera: nomes.filter(n => !entram.includes(n)), campeao };
}

// Datas que ainda vão chegar: torneios abertos e os previstos no calendário.
function proximasDatas(torneios) {
  const previstos = (rankingDoClube().calendario || []).filter(x => (lerData(x.inicio) || 0) > Date.now()).map(x => ({ ...x, previsto: true }));
  return [...torneios.filter(t => ["embreve", "aovivo"].includes(situacaoTorneio(t))), ...previstos].sort((a, b) => lerData(a.inicio) - lerData(b.inicio));
}
