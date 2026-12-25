/* ============================================================
   js/xadrez.js  —  LÊ UMA PARTIDA (PGN) E DESENHA AS PEÇAS
   Atualizado em 25/12/2026 às 10:06
   Entende a notação do Chess.com e do Lichess: roque, promoção,
   captura en passant, xeque, comentários e variantes.
   ============================================================ */

// Desenho de cada peça. O cavalo é o da marca do clube.
const PECAS = {
  P: '<path d="M15.5 36.5c0-7 4.4-9.5 4.7-16h4.6c.3 6.5 4.7 9 4.7 16z"/><path d="M16.5 19h12v2.8h-12z"/><circle cx="22.5" cy="13" r="6.2"/><path d="M11 36.5h23v4.5H11z"/>',
  R: '<path d="M15 36.5l1.8-17.5h11.4L30 36.5z"/><path d="M12 9h5.2v3.6h2.7V9h5.2v3.6h2.7V9H33v10H12z"/><path d="M11 36.5h23v4.5H11z"/>',
  B: '<path d="M15.5 36.5c.4-4.5 3.5-5.2 4-9h6c.5 3.8 3.6 4.5 4 9z"/><path d="M22.5 8.5c5.5 4.3 8 8.5 8 12.6 0 4-3 6.7-8 6.7s-8-2.7-8-6.7c0-4.1 2.5-8.3 8-12.6z"/><circle cx="22.5" cy="7" r="2.5"/><path d="M24 13.5l-4.5 7" fill="none"/><path d="M11 36.5h23v4.5H11z"/>',
  Q: '<path d="M13 36.5L8.5 14.5l7.3 8.7 1.7-12 5 11 5-11 1.7 12 7.3-8.7L32 36.5z"/><circle cx="8.5" cy="13" r="2.3"/><circle cx="17.5" cy="9.5" r="2.3"/><circle cx="27.5" cy="9.5" r="2.3"/><circle cx="36.5" cy="13" r="2.3"/><path d="M11 36.5h23v4.5H11z"/>',
  K: '<path d="M14 36.5c-6-6.5-7-15.5-1-17.5 4.5-1.5 8 1 9.5 4.5 1.5-3.5 5-6 9.5-4.5 6 2 5 11-1 17.5z"/><path d="M21 5h3v3h3v3h-3v7h-3v-7h-3V8h3z"/><path d="M11 36.5h23v4.5H11z"/>',
  N: '<g transform="translate(3.5 1.5) scale(.86)"><path d="M24.3 42C26 41.9 28.1 41.3 29.5 40.7C30 40.5 30 40.5 29.7 39.4C29 36.5 27.7 34.1 25.5 31C24.4 29.6 24 28.5 24.1 27.3C24.1 26.2 24.5 26 25.7 26.3C26.1 26.5 26.8 26.6 27.4 26.6L28.4 26.7L29.8 27.6C33.7 30.2 33.3 29.8 33.9 31.7C34.2 32.6 34.4 33.3 34.4 33.3C35.6 33.3 39.7 32.9 40 32.9C40.4 32.7 40.9 32.4 41.2 32C41.4 31.8 43.3 26.7 43.3 26.5C43.3 26.4 41.2 22.8 37.9 17.6C31.6 7.3 32.3 9.1 33.6 5.5C34.1 4.1 34.6 2.9 34.6 2.9C34.6 2.8 32.9 2.9 32 3C30.3 3.2 28.8 3.7 27.4 4.5C26.4 5.1 26.4 5.1 25.4 4.9C19.4 3.6 12.3 6 7.8 10.7C7 11.6 6.9 11.7 7.2 11.7C7.5 11.7 7.8 12.1 7.8 12.5C7.8 12.8 7.7 12.9 6.4 14.1C4.1 16.4 2.7 18.6 1.8 21.3L1.4 22.2L2.2 21.4C3.9 19.5 4 19.4 4.4 19.4C5.2 19.4 5.3 20 4.8 21.3C3.7 24 3.6 26 4.7 29.1C5.5 31.6 7.8 35.5 8.4 35.5C8.8 35.6 9.1 35.9 9.1 36.2C9.2 36.4 9.3 36.7 9.7 37C13.8 40.7 19 42.5 24.3 42Z"/><path class="traco" transform="scale(.45)" d="M26 57C27 55.2 31.3 48.2 33.4 45L34.1 43.9L31.7 43.8C30.4 43.8 29.4 43.8 29.4 43.7C29.4 43.2 31.8 37.5 33.3 34.6C37.4 26.3 42.3 20.5 48.7 16.2C49.7 15.5 50.5 15 50.4 15C50.2 15 47.6 15.9 46.6 16.4C37.6 20.4 29.3 30.3 23.9 43.5C23.3 45.1 22.1 48.4 22.1 48.6C22.1 48.6 23.5 48.6 25.1 48.6C26.8 48.6 28.2 48.6 28.2 48.7C28.2 48.7 27.9 49.7 27.6 50.9C27.2 52.1 26.6 54 26.3 55.2C25.9 56.5 25.6 57.5 25.5 57.6C25.4 58 25.6 57.7 26 57ZM81.2 52.1C79.5 50.2 75.4 45.5 74.7 44.7C74.4 44.5 73.3 43.2 72.2 41.9L70.1 39.6L69.6 39.6C66.7 39.6 65.2 38.2 65 35.4C64.9 33.7 64.7 33.3 63.5 31.8C61.9 29.7 61.6 29.8 65.3 31.6C70.3 34.2 70.3 34.2 70.8 34.6C71 34.9 72.6 37.4 74.4 40.4C76.3 43.3 78.9 47.5 80.3 49.8C81.7 52 82.9 53.9 82.8 53.9C82.8 53.9 82.1 53.1 81.2 52.1Z"/></g>'
};

const casaDe = nome => (8 - Number(nome[1])) * 8 + "abcdefgh".indexOf(nome[0]);
const ehBranca = p => p === p.toUpperCase();

function posicaoInicial() {
  return [..."rnbqkbnrpppppppp", ...Array(32).fill(""), ..."PPPPPPPPRNBQKBNR"];
}

// Tira cabeçalho, comentários, variantes e números; sobra a lista de lances.
function lancesDoPgn(pgn) {
  let t = String(pgn || "").replace(/^\s*\[[^\n]*\]\s*$/gm, " ").replace(/\{[^}]*\}/g, " ").replace(/;[^\n]*/g, " ");
  while (/\([^()]*\)/.test(t)) t = t.replace(/\([^()]*\)/g, " ");
  return t.replace(/\$\d+/g, " ").replace(/\d+\.(\.\.)?/g, " ").split(/\s+/)
    .filter(x => x && !/^(1-0|0-1|1\/2-1\/2|\*|\.+)$/.test(x)).map(x => x.replace(/[!?]+$/, "").replace(/0-0-0/, "O-O-O").replace(/0-0/, "O-O"));
}

// Lê as avaliações guardadas no PGN, uma por lance: { valor, mate, melhor }.
// Aceita o formato do Lichess ([%eval 0.35] e [%eval #-3]).
function avaliacoesDoPgn(pgn) {
  const corpo = String(pgn || "").replace(/^\s*\[[A-Z][^\n]*\]\s*$/gm, " "), lista = [];
  let fundo = 0;
  for (const [x] of corpo.matchAll(/\{[^}]*\}|;[^\n]*|[()]|\$\d+|\d+\.(?:\.\.)?|[^\s(){};]+/g)) {
    if (x === "(") fundo++; else if (x === ")") fundo--;
    else if (fundo || /^(\$|\d+\.|\.)/.test(x) || /^(1-0|0-1|1\/2-1\/2|\*)$/.test(x)) continue;
    else if (x[0] !== "{" && x[0] !== ";") lista.push(null);
    else if (lista.length) {
      const m = /\[%eval\s+(#?)([+-]?[\d.]+)/.exec(x), melhor = /Melhor: ([^\s.}]+)/.exec(x);
      if (m) lista[lista.length - 1] = { valor: m[1] ? null : Number(m[2]), mate: m[1] ? Number(m[2]) : null, melhor: melhor ? melhor[1] : "" };
    }
  }
  return lista;
}
// Chance das brancas, de 0 a 100, a partir da avaliação.
const chanceBrancas = a => a.mate !== null ? (a.mate > 0 ? 100 : 0) : 100 / (1 + Math.exp(-0.368208 * a.valor));
// Quanto o lance piorou a posição de quem jogou: "", "?!", "?" ou "??".
function marcaDoLance(antes, depois, i) {
  if (!depois) return "";
  const a = antes ? chanceBrancas(antes) : 53, b = chanceBrancas(depois), perda = i % 2 ? b - a : a - b;
  return perda >= 30 ? "??" : perda >= 20 ? "?" : perda >= 10 ? "?!" : "";
}
const textoAvaliacao = a => a.mate !== null ? `mate em ${Math.abs(a.mate)}` : (a.valor > 0 ? "+" : a.valor < 0 ? "−" : "") + Math.abs(a.valor).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// A peça que está em "de" alcança a casa "para"?
function alcanca(casas, de, para, passagem) {
  const p = casas[de], tipo = p.toUpperCase(), alvo = casas[para];
  if (de === para || (alvo && ehBranca(alvo) === ehBranca(p))) return false;
  const dl = Math.floor(para / 8) - Math.floor(de / 8), dc = para % 8 - de % 8, al = Math.abs(dl), ac = Math.abs(dc);
  if (tipo === "P") {
    const frente = ehBranca(p) ? -1 : 1, saida = ehBranca(p) ? 6 : 1;
    if (ac === 1 && dl === frente) return Boolean(alvo) || para === passagem;
    if (dc || alvo) return false;
    return dl === frente || (dl === 2 * frente && Math.floor(de / 8) === saida && !casas[de + 8 * frente]);
  }
  if (tipo === "N") return al * ac === 2;
  if (tipo === "K") return Math.max(al, ac) === 1;
  if (!((tipo !== "B" && (!dl || !dc)) || (tipo !== "R" && al === ac))) return false;
  const passo = Math.sign(dl) * 8 + Math.sign(dc);
  for (let c = de + passo; c !== para; c += passo) if (casas[c]) return false;
  return true;
}

function reiEmXeque(casas, brancas) {
  const rei = casas.indexOf(brancas ? "K" : "k");
  return casas.some((p, i) => p && ehBranca(p) !== brancas && alcanca(casas, i, rei, -1));
}

// Devolve todas as posições da partida: [{ casas, lance, de, para }, ...]
function montarPartida(pgn) {
  const quadros = [{ casas: posicaoInicial(), lance: "", de: -1, para: -1 }];
  let passagem = -1;
  lancesDoPgn(pgn).forEach((lance, n) => {
    const brancas = n % 2 === 0, casas = [...quadros.at(-1).casas], erro = new Error(`Não entendi o lance ${Math.floor(n / 2) + 1}${brancas ? "." : "..."} ${lance}`);
    const cor = p => brancas ? p : p.toLowerCase();
    let de, para, novaPassagem = -1;
    const roque = /^O-O(-O)?[+#]?$/.exec(lance);
    if (roque) {
      de = brancas ? 60 : 4; para = roque[1] ? de - 2 : de + 2;
      const torre = roque[1] ? de - 4 : de + 3;
      if (casas[de] !== cor("K") || casas[torre] !== cor("R")) throw erro;
      casas[para] = casas[de]; casas[(de + para) / 2] = casas[torre]; casas[de] = casas[torre] = "";
    } else {
      const m = /^([KQRBN])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([QRBN]))?[+#]?$/.exec(lance);
      if (!m) throw erro;
      para = casaDe(m[4]);
      const peca = cor(m[1] || "P");
      de = casas.findIndex((p, i) => {
        if (p !== peca || (m[2] && i % 8 !== "abcdefgh".indexOf(m[2])) || (m[3] && Math.floor(i / 8) !== 8 - m[3]) || !alcanca(casas, i, para, passagem)) return false;
        const teste = [...casas]; teste[para] = p; teste[i] = "";
        if (peca.toUpperCase() === "P" && para === passagem) teste[para + (brancas ? 8 : -8)] = "";
        return !reiEmXeque(teste, brancas);
      });
      if (de < 0) throw erro;
      if (peca.toUpperCase() === "P") {
        if (para === passagem) casas[para + (brancas ? 8 : -8)] = "";
        if (Math.abs(para - de) === 16) novaPassagem = (de + para) / 2;
      }
      casas[para] = m[5] ? cor(m[5]) : casas[de]; casas[de] = "";
    }
    passagem = novaPassagem;
    quadros.push({ casas, lance, de, para });
  });
  return quadros;
}

function desenharPeca(p) {
  const molde = document.createElement("template");
  molde.innerHTML = `<svg viewBox="0 0 45 45" class="peca ${ehBranca(p) ? "branca" : "preta"}" aria-hidden="true">${PECAS[p.toUpperCase()]}</svg>`;
  return molde.content.firstChild;
}

// Duas partidas são a mesma quando os lances são iguais.
const mesmosLances = (a, b) => lancesDoPgn(a).join(" ") === lancesDoPgn(b).join(" ");
