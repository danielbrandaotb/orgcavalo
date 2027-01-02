/* ============================================================
   js/motor.js  —  O STOCKFISH NO APARELHO DE QUEM JOGA
   Atualizado em 01/01/2027 às 22:15
   Só abre quando alguém começa uma partida contra o computador. Roda no
   próprio aparelho: nenhum lance sai dele.
   Stockfish 19, licença GPL-3.0: stockfish/LICENSE-STOCKFISH.txt
   ============================================================ */

const MOTOR_SITE = { w: null, abrindo: null, ouvir: null, fila: Promise.resolve(), turma: 0 };
const PARADO = new Error("parado");

function ligarMotor() {
  if (MOTOR_SITE.w) return Promise.resolve();
  return MOTOR_SITE.abrindo ||= new Promise((ok, falhou) => {
    const erro = () => { clearTimeout(prazo); w?.terminate(); MOTOR_SITE.w = null; falhou(new Error("O computador não abriu neste aparelho. Confira a internet e tente de novo.")); MOTOR_SITE.ouvir?.("erro"); };
    let w; const prazo = setTimeout(erro, 45000);
    try { w = new Worker("stockfish/stockfish-19-lite-single.js"); } catch { erro(); return; }
    w.onerror = erro;
    w.onmessage = ({ data }) => { const x = String(data); if (x === "uciok") { w.postMessage("setoption name Hash value 16"); w.postMessage("isready"); } else if (x === "readyok" && !MOTOR_SITE.w) { clearTimeout(prazo); MOTOR_SITE.w = w; ok(); } else MOTOR_SITE.ouvir?.(x); };
    w.postMessage("uci");
  }).finally(() => { MOTOR_SITE.abrindo = null; });
}
// Um pedido por vez. Devolve as linhas achadas: [{ uci, valor, mate, chance, linha }].
// Em .fundos ficam as mesmas linhas como eram em cada fundo: o que se via olhando menos.
function pedirMotor(comandos) {
  const turma = MOTOR_SITE.turma, fazer = async () => {
    await ligarMotor(); if (turma !== MOTOR_SITE.turma) throw PARADO;
    return new Promise((ok, falhou) => {
      const l = [], fundos = [];
      MOTOR_SITE.ouvir = x => {
        if (x === "erro") { MOTOR_SITE.ouvir = null; falhou(new Error("O computador parou no meio. Recarregue a página.")); return; }
        const m = /^info depth (\d+) .*\bmultipv (\d+) .*\bscore (cp|mate) (-?\d+)(?! (?:lower|upper)bound).* pv (.+)$/.exec(x);
        if (m) { const mate = m[3] === "mate" ? Number(m[4]) : null, linha = m[5].trim().split(/\s+/); (fundos[m[1]] ||= [])[m[2] - 1] = l[m[2] - 1] = { uci: linha[0], linha, mate, valor: mate === null ? m[4] / 100 : null, chance: chanceBrancas({ mate, valor: m[4] / 100 }) }; }
        const b = /^bestmove (\S+)/.exec(x);
        if (b) { MOTOR_SITE.ouvir = null; if (turma !== MOTOR_SITE.turma) falhou(PARADO); else ok(Object.assign(l.filter(Boolean), { lance: b[1], fundos })); }
      };
      comandos.forEach(c => MOTOR_SITE.w.postMessage(c));
    });
  };
  const r = MOTOR_SITE.fila.then(fazer, fazer); MOTOR_SITE.fila = r.catch(() => {}); return r;
}
// Larga o que estava calculando: a posição mudou.
function pararMotor() { MOTOR_SITE.turma++; if (MOTOR_SITE.ouvir) MOTOR_SITE.w?.postMessage("stop"); }

const FORCA_TOTAL = "setoption name UCI_LimitStrength value false";
const olharPosicao = (fen, fundo, quantas = 2) => pedirMotor([FORCA_TOTAL, "setoption name MultiPV value " + quantas, "position fen " + fen, `go depth ${fundo} movetime 2500`]);

// ---------- Força do computador ----------
// Até 1200, ele olha pouco à frente, escolhe entre vários lances e às vezes
// joga qualquer um.
//   fundo: quanto enxerga.  acaso: chance de um lance qualquer.  solta: quanto aceita piorar.
// Números medidos em partidas contra o próprio Stockfish (testes/forca.mjs).
const FRACOS = { 100: { fundo: 1, acaso: 0.34, solta: 3.1 }, 400: { fundo: 1, acaso: 0.15, solta: 1.5 }, 600: { fundo: 2, acaso: 0.12, solta: 1.25 }, 900: { fundo: 3, acaso: 0.085, solta: 0.95 }, 1200: { fundo: 4, acaso: 0.055, solta: 0.72 } };
function escolherFraco(lista, { acaso, solta }, sorte = Math.random) {
  if (sorte() < acaso) return lista[Math.floor(sorte() * lista.length)].uci;
  const nota = x => x.mate !== null ? (x.mate > 0 ? 30 - x.mate : -30 - x.mate) : Math.max(-20, Math.min(20, x.valor)), topo = Math.max(...lista.map(nota)), pesos = lista.map(x => Math.exp((nota(x) - topo) / solta));
  let r = sorte() * pesos.reduce((a, b) => a + b, 0); for (const [i, p] of pesos.entries()) { r -= p; if (r <= 0) return lista[i].uci; }
  return lista[0].uci;
}
// De 1600 a 2800, ele erra como gente: joga o que parece bom à primeira vista.
//   linhas: quantos lances compara.  fundo: quanto calcula de verdade.  olhada: até onde vai a primeira vista.
//   vista: quanto a primeira vista pesa na escolha, de 0 a 1.  solta: quanto aceita variar.
//   teto: o maior erro permitido, em pontos de chance de vencer (10 já é um "erro").
// O teto só vale inteiro em posição difícil. Em posição simples, fica em um quarto dele.
const HUMANOS = { 1600: { linhas: 12, fundo: 6, olhada: 2, vista: 1, solta: 16, teto: 30 }, 2000: { linhas: 12, fundo: 6, olhada: 2, vista: 1, solta: 9, teto: 22 }, 2400: { linhas: 10, fundo: 6, olhada: 3, vista: 0.9, solta: 5.5, teto: 15 }, 2800: { linhas: 8, fundo: 7, olhada: 4, vista: 0.6, solta: 2.5, teto: 8 } };
const emPeoes = x => x.mate !== null ? (x.mate > 0 ? 30 - Math.min(15, x.mate) : -30 + Math.min(15, -x.mate)) : Math.max(-15, Math.min(15, x.valor));
// Quanto o lance perde para o melhor. Com o jogo já ganho ou perdido, a chance quase não muda: aí valem os peões.
const perdaContra = (melhor, x) => Math.max(0, melhor.chance - x.chance, 4 * (emPeoes(melhor) - emPeoes(x)));
function escolherHumano(lista, { olhada, vista, solta, teto }, sorte = Math.random) {
  const melhor = lista[0], cedo = (lista.fundos[olhada] || lista).filter(Boolean), pior = Math.max(...cedo.map(x => perdaContra(cedo[0], x)));
  const l = lista.map(x => { const v = cedo.find(y => y.uci === x.uci); return { uci: x.uci, real: perdaContra(melhor, x), parece: v ? perdaContra(cedo[0], v) : pior }; });
  // Difícil é a posição em que o lance que parece melhor engana: quanto ele perde de verdade, mais o tanto que o lance certo parecia ruim.
  const engana = l.reduce((a, b) => b.parece < a.parece ? b : a).real + l[0].parece, dificil = Math.min(1, engana / 15), limite = teto * (0.25 + 0.75 * dificil);
  const serve = l.filter(x => x.real <= limite), pesos = serve.map(x => Math.exp(-(vista * x.parece + (1 - vista) * x.real) / solta));
  let r = sorte() * pesos.reduce((a, b) => a + b, 0); for (const [i, p] of pesos.entries()) { r -= p; if (r <= 0) return serve[i].uci; }
  return melhor.uci;
}
const nivelPerto = (tabela, elo) => tabela[Object.keys(tabela).reduce((a, b) => Math.abs(b - elo) < Math.abs(a - elo) ? b : a)];
// teto: o tempo que ele pode gastar, quando a partida tem relógio.
async function lanceDoComputador(fen, lances, atual, elo, teto = Infinity) {
  if (elo < 1400) { const n = nivelPerto(FRACOS, elo); return escolherFraco(await pedirMotor([FORCA_TOTAL, "setoption name MultiPV value 80", "position fen " + atual, "go depth " + n.fundo]), n); }
  const posicao = `position fen ${fen}${lances.length ? " moves " + lances.join(" ") : ""}`, tempo = ms => "movetime " + Math.round(Math.min(ms, teto));
  if (elo >= 3200) return (await pedirMotor([FORCA_TOTAL, "setoption name MultiPV value 1", posicao, "go " + tempo(1500)])).lance;
  const n = nivelPerto(HUMANOS, elo), l = await pedirMotor([FORCA_TOTAL, "setoption name MultiPV value " + n.linhas, posicao, `go depth ${n.fundo} ${tempo(1200)}`]);
  return l.length > 1 ? escolherHumano(l, n) : l.lance;
}
