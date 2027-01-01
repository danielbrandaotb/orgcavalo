/* ============================================================
   js/xadrez.js  —  LÊ UMA PARTIDA (PGN) E DESENHA AS PEÇAS
   Atualizado em 01/01/2027 às 13:04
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

// O que está escrito junto de cada lance: { texto dos comentários, sinal }.
// O sinal é o número do PGN ($3) ou o próprio símbolo colado no lance (Nf3!!).
function comentariosDoPgn(pgn) {
  const corpo = String(pgn || "").replace(/^\s*\[[A-Z][^\n]*\]\s*$/gm, " "), lista = [];
  let fundo = 0;
  for (const [x] of corpo.matchAll(/\{[^}]*\}|;[^\n]*|[()]|\$\d+|\d+\.(?:\.\.)?|[^\s(){};]+/g)) {
    const ultimo = lista[lista.length - 1];
    if (x === "(") fundo++; else if (x === ")") fundo--;
    else if (fundo || /^(\d+\.|\.)/.test(x) || /^(1-0|0-1|1\/2-1\/2|\*)$/.test(x)) continue;
    else if (x[0] === "$") { if (ultimo) ultimo.sinal = Number(x.slice(1)); }
    else if (x[0] === "{" || x[0] === ";") { if (ultimo) ultimo.texto += " " + x; }
    else lista.push({ texto: "", sinal: { "!": 1, "?": 2, "!!": 3, "??": 4, "!?": 5, "?!": 6 }[(/[!?]+$/.exec(x) || [])[0]] || 0 });
  }
  return lista;
}

// Lê as avaliações guardadas no PGN, uma por lance: { valor, mate, melhor }.
// Aceita o formato do Lichess ([%eval 0.35] e [%eval #-3]).
function avaliacoesDoPgn(pgn) {
  return comentariosDoPgn(pgn).map(({ texto }) => {
    const m = /\[%eval\s+(#?)([+-]?[\d.]+)/.exec(texto), melhor = /Melhor: ([^\s.}]+)/.exec(texto);
    return m ? { valor: m[1] ? null : Number(m[2]), mate: m[1] ? Number(m[2]) : null, melhor: melhor ? melhor[1] : "" } : null;
  });
}
// Chance das brancas, de 0 a 100, a partir da avaliação.
const chanceBrancas = a => a.mate !== null ? (a.mate > 0 ? 100 : 0) : 100 / (1 + Math.exp(-0.368208 * a.valor));
// Quantos pontos de chance o lance tirou de quem jogou.
function perdaDoLance(antes, depois, i) {
  const a = antes ? chanceBrancas(antes) : 53, b = chanceBrancas(depois);
  return i % 2 ? b - a : a - b;
}
// O nome do lance pelo tanto que ele piorou a posição.
const seloDaPerda = perda => perda >= 20 ? "capivarada" : perda >= 10 ? "erro" : perda >= 5 ? "imprecisao" : perda >= 2 ? "bom" : "otimo";
// Quanto o lance piorou a posição de quem jogou: "", "?!", "?" ou "??".
function marcaDoLance(antes, depois, i) {
  if (!depois) return "";
  const perda = perdaDoLance(antes, depois, i);
  return { capivarada: "??", erro: "?", imprecisao: "?!" }[seloDaPerda(perda)] || "";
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

// ---------- Selos dos lances ----------
// Na ordem de importância. Forçado, empate e mate ficam fora da hierarquia.
// Para mudar uma cor, troque só "fundo" (quadrado) ou "cor" (símbolo).
const SELOS = {
  brilhante: { nome: "Brilhante", fundo: "#12B5A6", cor: "#fff", desenho: '<path d="M31.7 58.9 28.1 19H47.3L43.7 58.9ZM28.5 81V64.6H46.9V81ZM56.3 58.9 52.7 19H71.9L68.3 58.9ZM53.1 81V64.6H71.5V81Z"/>' },
  excelente: { nome: "Excelente", fundo: "#3F7FD6", cor: "#fff", desenho: '<path d="M44 58.9 40.4 19H59.6L56 58.9ZM40.8 81V64.6H59.2V81Z"/>' },
  livro: { nome: "Livro", fundo: "#A9744F", cor: "#fff", desenho: '<path d="M46.500 34C38 27 28 25 17 25.500v43C28 68 38 70 46.500 76z"/><path d="M53.500 34C62 27 72 25 83 25.500v43C72 68 62 70 53.500 76z"/>' },
  traicoeiro: { nome: "Traiçoeiro", fundo: "#8A4FD0", cor: "#fff", desenho: '<path d="M20.2 58.5 17 22.7H34.2L30.9 58.5ZM17.4 78.2V63.6H33.8V78.2ZM53.9 58.6V54.8Q53.9 53.1 54.8 51.7Q55.7 50.3 57.1 49Q58.5 47.7 60.1 46.5Q61.7 45.3 63.1 44.1Q64.5 42.8 65.4 41.4Q66.3 40 66.3 38.3Q66.3 37.2 65.9 36.2Q65.5 35.2 64.7 34.4Q63.9 33.5 62.7 33.1Q61.5 32.6 59.8 32.6Q57.5 32.6 56.1 33.2Q54.7 33.9 53.9 34.9Q53.1 35.9 52.8 37.1Q52.5 38.3 52.5 39.6Q52.5 40.1 52.5 40.6Q52.5 41.2 52.6 41.7H38.1Q38 41 37.9 40.3Q37.8 39.6 37.8 38.7Q37.8 35.6 38.9 33Q40 30.4 42 28.3Q44 26.3 46.9 24.8Q49.8 23.3 53.4 22.6Q57 21.8 61.2 21.8Q65.1 21.8 68.5 22.5Q71.9 23.2 74.6 24.6Q77.3 25.9 79.1 27.9Q81 29.8 82 32.3Q83 34.8 83 37.7Q83 40.6 81.9 42.8Q80.8 45 79.1 46.7Q77.4 48.4 75.5 49.8Q73.7 51.1 71.9 52.3Q70.2 53.4 69.2 54.6Q68.1 55.7 68.1 57V58.6ZM52.9 78.2V63.6H69.3V78.2Z"/>' },
  melhor: { nome: "Melhor Lance", fundo: "#4FA83D", cor: "#fff", desenho: '<path d="M50 17l9.9 21.4 23.4 2.9-17.3 16 4.5 23.2L50 69 29.5 80.500l4.500-23.200-17.300-16 23.400-2.900z" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>' },
  otimo: { nome: "Ótimo", fundo: "#4FA83D", cor: "#fff", desenho: '<path d="M19 46h14v34H19z" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M42 47l12-26c5-1 9.500 2 9 8l-2 13h17c4 0 6 3 5 7l-5.500 26c-.8 3.500-3 5-6.500 5H42z" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>' },
  bom: { nome: "Bom", fundo: "#8DBB6A", cor: "#111", desenho: '<path d="M24 52l18 18 35-39" fill="none" stroke="currentColor" stroke-width="13.500" stroke-linejoin="miter"/>' },
  imprecisao: { nome: "Imprecisão", fundo: "#E8B923", cor: "#111", desenho: '<path d="M33.1 58.6V54.8Q33.1 53.1 34 51.7Q34.9 50.3 36.3 49Q37.7 47.7 39.3 46.5Q40.9 45.3 42.3 44.1Q43.7 42.8 44.6 41.4Q45.5 40 45.5 38.3Q45.5 37.2 45.1 36.2Q44.7 35.2 43.9 34.4Q43.2 33.5 41.9 33.1Q40.7 32.6 39 32.6Q36.7 32.6 35.3 33.2Q33.9 33.9 33.1 34.9Q32.3 35.9 32 37.1Q31.7 38.3 31.7 39.6Q31.7 40.1 31.7 40.6Q31.8 41.2 31.8 41.7H17.3Q17.2 41 17.1 40.3Q17 39.6 17 38.7Q17 35.6 18.1 33Q19.2 30.4 21.2 28.3Q23.3 26.3 26.1 24.8Q29 23.3 32.6 22.6Q36.2 21.8 40.4 21.8Q44.3 21.8 47.7 22.5Q51.1 23.2 53.8 24.6Q56.5 25.9 58.3 27.9Q60.2 29.8 61.2 32.3Q62.2 34.8 62.2 37.7Q62.2 40.6 61.1 42.8Q60 45 58.3 46.7Q56.6 48.4 54.7 49.8Q52.9 51.1 51.1 52.3Q49.4 53.4 48.4 54.6Q47.3 55.7 47.3 57V58.6ZM32.1 78.2V63.6H48.5V78.2ZM69 58.5 65.8 22.7H83L79.8 58.5ZM66.2 78.2V63.6H82.6V78.2Z"/>' },
  erro: { nome: "Erro", fundo: "#EB7A1F", cor: "#fff", desenho: '<path d="M42.9 59.4V55.3Q42.9 53.4 43.8 51.8Q44.8 50.3 46.4 48.9Q47.9 47.5 49.7 46.2Q51.4 44.9 53 43.5Q54.5 42.1 55.5 40.6Q56.5 39 56.5 37.2Q56.5 36 56.1 34.8Q55.6 33.7 54.8 32.8Q53.9 31.9 52.6 31.4Q51.2 30.9 49.4 30.9Q46.8 30.9 45.3 31.6Q43.7 32.3 42.8 33.4Q42 34.5 41.7 35.8Q41.4 37.2 41.4 38.5Q41.4 39.1 41.4 39.7Q41.4 40.3 41.5 40.9H25.5Q25.4 40.1 25.3 39.3Q25.2 38.5 25.2 37.6Q25.2 34.2 26.4 31.4Q27.6 28.5 29.8 26.2Q32 24 35.2 22.3Q38.4 20.7 42.3 19.9Q46.3 19 50.8 19Q55.2 19 58.9 19.8Q62.7 20.6 65.6 22.1Q68.5 23.6 70.6 25.7Q72.6 27.8 73.7 30.5Q74.8 33.3 74.8 36.5Q74.8 39.7 73.6 42.1Q72.4 44.5 70.6 46.4Q68.7 48.3 66.6 49.8Q64.6 51.2 62.7 52.5Q60.8 53.8 59.6 55Q58.4 56.3 58.4 57.6V59.4ZM41.7 81V64.9H59.8V81Z"/>' },
  chancePerdida: { nome: "Chance Perdida", fundo: "#E85D75", cor: "#fff", desenho: '<path d="M28 28l44 44M72 28L28 72" fill="none" stroke="currentColor" stroke-width="15"/>' },
  capivarada: { nome: "Capivarada", fundo: "#D62828", cor: "#fff", desenho: '<path d="M28.4 56.1V53.4Q28.4 52.2 29.1 51.2Q29.7 50.2 30.7 49.3Q31.7 48.4 32.9 47.5Q34 46.7 35 45.8Q36 44.9 36.6 43.9Q37.3 42.9 37.3 41.7Q37.3 40.9 37 40.2Q36.7 39.4 36.2 38.9Q35.6 38.3 34.7 38Q33.9 37.6 32.7 37.6Q31 37.6 30 38.1Q29 38.5 28.4 39.2Q27.9 40 27.7 40.8Q27.5 41.7 27.5 42.6Q27.5 43 27.5 43.3Q27.5 43.7 27.5 44.1H17.2Q17.1 43.6 17.1 43.1Q17 42.6 17 42Q17 39.8 17.8 37.9Q18.5 36.1 20 34.6Q21.4 33.1 23.5 32.1Q25.6 31 28.1 30.5Q30.7 29.9 33.6 29.9Q36.4 29.9 38.9 30.4Q41.3 31 43.2 31.9Q45.1 32.9 46.4 34.3Q47.7 35.6 48.4 37.4Q49.1 39.2 49.1 41.2Q49.1 43.3 48.4 44.9Q47.6 46.4 46.4 47.7Q45.2 48.9 43.8 49.8Q42.5 50.8 41.3 51.6Q40.1 52.4 39.3 53.3Q38.5 54.1 38.5 54.9V56.1ZM27.7 70.1V59.6H39.4V70.1ZM62.3 56.1V53.4Q62.3 52.2 62.9 51.2Q63.6 50.2 64.6 49.3Q65.6 48.4 66.7 47.5Q67.8 46.7 68.8 45.8Q69.8 44.9 70.5 43.9Q71.1 42.9 71.1 41.7Q71.1 40.9 70.9 40.2Q70.6 39.4 70 38.9Q69.5 38.3 68.6 38Q67.7 37.6 66.5 37.6Q64.9 37.6 63.9 38.1Q62.8 38.5 62.3 39.2Q61.8 40 61.5 40.8Q61.3 41.7 61.3 42.6Q61.3 43 61.3 43.3Q61.3 43.7 61.4 44.1H51.1Q51 43.6 50.9 43.1Q50.9 42.6 50.9 42Q50.9 39.8 51.6 37.9Q52.4 36.1 53.9 34.6Q55.3 33.1 57.4 32.1Q59.4 31 62 30.5Q64.5 29.9 67.5 29.9Q70.3 29.9 72.7 30.4Q75.1 31 77 31.9Q78.9 32.9 80.3 34.3Q81.6 35.6 82.3 37.4Q83 39.2 83 41.2Q83 43.3 82.2 44.9Q81.5 46.4 80.2 47.7Q79 48.9 77.7 49.8Q76.4 50.8 75.1 51.6Q73.9 52.4 73.2 53.3Q72.4 54.1 72.4 54.9V56.1ZM61.6 70.1V59.6H73.3V70.1Z"/>' },
  forcado: { nome: "Forçado", fundo: "#8DBB6A", cor: "#111", desenho: '<path d="M18 41h30V23l35 27-35 27V59H18z"/>' },
  empate: { nome: "Empate", fundo: "#454D5A", cor: "#fff", desenho: '<path d="M31.1 76.4 63.4 23.6H70.6L38.2 76.4ZM58.4 75.5V73.7Q58.4 71.3 59.8 69.4Q61.3 67.6 63.5 66Q65.7 64.4 68 63Q70.6 61.3 72.6 59.8Q74.5 58.3 74.5 56.8Q74.5 55.7 73.6 54.8Q72.7 53.9 70.5 53.9Q69.1 53.9 68.1 54.4Q67.1 54.9 66.6 55.7Q66.1 56.5 66.1 57.6V58.5H58.6Q58.5 58.2 58.5 58Q58.5 57.7 58.5 57.4Q58.5 54.6 60 52.6Q61.4 50.6 64.3 49.6Q67.1 48.5 71.2 48.5Q74.9 48.5 77.4 49.5Q79.9 50.5 81.3 52.3Q82.7 54.1 82.7 56.5Q82.7 58.4 81.8 59.9Q80.9 61.4 79.5 62.7Q78.1 63.9 76.4 64.9Q74.7 66 73 66.9Q72 67.4 71.1 68Q70.2 68.5 69.4 69.1H83V75.5ZM17 50.3V44.2H25.2V32.2H17.4V27.8Q19.5 27.6 21.8 27Q24.2 26.4 26.4 25.6Q28.7 24.7 30.4 23.7H33.2V44.2H40.9V50.3Z"/>' },
  mate: { nome: "Xeque-mate", fundo: "#111", cor: "#F2C230", desenho: '<path d="M29.5 78 32.6 64.7H24.5V55.9H34.7L37 46.4H28.2V37.5H39L42.6 22H52.3L48.6 37.5H58.3L61.9 22H71.5L67.8 37.5H75.5V46.4H65.9L63.7 55.9H72.3V64.7H61.5L58.4 78H49L52.1 64.7H42.1L39.1 78ZM44.2 55.9H54.1L56.3 46.4H46.5Z"/>' }
};
// Estes são comuns em toda partida: aparecem mais apagados na lista.
const SELOS_DISCRETOS = ["livro", "melhor", "otimo", "bom", "forcado"];

function desenharSelo(id, classe = "") {
  const s = SELOS[id], molde = document.createElement("template");
  const quadro = id === "mate" ? `<rect x="4" y="4" width="92" height="92" rx="20" fill="${s.fundo}" stroke="${s.cor}" stroke-width="8"/>` : `<rect width="100" height="100" rx="24" fill="${s.fundo}"/>`;
  molde.innerHTML = `<svg viewBox="0 0 100 100" class="selo ${SELOS_DISCRETOS.includes(id) ? "discreto" : ""} ${classe}" role="img" aria-label="${s.nome}"><title>${s.nome}</title>${quadro}<g fill="${s.cor}" color="${s.cor}">${s.desenho}</g></svg>`;
  return molde.content.firstChild;
}

// Nomes que o Chess.com usa ao exportar os destaques, e os sinais comuns de PGN.
const NOMES_CHESSCOM = { Brilliant: "brilhante", GreatFind: "excelente", Great: "excelente", Book: "livro", Tricky: "traicoeiro", BestMove: "melhor", Best: "melhor", Excellent: "otimo", Good: "bom", Inaccuracy: "imprecisao", Mistake: "erro", Miss: "chancePerdida", MissedWin: "chancePerdida", Blunder: "capivarada", Forced: "forcado" };
const SINAIS = { 1: "excelente", 2: "erro", 3: "brilhante", 4: "capivarada", 5: "traicoeiro", 6: "imprecisao" };
const seloChesscom = texto => [...texto.matchAll(/type;(\w+)/g)].map(m => NOMES_CHESSCOM[m[1]]).find(Boolean) || "";

// O selo de cada lance: { id, origem }. Vale, nesta ordem: o que foi marcado
// à mão, o do Chess.com, o do painel e, por último, o que a avaliação mostra.
function selosDoPgn(pgn) {
  const notas = avaliacoesDoPgn(pgn);
  return comentariosDoPgn(pgn).map(({ texto, sinal }, i) => {
    const mao = (/\[%selo (\w+)\]/.exec(texto) || [])[1], auto = (/\[%auto (\w+)\]/.exec(texto) || [])[1];
    const deLa = seloChesscom((texto.match(/\[%c_effect[^\]]*\]/g) || []).join(" ")) || SINAIS[sinal];
    if (mao) return SELOS[mao] ? { id: mao, origem: "mao" } : null;
    if (deLa) return { id: deLa, origem: "chesscom" };
    // Estes saem da conta de agora, mesmo em análise antiga guardada no PGN.
    if (["otimo", "bom", "imprecisao", "erro", "capivarada"].includes(auto) && notas[i]) return { id: seloDaPerda(perdaDoLance(notas[i - 1], notas[i], i)), origem: "auto" };
    const id = SELOS[auto] ? auto : { "?!": "imprecisao", "?": "erro", "??": "capivarada" }[marcaDoLance(notas[i - 1], notas[i], i)];
    return id ? { id, origem: "auto" } : null;
  });
}
// Quantos de cada tipo: [brancas, pretas], cada um como [[id, quantidade], ...].
function contarSelos(selos) {
  return [0, 1].map(lado => Object.keys(SELOS).map(id => [id, selos.filter((s, i) => i % 2 === lado && s && s.id === id).length]).filter(x => x[1]));
}

// ---------- Precisão ----------
// Chance de vitória das brancas antes de cada jogada e depois da última.
function chancesDoPgn(pgn) {
  const lances = lancesDoPgn(pgn), n = lances.length, notas = avaliacoesDoPgn(pgn).slice(0, n), l = [chanceBrancas({ valor: 0.2, mate: null })]; let faltam = 0;
  for (let i = 0; i < n; i++) {
    if (notas[i]) l.push(chanceBrancas(notas[i]));
    else if (i === n - 1 && /#$/.test(lances[i])) l.push(i % 2 ? 0 : 100);
    else { l.push(l[i]); faltam++; }
  }
  return !n || faltam > n / 10 ? null : l;   // sem análise, ou só um pedaço
}
// O selo do Chess.com, ou o seu, limita o valor do lance: um Erro nunca vale 90.
const TETO = { imprecisao: 70, erro: 40, chancePerdida: 40, capivarada: 10 };
// Precisão de [brancas, pretas], de 0 a 100. Livro e lance forçado não contam,
// porque não foram escolha do jogador. Um erro pesa mais que vários acertos, e
// os momentos tensos pesam mais que os parados (mesma ideia usada no Lichess).
function precisaoDoPgn(pgn) { const c = chancesDoPgn(pgn); return c && precisaoDe(c, selosDoPgn(pgn)); }
function precisaoDe(c, selos) {
  const n = c.length - 1, janelaDe = Math.min(8, Math.max(2, Math.floor(n / 10)));
  return [0, 1].map(lado => {
    let l = [];
    for (let i = lado; i < n; i += 2) {
      const perda = Math.max(0, lado ? c[i + 1] - c[i] : c[i] - c[i + 1]), s = selos[i], deFora = s && s.origem !== "auto";
      let valor = Math.min(100, Math.max(0, 103.1668 * Math.exp(-0.04354 * perda) - 3.1669));
      if (deFora) valor = ["brilhante", "excelente", "melhor"].includes(s.id) ? 100 : Math.min(valor, TETO[s.id] || 100);
      const perto = c.slice(Math.max(0, i + 1 - janelaDe), i + 2), m = perto.reduce((a, b) => a + b, 0) / perto.length;
      l.push({ valor, peso: Math.min(12, Math.max(0.5, Math.sqrt(perto.reduce((a, b) => a + (b - m) ** 2, 0) / perto.length))), pula: s && ["livro", "forcado"].includes(s.id) });
    }
    if (l.filter(x => !x.pula).length >= 3) l = l.filter(x => !x.pula);
    if (!l.length) return 0;
    const pesada = l.reduce((a, x) => a + x.valor * x.peso, 0) / l.reduce((a, x) => a + x.peso, 0), harmonica = l.length / l.reduce((a, x) => a + 1 / Math.max(1, x.valor), 0);
    return (pesada + harmonica) / 2;
  });
}
