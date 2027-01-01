/* ============================================================
   js/jogar.js  —  JOGAR CONTRA O CAVALO
   Atualizado em 01/01/2027 às 11:30
   Dois modos:
     Treino      volta lance, dá dica, mostra análise e aponta os erros
     Pra valer   sem ajuda; o resultado entra no placar deste aparelho
   Nada daqui conta no ranking do clube. Durante um torneio, a ajuda e a
   análise ficam desligadas.
   ============================================================ */

const RATINGS = [100, 400, 600, 900, 1200, 1600, 2000, 2400, 2800, 3200], CHAVE_JOGO = "orgcavalo-jogo";
const nomeRating = n => n >= 3200 ? "3200 (máximo)" : String(n);
// p: a partida guardada. pos: todas as posições dela. O resto é só da tela.
const JOGO = { p: null, pos: [], de: -1, ver: -1, fala: "", selo: "", pergunta: null, dica: 0, analise: false, linhas: null, pensando: false, erro: "", sair: false, lendo: 0 };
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
    JOGO.p = { ...p, notas: p.notas || [] }; JOGO.pos = posicoesDe(p); return JOGO.p;
  } catch { return null; }
}
const jogoAberto = () => { const p = retomarJogo(); return p && !p.fim ? p : null; };
const ratingSugerido = () => { const t = lerProgresso().testes.at(-1); return t ? RATINGS.reduce((a, b) => Math.abs(b - t.r) < Math.abs(a - t.r) ? b : a) : 0; };

// ---------- 2. Como a partida acaba ----------
function fimDoJogo(pos) {
  const p = pos.at(-1); if (semSaida(p)) return reiEmXeque(p.casas, p.brancas) ? { brancas: p.brancas ? 0 : 1, como: "mate" } : { brancas: 0.5, como: "afogamento" };
  const pecas = p.casas.filter(x => x && x.toUpperCase() !== "K"); if (!pecas.length || pecas.length === 1 && "NB".includes(pecas[0].toUpperCase())) return { brancas: 0.5, como: "falta de peças" };
  const chave = x => x.casas.map(c => c || ".").join("") + x.brancas + x.roque + (x.passagem >= 0 && x.casas.some((c, i) => c.toUpperCase() === "P" && lancesDa(x, i).includes(x.passagem)) ? x.passagem : ""); if (pos.filter(x => chave(x) === chave(p)).length >= 3) return { brancas: 0.5, como: "repetição" };
  let parados = 0; for (let i = pos.length - 1; i > 0; i--) { const antes = pos[i - 1], x = pos[i]; if (antes.casas[x.de].toUpperCase() === "P" || antes.casas[x.para]) break; parados++; }
  return parados >= 100 ? { brancas: 0.5, como: "50 lances sem captura" } : null;
}

// ---------- 3. Começar ----------
const ESCOLHA = { modo: "treino", elo: 0, cor: "sorteio" };
function escolherJogo() {
  pararMotor(); TREINO.ex = null; if (jogoAberto()) { mostrarJogo(); seguirJogo(); return; }
  const sugerido = ratingSugerido(); ESCOLHA.elo ||= JOGO.p?.elo || sugerido || 600; if (temTorneioAgora()) ESCOLHA.modo = "valer";
  const grupo = (nome, chave, itens, classe) => criar("fieldset", { classe: "opcao-jogo " + (classe || "") }, criar("legend", { texto: nome }), criar("div", {}, itens.map(([v, titulo, texto, apagado]) => { const r = criar("input", { type: "radio", name: "jogo-" + chave, value: v, checked: ESCOLHA[chave] === v, disabled: apagado }); r.addEventListener("change", () => { ESCOLHA[chave] = v; placar(); }); return criar("label", {}, r, criar("span", {}, criar("b", { texto: titulo }), texto && criar("small", { texto }))); })));
  const linha = criar("p", { classe: "apoio", role: "status" }), placar = () => { const x = lerProgresso().placar[ESCOLHA.elo]; linha.textContent = ESCOLHA.modo === "valer" && x ? `Pra valer contra ${nomeRating(ESCOLHA.elo)}: ${x[0]} ${x[0] === 1 ? "vitória" : "vitórias"}, ${x[1]} ${x[1] === 1 ? "empate" : "empates"}, ${x[2]} ${x[2] === 1 ? "derrota" : "derrotas"}.` : ""; };
  preencher("treino", voltarAosTreinos(), criar("div", { classe: "jogo-escolha" }, falaDoCavalo("Oi! Escolha a minha força e como quer jogar.", "", "jogo-titulo", "Jogar contra o Cavalo"),
    temTorneioAgora() && criar("p", { classe: "nota-aprovacao", texto: "Tem torneio do clube acontecendo. O modo Treino volta quando ele acabar." }),
    grupo("Modo", "modo", [["treino", "Treino", "Aponto os seus erros. Dá para voltar lance, pedir dica e ver a análise.", temTorneioAgora()], ["valer", "Pra valer", "Sem dica, sem voltar lance e sem análise. Entra no seu placar."]], "larga"),
    grupo("Rating do Cavalo", "elo", RATINGS.map(n => [n, n === 3200 ? "3200" : String(n), n === sugerido ? "o seu" : n === 3200 ? "máximo" : ""]), "ratings"),
    grupo("Você joga de", "cor", [["brancas", "Brancas"], ["pretas", "Pretas"], ["sorteio", "Sorteio"]]), linha,
    criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao", aoClicar: () => comecarJogo({ modo: ESCOLHA.modo, elo: ESCOLHA.elo, brancas: ESCOLHA.cor === "sorteio" ? Math.random() < 0.5 : ESCOLHA.cor === "brancas" }) }, "Começar")),
    criar("p", { classe: "apoio credito-motor" }, "O rating é aproximado e pode não bater com o do Chess.com. O computador é o ", criar("a", { href: "https://github.com/nmrugg/stockfish.js", target: "_blank", rel: "noopener noreferrer" }, "Stockfish 19"), ", de licença ", criar("a", { href: "stockfish/LICENSE-STOCKFISH.txt", target: "_blank" }, "GPL-3.0"), ", e joga dentro do seu aparelho.")));
  placar(); document.getElementById("jogo-titulo")?.focus({ preventScroll: true });
}
function comecarJogo({ modo, elo, brancas, fen = INICIAL, final = "" }) {
  pararMotor(); JOGO.p = { modo, elo, brancas, fen, final, lances: [], notas: [], fim: null }; JOGO.pos = posicoesDe(JOGO.p);
  Object.assign(JOGO, { de: -1, ver: -1, pergunta: null, dica: 0, analise: false, linhas: null, pensando: false, erro: "", sair: false, selo: "", lendo: 0, fala: final ? acharFinal(final).fala : modo === "valer" ? "Boa sorte." : "Vamos lá. Se você errar, eu aviso." });
  TREINO.ex = null; guardarJogo(); mostrarJogo(); document.getElementById("jogo-titulo")?.focus({ preventScroll: true }); seguirJogo();
}

// ---------- 4. Andamento ----------
const minhaVez = () => JOGO.pos.at(-1).brancas === JOGO.p.brancas;
// Avaliação de uma posição, do ponto de vista das brancas: { valor, mate, melhor }.
async function notaDe(k) {
  const p = JOGO.p, pos = JOGO.pos[k]; if (p.notas[k]) return p.notas[k];
  let n; if (semSaida(pos)) n = reiEmXeque(pos.casas, pos.brancas) ? { valor: null, mate: pos.brancas ? -1 : 1, melhor: "" } : { valor: 0, mate: null, melhor: "" };
  else { const [a] = await olharPosicao(fenDe(pos), 13, 1), s = pos.brancas ? 1 : -1; n = { valor: a.valor === null ? null : a.valor * s, mate: a.mate === null ? null : a.mate * s, melhor: a.uci }; }
  if (JOGO.p === p && JOGO.pos[k] === pos) p.notas[k] = n; return n;
}
const perdaEm = k => { const a = JOGO.p.notas[k - 1], b = JOGO.p.notas[k]; return a && b ? Math.max(0, perdaDoLance(a, b, JOGO.pos[k - 1].brancas ? 0 : 1)) : 0; };
const meuLance = k => k > 0 && JOGO.pos[k - 1].brancas === JOGO.p.brancas;
// Erro do motor aparece na tela. "parado" só quer dizer que a posição mudou.
const semDerrubar = f => f().catch(e => { if (e === PARADO) return; console.error(e); JOGO.pensando = false; JOGO.erro = e.message; if (naTelaDoJogo()) mostrarJogo(); });
const naTelaDoJogo = () => Boolean(document.querySelector(".tela-jogo"));

function seguirJogo() {
  JOGO.erro = ""; const p = JOGO.p, fim = p.fim || fimDoJogo(JOGO.pos); if (fim) { if (!p.fim) acabarJogo(fim); return; }
  if (JOGO.pergunta) return;
  if (minhaVez()) { if (podeAjudar()) semDerrubar(async () => { await notaDe(JOGO.pos.length - 1); if (JOGO.analise) await calcularLinhas(); }); return; }
  semDerrubar(async () => {
    JOGO.pensando = true; mostrarJogo(); const comeco = Date.now(), k = JOGO.pos.length - 1, u = await lanceDoComputador(p.fen, p.lances, fenDe(JOGO.pos[k]), p.elo);
    // Um instante de espera, para dar tempo de ver o próprio lance.
    await new Promise(ok => setTimeout(ok, Math.max(0, 650 - (Date.now() - comeco)))); if (JOGO.p !== p || JOGO.pos.length - 1 !== k || p.fim) return;
    JOGO.pensando = false; porLance(u); if (podeAjudar() && !p.final) { JOGO.fala = reiEmXeque(JOGO.pos.at(-1).casas, p.brancas) ? "Xeque. Sua vez." : "Sua vez."; JOGO.selo = ""; } mostrarJogo(); seguirJogo();
  });
}
function porLance(u) { JOGO.p.lances.push(u); JOGO.pos.push(jogarUci(JOGO.pos.at(-1), u)); Object.assign(JOGO, { de: -1, dica: 0, linhas: null, ver: -1, sair: false }); guardarJogo(); }
function jogarMeu(u) {
  porLance(u); const k = JOGO.pos.length - 1; if (!podeAjudar() || fimDoJogo(JOGO.pos)) { mostrarJogo(); seguirJogo(); return; }
  JOGO.pensando = true; JOGO.fala = "Deixa eu ver…"; JOGO.selo = ""; mostrarJogo();
  semDerrubar(async () => {
    const antes = await notaDe(k - 1); await notaDe(k); if (JOGO.pos.length - 1 !== k) return;
    const perda = perdaEm(k); JOGO.pensando = false; guardarJogo();
    if (perda >= 10) { JOGO.pergunta = { k }; JOGO.selo = seloDaPerda(perda); JOGO.fala = explicarErro(k); mostrarJogo(); document.getElementById("voltar-erro")?.focus({ preventScroll: true }); return; }
    JOGO.fala = k > 8 && antes.melhor === u ? "Boa. Era o melhor lance." : "Certo."; mostrarJogo(); seguirJogo();
  });
}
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
function voltarLance() {
  pararMotor(); const p = JOGO.p; let n = p.lances.length; do n--; while (n > 0 && JOGO.pos[n].brancas !== p.brancas); if (n < 0 || JOGO.pos[n].brancas !== p.brancas) return;
  p.lances.length = n; JOGO.pos.length = n + 1; p.notas.length = Math.min(p.notas.length, n + 1); Object.assign(JOGO, { pergunta: null, pensando: false, de: -1, dica: 0, linhas: null, selo: "", fala: "Voltei. Tente outro." }); guardarJogo(); mostrarJogo(); seguirJogo();
}
function pedirDica() {
  semDerrubar(async () => { const k = JOGO.pos.length - 1, n = await notaDe(k); if (JOGO.pos.length - 1 !== k || !n.melhor) return; JOGO.dica = Math.min(2, JOGO.dica + 1); const de = JOGO.pos[k].casas[casaDe(n.melhor.slice(0, 2))], x = emSan(JOGO.pos[k], n.melhor); JOGO.selo = ""; JOGO.fala = JOGO.dica === 1 ? `Olhe para ${SUA_PECA[de.toUpperCase()] || "o seu rei"}${/#/.test(x) ? ". Tem mate" : /\+/.test(x) ? ". Dá para dar xeque" : /x/.test(x) ? ". Dá para capturar" : ""}.` : `Eu jogaria ${x}.`; mostrarJogo(); });
}
async function calcularLinhas() { const k = JOGO.pos.length - 1, l = await olharPosicao(fenDe(JOGO.pos[k]), 13, 3); if (JOGO.pos.length - 1 !== k) return; JOGO.linhas = l.slice(0, 3); mostrarJogo(); }
function ligarAnalise() { JOGO.analise = !JOGO.analise; JOGO.linhas = null; mostrarJogo(); if (JOGO.analise && minhaVez() && !JOGO.pergunta) semDerrubar(calcularLinhas); }

// ---------- 5. Fim e revisão ----------
function acabarJogo(fim) {
  pararMotor(); const p = JOGO.p, meu = p.brancas ? fim.brancas : 1 - fim.brancas; p.fim = { ...fim, meu }; Object.assign(JOGO, { pensando: false, pergunta: null, analise: false, selo: "", ver: -1, de: -1, sair: false });
  const x = lerProgresso(); if (p.modo === "valer") { const l = x.placar[p.elo] ||= [0, 0, 0]; l[meu === 1 ? 0 : meu === 0 ? 2 : 1]++; }
  const f = p.final && acharFinal(p.final), passou = f && (meu === 1 || f.empate && meu === 0.5); if (passou) x.finais[p.final] = hojeTreino();
  if (!x.dias.includes(hojeTreino())) x.dias.push(hojeTreino()); gravarProgresso(x);
  const como = fim.como === "mate" ? "" : fim.como === "desistência" ? " Você desistiu." : ` Foi por ${fim.como}.`;
  JOGO.fala = f ? (passou ? "Isso! Esse final você já sabe." : f.empate ? "Não deu. Aqui o objetivo é empatar. Tente de novo." : "Não deu. Aqui dá para ganhar. Tente de novo.") : meu === 1 ? "Você ganhou! Parabéns." : meu === 0.5 ? "Empate. Boa partida." + como : fim.como === "desistência" ? "Você desistiu. Vamos ver onde complicou?" : "Dei mate. Boa partida, vamos ver os erros?";
  guardarJogo(); mostrarJogo(); document.getElementById("jogo-titulo")?.focus({ preventScroll: true });
}
// Avalia a partida toda e transforma os piores erros em exercícios.
function lerErros() {
  semDerrubar(async () => {
    const p = JOGO.p, total = JOGO.pos.length; JOGO.lendo = 1; mostrarJogo();
    for (let k = 0; k < total; k++) { await notaDe(k); if (JOGO.p !== p) return; JOGO.lendo = Math.max(1, Math.round(100 * (k + 1) / total)); const b = document.querySelector(".tela-jogo progress"); if (b) b.value = JOGO.lendo; }
    guardarJogo(); const meus = JOGO.pos.map((_, k) => k).filter(k => meuLance(k) && perdaEm(k) >= 10), piores = [...meus].sort((a, b) => perdaEm(b) - perdaEm(a)).slice(0, 3), novos = [];
    for (const k of piores) {
      const fen = fenDe(JOGO.pos[k - 1]), e = await criarExercicio(JOGO.pos[k - 1], 12); if (JOGO.p !== p) return;
      if (e && e.lances[0] !== p.lances[k - 1] && e.tambem !== p.lances[k - 1]) novos.push({ id: "eu-" + resumoDe(fen), fen, ...e, quem: EU.membro?.nome || "Você", jogado: emSan(JOGO.pos[k - 1], p.lances[k - 1]), origem: `Da sua partida contra o Cavalo ${nomeRating(p.elo)}, lance ${Math.ceil(k / 2)}` });
    }
    const x = lerProgresso(), ineditos = novos.filter(n => !x.proprios.some(y => y.id === n.id)); x.proprios = [...ineditos, ...x.proprios].slice(0, 60); ineditos.forEach(n => { x.revisar[n.id] = { passo: 0, em: somarDias(hojeTreino(), 1) }; }); gravarProgresso(x);
    JOGO.lendo = 0; p.lida = true; JOGO.selo = ""; JOGO.ver = meus[0] || -1; JOGO.fala = !meus.length ? "Nenhum erro grande. Jogou muito bem!" : `${meus.length === 1 ? "Achei 1 erro" : `Achei ${meus.length} erros`}.${ineditos.length ? ` ${ineditos.length === 1 ? "Um virou exercício" : `${ineditos.length} viraram exercícios`} em Meus erros.` : ""}`; guardarJogo(); mostrarJogo();
  });
}
const resumoDe = t => { let h = 5381; for (const c of t) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
function comentarLance(k) {
  if (!meuLance(k)) return ""; const perda = perdaEm(k), n = JOGO.p.notas[k - 1]; if (perda < 5) return ""; const melhor = n.melhor ? ` Melhor era ${emSan(JOGO.pos[k - 1], n.melhor)}.` : "";
  return (perda >= 10 ? explicarErro(k) : `${emSan(JOGO.pos[k - 1], JOGO.p.lances[k - 1])} foi um pouco impreciso.`) + melhor;
}

// ---------- 6. Tela ----------
const ICONES = { voltar: '<path d="M9 7 4 12l5 5M4.500 12H15a5 5 0 0 1 0 10h-3"/>', dica: '<path d="M9 18h6M10 21.500h4M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.100 1 1.900V15.500h5v-.2c0-.8.4-1.400 1-1.900A6 6 0 0 0 12 3z"/>', analise: '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>', desistir: '<path d="M5 21V4M5 4h12l-3 4 3 4H5"/>', antes: '<path d="M15 5l-7 7 7 7"/>', depois: '<path d="M9 5l7 7-7 7"/>' };
function icone(nome) { const m = document.createElement("template"); m.innerHTML = `<svg viewBox="0 0 24 24" class="icone" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nome]}</svg>`; return m.content.firstChild; }
const ferramenta = (nome, texto, aoClicar, mais = {}) => criar("button", { type: "button", classe: "ferramenta", aoClicar, ...mais }, icone(nome), criar("span", { texto }));
const voltarAosTreinos = () => criar("button", { type: "button", classe: "seguir", aoClicar: () => { pararMotor(); JOGO.pensando = false; mostrarTreino(); } }, "Voltar aos treinos");
// O treinador é o cavalo das peças do clube.
function falaDoCavalo(texto, selo = "", id = "", titulo = "", ...mais) {
  return criar("div", { classe: "treinador" }, criar("div", { classe: "retrato" }, desenharPeca("N"), selo && desenharSelo(selo)), criar("div", { classe: "balao" }, titulo && criar("h2", { id, tabindex: "-1", texto: titulo }), criar("p", { role: "status", texto }), mais));
}
function mostrarJogo() {
  const { p } = JOGO, ultimo = JOGO.pos.length - 1, k = JOGO.ver >= 0 ? JOGO.ver : ultimo, pos = JOGO.pos[k], ajuda = podeAjudar(), vez = !p.fim && minhaVez() && !JOGO.pergunta && !JOGO.pensando, lida = p.fim && p.lida && !temTorneioAgora(), lance = lida && JOGO.ver > 0 ? comentarLance(k) : "";
  const melhor = JOGO.dica && p.notas[ultimo]?.melhor || lida && meuLance(k) && perdaEm(k) >= 5 && p.notas[k - 1]?.melhor || "", notaVista = JOGO.analise || lida ? p.notas[k] : null;
  const tabuleiro = tabuleiroDeJogo({ pos, brancas: p.brancas, de: vez ? JOGO.de : -1, minhas: vez, dicaDe: melhor && (lida || JOGO.dica >= 1) ? casaDe(melhor.slice(0, 2)) : -1, dicaPara: melhor && (lida || JOGO.dica >= 2) ? casaDe(melhor.slice(2, 4)) : -1, aoTocar: i => {
    const atual = JOGO.pos.at(-1), peca = atual.casas[i];
    if (JOGO.de >= 0 && lancesDa(atual, JOGO.de).includes(i)) { const u = emCasa(JOGO.de) + emCasa(i); if (atual.casas[JOGO.de].toUpperCase() === "P" && (i < 8 || i > 55)) escolherPromocao(u, p.brancas, jogarMeu); else jogarMeu(u); return; }
    JOGO.de = peca && ehBranca(peca) === p.brancas && JOGO.de !== i ? i : -1; mostrarJogo(); document.querySelector(`.jogavel [data-casa="${i}"]`)?.focus({ preventScroll: true });
  } });
  const lista = criar("ol", { classe: "lances com-selos" }, p.lances.map((u, i) => { const brancas = JOGO.pos[i].brancas, n = Math.floor((i + (JOGO.pos[0].brancas ? 0 : 1)) / 2) + 1, s = lida && meuLance(i + 1) && perdaEm(i + 1) >= 5 && seloDaPerda(perdaEm(i + 1)); return criar("li", {}, criar("span", { classe: "numero", texto: brancas || !i ? n + (brancas ? "." : "…") : "" }), criar("button", { type: "button", "aria-current": i + 1 === k ? "true" : null, disabled: !p.fim, aoClicar: () => { JOGO.ver = i + 1; mostrarJogo(); } }, emSan(JOGO.pos[i], u), s && desenharSelo(s))); }));
  const acoes = p.fim ? criar("div", { classe: "acoes" },
      !lida && p.lances.length > 1 && !temTorneioAgora() && !JOGO.lendo && !p.final && criar("button", { type: "button", classe: "botao", aoClicar: lerErros }, "Ver os meus erros"),
      !JOGO.lendo && criar("button", { type: "button", classe: p.final && p.fim.meu !== 1 ? "botao" : "botao contorno", aoClicar: () => p.final ? abrirFinal(p.final) : comecarJogo({ modo: p.modo === "treino" && temTorneioAgora() ? "valer" : p.modo, elo: p.elo, brancas: p.fen === INICIAL ? !p.brancas : p.brancas, fen: p.fen }) }, p.final ? "Tentar de novo" : "Jogar de novo"),
      !JOGO.lendo && criar("button", { type: "button", classe: "seguir", aoClicar: () => p.final ? mostrarFinais() : escolherJogo() }, p.final ? "Outros finais" : "Mudar o rating"))
    : JOGO.pergunta ? criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao destaque-botao", id: "voltar-erro", aoClicar: voltarLance }, "Voltar o lance"), criar("button", { type: "button", classe: "botao contorno", aoClicar: () => { JOGO.pergunta = null; JOGO.selo = ""; JOGO.fala = "Então vamos."; mostrarJogo(); seguirJogo(); } }, "Seguir assim"))
    : criar("div", { classe: "ferramentas-jogo" }, ajuda && ferramenta("voltar", "Voltar lance", voltarLance, { disabled: !p.lances.some((_, i) => meuLance(i + 1)) }), ajuda && ferramenta("dica", JOGO.dica ? "Mostrar lance" : "Dica", pedirDica, { disabled: !vez || JOGO.dica > 1 }), ajuda && ferramenta("analise", JOGO.analise ? "Esconder análise" : "Mostrar análise", ligarAnalise, { "aria-pressed": String(JOGO.analise) }),
      ferramenta("desistir", JOGO.sair ? "Confirmar" : p.modo === "treino" ? "Encerrar" : "Desistir", () => { if (JOGO.sair) acabarJogo({ brancas: p.brancas ? 0 : 1, como: "desistência" }); else { JOGO.sair = true; mostrarJogo(); } }, { classe: "ferramenta" + (JOGO.sair ? " confirma" : "") }));
  const rolagem = document.querySelector(".tela-jogo .lances")?.scrollTop;
  preencher("treino", voltarAosTreinos(), criar("div", { classe: "partida exercicio tela-jogo" }, tabuleiro, criar("div", {},
    falaDoCavalo(JOGO.erro || lance || (JOGO.pergunta ? JOGO.fala + " Quer voltar?" : JOGO.fala), lance ? seloDaPerda(perdaEm(k)) : JOGO.selo, "jogo-titulo", p.final ? acharFinal(p.final).nome : `Cavalo ${nomeRating(p.elo)}`),
    JOGO.erro && criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao", aoClicar: () => { JOGO.erro = ""; seguirJogo(); mostrarJogo(); } }, "Tentar de novo")),
    !p.fim && criar("p", { classe: "vez" }, corDaCasa(p.brancas), ` Você joga de ${p.brancas ? "brancas" : "pretas"}. ${JOGO.pensando ? "Pensando…" : vez ? "Sua vez." : ""}`),
    p.modo === "treino" && temTorneioAgora() && criar("p", { classe: "apoio", texto: "Tem torneio do clube acontecendo. A dica e a análise voltam quando ele acabar." }),
    criar("p", { classe: "recado-treino curto" }), JOGO.lendo > 0 && criar("p", {}, "Lendo a partida… ", criar("progress", { max: 100, value: JOGO.lendo })),
    notaVista && criar("div", { classe: "termometro" }, criar("div", { classe: "faixa-nivel", "aria-hidden": "true" }, criar("i", { style: `width:${chanceBrancas(notaVista)}%` })), criar("b", { texto: textoAvaliacao(notaVista) })),
    JOGO.analise && !p.fim && criar("ol", { classe: "linhas-motor" }, !vez ? criar("li", { classe: "apoio", texto: "A análise volta na sua vez." }) : JOGO.linhas ? JOGO.linhas.map(l => { const s = pos.brancas ? 1 : -1; return criar("li", {}, criar("b", { texto: textoAvaliacao({ valor: l.valor === null ? null : l.valor * s, mate: l.mate === null ? null : l.mate * s }) }), " " + linhaEmSan(fenDe(pos), l.linha.slice(0, 5)).join(" ")); }) : criar("li", { classe: "apoio", texto: "Calculando…" })),
    acoes, p.fim && p.lances.length > 0 && criar("div", { classe: "ferramentas-jogo passos-jogo" }, ferramenta("antes", "Anterior", () => { JOGO.ver = Math.max(0, k - 1); mostrarJogo(); }, { disabled: k === 0 }), ferramenta("depois", "Próximo", () => { JOGO.ver = Math.min(ultimo, k + 1); mostrarJogo(); }, { disabled: k === ultimo })),
    p.lances.length > 0 && lista)));
  const l = document.querySelector(".tela-jogo .lances"), atual = l?.querySelector("[aria-current]"); if (l) { l.scrollTop = rolagem ?? 0; if (atual) { const y = atual.offsetTop; if (y < l.scrollTop || y > l.scrollTop + l.clientHeight - 40) l.scrollTop = y - l.clientHeight / 2; } }
}

// ---------- 7. Finais essenciais ----------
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
  pararMotor(); TREINO.ex = null; const feitos = lerProgresso().finais, aberta = jogoAberto();
  preencher("treino", voltarAosTreinos(), criar("h2", { id: "finais-titulo", tabindex: "-1", texto: "Finais essenciais" }), criar("p", { classe: "apoio", texto: "Jogue até o fim contra o Cavalo na força máxima. São os finais que mais aparecem." }),
    aberta?.modo === "valer" && criar("p", { classe: "nota-aprovacao", texto: "Termine a sua partida Pra valer antes de abrir um final." }), temTorneioAgora() && criar("p", { classe: "nota-aprovacao", texto: "Tem torneio do clube acontecendo. Os finais voltam quando ele acabar." }),
    criar("ul", { classe: "lista-finais" }, FINAIS.map(f => criar("li", {}, miniTabuleiro(f.fen), criar("div", {}, criar("h3", { texto: f.nome }), criar("p", { classe: feitos[f.id] ? "v" : "apoio", texto: feitos[f.id] ? "Você já conseguiu." : f.empate ? "Objetivo: empatar" : "Objetivo: ganhar" }), criar("button", { type: "button", classe: "botao contorno", disabled: aberta?.modo === "valer" || temTorneioAgora(), aoClicar: () => abrirFinal(f.id) }, feitos[f.id] ? "Repetir" : "Jogar"))))));
  document.getElementById("finais-titulo").focus({ preventScroll: true });
}
