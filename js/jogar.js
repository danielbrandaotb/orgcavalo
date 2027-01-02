/* ============================================================
   js/jogar.js  —  JOGAR CONTRA O CAVALO
   Atualizado em 02/01/2027 às 11:44
   Dois modos:
     Treino      volta lance, dá dica, mostra análise e aponta os erros
     Pra valer   sem ajuda; o resultado entra no placar deste aparelho
   Nada daqui conta no ranking do clube. Durante um torneio, a ajuda e a
   análise ficam desligadas. Nomes, gráfico e notação vêm de js/mesa.js.
   ============================================================ */

const RATINGS = [100, 400, 600, 900, 1200, 1600, 2000, 2400, 2800, 3200], CHAVE_JOGO = "orgcavalo-jogo";
const nomeRating = n => n >= 3200 ? "3200 (máximo)" : String(n);
// p: a partida guardada. pos: todas as posições dela. O resto é só da tela.
const JOGO = { p: null, pos: [], de: -1, ver: -1, fala: "", pergunta: null, dica: 0, analise: false, linhas: null, pensando: false, erro: "", sair: false, lendo: 0, pre: null, virado: false };
// Ritmos de jogo: [minutos, segundos somados a cada lance]
const RITMOS = [["bullet", "Bullet", [[1, 0], [1, 1], [2, 1]]], ["blitz", "Blitz", [[3, 0], [3, 2], [5, 0]]], ["rapida", "Rápida", [[10, 0], [10, 5], [15, 10]]], ["classica", "Clássica", [[30, 0], [45, 15], [60, 30]]]];
const nomeRitmo = r => r ? `${r[0]}+${r[1]}` : "sem relógio", ritmoCerto = t => RITMOS.flatMap(r => r[2]).find(r => nomeRitmo(r) === t) || null;
const temTorneioAgora = () => emAndamento().length > 0;
const podeAjudar = () => JOGO.p.modo === "treino" && !temTorneioAgora();

// ---------- 1. Guardar e retomar ----------
function guardarJogo() { try { localStorage.setItem(CHAVE_JOGO, JSON.stringify(JOGO.p)); } catch { /* sem armazenamento: vale só agora */ } }
const posicoesDe = p => p.lances.reduce((l, u) => [...l, jogarUci(l.at(-1), u)], [lerFen(p.fen)]);
function retomarJogo() {
  if (JOGO.p) return JOGO.p;
  try {
    const p = JSON.parse(localStorage.getItem(CHAVE_JOGO)); if (!p || !RATINGS.includes(p.elo) || !["treino", "valer"].includes(p.modo)) return null;
    // Partida guardada que não fecha com as regras é descartada.
    let pos = lerFen(p.fen); for (const u of p.lances) { if (!lancesDa(pos, casaDe(u.slice(0, 2))).includes(casaDe(u.slice(2, 4)))) return null; pos = jogarUci(pos, u); }
    const tempos = ritmoCerto(nomeRitmo(p.ritmo)) && Array.isArray(p.tempos) && p.tempos.length === p.lances.length + 1 && p.tempos.every(t => t?.length === 2 && t.every(Number.isFinite)) ? p.tempos : null;
    JOGO.p = { ...p, notas: p.notas || [], ritmo: tempos && p.ritmo, tempos, selos: p.selos || {} }; JOGO.pos = posicoesDe(p);
    // No Pra valer, o seu tempo continua correndo com a página fechada.
    if (p.modo !== "valer" || !minhaVez() || !Number.isFinite(p.desde)) JOGO.p.desde = null; return JOGO.p;
  } catch { return null; }
}
const jogoAberto = () => { const p = retomarJogo(); return p && !p.fim ? p : null; };
const ratingSugerido = () => { const t = lerProgresso().testes.at(-1); return t ? RATINGS.reduce((a, b) => Math.abs(b - t.r) < Math.abs(a - t.r) ? b : a) : 0; };

// ---------- 2. Relógio ----------
// tempos[k]: o que resta para [brancas, pretas] depois do lance k, em milésimos.
// desde: quando começou a contar a vez atual. Parado, vale null.
function restante(lado) { const p = JOGO.p, k = p.fim && JOGO.ver >= 0 ? JOGO.ver : p.tempos.length - 1, vez = JOGO.pos[k].brancas ? 0 : 1; return p.tempos[k][lado] - (p.desde && lado === vez && k === p.tempos.length - 1 ? Date.now() - p.desde : 0); }
function escreverTempo(ms) { const t = Math.max(0, ms); if (t < 10000) return "0:0" + (Math.floor(t / 100) / 10).toFixed(1); const s = Math.ceil(t / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), dois = n => String(n).padStart(2, "0"); return (h ? `${h}:${dois(m)}` : m) + ":" + dois(s % 60); }
// O primeiro lance de cada um é de graça.
function ligarRelogio() { const p = JOGO.p; if (p.ritmo && !p.fim && p.lances.length > 1 && !p.desde) { p.desde = Date.now(); guardarJogo(); } }
// Só no Treino: guarda o tempo que já passou e para de contar.
function pausarRelogio() { const p = JOGO.p; if (!p?.desde || p.fim) return; const lado = JOGO.pos.at(-1).brancas ? 0 : 1, t = [...p.tempos.at(-1)]; t[lado] -= Date.now() - p.desde; p.tempos[p.tempos.length - 1] = t; p.desde = null; guardarJogo(); }
function acabouTempo(lado) {
  // Quem ficou com tempo só ganha se ainda tiver peças para dar mate.
  const sobrou = JOGO.pos.at(-1).casas.filter(x => x && ehBranca(x) === (lado === 1) && x.toUpperCase() !== "K"), fraco = !sobrou.length || sobrou.length === 1 && "NB".includes(sobrou[0].toUpperCase());
  const t = [...JOGO.p.tempos.at(-1)]; t[lado] = 0; JOGO.p.tempos[JOGO.p.tempos.length - 1] = t; acabarJogo({ brancas: fraco ? 0.5 : lado, como: "tempo" });
}
const tempoCurto = () => Math.min(30000, JOGO.p.ritmo[0] * 6000);
function baterRelogio() {
  const p = JOGO.p; if (!p?.ritmo || p.fim || !naTelaDoJogo()) return; const lado = JOGO.pos.at(-1).brancas ? 0 : 1;
  if (p.desde && restante(lado) <= 0) { acabouTempo(lado); return; }
  // Um aviso só por partida, e só do tempo da pessoa.
  const meu = p.brancas ? 0 : 1; if (p.desde && lado === meu && !p.avisou && restante(meu) < tempoCurto()) { p.avisou = true; guardarJogo(); tocarSom("pouco"); }
  document.querySelectorAll(".tela-jogo [data-relogio]").forEach(e => { const l = Number(e.dataset.relogio), t = restante(l); e.textContent = escreverTempo(t); e.classList.toggle("correndo", Boolean(p.desde) && l === lado); e.classList.toggle("acabando", t < tempoCurto()); });
}
setInterval(baterRelogio, 100);
// No Treino, sair da página também para o relógio.
document.addEventListener("visibilitychange", () => { const p = JOGO.p; if (!p?.ritmo || p.fim || p.modo !== "treino" || !naTelaDoJogo()) return; if (document.hidden) pausarRelogio(); else if (minhaVez() && !JOGO.pergunta && !JOGO.pensando) ligarRelogio(); });

// ---------- 3. Como a partida acaba ----------
function fimDoJogo(pos) {
  const p = pos.at(-1); if (semSaida(p)) return reiEmXeque(p.casas, p.brancas) ? { brancas: p.brancas ? 0 : 1, como: "mate" } : { brancas: 0.5, como: "afogamento" };
  const pecas = p.casas.filter(x => x && x.toUpperCase() !== "K"); if (!pecas.length || pecas.length === 1 && "NB".includes(pecas[0].toUpperCase())) return { brancas: 0.5, como: "falta de peças" };
  const chave = x => x.casas.map(c => c || ".").join("") + x.brancas + x.roque + (x.passagem >= 0 && x.casas.some((c, i) => c.toUpperCase() === "P" && lancesDa(x, i).includes(x.passagem)) ? x.passagem : ""); if (pos.filter(x => chave(x) === chave(p)).length >= 3) return { brancas: 0.5, como: "repetição" };
  let parados = 0; for (let i = pos.length - 1; i > 0; i--) { const antes = pos[i - 1], x = pos[i]; if (antes.casas[x.de].toUpperCase() === "P" || antes.casas[x.para]) break; parados++; }
  return parados >= 100 ? { brancas: 0.5, como: "50 lances sem captura" } : null;
}

// ---------- 4. Começar ----------
const ESCOLHA = { modo: "treino", elo: 0, cor: "sorteio", ritmo: "sem relógio" };
function escolherJogo() {
  sairDoJogo(); TREINO.ex = null; if (jogoAberto()) { mostrarJogo(); seguirJogo(); return; }
  const sugerido = ratingSugerido(); ESCOLHA.elo ||= JOGO.p?.elo || sugerido || 600; if (temTorneioAgora()) ESCOLHA.modo = "valer";
  const grupo = (nome, chave, itens, classe) => criar("fieldset", { classe: "opcao-jogo " + (classe || "") }, criar("legend", { texto: nome }), criar("div", {}, itens.map(([v, titulo, texto, apagado]) => { const r = criar("input", { type: "radio", name: "jogo-" + chave, value: v, checked: ESCOLHA[chave] === v, disabled: apagado }); r.addEventListener("change", () => { ESCOLHA[chave] = v; placar(); }); return criar("label", {}, r, criar("span", {}, criar("b", { texto: titulo }), texto && criar("small", { texto }))); })));
  const ritmos = criar("fieldset", { classe: "opcao-jogo ritmos" }, criar("legend", { texto: "Relógio" }), opcaoRitmo(null), RITMOS.map(([id, nome, tempos]) => criar("div", { classe: "linha-ritmo" }, criar("span", { classe: "nome-ritmo" }, icone(id), nome), tempos.map(opcaoRitmo))));
  function opcaoRitmo(r) { const v = nomeRitmo(r), x = criar("input", { type: "radio", name: "jogo-ritmo", value: v, checked: ESCOLHA.ritmo === v }); x.addEventListener("change", () => { ESCOLHA.ritmo = v; }); return criar("label", { classe: r ? "" : "sem-relogio" }, x, criar("span", {}, criar("b", { texto: r ? v : "Sem relógio" }))); }
  const linha = criar("p", { classe: "apoio", role: "status" }), placar = () => { const x = lerProgresso().placar[ESCOLHA.elo]; linha.textContent = ESCOLHA.modo === "valer" && x ? `Pra valer contra ${nomeRating(ESCOLHA.elo)}: ${x[0]} ${x[0] === 1 ? "vitória" : "vitórias"}, ${x[1]} ${x[1] === 1 ? "empate" : "empates"}, ${x[2]} ${x[2] === 1 ? "derrota" : "derrotas"}.` : ""; };
  preencher("treino", voltarAosTreinos(), criar("div", { classe: "jogo-escolha" }, falaDoCavalo("Oi! Escolha a minha força e como quer jogar.", "jogo-titulo", "Jogar contra o Cavalo"),
    temTorneioAgora() && criar("p", { classe: "nota-aprovacao", texto: "Tem torneio do clube acontecendo. O modo Treino volta quando ele acabar." }),
    grupo("Modo", "modo", [["treino", "Treino", "Aponto os seus erros. Dá para voltar lance, pedir dica e ver a análise.", temTorneioAgora()], ["valer", "Pra valer", "Sem dica, sem voltar lance e sem análise. Entra no seu placar."]], "larga"),
    grupo("Rating aproximado do Cavalo", "elo", RATINGS.map(n => [n, n === 3200 ? "3200" : String(n), n === sugerido ? "o seu" : n === 3200 ? "máximo" : ""]), "ratings"),
    grupo("Você joga de", "cor", [["brancas", "Brancas"], ["pretas", "Pretas"], ["sorteio", "Sorteio"]]), ritmos, criar("p", { classe: "apoio nota-ritmo", texto: "Minutos + segundos ganhos a cada lance. No Treino, o relógio para enquanto eu explico e quando você sai. No Pra valer, ele continua." }), linha,
    criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao", aoClicar: () => comecarJogo({ modo: ESCOLHA.modo, elo: ESCOLHA.elo, brancas: ESCOLHA.cor === "sorteio" ? Math.random() < 0.5 : ESCOLHA.cor === "brancas", ritmo: ritmoCerto(ESCOLHA.ritmo) }) }, "Começar"), ehMembro() && criar("button", { type: "button", classe: "seguir", aoClicar: abrirPersonalizar }, "Personalizar")),
    criar("p", { classe: "apoio credito-motor" }, "O rating é aproximado: foi medido em partidas entre os níveis e pode não bater com o do Chess.com. O computador é o ", criar("a", { href: "https://github.com/nmrugg/stockfish.js", target: "_blank", rel: "noopener noreferrer" }, "Stockfish 19"), ", de licença ", criar("a", { href: "stockfish/LICENSE-STOCKFISH.txt", target: "_blank" }, "GPL-3.0"), ", e joga dentro do seu aparelho.")));
  placar(); document.getElementById("jogo-titulo")?.focus({ preventScroll: true });
}
function comecarJogo({ modo, elo, brancas, fen = INICIAL, final = "", ritmo = null, daqui = false }) {
  pararMotor(); pararTeste(); JOGO.p = { modo, elo, brancas, fen, final, daqui, lances: [], notas: [], selos: {}, ritmo, tempos: ritmo && [[ritmo[0] * 60000, ritmo[0] * 60000]], desde: null, fim: null, em: hojeTreino() }; JOGO.pos = posicoesDe(JOGO.p);
  carregarAberturas(); Object.assign(JOGO, { virado: false, promove: null, de: -1, ver: -1, pre: null, aviso: "", resumo: false, pergunta: null, dica: 0, analise: false, linhas: null, pensando: false, erro: "", sair: false, lendo: 0, fala: final ? acharFinal(final).fala : modo === "valer" ? "Boa sorte." : "Vamos lá. Se você errar, eu aviso." });
  TREINO.ex = null; guardarJogo(); mostrarJogo(); document.getElementById("jogo-titulo")?.focus({ preventScroll: true }); seguirJogo();
}

// ---------- 5. Andamento ----------
const minhaVez = () => JOGO.pos.at(-1).brancas === JOGO.p.brancas;
// Avaliação de uma posição, do ponto de vista das brancas: { valor, mate, melhor }.
// quantas = 2 guarda também a chance do segundo melhor lance, para a análise do fim.
async function notaDe(k, quantas = 1, j = JOGO) {
  const p = j.p, pos = j.pos[k]; if (p.notas[k] && (quantas < 2 || p.notas[k].segunda !== undefined)) return p.notas[k];
  let n; if (semSaida(pos)) n = reiEmXeque(pos.casas, pos.brancas) ? { valor: null, mate: pos.brancas ? -1 : 1, melhor: "", segunda: null } : { valor: 0, mate: null, melhor: "", segunda: null };
  else { const [a, b] = await olharPosicao(fenDe(pos), 13, quantas), s = pos.brancas ? 1 : -1; n = { valor: a.valor === null ? null : a.valor * s, mate: a.mate === null ? null : a.mate * s, melhor: a.uci, ...(quantas > 1 && { segunda: b ? b.chance : null }) }; }
  if (j.p === p && j.pos[k] === pos) p.notas[k] = n; return n;
}
// j: a partida contra o Cavalo ou a da tela de Análise.
const perdaEm = (k, j = JOGO) => { const a = j.p.notas[k - 1], b = j.p.notas[k]; return a && b && a.melhor !== j.p.lances[k - 1] ? Math.max(0, perdaDoLance(a, b, j.pos[k - 1].brancas ? 0 : 1)) : 0; };
const meuLance = k => k > 0 && JOGO.pos[k - 1].brancas === JOGO.p.brancas;
// Erro do motor aparece na tela. "parado" só quer dizer que a posição mudou.
const semDerrubar = f => f().catch(e => { if (e === PARADO) return; console.error(e); JOGO.pensando = false; JOGO.erro = e.message; if (naTelaDoJogo()) mostrarJogo(); });
const naTelaDoJogo = () => Boolean(document.querySelector(".tela-jogo"));

function seguirJogo() {
  JOGO.erro = ""; const p = JOGO.p; if (!p.fim && p.desde && restante(JOGO.pos.at(-1).brancas ? 0 : 1) <= 0) { acabouTempo(JOGO.pos.at(-1).brancas ? 0 : 1); return; } const fim = p.fim || fimDoJogo(JOGO.pos); if (fim) { if (!p.fim) acabarJogo(fim); return; }
  if (JOGO.pergunta) return;
  if (minhaVez()) {
    ligarRelogio(); if (JOGO.pre && jogarPreparado()) return;
    if (podeAjudar()) semDerrubar(async () => {
      const k = JOGO.pos.length - 1; if (k) await notaDe(k - 1); await notaDe(k); if (JOGO.pos.length - 1 !== k || JOGO.pergunta) return;
      // O lance do Cavalo também ganha selo. Se ele errou, avisa sem entregar a resposta.
      if (k && !p.final && ["erro", "capivarada", "chancePerdida"].includes(seloEm(k))) JOGO.fala = "Esse lance foi um erro meu. Consegue aproveitar?"; guardarJogo(); mostrarJogo(); if (JOGO.analise) await calcularLinhas();
    }); return;
  }
  semDerrubar(async () => {
    JOGO.pensando = true; mostrarJogo(); const k = JOGO.pos.length - 1; await ligarMotor(); if (JOGO.p !== p || JOGO.pos.length - 1 !== k || p.fim || !naTelaDoJogo()) return;
    ligarRelogio(); const comeco = Date.now(), tenho = p.ritmo ? Math.max(50, restante(p.brancas ? 1 : 0) / 40) : Infinity, u = await lanceDoComputador(p.fen, p.lances, fenDe(JOGO.pos[k]), p.elo, tenho);
    // Um instante de espera, para dar tempo de ver o próprio lance.
    await new Promise(ok => setTimeout(ok, Math.max(0, Math.min(650, tenho) - (Date.now() - comeco)))); if (JOGO.p !== p || JOGO.pos.length - 1 !== k || p.fim) return;
    JOGO.pensando = false; porLance(u); if (podeAjudar() && !p.final) { JOGO.fala = reiEmXeque(JOGO.pos.at(-1).casas, p.brancas) ? "Xeque. Sua vez." : JOGO.aviso || "Sua vez."; } mostrarJogo(); seguirJogo();
  });
}
// O lance preparado (pre-move) sai assim que o Cavalo joga. Se ficou impossível, é cancelado.
function jogarPreparado() {
  const { de, para } = JOGO.pre, atual = JOGO.pos.at(-1), k = JOGO.pos.length; JOGO.pre = null; if (!lancesDa(atual, de).includes(para)) { mostrarJogo(); return false; }
  const u = emCasa(de) + emCasa(para) + (atual.casas[de].toUpperCase() === "P" && (para < 8 || para > 55) ? "q" : ""); mostrarJogo(); setTimeout(() => { if (JOGO.pos.length === k && minhaVez() && !JOGO.p.fim && naTelaDoJogo()) jogarMeu(u); }, 120); return true;
}
// Para onde a peça poderia ir, sem olhar o que está no caminho: o tabuleiro ainda vai mudar.
function lancesPreparados(pos, i) {
  const p = pos.casas[i]; if (!p) return []; const so = Array(64).fill(""); so[i] = p; const branca = ehBranca(p), l = [...Array(64).keys()].filter(x => alcanca(so, i, x, -1)), tipo = p.toUpperCase();
  if (tipo === "P") { const linha = Math.floor(i / 8) + (branca ? -1 : 1); [-1, 1].forEach(d => { const c = i % 8 + d; if (c >= 0 && c < 8 && linha >= 0 && linha < 8) l.push(linha * 8 + c); }); }
  if (tipo === "K" && i === (branca ? 60 : 4)) { if (pos.roque.includes(branca ? "K" : "k")) l.push(i + 2); if (pos.roque.includes(branca ? "Q" : "q")) l.push(i - 2); } return l;
}
const podePreparar = () => !JOGO.p.fim && !JOGO.pergunta && JOGO.ver < 0 && (JOGO.pensando || !minhaVez());
function porLance(u) {
  const p = JOGO.p, lado = JOGO.pos.at(-1).brancas ? 0 : 1;
  if (p.ritmo) { const t = [...p.tempos.at(-1)]; if (p.desde) t[lado] += p.ritmo[1] * 1000 - (Date.now() - p.desde); p.tempos.push(t); p.desde = null; }
  tocarLance(emSan(JOGO.pos.at(-1), u)); p.lances.push(u); JOGO.pos.push(jogarUci(JOGO.pos.at(-1), u)); Object.assign(JOGO, { de: -1, dica: 0, linhas: null, ver: -1, sair: false }); guardarJogo();
}
function jogarMeu(u) {
  const lado = JOGO.p.brancas ? 0 : 1; if (JOGO.p.desde && restante(lado) <= 0) { acabouTempo(lado); return; }
  JOGO.aviso = ""; porLance(u); const k = JOGO.pos.length - 1; if (!podeAjudar() || fimDoJogo(JOGO.pos)) { mostrarJogo(); seguirJogo(); return; }
  JOGO.pensando = true; JOGO.fala = "Deixa eu ver…"; mostrarJogo();
  semDerrubar(async () => {
    const antes = await notaDe(k - 1); await notaDe(k); if (JOGO.pos.length - 1 !== k) return;
    const perda = perdaEm(k); JOGO.pensando = false; guardarJogo();
    if (perda >= 10) { JOGO.pergunta = { k }; JOGO.pre = null; JOGO.fala = explicarErro(k); mostrarJogo(); document.getElementById("voltar-erro")?.focus({ preventScroll: true }); return; }
    JOGO.fala = JOGO.aviso = perda >= 5 ? `${emSan(JOGO.pos[k - 1], u)} foi impreciso. O melhor lance era ${emSan(JOGO.pos[k - 1], antes.melhor)}.` : ""; JOGO.fala ||= k > 8 && antes.melhor === u ? "Boa. Era o melhor lance." : "Certo."; mostrarJogo(); seguirJogo();
  });
}
const MINHA_PECA = { P: "o meu peão", N: "o meu cavalo", B: "o meu bispo", R: "a minha torre", Q: "a minha dama" };
const SUA_PECA = { P: "o seu peão", N: "o seu cavalo", B: "o seu bispo", R: "a sua torre", Q: "a sua dama" };
// Diz, em uma frase, o que o lance deixou acontecer.
function explicarErro(k) {
  const p = JOGO.p, s = p.brancas ? 1 : -1, antes = p.notas[k - 1], depois = p.notas[k], lance = emSan(JOGO.pos[k - 1], p.lances[k - 1]), pos = JOGO.pos[k], r = depois.melhor;
  if (depois.mate !== null && depois.mate * s < 0) return `${lance} deixa o adversário dar mate${Math.abs(depois.mate) === 1 ? " em 1" : ""}.`;
  if (antes.mate !== null && antes.mate * s > 0) return `Com ${lance}, você deixou passar um mate.`;
  const casa = r && casaDe(r.slice(2, 4)), alvo = r && pos.casas[casa]; if (alvo && SUA_PECA[alvo.toUpperCase()] && alvo.toUpperCase() !== "P" && (pesoDe(alvo) > pesoDe(pos.casas[casaDe(r.slice(0, 2))]) || !atacada(pos.casas, casa, p.brancas))) return `${lance} deixa o adversário ganhar ${SUA_PECA[alvo.toUpperCase()]} com ${emSan(pos, r)}.`;
  const bom = antes.melhor && JOGO.pos[k - 1].casas[casaDe(antes.melhor.slice(2, 4))]; if (bom && bom.toUpperCase() !== "P" && !atacada(jogarUci(JOGO.pos[k - 1], antes.melhor).casas, casaDe(antes.melhor.slice(2, 4)), !p.brancas)) return `Com ${lance}, você deixou de ganhar uma peça.`;
  return `${lance} piora bastante a sua posição. A melhor resposta é ${emSan(pos, r)}.`;
}
// O mesmo, quando quem errou foi o Cavalo.
function explicarErroDele(k) {
  const p = JOGO.p, s = p.brancas ? 1 : -1, antes = p.notas[k - 1], depois = p.notas[k], lance = emSan(JOGO.pos[k - 1], p.lances[k - 1]), pos = JOGO.pos[k], r = depois.melhor;
  if (depois.mate !== null && depois.mate * s > 0) return `${lance} deixou você dar mate${Math.abs(depois.mate) === 1 ? " em 1" : ""}.`;
  if (antes.mate !== null && antes.mate * s < 0) return `Com ${lance}, deixei passar um mate.`;
  const casa = r && casaDe(r.slice(2, 4)), alvo = r && pos.casas[casa]; if (alvo && MINHA_PECA[alvo.toUpperCase()] && alvo.toUpperCase() !== "P" && (pesoDe(alvo) > pesoDe(pos.casas[casaDe(r.slice(0, 2))]) || !atacada(pos.casas, casa, !p.brancas))) return `${lance} deixou você ganhar ${MINHA_PECA[alvo.toUpperCase()]} com ${emSan(pos, r)}.`;
  return `${lance} piorou bastante a minha posição.${r ? ` A sua melhor resposta era ${emSan(pos, r)}.` : ""}`;
}
function voltarLance() {
  pararMotor(); const p = JOGO.p; let n = p.lances.length; do n--; while (n > 0 && JOGO.pos[n].brancas !== p.brancas); if (n < 0 || JOGO.pos[n].brancas !== p.brancas) return;
  p.lances.length = n; JOGO.pos.length = n + 1; p.notas.length = Math.min(p.notas.length, n + 1); if (p.ritmo) { p.tempos.length = n + 1; p.desde = null; } Object.assign(JOGO, { pergunta: null, pre: null, ver: -1, pensando: false, de: -1, dica: 0, linhas: null, aviso: "", fala: "Voltei. Tente outro." }); guardarJogo(); mostrarJogo(); seguirJogo();
}
function pedirDica() {
  semDerrubar(async () => { const k = JOGO.pos.length - 1, n = await notaDe(k); if (JOGO.pos.length - 1 !== k || !n.melhor) return; JOGO.dica = Math.min(2, JOGO.dica + 1); const de = JOGO.pos[k].casas[casaDe(n.melhor.slice(0, 2))], x = emSan(JOGO.pos[k], n.melhor); JOGO.fala = JOGO.dica === 1 ? `Olhe para ${SUA_PECA[de.toUpperCase()] || "o seu rei"}${/#/.test(x) ? ". Tem mate" : /\+/.test(x) ? ". Dá para dar xeque" : /x/.test(x) ? ". Dá para capturar" : ""}.` : `Eu jogaria ${x}.`; mostrarJogo(); });
}
async function calcularLinhas() { const k = JOGO.pos.length - 1, l = await olharPosicao(fenDe(JOGO.pos[k]), 13, 3); if (JOGO.pos.length - 1 !== k) return; JOGO.linhas = l.slice(0, 3); mostrarJogo(); }
function ligarAnalise() { JOGO.analise = !JOGO.analise; JOGO.linhas = null; mostrarJogo(); if (JOGO.analise && minhaVez() && !JOGO.pergunta) semDerrubar(calcularLinhas); }

// O selo de um lance, pelas mesmas regras das partidas dos torneios.
const UNICOS = new WeakMap();
function soUmLanceEm(pos) { if (!UNICOS.has(pos)) { let n = 0; for (let i = 0; i < 64 && n < 2; i++) for (const para of lancesDa(pos, i)) n += pos.casas[i].toUpperCase() === "P" && (para < 8 || para > 55) ? 4 : 1; UNICOS.set(pos, n === 1); } return UNICOS.get(pos); }
function seloEm(k, j = JOGO) {
  const p = j.p, a = p.notas[k - 1], b = p.notas[k]; if (k < 1 || !a || !b) return ""; if (p.selos[k]) return p.selos[k]; if (soUmLanceEm(j.pos[k - 1])) return "forcado";
  if (ehDeLivro(j.pos, k) && perdaEm(k, j) < 10) return "livro";
  if (a.melhor === p.lances[k - 1] || b.mate !== null && semSaida(j.pos[k])) return "melhor";
  const perda = perdaEm(k, j), chance = j.pos[k - 1].brancas ? chanceBrancas(b) : 100 - chanceBrancas(b); return k > 1 && perda >= 10 && chance >= 40 && perdaEm(k - 1, j) >= 10 ? "chancePerdida" : seloDaPerda(perda);
}
// Brilhante e Excelente pedem mais conta: só na análise do fim.
//   Brilhante: entrega uma peça, continua bem, e o jogo ainda não estava ganho.
//   Excelente: o único lance bom, sem ser uma captura óbvia.
function seloRaro(k, j = JOGO) {
  const p = j.p, u = p.lances[k - 1], pos = j.pos[k - 1], d = j.pos[k], a = p.notas[k - 1], b = p.notas[k], eu = pos.brancas, minha = n => eu ? chanceBrancas(n) : 100 - chanceBrancas(n); if (soUmLanceEm(pos) || semSaida(d) || ehDeLivro(j.pos, k)) return "";
  const para = casaDe(u.slice(2, 4)), peca = d.casas[para], alvo = pos.casas[para], outra = a.melhor === u ? a.segunda : minha(a), agora = minha(b); if (outra === null || outra === undefined || u[4]) return "";
  const quemToma = d.casas.map((x, i) => x && ehBranca(x) !== eu && lancesDa(d, i).includes(para) ? pesoDe(x) : 0).filter(Boolean), volta = atacada(d.casas, para, eu) ? Math.min(...quemToma) : 0, entrega = quemToma.length && !"PK".includes(peca.toUpperCase()) ? pesoDe(peca) - (volta === 99 ? 0 : volta) - (alvo ? pesoDe(alvo) : 0) : 0;
  if (entrega >= 2 && perdaEm(k, j) < 2 && agora >= 50 && outra < 95) return "brilhante";
  const obvia = k > 1 && j.pos[k - 1].para === para || alvo && (pesoDe(alvo) > pesoDe(peca) || !quemToma.length); return a.melhor === u && !obvia && agora >= 40 && agora - outra >= 15 ? "excelente" : "";
}
// Alinha a partida para a lista começar sempre nas brancas.
const recuo = (j = JOGO) => j.pos[0].brancas ? 0 : 1;
const selosDoJogo = (j = JOGO) => [...Array(recuo(j)).fill(null), ...j.p.lances.map((_, i) => { const id = seloEm(i + 1, j); return id ? { id, origem: "auto" } : null; })];
const chancesDoJogo = (j = JOGO) => { const l = j.pos.map((_, k) => j.p.notas[k] ? chanceBrancas(j.p.notas[k]) : 50); return [...Array(recuo(j)).fill(l[0]), ...l]; };
function verLance(k) { pararTeste(); const antes = JOGO.ver >= 0 ? JOGO.ver : JOGO.pos.length - 1, n = Math.max(0, Math.min(JOGO.pos.length - 1, k)); JOGO.ver = !JOGO.p.fim && n === JOGO.pos.length - 1 ? -1 : n; JOGO.de = -1; if (n !== antes && n) tocarLance(emSan(JOGO.pos[n - 1], JOGO.p.lances[n - 1])); mostrarJogo(); }

// ---------- 6. Fim e revisão ----------
function acabarJogo(fim) {
  pararMotor(); pararTeste(); JOGO.p.desde = null; const p = JOGO.p, meu = p.brancas ? fim.brancas : 1 - fim.brancas; p.fim = { ...fim, meu }; Object.assign(JOGO, { pensando: false, pre: null, pergunta: null, analise: false, aviso: "", ver: -1, de: -1, sair: false });
  const x = lerProgresso(); if (p.modo === "valer") { const l = x.placar[p.elo] ||= [0, 0, 0]; l[meu === 1 ? 0 : meu === 0 ? 2 : 1]++; }
  const f = p.final && acharFinal(p.final), passou = f && (meu === 1 || f.empate && meu === 0.5); if (passou) x.finais[p.final] = hojeTreino();
  if (!x.dias.includes(hojeTreino())) x.dias.push(hojeTreino()); gravarProgresso(x);
  const como = fim.como === "mate" ? "" : fim.como === "desistência" ? " Você desistiu." : fim.como === "tempo" ? (meu === 0.5 ? " O tempo acabou, mas não havia peças para dar mate." : meu ? " O meu tempo acabou." : " O seu tempo acabou.") : ` Foi por ${fim.como}.`;
  JOGO.fala = f ? (passou ? "Isso! Esse final você já sabe." : f.empate ? "Não deu. Aqui o objetivo é empatar. Tente de novo." : "Não deu. Aqui dá para ganhar. Tente de novo.") : meu === 1 ? "Você ganhou! Parabéns." + como : meu === 0.5 ? "Empate. Boa partida." + como : fim.como === "desistência" ? "Você desistiu. Vamos ver onde complicou?" : fim.como === "tempo" ? "O seu tempo acabou. Vamos ver a partida?" : "Dei mate. Boa partida, vamos ver os erros?";
  if (fim.como !== "mate") tocarSom("fim"); guardarJogo(); if (typeof mudarFoco === "function") mudarFoco(false); mostrarJogo(); document.getElementById("jogo-titulo")?.focus({ preventScroll: true });
}
// Se o lance jogado deu mais do que a conta prometia, a conta de antes é que estava curta: ela herda o valor.
function acertarNotas(j = JOGO) {
  const p = j.p; for (let k = j.pos.length - 1; k > 0; k--) {
    const a = p.notas[k - 1], b = p.notas[k], s = j.pos[k - 1].brancas ? 1 : -1, ganho = (chanceBrancas(b) - chanceBrancas(a)) * s; if (ganho < 2) continue;
    const u = p.lances[k - 1]; p.notas[k - 1] = { valor: b.valor, mate: b.mate !== null && b.mate * s > 0 && !semSaida(j.pos[k]) ? b.mate + s : b.mate, melhor: u, segunda: a.melhor === u ? a.segunda : s > 0 ? chanceBrancas(a) : 100 - chanceBrancas(a) };
  }
}
// Avalia a partida toda, dá os selos e transforma os piores erros em exercícios.
function lerErros() {
  semDerrubar(async () => {
    pararTeste(); const p = JOGO.p, total = JOGO.pos.length; JOGO.lendo = 1; mostrarJogo();
    for (let k = 0; k < total; k++) { await notaDe(k, 2); if (JOGO.p !== p) return; JOGO.lendo = Math.max(1, Math.round(100 * (k + 1) / total)); const b = document.querySelector(".tela-jogo progress"); if (b) b.value = JOGO.lendo; }
    acertarNotas(); p.selos = {}; for (let k = 1; k < total; k++) { const s = seloRaro(k); if (s) p.selos[k] = s; }
    guardarJogo(); const meus = JOGO.pos.map((_, k) => k).filter(k => meuLance(k) && ["erro", "capivarada", "chancePerdida"].includes(seloEm(k))), piores = [...meus].sort((a, b) => perdaEm(b) - perdaEm(a)).slice(0, 3), novos = [];
    for (const k of piores) {
      const fen = fenDe(JOGO.pos[k - 1]), e = await criarExercicio(JOGO.pos[k - 1], 12); if (JOGO.p !== p) return;
      if (e && e.lances[0] !== p.lances[k - 1] && e.tambem !== p.lances[k - 1]) novos.push({ id: "eu-" + resumoDe(fen), fen, ...e, quem: EU.membro?.nome || "Você", jogado: emSan(JOGO.pos[k - 1], p.lances[k - 1]), origem: `Da sua partida contra o Cavalo ${nomeRating(p.elo)}, lance ${Math.ceil(k / 2)}` });
    }
    const x = lerProgresso(), ineditos = novos.filter(n => !x.proprios.some(y => y.id === n.id)); x.proprios = [...ineditos, ...x.proprios].slice(0, MAXIMO_PROPRIOS); ineditos.forEach(n => { x.revisar[n.id] = { passo: 0, em: somarDias(hojeTreino(), 1) }; }); gravarProgresso(x);
    JOGO.lendo = 0; p.lida = true; JOGO.ver = meus[0] || -1; JOGO.resumo = true; JOGO.fala = !meus.length ? "Nenhum erro grande. Jogou muito bem!" : `${meus.length === 1 ? "Achei 1 erro" : `Achei ${meus.length} erros`}.${ineditos.length ? ` ${ineditos.length === 1 ? "Um virou exercício" : `${ineditos.length} viraram exercícios`} em Meus erros.` : ""}`; guardarJogo(); mostrarJogo();
  });
}
const resumoDe = t => { let h = 5381; for (const c of t) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
function comentarLance(k) {
  const id = seloEm(k); if (!id) return ""; const meu = meuLance(k), lance = emSan(JOGO.pos[k - 1], JOGO.p.lances[k - 1]), n = JOGO.p.notas[k - 1], melhor = n.melhor && n.melhor !== JOGO.p.lances[k - 1] && ["imprecisao", "erro", "capivarada", "chancePerdida"].includes(id) ? ` O melhor lance era ${emSan(JOGO.pos[k - 1], n.melhor)}.` : "";
  const frase = { livro: "é lance de livro, da teoria da abertura.", brilhante: "entrega material e continua bem. Brilhante!", excelente: "era o único lance bom. Excelente!", forcado: "era o único lance possível.", melhor: "é o melhor lance.", otimo: "é um ótimo lance.", bom: "é um bom lance.", imprecisao: "foi impreciso.", chancePerdida: `deixou passar ${meu ? "o meu" : "o seu"} erro.`, erro: "foi um erro meu.", capivarada: "foi uma capivarada minha." }[id];
  return (["erro", "capivarada"].includes(id) ? (meu ? explicarErro(k) : `${explicarErroDele(k)} Foi ${id === "erro" ? "um erro meu" : "uma capivarada minha"}.`) : `${lance} ${frase}`) + melhor;
}

// A partida em PGN, para colar em qualquer site de xadrez.
function pgnDoJogo() {
  const p = JOGO.p, r = p.fim.brancas === 1 ? "1-0" : p.fim.brancas === 0 ? "0-1" : "1/2-1/2", eu = EU.membro?.nome || "Você", cavalo = `Cavalo (${p.elo})`;
  const dados = [["Event", "Partida contra o Cavalo"], ["Site", "Organização Cavalo"], ["Date", (p.em || hojeTreino()).replaceAll("-", ".")], ["Round", "-"], ["White", p.brancas ? eu : cavalo], ["Black", p.brancas ? cavalo : eu], ["Result", r], ...(p.fen === INICIAL ? [] : [["SetUp", "1"], ["FEN", p.fen]]), ...(p.ritmo ? [["TimeControl", `${p.ritmo[0] * 60}+${p.ritmo[1]}`]] : [])];
  const n0 = Number(p.fen.split(" ")[5]) || 1, lances = p.lances.map((u, i) => { const { brancas } = JOGO.pos[i], n = n0 + Math.floor((i + recuo()) / 2); return (brancas ? `${n}. ` : i ? "" : `${n}... `) + emSan(JOGO.pos[i], u); });
  return dados.map(([k, v]) => `[${k} "${String(v).replace(/["\\]/g, "")}"]`).join("\n") + "\n\n" + [...lances, r].join(" ") + "\n";
}
async function copiarPgn() {
  const b = document.getElementById("copiar-pgn"), texto = pgnDoJogo();
  try { await navigator.clipboard.writeText(texto); b.textContent = "PGN copiado"; } catch {
    // Sem permissão para copiar: mostra o texto já marcado.
    let c = document.getElementById("pgn-do-jogo"); if (!c) { c = criar("textarea", { id: "pgn-do-jogo", classe: "pgn-do-jogo", rows: 5, readonly: true, "aria-label": "PGN da partida" }); b.closest(".acoes").after(c); } c.value = texto; c.focus(); c.select(); b.textContent = "Copie o texto marcado";
  }
}
// Abre a partida na tela de Análise. Se a revisão já foi feita, aproveita as contas dela.
function levarParaAnalise() {
  const p = JOGO.p, eu = EU.membro?.nome || "Você", virado = JOGO.virado; sairDoJogo(); carregarAberturas(); novaAnalise(p.fen, [...p.lances], p.brancas ? [eu, "Cavalo"] : ["Cavalo", eu]); LIVRE.p.colada = true; LIVRE.baixo = p.brancas !== virado;
  if (p.lida) { Object.assign(LIVRE.p, { notas: [...p.notas], selos: { ...p.selos }, lida: true }); mostrarAnalise(); calcularAnalise(); } else lerAnalise();
  document.getElementById("analise-titulo")?.focus({ preventScroll: true });
}

// ---------- 7. Tela ----------
const ferramenta = (nome, texto, aoClicar, mais = {}) => criar("button", { type: "button", classe: "ferramenta", "data-foco": nome, aoClicar, ...mais }, icone(nome), criar("span", { texto }));
// Sair da tela: o Cavalo para de pensar e, no Treino, o relógio também.
function sairDoJogo() { if (typeof mudarFoco === "function") mudarFoco(false); pararMotor(); pararTeste(); JOGO.pensando = false; JOGO.pre = null; if (JOGO.p && !JOGO.p.fim && (JOGO.p.modo === "treino" || !minhaVez())) pausarRelogio(); }
const voltarAosTreinos = () => criar("button", { type: "button", classe: "seguir", aoClicar: () => { sairDoJogo(); mostrarTreino(); } }, "Voltar aos treinos");
// O treinador é o cavalo das peças do clube.
function falaDoCavalo(texto, id = "", titulo = "", ...mais) {
  return criar("div", { classe: "treinador" }, criar("div", { classe: "retrato" }, desenharPeca("N")), criar("div", { classe: "balao" }, titulo && criar("h2", { id, tabindex: "-1", texto: titulo }), criar("p", { role: "status" }, comLances(texto)), mais));
}
// Jogar tocando nas casas ou arrastando dá no mesmo.
function moverPeca(de, para) {
  const atual = JOGO.pos.at(-1), p = JOGO.p; if (podePreparar()) { if (lancesPreparados(atual, de).includes(para)) { Object.assign(JOGO, { pre: { de, para }, de: -1 }); mostrarJogo(); } return; }
  if (p.fim || JOGO.pergunta || JOGO.pensando || !minhaVez() || !lancesDa(atual, de).includes(para)) return;
  const u = emCasa(de) + emCasa(para); if (atual.casas[de].toUpperCase() === "P" && (para < 8 || para > 55)) { JOGO.promove = { u, n: p.lances.length }; escolherPromocao(u, p.brancas, jogarMeu); } else jogarMeu(u);
}
// Os selos que aparecem no tabuleiro: { casa: selo }.
function selosNoTabuleiro(k, lida) {
  const p = JOGO.p, pos = JOGO.pos[k], fim = p.fim && k === JOGO.pos.length - 1, s = {};
  if (lida) { const id = seloEm(k); if (id) s[pos.para] = id; }
  // No Treino, aparecem os selos dos dois últimos lances, o seu e o do Cavalo.
  else if (podeAjudar() && !p.fim) [k - 1, k].forEach(m => { const id = m > 0 && seloEm(m), casa = m > 0 && JOGO.pos[m].para; if (id && (m === k || pos.para !== casa)) s[casa] = id; });
  if (fim && p.fim.como === "mate") s[pos.casas.indexOf(pos.brancas ? "K" : "k")] = "mate"; else if (fim && p.fim.brancas === 0.5) ["K", "k"].forEach(r => { s[pos.casas.indexOf(r)] = "empate"; });
  return s;
}
// Setas: na revisão, o lance que era melhor. Com a análise aberta, as sugestões para agora.
function setasDoJogo(k, lida, vez) {
  const p = JOGO.p, m = p.notas[k - 1]?.melhor; if (lida || JOGO.pergunta?.mostrou) return k && m && m !== p.lances[k - 1] && seloEm(k) !== "forcado" ? [m] : [];
  return JOGO.analise && vez && JOGO.linhas ? JOGO.linhas.map(l => l.uci) : [];
}
function mostrarJogo() {
  if (esperarArrasto(mostrarJogo)) return;
  const { p } = JOGO, ultimo = JOGO.pos.length - 1, k = JOGO.ver >= 0 ? JOGO.ver : ultimo, pos = JOGO.pos[k], ajuda = podeAjudar(), vendo = !p.fim && k !== ultimo, preparando = podePreparar(), vez = !p.fim && !vendo && minhaVez() && !JOGO.pergunta && !JOGO.pensando, lida = p.fim && p.lida && !temTorneioAgora(), lance = lida && JOGO.ver > 0 && !JOGO.resumo ? comentarLance(k) : "";
  const melhor = JOGO.dica && p.notas[ultimo]?.melhor || "", notaVista = JOGO.analise || lida ? p.notas[k] : null, selos = lida ? selosDoJogo() : [], r = recuo(), ir = n => { JOGO.resumo = false; verLance(n); };
  // Partida terminada: dá para mexer as peças e testar outro lance, sem mudar a partida.
  const rever = p.fim && !JOGO.lendo, teste = rever && testando("jogo"), vista = teste ? TESTAR.pos.at(-1) : pos, podeAmeaca = (rever || ajuda && vez) && !semSaida(vista), fala = podeAmeaca && textoDaAmeaca(vista, !rever);
  const baixo = p.brancas !== JOGO.virado, virar = () => { JOGO.virado = !JOGO.virado; mostrarJogo(); };   // quem fica embaixo
  const tabuleiro = rever ? tabuleiroDeTeste({ dono: "jogo", pos, brancas: baixo, setas: setasDoJogo(k, lida, vez), selos: selosNoTabuleiro(k, lida), redesenhar: mostrarJogo }) : tabuleiroDeJogo({ pos, brancas: p.brancas, virado: JOGO.virado, ameaca: podeAmeaca ? setaDaAmeaca(pos) : "", de: vez || preparando ? JOGO.de : -1, minhas: vez, pre: preparando ? JOGO.pre : null, preparar: preparando, setas: setasDoJogo(k, lida, vez), dicaDe: melhor && !vendo ? casaDe(melhor.slice(0, 2)) : -1, dicaPara: melhor && !vendo && JOGO.dica >= 2 ? casaDe(melhor.slice(2, 4)) : -1, selos: selosNoTabuleiro(k, lida), aoSoltar: moverPeca, aoTocar: i => {
    const atual = JOGO.pos.at(-1), peca = atual.casas[i], tinha = JOGO.pre; JOGO.pre = JOGO.promove = null; if (JOGO.de >= 0 && (preparando ? lancesPreparados(atual, JOGO.de) : lancesDa(atual, JOGO.de)).includes(i) && JOGO.de !== i) { moverPeca(JOGO.de, i); return; }
    if (tinha) { JOGO.de = -1; mostrarJogo(); return; }
    JOGO.de = peca && ehBranca(peca) === p.brancas && JOGO.de !== i ? i : -1; mostrarJogo(); document.querySelector(`#treino [data-casa="${i}"]`)?.focus({ preventScroll: true });
  } });
  const material = teste ? materialAte([...JOGO.pos.slice(0, k + 1), ...TESTAR.pos.slice(1)], k + TESTAR.lances.length) : materialAte(JOGO.pos, k), eu = EU.membro?.nome || "Você", faixa = meu => { const brancas = meu === p.brancas; return faixaJogador({ nome: meu ? eu : "Cavalo", bot: !meu, rating: meu ? "" : p.elo, brancas, material, relogio: p.ritmo ? escreverTempo(restante(brancas ? 0 : 1)) : null }); };
  const lista = criar("ol", { classe: "lances com-selos" }, p.lances.map((u, i) => { const brancas = JOGO.pos[i].brancas, n = Math.floor((i + r) / 2) + 1, s = lida || ajuda && !p.fim ? seloEm(i + 1) : ""; return criar("li", {}, criar("span", { classe: "numero", texto: brancas || !i ? n + (brancas ? "." : "…") : "" }), criar("button", { type: "button", "aria-current": i + 1 === k ? "true" : null, "data-foco": "lance-" + i, aoClicar: () => ir(i + 1) }, criar("span", {}, escreverLance(emSan(JOGO.pos[i], u))), s && desenharSelo(s))); }));
  // Fora da vez da pessoa, o botão continua no lugar, apagado.
  function botaoDaAmeaca() { const b = botaoAmeaca(pos, mostrarJogo); if (b) b.disabled = !podeAmeaca; return b; }
  const acoes = p.fim ? criar("div", { classe: "acoes" },
      !lida && p.lances.length > 1 && !temTorneioAgora() && !JOGO.lendo && !p.final && criar("button", { type: "button", classe: "botao", aoClicar: lerErros }, "Revisão da partida"),
      !JOGO.lendo && criar("button", { type: "button", classe: p.final && p.fim.meu !== 1 ? "botao" : "botao contorno", aoClicar: () => p.final ? abrirFinal(p.final) : comecarJogo({ modo: p.modo === "treino" && temTorneioAgora() ? "valer" : p.modo, elo: p.elo, brancas: p.fen === INICIAL ? !p.brancas : p.brancas, fen: p.fen, ritmo: p.ritmo, daqui: p.daqui }) }, p.final ? "Tentar de novo" : "Jogar de novo"),
      !JOGO.lendo && !p.final && p.lances.length > 1 && criar("button", { type: "button", classe: "botao contorno", id: "compartilhar-jogo", aoClicar: compartilharResultado }, "Compartilhar resultado"),
      !JOGO.lendo && !p.final && p.lances.length > 1 && !temTorneioAgora() && criar("button", { type: "button", classe: "botao contorno", id: "jogo-na-analise", aoClicar: levarParaAnalise }, "Abrir na Análise"),
      !JOGO.lendo && !p.final && p.lances.length > 1 && criar("button", { type: "button", classe: "seguir", id: "copiar-pgn", aoClicar: copiarPgn }, "Copiar PGN"),
      !JOGO.lendo && p.daqui && criar("button", { type: "button", classe: "botao contorno", aoClicar: abrirAnalise }, "Voltar à análise"),
      !JOGO.lendo && criar("button", { type: "button", classe: "seguir", aoClicar: () => p.final ? mostrarFinais() : escolherJogo() }, p.final ? "Outros finais" : "Mudar o rating"))
    : JOGO.pergunta ? criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao destaque-botao", id: "voltar-erro", aoClicar: voltarLance }, "Voltar o lance"), criar("button", { type: "button", classe: "botao contorno", aoClicar: () => { JOGO.pergunta = null; JOGO.fala = "Então vamos."; mostrarJogo(); seguirJogo(); } }, "Seguir assim"),
      !JOGO.pergunta.mostrou && p.notas[ultimo - 1]?.melhor && criar("button", { type: "button", classe: "seguir", aoClicar: () => { JOGO.pergunta.mostrou = true; JOGO.fala += ` O melhor lance era ${emSan(JOGO.pos[ultimo - 1], p.notas[ultimo - 1].melhor)}.`; mostrarJogo(); } }, "Ver o melhor lance"))
    : criar("div", { classe: "ferramentas-jogo" }, ajuda && ferramenta("voltar", "Voltar lance", voltarLance, { disabled: !p.lances.some((_, i) => meuLance(i + 1)) }), ajuda && ferramenta("dica", JOGO.dica ? "Mostrar lance" : "Dica", pedirDica, { disabled: !vez || JOGO.dica > 1 }), ajuda && ferramenta("analise", JOGO.analise ? "Esconder análise" : "Mostrar análise", ligarAnalise, { "aria-pressed": String(JOGO.analise) }), ajuda && !p.final && botaoDaAmeaca(),
      ferramenta("desistir", JOGO.sair ? "Confirmar" : p.modo === "treino" ? "Encerrar" : "Desistir", () => { if (JOGO.sair) acabarJogo({ brancas: p.brancas ? 0 : 1, como: "desistência" }); else { JOGO.sair = true; mostrarJogo(); } }, { classe: "ferramenta" + (JOGO.sair ? " confirma" : "") }));
  const faixaAntes = document.querySelector(".tela-jogo .lances"), ladoAntes = faixaAntes?.dataset.ver === `${k}/${ultimo}` ? faixaAntes.scrollLeft : null, rolagem = faixaAntes?.scrollTop, tela = document.getElementById("treino");
  manterFoco(tela, () => preencher("treino", voltarAosTreinos(), criar("div", { classe: "partida exercicio tela-jogo" + (p.fim ? "" : " ao-vivo") }, montarMesa(tabuleiro, faixa(JOGO.virado), faixa(!JOGO.virado), virar), criar("div", { classe: JOGO.pergunta || JOGO.erro ? "precisa" : "" },
    falaDoCavalo(JOGO.erro || fala || lance || (JOGO.pergunta ? JOGO.fala + " Quer voltar?" : JOGO.fala), "jogo-titulo", p.final ? acharFinal(p.final).nome : `Cavalo ${nomeRating(p.elo)}`),
    JOGO.erro && criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao", aoClicar: () => { JOGO.erro = ""; seguirJogo(); mostrarJogo(); } }, "Tentar de novo")),
    !p.fim && criar("p", { classe: "vez" }, corDaCasa(p.brancas), vendo ? ` Vendo o lance ${Math.ceil((k + r) / 2)}. O tabuleiro está parado.` : ` Você joga de ${p.brancas ? "brancas" : "pretas"}. ${JOGO.pre ? "Lance preparado. Toque no tabuleiro para cancelar." : JOGO.pensando ? "Pensando…" : vez ? "Sua vez." : ""}`),
    p.modo === "treino" && temTorneioAgora() && criar("p", { classe: "apoio", texto: "Tem torneio do clube acontecendo. A dica e a análise voltam quando ele acabar." }),
    criar("p", { classe: "recado-treino curto" }), teste ? quadroDoTeste(mostrarJogo) : rever && !p.final && p.lances.length > 1 && criar("p", { classe: "apoio dica-teste", texto: "Mexa uma peça para testar outro lance." }), JOGO.lendo > 0 && criar("p", {}, "Lendo a partida… ", criar("progress", { max: 100, value: JOGO.lendo })),
    notaVista && !teste && criar("div", { classe: "termometro" }, criar("div", { classe: "faixa-nivel", "aria-hidden": "true" }, criar("i", { style: `width:${chanceBrancas(notaVista)}%` })), criar("b", { texto: notaVista.mate !== null && semSaida(pos) ? "xeque-mate" : textoAvaliacao(notaVista) })),
    JOGO.analise && !p.fim && criar("ol", { classe: "linhas-motor" }, !vez ? criar("li", { classe: "apoio", texto: "A análise volta na sua vez." }) : JOGO.linhas ? JOGO.linhas.map(l => { const s = pos.brancas ? 1 : -1; return criar("li", {}, criar("b", { texto: textoAvaliacao({ valor: l.valor === null ? null : l.valor * s, mate: l.mate === null ? null : l.mate * s }) }), " ", comLances(linhaEmSan(fenDe(pos), l.linha.slice(0, 5)).join(" "))); }) : criar("li", { classe: "apoio", texto: "Calculando…" })),
    lida && graficoDaPartida({ chances: chancesDoJogo(), selos, atual: k + r, nomeDoLance: n => n > r ? emSan(JOGO.pos[n - r - 1], p.lances[n - r - 1]) : "Começo", aoIr: n => ir(n - r) }),
    p.fen === INICIAL && linhaDaAbertura(nomeDaAbertura(JOGO.pos, k)),
    p.lances.length > 0 && !JOGO.pergunta && criar("div", { classe: "ferramentas-jogo passos-jogo" }, ferramenta("antes", "Anterior", () => ir(k - 1), { disabled: k === 0 }), ferramenta("depois", "Próximo", () => ir(k + 1), { disabled: k === ultimo }), rever && podeAmeaca && !p.final && botaoAmeaca(vista, mostrarJogo), vendo && criar("button", { type: "button", classe: "botao destaque-botao", "data-foco": "voltar-ao-jogo", aoClicar: () => ir(ultimo) }, "Voltar ao jogo")),
    lida && botoesDestaque(selos, () => k + r, n => ir(n - r)),
    p.lances.length > 0 && lista,
    lida && criar("div", { classe: "resumo-selos aberto" }, resumoDaPartida({ nomes: p.brancas ? [eu, "Cavalo"] : ["Cavalo", eu], precisao: precisaoDe(chancesDoJogo(), selos.map((s, i) => i < r ? { id: "forcado", origem: "auto" } : s)), selos, atual: () => k + r, aoIr: n => ir(n - r) })),
    acoes, opcoesDaMesa()))));
  const l = document.querySelector(".tela-jogo .lances"), atual = l?.querySelector("[aria-current]"); if (l) { l.scrollTop = rolagem ?? 0; if (atual) { const y = atual.offsetTop; if (y < l.scrollTop || y > l.scrollTop + l.clientHeight - 40) l.scrollTop = y - l.clientHeight / 2; } }
  // No celular, a lista da partida em andamento é uma linha só: o lance atual fica à vista, e a pessoa pode arrastar.
  if (l) { l.dataset.ver = `${k}/${ultimo}`; if (l.scrollWidth > l.clientWidth) l.scrollLeft = ladoAntes ?? (atual ? atual.offsetLeft - l.clientWidth / 2 : 0); }
  // A tela foi refeita com a promoção aberta: a escolha continua.
  if (JOGO.promove && vez && JOGO.promove.n === p.lances.length) escolherPromocao(JOGO.promove.u, p.brancas, jogarMeu);
  baterRelogio(); if (typeof cuidarDaTela === "function") cuidarDaTela();
}
["mesa", "aberturas"].forEach(e => window.addEventListener(e, () => { if (naTelaDoJogo()) mostrarJogo(); }));
// As setas do teclado só mostram os lances. Nunca jogam.
const setaSolta = e => ["ArrowLeft", "ArrowRight"].includes(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey && !document.querySelector("dialog[open]") && !document.getElementById("aba-treinar").hidden && !e.target.closest?.("input, select, textarea") && (e.target === document.body || document.getElementById("treino").contains(e.target));
document.addEventListener("keydown", e => { if (!JOGO.p || JOGO.pergunta || !naTelaDoJogo() || !setaSolta(e)) return; e.preventDefault(); JOGO.resumo = false; verLance((JOGO.ver >= 0 ? JOGO.ver : JOGO.pos.length - 1) + (e.key === "ArrowRight" ? 1 : -1)); });

// ---------- 8. Finais essenciais ----------
// empate: nesse, o objetivo é não perder.
const FINAIS = [
  { id: "duas-torres", nome: "Duas torres", fen: "8/8/8/4k3/8/8/8/R3K2R w - - 0 1", fala: "Use as torres como uma escada: uma segura a fileira, a outra dá xeque." },
  { id: "dama", nome: "Rei e dama", fen: "4k3/8/8/8/8/8/8/3QK3 w - - 0 1", fala: "Encurte o espaço do meu rei e traga o seu. Cuidado para não me afogar." },
  { id: "torre", nome: "Rei e torre", fen: "4k3/8/8/8/8/8/8/R3K3 w - - 0 1", fala: "Corte o meu rei com a torre e chegue de frente com o seu rei." },
  { id: "peao", nome: "Rei e peão", fen: "4k3/8/4K3/4P3/8/8/8/8 w - - 0 1", fala: "O rei vai na frente do peão. Leve-o até a última casa e dê mate." },
  { id: "oposicao", nome: "Segurar o peão", fen: "4k3/8/8/4K3/4P3/8/8/8 b - - 0 1", empate: true, fala: "Agora você defende. Fique de frente para o meu rei e segure o empate." },
  { id: "lucena", nome: "Ponte com a torre", fen: "1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1", fala: "Posição de Lucena. Sua torre faz uma ponte para proteger o rei dos xeques." }
];
const acharFinal = id => FINAIS.find(f => f.id === id);
function abrirFinal(id) { const f = acharFinal(id); comecarJogo({ modo: "treino", elo: 3200, brancas: lerFen(f.fen).brancas, fen: f.fen, final: id }); }
function mostrarFinais() {
  sairDoJogo(); TREINO.ex = null; const feitos = lerProgresso().finais, aberta = jogoAberto();
  preencher("treino", voltarAosTreinos(), criar("h2", { id: "finais-titulo", tabindex: "-1", texto: "Finais essenciais" }), criar("p", { classe: "apoio", texto: "Jogue até o fim contra o Cavalo na força máxima. São os finais que mais aparecem." }),
    aberta?.modo === "valer" && criar("p", { classe: "nota-aprovacao", texto: "Termine a sua partida Pra valer antes de abrir um final." }), temTorneioAgora() && criar("p", { classe: "nota-aprovacao", texto: "Tem torneio do clube acontecendo. Os finais voltam quando ele acabar." }),
    criar("ul", { classe: "lista-finais" }, FINAIS.map(f => criar("li", {}, miniTabuleiro(f.fen), criar("div", {}, criar("h3", { texto: f.nome }), criar("p", { classe: feitos[f.id] ? "v" : "apoio", texto: feitos[f.id] ? "Você já conseguiu." : f.empate ? "Objetivo: empatar" : "Objetivo: ganhar" }), criar("button", { type: "button", classe: "botao contorno", disabled: aberta?.modo === "valer" || temTorneioAgora(), aoClicar: () => abrirFinal(f.id) }, feitos[f.id] ? "Repetir" : "Jogar"))))));
  document.getElementById("finais-titulo").focus({ preventScroll: true });
}
