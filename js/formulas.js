/* ============================================================
   js/formulas.js  —  FÓRMULAS DA TABELA DO RANKING
   Atualizado em 24/12/2026 às 15:27
   Funciona como no Google Planilhas em português: =SOMA(E2:E9),
   =SE(I2=0;0;D2/I2), =D2*2+1. Separe com ponto e vírgula.

   FUNÇÕES DO CLUBE (leem os chaveamentos que contam no ranking):
     VITORIAS(B2)  EMPATES(B2)  DERROTAS(B2)  TORNEIOS(B2)
     TITULOS(B2)   MEDALHAS(C2)
   ============================================================ */

const letraColuna = c => { let s = ""; for (c++; c > 0; c = Math.floor((c - 1) / 26)) s = String.fromCharCode(65 + (c - 1) % 26) + s; return s; };
const numeroColuna = s => [...s].reduce((n, l) => n * 26 + l.charCodeAt(0) - 64, 0) - 1;
const REF_CELULA = /("[^"]*")|(?<![A-Z.])(\$?)([A-Z]{1,2})(\$?)(\d+)(?![A-Z(\d])/gi;

// Copiar para outra célula: as referências sem $ acompanham.
function ajustarFormula(f, linhas, colunas) {
  if (!String(f).startsWith("=")) return f;
  return f.replace(REF_CELULA, (tudo, texto, fc, col, fl, lin) => {
    if (texto) return tudo;
    const c = fc ? numeroColuna(col.toUpperCase()) : numeroColuna(col.toUpperCase()) + colunas, l = fl ? Number(lin) : Number(lin) + linhas;
    return c < 0 || l < 1 ? "#REF!" : fc + letraColuna(c) + fl + l;
  });
}
// Incluir ou excluir uma linha no meio: as referências abaixo dela andam.
function moverReferencias(f, linha, delta) {
  if (!String(f).startsWith("=")) return f;
  return f.replace(REF_CELULA, (tudo, texto, fc, col, fl, lin) => {
    const l = Number(lin);
    if (texto || l < linha) return tudo;
    if (delta < 0 && l === linha) return "#REF!";
    return fc + col + fl + (l + delta);
  });
}

class ErroFormula extends Error {}
const falha = m => { throw new ErroFormula(m); };

function lerValor(texto) {
  const t = String(texto ?? "").trim();
  if (t === "") return "";
  const m = /^(-?\d+(?:[.,]\d+)?)\s*(%?)$/.exec(t);
  return m ? Number(m[1].replace(",", ".")) / (m[2] ? 100 : 1) : t;
}

// Cria a tabela viva: valor(linha, coluna) devolve o resultado da célula.
function criarTabela(celulas, clube) {
  const prontos = new Map(), abertas = new Set();
  function valor(l, c) {
    const chave = l + "," + c;
    if (prontos.has(chave)) return prontos.get(chave);
    if (abertas.has(chave)) falha("#CICLO!");
    const bruto = celulas[l]?.[c] ?? "";
    let v;
    if (String(bruto).startsWith("=")) {
      abertas.add(chave);
      try { v = calcular(String(bruto).slice(1), valor, celulas, clube); if (Array.isArray(v)) v = v[0] ?? ""; if (typeof v === "number" && !isFinite(v)) falha("#DIV/0!"); }
      catch (e) { v = e instanceof ErroFormula ? e : new ErroFormula("#ERRO!"); }
      abertas.delete(chave);
    } else v = lerValor(bruto);
    prontos.set(chave, v);
    return v;
  }
  return { valor };
}

function calcular(texto, celula, celulas, clube) {
  const pecas = [], er = /\s*(?:("(?:[^"]|"")*")|(\d+(?:[.,]\d+)?)|(\$?[A-Za-z]{1,2}\$?\d+(?![\w(.]))|([A-Za-zÀ-ú_][\wÀ-ú.]*)|(<>|<=|>=|[-+*\/^&%=<>();:]|#REF!))/gy;
  let m, fim = 0;
  while (fim < texto.trimEnd().length && (m = er.exec(texto))) {
    fim = er.lastIndex;
    pecas.push(m[1] ? { t: "texto", v: m[1].slice(1, -1).replace(/""/g, '"') } : m[2] ? { t: "num", v: Number(m[2].replace(",", ".")) } : m[3] ? { t: "ref", v: m[3].replace(/\$/g, "").toUpperCase() } : m[4] ? { t: "nome", v: m[4].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase() } : { t: m[5], v: m[5] });
  }
  if (fim < texto.trimEnd().length) falha("#ERRO!");
  let i = 0;
  const olha = (...t) => pecas[i] && t.includes(pecas[i].t), come = t => olha(t) ? pecas[i++] : falha("#ERRO!");
  const onde = r => { const x = /^([A-Z]+)(\d+)$/.exec(r); return [Number(x[2]) - 1, numeroColuna(x[1])]; };
  const um = v => { if (v instanceof ErroFormula) throw v; if (Array.isArray(v)) return um(v[0] ?? ""); return v; };
  const num = v => { v = um(v); if (v === "" || v === false) return 0; if (v === true) return 1; const n = typeof v === "number" ? v : lerValor(v); return typeof n === "number" ? n : falha("#VALOR!"); };
  const plano = args => args.flatMap(a => Array.isArray(a) ? a : [a]).map(v => { if (v instanceof ErroFormula) throw v; return v; });
  const nums = args => plano(args).filter(v => typeof v === "number");
  const igual = (a, b) => typeof a === "string" && typeof b === "string" ? a.toLowerCase() === b.toLowerCase() : (a === "" ? 0 : a) === (b === "" ? 0 : b) && !(a === "" && typeof b === "string" && b !== "");
  const criterio = c => { c = um(c); const x = /^(<>|<=|>=|=|<|>)(.*)$/.exec(String(c)), alvo = x ? lerValor(x[2]) : c, op = x ? x[1] : "="; return v => op === "=" ? igual(v, alvo) : op === "<>" ? !igual(v, alvo) : typeof v === "number" && (op === "<" ? v < alvo : op === ">" ? v > alvo : op === "<=" ? v <= alvo : v >= alvo); };

  const FUNCOES = {
    SOMA: a => nums(a).reduce((s, v) => s + v, 0), MEDIA: a => nums(a).length ? FUNCOES.SOMA(a) / nums(a).length : falha("#DIV/0!"),
    MAXIMO: a => Math.max(0, ...nums(a)), MINIMO: a => nums(a).length ? Math.min(...nums(a)) : 0,
    "CONT.NUM": a => nums(a).length, "CONT.VALORES": a => plano(a).filter(v => v !== "").length,
    "CONT.SE": ([r, c]) => [r].flat().filter(criterio(c)).length,
    "CONT.SES": a => [a[0]].flat().filter((_, k) => a.every((r, n) => n % 2 || criterio(a[n + 1])([r].flat()[k]))).length,
    SOMASE: ([r, c, s]) => { const ok = criterio(c), alvo = [s ?? r].flat(); return [r].flat().reduce((t, v, k) => t + (ok(v) && typeof alvo[k] === "number" ? alvo[k] : 0), 0); },
    ARRED: ([v, d = 0]) => { const f = 10 ** num(d); return Math.sign(num(v)) * Math.round(Math.abs(num(v)) * f + 1e-9) / f; },
    ABS: ([v]) => Math.abs(num(v)), INT: ([v]) => Math.floor(num(v)), RAIZ: ([v]) => Math.sqrt(num(v)), POTENCIA: ([a, b]) => num(a) ** num(b), MOD: ([a, b]) => num(b) ? ((num(a) % num(b)) + num(b)) % num(b) : falha("#DIV/0!"),
    E: a => plano(a).every(v => v !== false && v !== 0 && v !== ""), OU: a => plano(a).some(v => v !== false && v !== 0 && v !== ""), NAO: ([v]) => !um(v),
    ORDEM: ([v, r, crescente = 0]) => { const x = num(v); return 1 + nums([r]).filter(y => num(crescente) ? y < x : y > x).length; },
    MAIOR: ([r, k]) => nums([r]).sort((a, b) => b - a)[num(k) - 1] ?? falha("#NÚM!"), MENOR: ([r, k]) => nums([r]).sort((a, b) => a - b)[num(k) - 1] ?? falha("#NÚM!"),
    CONCATENAR: a => plano(a).map(emTexto).join(""), MAIUSCULA: ([v]) => String(um(v)).toUpperCase(), "NUM.CARACT": ([v]) => [...String(um(v))].length,
    PROCV: ([v, tab, col]) => { const L = tab?.largura || 1, x = um(v); for (let k = 0; k < tab.length; k += L) if (igual(tab[k], x)) return tab[k + num(col) - 1]; return falha("#N/D"); },
    VITORIAS: ([n]) => clube.de(String(um(n))).v, EMPATES: ([n]) => clube.de(String(um(n))).e, DERROTAS: ([n]) => clube.de(String(um(n))).d,
    TORNEIOS: ([n]) => clube.de(String(um(n))).torneios, TITULOS: ([n]) => clube.de(String(um(n))).titulos,
    MEDALHAS: ([v]) => { const t = String(um(v)), q = x => t.split(x).length - 1; return q("🥇") * 10000 + q("🥈") * 100 + q("🥉"); }
  };
  const INGLES = { SUM: "SOMA", AVERAGE: "MEDIA", MAX: "MAXIMO", MIN: "MINIMO", COUNT: "CONT.NUM", COUNTA: "CONT.VALORES", COUNTIF: "CONT.SE", COUNTIFS: "CONT.SES", SUMIF: "SOMASE", ROUND: "ARRED", AND: "E", OR: "OU", NOT: "NAO", RANK: "ORDEM", "ORDEM.EQ": "ORDEM", LARGE: "MAIOR", SMALL: "MENOR", CONCATENATE: "CONCATENAR", VLOOKUP: "PROCV", IF: "SE", IFERROR: "SEERRO", SQRT: "RAIZ" };

  // Avalia um argumento sem deixar o erro escapar (para SEERRO e intervalos).
  const saltar = () => { let p = 0; while (i < pecas.length && !(p === 0 && olha(";", ")"))) { if (olha("(")) p++; if (olha(")")) p--; i++; } };
  const tentar = () => { const ini = i; try { return um(comparar()); } catch (e) { if (!(e instanceof ErroFormula)) throw e; i = ini; saltar(); return e; } };

  function funcao(nome) {
    nome = INGLES[nome] || nome; come("(");
    if (nome === "SE") {
      const cond = um(comparar()); let r = "";
      come(";");
      if (cond) { r = um(comparar()); if (olha(";")) { i++; saltar(); } } else { saltar(); if (olha(";")) { i++; r = um(comparar()); } else r = false; }
      come(")"); return r;
    }
    if (nome === "SEERRO") { const v = tentar(); let r = ""; if (olha(";")) { i++; if (v instanceof ErroFormula) r = um(comparar()); else saltar(); } come(")"); return v instanceof ErroFormula ? r : v; }
    const args = [];
    if (!olha(")")) { args.push(comparar()); while (olha(";")) { i++; args.push(comparar()); } }
    come(")");
    return Object.hasOwn(FUNCOES, nome) ? FUNCOES[nome](args) : falha("#NOME?");
  }
  function base() {
    if (olha("num", "texto")) return pecas[i++].v;
    if (olha("ref")) {
      const [l, c] = onde(pecas[i++].v);
      if (!olha(":")) return um(celula(l, c));
      i++; const [l2, c2] = onde(come("ref").v), r = [];
      for (let y = Math.min(l, l2); y <= Math.min(Math.max(l, l2), celulas.length - 1); y++) for (let x = Math.min(c, c2); x <= Math.max(c, c2); x++) r.push(celula(y, x));
      r.largura = Math.abs(c2 - c) + 1; return r;
    }
    if (olha("nome")) { const n = pecas[i++].v; if (n === "VERDADEIRO" || n === "TRUE") return true; if (n === "FALSO" || n === "FALSE") return false; return olha("(") ? funcao(n) : falha("#NOME?"); }
    if (olha("(")) { i++; const v = comparar(); come(")"); return v; }
    if (olha("#REF!")) falha("#REF!");
    return falha("#ERRO!");
  }
  function porcento() { let v = base(); while (olha("%")) { i++; v = num(v) / 100; } return v; }
  function sinal() { if (olha("-")) { i++; return -num(sinal()); } if (olha("+")) { i++; return num(sinal()); } return porcento(); }
  function potencia() { let v = sinal(); while (olha("^")) { i++; v = num(v) ** num(sinal()); } return v; }
  function vezes() { let v = potencia(); while (olha("*", "/")) { const o = pecas[i++].t, d = num(potencia()); if (o === "/" && d === 0) falha("#DIV/0!"); v = o === "*" ? num(v) * d : num(v) / d; } return v; }
  function mais() { let v = vezes(); while (olha("+", "-")) { const o = pecas[i++].t, d = num(vezes()); v = o === "+" ? num(v) + d : num(v) - d; } return v; }
  function junta() { let v = mais(); while (olha("&")) { i++; v = emTexto(um(v)) + emTexto(um(mais())); } return v; }
  function comparar() {
    let v = junta();
    while (olha("=", "<>", "<", ">", "<=", ">=")) { const o = pecas[i++].t, a = um(v), b = um(junta()); const [x, y] = typeof a === "string" && typeof b === "string" ? [a.toLowerCase(), b.toLowerCase()] : [a === "" ? 0 : a, b === "" ? 0 : b]; v = o === "=" ? igual(a, b) : o === "<>" ? !igual(a, b) : o === "<" ? x < y : o === ">" ? x > y : o === "<=" ? x <= y : x >= y; }
    return v;
  }
  const v = comparar();
  if (i < pecas.length) falha("#ERRO!");
  return v;
}

// Como o valor aparece: 0,5 em vez de 0.5; formato "%" vira 80%.
function emTexto(v, formato) {
  if (v instanceof Error) return v.message;
  if (v === true) return "VERDADEIRO";
  if (v === false) return "FALSO";
  if (typeof v !== "number") return String(v ?? "");
  return formato === "%" ? (v * 100).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%" : v.toLocaleString("pt-BR", { maximumFractionDigits: 4, useGrouping: false });
}

// ---------- Do ranking para o site ----------
// As colunas são achadas pelo nome do título, então a ordem é livre.
const COLUNAS = {
  posicao: ["posicao", "pos", "colocacao"], jogador: ["jogador", "nome", "membro"], titulos: ["titulos", "titulo", "medalhas"], pontos: ["pontos", "pts"],
  vitorias: ["vitorias", "v"], empates: ["empates", "e"], derrotas: ["derrotas", "d"], torneios: ["torneios"], partidas: ["partidas", "jogos"], aproveitamento: ["aproveitamento", "aproveit", "aprov"]
};
function linhasDoRanking(tabela, torneios) {
  const celulas = tabela.celulas, titulos = (celulas[0] || []).map(simplificar), onde = {};
  for (const [campo, nomes] of Object.entries(COLUNAS)) onde[campo] = titulos.findIndex(t => nomes.includes(t));
  const viva = criarTabela(celulas, estatisticas(torneios, t => t.contaNoRanking !== false));
  const pegar = (l, campo) => { const v = onde[campo] < 0 ? "" : viva.valor(l, onde[campo]); return v instanceof Error ? "" : v; };
  const n = (l, campo) => { const v = pegar(l, campo); return typeof v === "number" ? v : 0; };
  return celulas.slice(1).map((_, i) => i + 1).filter(l => String(pegar(l, "jogador")).trim()).map(l => {
    const [v, e, d] = [n(l, "vitorias"), n(l, "empates"), n(l, "derrotas")], partidas = onde.partidas < 0 ? v + e + d : n(l, "partidas"), pontos = n(l, "pontos"), ap = n(l, "aproveitamento");
    return { linha: l, posicao: parseInt(pegar(l, "posicao"), 10) || null, jogador: String(pegar(l, "jogador")), titulos: String(pegar(l, "titulos") || ""), pontos, vitorias: v, empates: e, derrotas: d, partidas, torneios: n(l, "torneios"),
      aproveitamento: onde.aproveitamento < 0 ? (partidas ? pontos / partidas * 100 : 0) : ap <= 1 ? ap * 100 : ap };
  }).sort((a, b) => (a.posicao || 999) - (b.posicao || 999) || a.linha - b.linha).map((x, ordem) => ({ ...x, ordem }));
}
