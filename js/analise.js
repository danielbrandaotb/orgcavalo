/* ============================================================
   js/analise.js  —  ANÁLISE LIVRE, NA ABA TREINAR
   Atualizado em 01/01/2027 às 14:17
   A pessoa mexe as peças dos dois lados ou cola uma partida (PGN) ou uma
   posição (FEN). As setas mostram os melhores lances. Fica fechada durante
   um torneio e com uma partida Pra valer em andamento.
   ============================================================ */

const LIVRE = { p: null, pos: [], ver: 0, de: -1, baixo: true, linhas: null, lendo: 0, nomes: null, colando: false, erro: "" };
const naAnalise = () => Boolean(document.querySelector(".tela-analise"));
const analiseFechada = () => temTorneioAgora() ? "Tem torneio do clube acontecendo. A análise volta quando ele acabar." : jogoAberto()?.modo === "valer" ? "Termine a sua partida Pra valer antes de abrir a análise." : "";

function abrirAnalise() {
  sairDoJogo(); carregarAberturas(); TREINO.ex = null; if (!LIVRE.p) novaAnalise(); LIVRE.lendo = 0;
  mostrarAnalise(); document.getElementById("analise-titulo")?.focus({ preventScroll: true }); calcularAnalise();
}
function novaAnalise(fen = INICIAL, lances = [], nomes = null) {
  pararMotor(); const p = { fen, lances, notas: [], selos: {} }; Object.assign(LIVRE, { p, pos: posicoesDe(p), ver: 0, de: -1, linhas: null, lendo: 0, nomes, colando: false, erro: "" });
}

// ---------- 1. Ler o que foi colado ----------
function lerColado(texto) {
  const t = texto.trim(); if (!t) throw new Error("Cole uma partida ou uma posição.");
  if (/^[1-8pnbrqkPNBRQK/]{15,80} [wb]\b/.test(t)) {
    const c = t.split(/\s+/), fen = [c[0], c[1], /^[KQkq]{1,4}$/.test(c[2]) ? c[2] : "-", /^[a-h][36]$/.test(c[3]) ? c[3] : "-", "0 1"].join(" "), pos = lerFen(fen), conta = r => pos.casas.filter(x => x === r).length;
    if (pos.casas.length !== 64 || conta("K") !== 1 || conta("k") !== 1 || pos.casas.some((x, i) => x.toUpperCase() === "P" && (i < 8 || i > 55)) || reiEmXeque(pos.casas, !pos.brancas)) throw new Error("Essa posição não é possível. Confira o FEN.");
    return { fen, lances: [], nomes: null };
  }
  if (/^\[FEN "/m.test(t)) throw new Error("Essa partida não começa da posição inicial. Cole só o FEN dela.");
  const quadros = montarPartida(t); if (quadros.length < 2) throw new Error("Não achei nenhum lance nesse texto.");
  const nome = lado => (new RegExp(`^\\[${lado} "([^"]{1,60})"\\]`, "m").exec(t) || [])[1] || "";
  return { fen: INICIAL, lances: quadros.slice(1).map(q => emCasa(q.de) + emCasa(q.para) + (/=([QRBN])/.exec(q.lance)?.[1] || "").toLowerCase()), nomes: nome("White") && nome("Black") ? [nome("White"), nome("Black")] : null };
}

// ---------- 2. Calcular ----------
const semDerrubarAnalise = f => f().catch(e => { if (e === PARADO) return; console.error(e); LIVRE.lendo = 0; LIVRE.erro = e.message; if (naAnalise()) mostrarAnalise(); });
// As três melhores ideias para a posição da tela, e o selo do lance que levou até ela.
function calcularAnalise() {
  if (LIVRE.lendo) return; pararMotor(); LIVRE.linhas = null; LIVRE.erro = "";
  semDerrubarAnalise(async () => {
    const { p, ver: k } = LIVRE, pos = LIVRE.pos[k], igual = () => LIVRE.p === p && LIVRE.pos[k] === pos && LIVRE.ver === k && naAnalise();
    if (semSaida(pos)) await notaDe(k, 2, LIVRE);
    else {
      const l = await olharPosicao(fenDe(pos), 16, 3), s = pos.brancas ? 1 : -1; if (!igual()) return; LIVRE.linhas = l.slice(0, 3);
      if (!p.lida) p.notas[k] = { valor: l[0].valor === null ? null : l[0].valor * s, mate: l[0].mate === null ? null : l[0].mate * s, melhor: l[0].uci, segunda: l[1] ? l[1].chance : null };
    }
    if (!igual()) return; mostrarAnalise(); if (!k || p.notas[k - 1]?.segunda !== undefined && p.lida) return;
    await notaDe(k - 1, 2, LIVRE); if (!igual()) return; const s = seloRaro(k, LIVRE); if (s) p.selos[k] = s; mostrarAnalise();
  });
}
// Partida colada: lê todos os lances, e então mostra selos, gráfico e precisão.
function lerAnalise() {
  semDerrubarAnalise(async () => {
    const { p } = LIVRE, total = LIVRE.pos.length; LIVRE.lendo = 1; mostrarAnalise();
    for (let k = 0; k < total; k++) { await notaDe(k, 2, LIVRE); if (LIVRE.p !== p || !LIVRE.lendo) return; LIVRE.lendo = Math.max(1, Math.round(100 * (k + 1) / total)); const b = document.querySelector(".tela-analise progress"); if (b) b.value = LIVRE.lendo; }
    acertarNotas(LIVRE); for (let k = 1; k < total; k++) { const s = seloRaro(k, LIVRE); if (s) p.selos[k] = s; } p.lida = true; LIVRE.lendo = 0; if (naAnalise()) { mostrarAnalise(); calcularAnalise(); }
  });
}

// ---------- 3. Mexer ----------
function irNaAnalise(k) { const n = Math.max(0, Math.min(LIVRE.pos.length - 1, k)); if (n === LIVRE.ver) return; LIVRE.ver = n; LIVRE.de = -1; if (n) tocarLance(emSan(LIVRE.pos[n - 1], LIVRE.p.lances[n - 1])); LIVRE.linhas = null; mostrarAnalise(); calcularAnalise(); }
function jogarNaAnalise(u) {
  const { p, ver: k } = LIVRE; if (p.lances[k] === u) { irNaAnalise(k + 1); return; }
  // Lance diferente no meio da partida: o que vinha depois sai.
  LIVRE.lendo = 0; p.lances.length = k; LIVRE.pos.length = k + 1; p.notas.length = Math.min(p.notas.length, k + 1); for (const n in p.selos) if (n > k) delete p.selos[n]; p.lida = false;
  tocarLance(emSan(LIVRE.pos[k], u)); p.lances.push(u); LIVRE.pos.push(jogarUci(LIVRE.pos[k], u)); Object.assign(LIVRE, { ver: k + 1, de: -1, linhas: null }); mostrarAnalise(); calcularAnalise();
}
function moverNaAnalise(de, para) {
  const pos = LIVRE.pos[LIVRE.ver]; if (!lancesDa(pos, de).includes(para)) return; const u = emCasa(de) + emCasa(para);
  if (pos.casas[de].toUpperCase() === "P" && (para < 8 || para > 55)) escolherPromocao(u, pos.brancas, jogarNaAnalise); else jogarNaAnalise(u);
}

// ---------- 4. Tela ----------
function mostrarAnalise() {
  if (esperarArrasto(mostrarAnalise)) return; const fechada = analiseFechada();
  if (fechada) { pararMotor(); preencher("treino", voltarAosTreinos(), criar("h2", { id: "analise-titulo", tabindex: "-1", texto: "Análise" }), criar("p", { classe: "nota-aprovacao", texto: fechada })); return; }
  const { p, ver: k, linhas } = LIVRE, pos = LIVRE.pos[k], ultimo = LIVRE.pos.length - 1, r = recuo(LIVRE), nota = p.notas[k], selo = k ? seloEm(k, LIVRE) : "", acabou = semSaida(pos), selos = p.lida ? selosDoJogo(LIVRE) : [], ir = n => irNaAnalise(n - r);
  const nomes = LIVRE.nomes || ["Brancas", "Pretas"], material = materialAte(LIVRE.pos, k), faixa = brancas => faixaJogador({ nome: nomes[brancas ? 0 : 1], brancas, material });
  const tabuleiro = tabuleiroDeJogo({ pos, brancas: LIVRE.baixo, de: LIVRE.de, dosDois: true, setas: linhas ? linhas.map(l => l.uci) : [], selos: selo ? { [pos.para]: selo } : {}, aoSoltar: moverNaAnalise, aoTocar: i => {
    if (LIVRE.de >= 0 && lancesDa(pos, LIVRE.de).includes(i)) { moverNaAnalise(LIVRE.de, i); return; }
    LIVRE.de = pos.casas[i] && ehBranca(pos.casas[i]) === pos.brancas && LIVRE.de !== i ? i : -1; mostrarAnalise(); document.querySelector(`.jogavel [data-casa="${i}"]`)?.focus({ preventScroll: true });
  } });
  const anterior = k && p.notas[k - 1], melhor = anterior?.melhor && anterior.melhor !== p.lances[k - 1] && ["imprecisao", "erro", "chancePerdida", "capivarada"].includes(selo) ? ` O melhor lance era ${emSan(LIVRE.pos[k - 1], anterior.melhor)}.` : "";
  const colar = LIVRE.colando && criar("div", { classe: "formulario colar-partida" }, criar("textarea", { id: "analise-texto", rows: 5, spellcheck: "false", "aria-label": "Partida em PGN ou posição em FEN", placeholder: "Cole aqui o PGN da partida ou o FEN da posição" }), criar("p", { id: "analise-recado", classe: "recado-treino curto ruim", role: "alert" }),
    criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao", aoClicar: () => {
      let x; try { x = lerColado(document.getElementById("analise-texto").value); } catch (e) { document.getElementById("analise-recado").textContent = e.message; return; }
      novaAnalise(x.fen, x.lances, x.nomes); if (x.lances.length) lerAnalise(); else { mostrarAnalise(); calcularAnalise(); }
    } }, "Analisar"), criar("button", { type: "button", classe: "seguir", aoClicar: () => { LIVRE.colando = false; mostrarAnalise(); } }, "Cancelar")));
  const tela = document.getElementById("treino"), escrito = document.getElementById("analise-texto")?.value, rolagem = document.querySelector(".tela-analise .lances")?.scrollTop;
  manterFoco(tela, () => preencher("treino", voltarAosTreinos(), criar("div", { classe: "partida exercicio tela-analise" }, montarMesa(tabuleiro, faixa(!LIVRE.baixo), faixa(LIVRE.baixo)), criar("div", {},
    criar("h2", { id: "analise-titulo", tabindex: "-1", texto: "Análise" }),
    criar("p", { classe: "frase-analise", role: "status" }, comLances(LIVRE.erro || (LIVRE.lendo ? "Lendo a partida…" : acabou ? (reiEmXeque(pos.casas, pos.brancas) ? "Xeque-mate." : "Empate por afogamento.") : selo ? `${emSan(LIVRE.pos[k - 1], p.lances[k - 1])}: ${SELOS[selo].nome}.${melhor}` : `${pos.brancas ? "Brancas" : "Pretas"} jogam.`))),
    p.fen === INICIAL && linhaDaAbertura(nomeDaAbertura(LIVRE.pos, k)),
    LIVRE.lendo > 0 && criar("progress", { max: 100, value: LIVRE.lendo, "aria-label": "Andamento" }), criar("p", { classe: "recado-treino curto" }),
    criar("div", { classe: "termometro" }, criar("div", { classe: "faixa-nivel", "aria-hidden": "true" }, criar("i", { style: `width:${nota ? chanceBrancas(nota) : 50}%` })), criar("b", { texto: !nota ? "…" : nota.mate !== null && acabou ? "xeque-mate" : textoAvaliacao(nota) })),
    !acabou && !LIVRE.lendo && criar("ol", { classe: "linhas-motor" }, linhas ? linhas.map(l => { const s = pos.brancas ? 1 : -1; return criar("li", {}, criar("b", { texto: textoAvaliacao({ valor: l.valor === null ? null : l.valor * s, mate: l.mate === null ? null : l.mate * s }) }), " ", comLances(linhaEmSan(fenDe(pos), l.linha.slice(0, 5)).join(" "))); }) : criar("li", { classe: "apoio", texto: LIVRE.erro ? "" : "Calculando…" })),
    p.lida && graficoDaPartida({ chances: chancesDoJogo(LIVRE), selos, atual: k + r, nomeDoLance: n => n > r ? emSan(LIVRE.pos[n - r - 1], p.lances[n - r - 1]) : "Começo", aoIr: ir }),
    criar("div", { classe: "ferramentas-jogo passos-jogo" }, ferramenta("antes", "Anterior", () => irNaAnalise(k - 1), { disabled: k === 0 }), ferramenta("depois", "Próximo", () => irNaAnalise(k + 1), { disabled: k === ultimo })),
    p.lida && botoesDestaque(selos, () => LIVRE.ver + r, ir),
    p.lances.length > 0 && criar("ol", { classe: "lances com-selos" }, p.lances.map((u, i) => { const brancas = LIVRE.pos[i].brancas, s = seloEm(i + 1, LIVRE); return criar("li", {}, criar("span", { classe: "numero", texto: brancas || !i ? Math.floor((i + r) / 2) + 1 + (brancas ? "." : "…") : "" }), criar("button", { type: "button", "aria-current": i + 1 === k ? "true" : null, "data-foco": "lance-" + i, aoClicar: () => irNaAnalise(i + 1) }, criar("span", {}, escreverLance(emSan(LIVRE.pos[i], u))), s && desenharSelo(s))); })),
    p.lida && criar("div", { classe: "resumo-selos aberto" }, resumoDaPartida({ nomes, precisao: precisaoDe(chancesDoJogo(LIVRE), selos), selos, atual: () => LIVRE.ver + r, aoIr: ir })),
    colar || criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao contorno", aoClicar: () => { LIVRE.colando = true; mostrarAnalise(); document.getElementById("analise-texto").focus(); } }, "Colar partida"), criar("button", { type: "button", classe: "botao contorno", "data-foco": "virar", aoClicar: () => { LIVRE.baixo = !LIVRE.baixo; mostrarAnalise(); } }, "Virar"), criar("button", { type: "button", classe: "seguir", aoClicar: () => { novaAnalise(); mostrarAnalise(); calcularAnalise(); } }, "Começar de novo")),
    opcoesDaMesa()))));
  if (LIVRE.colando && escrito) document.getElementById("analise-texto").value = escrito;
  const l = document.querySelector(".tela-analise .lances"), atual = l?.querySelector("[aria-current]"); if (l) { l.scrollTop = rolagem ?? 0; if (atual && (atual.offsetTop < l.scrollTop || atual.offsetTop > l.scrollTop + l.clientHeight - 40)) l.scrollTop = atual.offsetTop - l.clientHeight / 2; }
}
["mesa", "aberturas"].forEach(e => window.addEventListener(e, () => { if (naAnalise()) mostrarAnalise(); }));
document.addEventListener("keydown", e => { if (!naAnalise() || !setaSolta(e)) return; e.preventDefault(); irNaAnalise(LIVRE.ver + (e.key === "ArrowRight" ? 1 : -1)); });
