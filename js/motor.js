/* ============================================================
   js/motor.js  —  O STOCKFISH NO APARELHO DE QUEM JOGA
   Atualizado em 01/01/2027 às 13:04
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
function pedirMotor(comandos) {
  const turma = MOTOR_SITE.turma, fazer = async () => {
    await ligarMotor(); if (turma !== MOTOR_SITE.turma) throw PARADO;
    return new Promise((ok, falhou) => {
      const l = [];
      MOTOR_SITE.ouvir = x => {
        if (x === "erro") { MOTOR_SITE.ouvir = null; falhou(new Error("O computador parou no meio. Recarregue a página.")); return; }
        const m = /^info .*\bmultipv (\d+) .*\bscore (cp|mate) (-?\d+)(?! (?:lower|upper)bound).* pv (.+)$/.exec(x);
        if (m) { const mate = m[2] === "mate" ? Number(m[3]) : null, linha = m[4].trim().split(/\s+/); l[m[1] - 1] = { uci: linha[0], linha, mate, valor: mate === null ? m[3] / 100 : null, chance: chanceBrancas({ mate, valor: m[3] / 100 }) }; }
        const b = /^bestmove (\S+)/.exec(x);
        if (b) { MOTOR_SITE.ouvir = null; if (turma !== MOTOR_SITE.turma) falhou(PARADO); else ok(Object.assign(l.filter(Boolean), { lance: b[1] })); }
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
// O ajuste do Stockfish começa em 1320. Abaixo disso, ele olha pouco à frente,
// escolhe entre vários lances e às vezes joga qualquer um.
//   fundo: quanto enxerga.  acaso: chance de um lance qualquer.  solta: quanto aceita piorar.
// Números medidos em partidas contra o próprio Stockfish (testes/forca.mjs).
const FRACOS = { 100: { fundo: 1, acaso: 0.34, solta: 3.1 }, 400: { fundo: 1, acaso: 0.15, solta: 1.5 }, 600: { fundo: 2, acaso: 0.12, solta: 1.25 }, 900: { fundo: 3, acaso: 0.085, solta: 0.95 }, 1200: { fundo: 4, acaso: 0.055, solta: 0.72 } };
function escolherFraco(lista, { acaso, solta }, sorte = Math.random) {
  if (sorte() < acaso) return lista[Math.floor(sorte() * lista.length)].uci;
  const nota = x => x.mate !== null ? (x.mate > 0 ? 30 - x.mate : -30 - x.mate) : Math.max(-20, Math.min(20, x.valor)), topo = Math.max(...lista.map(nota)), pesos = lista.map(x => Math.exp((nota(x) - topo) / solta));
  let r = sorte() * pesos.reduce((a, b) => a + b, 0); for (const [i, p] of pesos.entries()) { r -= p; if (r <= 0) return lista[i].uci; }
  return lista[0].uci;
}
// teto: o tempo que ele pode gastar, quando a partida tem relógio.
async function lanceDoComputador(fen, lances, atual, elo, teto = Infinity) {
  if (FRACOS[elo]) return escolherFraco(await pedirMotor([FORCA_TOTAL, "setoption name MultiPV value 80", "position fen " + atual, "go depth " + FRACOS[elo].fundo]), FRACOS[elo]);
  const forca = elo >= 3200 ? [FORCA_TOTAL] : ["setoption name UCI_LimitStrength value true", "setoption name UCI_Elo value " + elo];
  return (await pedirMotor([...forca, "setoption name MultiPV value 1", `position fen ${fen}${lances.length ? " moves " + lances.join(" ") : ""}`, "go movetime " + Math.round(Math.min(elo >= 3200 ? 1500 : 600, teto))])).lance;
}
