/* ============================================================
   js/exercicio.js  —  TRANSFORMA UM ERRO EM EXERCÍCIO
   Atualizado em 01/01/2027 às 11:30
   Só vira exercício se houver um lance claramente melhor, ou dois quase
   iguais. Quem confere é o Stockfish.
   ============================================================ */

const INICIAL = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const fenDe = pos => [Array.from({ length: 8 }, (_, l) => pos.casas.slice(l * 8, l * 8 + 8).map(p => p || " ").join("").replace(/ +/g, v => v.length)).join("/"), pos.brancas ? "w" : "b", pos.roque, pos.passagem < 0 ? "-" : emCasa(pos.passagem), "0 1"].join(" ");
// Só serve se um lance for claramente melhor que todos os outros.
function lanceUnico([a, b], piso) {
  if (!a || !b) return "";
  if (a.mate > 0) return !(b.mate > 0) && b.chance < 90 ? a.uci : "";
  return a.chance >= piso && a.chance - b.chance >= 12 ? a.uci : "";
}
const PESO = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 99 }, pesoDe = p => PESO[p.toUpperCase()];
function temaDoExercicio(pos, lances) {
  let fim = pos; lances.forEach(u => { fim = jogarUci(fim, u); }); if (ehMate(fim)) return "mate";
  if (lances.some((u, i) => i % 2 === 0 && u[4])) return "promocao";
  const de = casaDe(lances[0].slice(0, 2)), para = casaDe(lances[0].slice(2, 4)), eu = pos.casas[de], alvo = pos.casas[para], d = jogarUci(pos, lances[0]).casas;
  if (lances.length === 1 && alvo && alvo.toUpperCase() !== "P" && !atacada(d, para, !pos.brancas)) return "peca";
  const segura = !atacada(d, para, !pos.brancas) || atacada(d, para, pos.brancas), alvos = d.map((p, i) => i).filter(i => d[i] && ehBranca(d[i]) !== pos.brancas && d[i].toUpperCase() !== "P" && alcanca(d, para, i, -1) && (pesoDe(d[i]) > pesoDe(eu) || !atacada(d, i, !pos.brancas)));
  if (segura && alvos.length > 1) return "garfo";
  if (pos.casas.filter(p => p && !"PK".includes(p.toUpperCase())).length <= 4) return "final";
  return alvo && pesoDe(eu) > pesoDe(alvo) ? "sacrificio" : "tatica";
}
// Dois lances quase iguais no começo: vale qualquer um dos dois, e o exercício tem um lance só.
function doisBons(l) {
  if (l[0]?.mate > 0 || l.length < 3 || l[0].chance < 25 || l[0].chance - l[1].chance > 6) return "";
  return l[1].chance - l[2].chance >= 10 ? l[1].uci : "";
}
async function criarExercicio(pos, fundo = 14) {
  const lances = [], comeco = await olharPosicao(fenDe(pos), fundo, 3); let p = pos, tambem = "";
  for (let i = 0; i < 4; i++) {
    let u = lanceUnico(i ? await olharPosicao(fenDe(p), fundo) : comeco, i ? 70 : 25);
    if (!i && !u && (tambem = doisBons(comeco))) { lances.push(comeco[0].uci); break; }
    if (!u) break;
    lances.push(u); p = jogarUci(p, u); if (semSaida(p) || i === 3) break;
    const r = await olharPosicao(fenDe(p), fundo, 1); if (!r[0]) break; lances.push(r[0].uci); p = jogarUci(p, r[0].uci); if (semSaida(p)) return null;
  }
  if (lances.length % 2 === 0) lances.pop(); if (!lances.length) return null;
  const tema = temaDoExercicio(pos, lances), n = (lances.length + 1) / 2, quieto = !pos.casas[casaDe(lances[0].slice(2, 4))] && !lances[0][4] && !/[+#]/.test(emSan(pos, lances[0])), facil = (await olharPosicao(fenDe(pos), 4, 1))[0]?.uci === lances[0];
  const nota = (n - 1) * 2 + quieto + !facil * 2 + ["sacrificio", "tatica"].includes(tema) - (tema === "peca");
  return { lances, ...(tambem && { tambem }), tema, nivel: nota <= 1 ? 1 : nota <= 4 ? 2 : 3 };
}
