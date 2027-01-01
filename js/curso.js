/* ============================================================
   js/curso.js  —  ESCOLA O.C. (página estudo.html)
   Atualizado em 01/01/2027 às 17:40
   As lições ficam em dados/curso/, uma lista por módulo, e só são
   baixadas quando alguém abre o módulo.
   Endereços: estudo.html#licao/garfo, #modulo/taticas, #revisao,
   #aberturas e #prova/taticas.
   Ler é livre. O progresso fica guardado para quem entra com o ID-OC.
   ============================================================ */

// ---------- 1. Dados e progresso ----------
const LICOES = CURSO.modulos.flatMap(m => m.licoes.map(l => ({ ...l, m: m.id }))), acharLicao = id => LICOES.find(l => l.id === id), acharModulo = id => CURSO.modulos.find(m => m.id === id);
const PEDIDOS_CURSO = {};
function carregarCurso(arquivo) {
  return PEDIDOS_CURSO[arquivo] ||= new Promise((ok, falhou) => {
    const s = criar("script", { src: `dados/curso/${arquivo}.js` }); s.addEventListener("load", ok);
    s.addEventListener("error", () => { delete PEDIDOS_CURSO[arquivo]; s.remove(); falhou(new Error("Não consegui abrir a lição. Confira a internet e tente de novo.")); }); document.head.append(s);
  });
}
const lerLicao = async id => { const l = acharLicao(id); await carregarCurso(l.m); return CURSO.licoes[l.m].find(x => x.id === id); };
// l: lições feitas. x: exercícios certos. r: o que volta para revisão. p: provas. u: última lição aberta.
const CHAVE_CURSO = "orgcavalo-curso", CURSO_VAZIO = () => ({ l: {}, x: {}, r: {}, p: {}, u: "" });
let progressoSolto = CURSO_VAZIO();   // de quem não entrou: vale até fechar a página
function lerCurso() {
  if (!EU.membro) return progressoSolto;
  try { const x = JSON.parse(localStorage.getItem(CHAVE_CURSO)), o = k => x?.[k] && typeof x[k] === "object" ? x[k] : {}; return { l: o("l"), x: o("x"), r: o("r"), p: o("p"), u: acharLicao(x?.u) ? x.u : "" }; } catch { return CURSO_VAZIO(); }
}
function mudarCurso(f) { const x = lerCurso(); f(x); if (!EU.membro) progressoSolto = x; else try { localStorage.setItem(CHAVE_CURSO, JSON.stringify(x)); } catch { /* sem armazenamento */ } return x; }
// Errou: volta amanhã, depois em 3, 7 e 21 dias. Acertou todas: sai da lista.
function agendar(chave, dados, limpo) {
  mudarCurso(x => { const antes = x.r[chave]; if (!limpo) x.r[chave] = { ...dados, passo: 0, em: somarDias(hojeTreino(), ESPERAS[0]) }; else if (antes) { if (antes.passo + 1 >= ESPERAS.length) delete x.r[chave]; else x.r[chave] = { ...antes, passo: antes.passo + 1, em: somarDias(hojeTreino(), ESPERAS[antes.passo + 1]) }; } });
}
const paraRever = () => Object.entries(lerCurso().r).filter(([, v]) => v.em <= hojeTreino() && acharLicao(v.l));
const feitasDo = m => { const x = lerCurso(); return m.licoes.filter(l => x.l[l.id]).length; };
// O rating do teste ou a força do treino dizem por onde começar.
function nivelDoAluno() { const t = lerProgresso(), r = t.testes.at(-1)?.r || (t.tentados > 9 ? t.forca : 0); return r ? { r, n: r < 1000 ? 1 : r < 1500 ? 2 : 3 } : null; }
function proximaLicao() {
  const x = lerCurso(), livres = LICOES.filter(l => !x.l[l.id]), a = nivelDoAluno(); if (!livres.length) return null;
  const aberta = acharLicao(x.u); if (aberta && !x.l[x.u]) return aberta; return a && livres.find(l => l.n >= a.n) || livres[0];
}

// ---------- 2. Peças da página ----------
const CASA = { atual: "", partida: null, teclas: null, vez: 0 };
const pagina = (...x) => { document.getElementById("curso").replaceChildren(...x.flat(4).filter(Boolean)); };
const botaoCurso = (rotulo, f, classe = "botao", mais = {}) => criar("button", { type: "button", classe, aoClicar: f, ...mais }, rotulo);
const irPara = h => { location.hash = h; };
const corDaCasa = c => criar("span", { classe: "cor-peca " + (c ? "brancas" : "pretas"), "aria-hidden": "true" });
const NIVEL_CURSO = ["", "Iniciante", "Intermediário", "Avançado"];
const barraDe = (feito, total) => criar("span", { classe: "barra-curso", role: "img", "aria-label": `${feito} de ${total}` }, criar("i", { style: `width:${total ? feito / total * 100 : 0}%` }));
const semEntrar = () => !EU.membro && criar("p", { classe: "apoio aviso-curso" }, "Você pode estudar tudo sem conta. Para guardar o progresso e as revisões, ", botaoCurso("entre com o seu ID-OC", () => abrirArea(), "seguir"), ".");

function telaInicial() {
  const x = lerCurso(), total = LICOES.length, feitas = LICOES.filter(l => x.l[l.id]).length, prox = proximaLicao(), rever = paraRever().length, a = nivelDoAluno();
  document.title = "Escola O.C. — Organização Cavalo";
  pagina(criar("div", { classe: "cabeca" }, criar("h1", { texto: "Escola O.C." }), criar("p", { texto: `${total} lições de xadrez, do primeiro princípio ao final de torres. Cada uma tem tabuleiro, prática e modo apresentação.` })),
    criar("div", { classe: "comeco-curso" },
      criar("div", {}, criar("h2", { texto: feitas ? "Continue" : "Comece aqui" }), prox ? [criar("p", { classe: "proxima" }, criar("strong", { texto: prox.t }), criar("span", { classe: "apoio", texto: `${acharModulo(prox.m).t}, ${NIVEL_CURSO[prox.n].toLowerCase()}` })), criar("p", { texto: prox.ideia })] : criar("p", { texto: "Você terminou todas as lições. Agora é manter a revisão em dia." }),
        criar("div", { classe: "acoes" }, prox && botaoCurso(x.u === prox.id ? "Continuar a lição" : "Abrir a lição", () => irPara("licao/" + prox.id)), rever > 0 && botaoCurso(`Revisar ${rever}`, () => irPara("revisao"), "botao contorno"), criar("a", { classe: "seguir", href: "#aberturas" }, "Biblioteca de aberturas"))),
      criar("dl", { classe: "numeros-curso" }, [["Lições feitas", `${feitas} de ${total}`], ["Exercícios certos", String(Object.keys(x.x).length)], ["Para revisar hoje", String(rever)], ...(a ? [["Seu nível estimado", String(a.r)]] : [])].map(([r, v]) => criar("div", {}, criar("dt", { texto: r }), criar("dd", { texto: v }))))),
    semEntrar(),
    criar("ol", { classe: "modulos" }, CURSO.modulos.map(m => { const f = feitasDo(m), p = x.p[m.id];
      return criar("li", {}, criar("a", { href: "#modulo/" + m.id }, criar("h2", { texto: m.t }), criar("p", { classe: "apoio", texto: m.d }), criar("span", { classe: "pe-modulo" }, barraDe(f, m.licoes.length), criar("span", { texto: p?.ok ? "Prova feita ✓" : `${f} de ${m.licoes.length}` })))); })));
}
function telaModulo(id) {
  const m = acharModulo(id), x = lerCurso(); if (!m) { irPara(""); return; } document.title = `${m.t} — Escola O.C.`; const p = x.p[id];
  pagina(voltarPara("", "Todos os módulos"), criar("div", { classe: "cabeca curta" }, criar("h1", { texto: m.t }), criar("p", { texto: m.d })),
    criar("ol", { classe: "lista-licoes" }, m.licoes.map(l => criar("li", {}, criar("a", { href: "#licao/" + l.id }, criar("span", { classe: "feita" + (x.l[l.id] ? " sim" : ""), "aria-hidden": "true" }, x.l[l.id] ? "✓" : ""), criar("span", {}, criar("strong", { texto: l.t }), criar("span", { classe: "apoio", texto: l.ideia })), criar("span", { classe: "nivel", texto: NIVEL_CURSO[l.n] }), x.l[l.id] && criar("span", { classe: "oculto", texto: "feita" }))))),
    criar("div", { classe: "prova-modulo" }, criar("h2", { texto: "Prova do módulo" }), criar("p", { texto: p ? `${p.ok ? "Você passou" : "Você ainda não passou"}: ${p.c} de ${p.t}, em ${p.em.split("-").reverse().join("/")}.` : "Dez questões sorteadas das lições. Com 8 certas, sai o certificado do clube." }), criar("div", { classe: "acoes" }, botaoCurso(p ? "Fazer de novo" : "Fazer a prova", () => irPara("prova/" + id), p?.ok ? "botao contorno" : "botao"), p?.ok && EU.membro && botaoCurso("Baixar certificado", () => baixarDiploma(m, p), "seguir"))));
}
// O lance atual fica à vista na lista, sem mexer na página.
const mostrarAtual = lugar => { const b = lugar.querySelector(".lances [aria-current]"), l = b?.closest(".lances"); if (l) l.scrollTop = b.offsetTop - l.clientHeight / 2; };
const voltarPara = (h, rotulo) => criar("a", { classe: "seguir voltar-curso", href: h ? "#" + h : "#inicio" }, "‹ " + rotulo);

// ---------- 3. Uma parte no tabuleiro ----------
// Monta todas as posições de uma parte: [{ pos, san, n, c, s }]. A primeira é a de partida.
function posicoesDaParte(p) {
  let pos = lerFen(p.fen || INICIAL); const l = [{ pos, san: "", c: p.i || "", s: p.s || [], n: 0 }];
  for (const x of p.m) { const san = emSan(pos, x.u); pos = jogarUci(pos, x.u); l.push({ pos, san, c: x.c || "", s: x.s || [], n: x.n || 0 }); } return l;
}
const numeroDoLance = (p, k) => { const [, vez, , , , n] = (p.fen || INICIAL).split(" "), meio = (Number(n) - 1) * 2 + (vez === "b" ? 1 : 0) + k - 1; return { n: Math.floor(meio / 2) + 1, brancas: meio % 2 === 0 }; };
const SINAL_TEXTO = ["", "!", "?", "!!", "??", "!?", "?!"], SINAL_SELO = ["", "excelente", "erro", "brilhante", "capivarada", "", "imprecisao"];
function tabuleiroParado(x, brancas) {
  const t = tabuleiroDeJogo({ pos: x.pos, brancas, minhas: false, selos: SINAL_SELO[x.n] && x.pos.para >= 0 ? { [x.pos.para]: SINAL_SELO[x.n] } : {}, setas: x.s.filter(s => s.length === 4), aoTocar() {} });
  x.s.filter(s => s.length === 2).forEach(s => t.querySelector(`[data-casa="${casaDe(s)}"]`)?.classList.add("realce")); t.classList.remove("fim"); return t;
}
function listaDeLances(p, l, atual, aoIr) {
  const linhas = []; l.slice(1).forEach((x, i) => { const { n, brancas } = numeroDoLance(p, i + 1); if (brancas || !i) linhas.push([n, ...(brancas ? [] : [null])]); linhas.at(-1).push(i + 1); });
  return criar("ol", { classe: "lances lances-curso" }, linhas.flatMap(([n, a, b]) => [a, b].map((k, i) => criar("li", {}, !i && criar("span", { classe: "numero", texto: n + "." }), k ? criar("button", { type: "button", "aria-current": k === atual && "true", aoClicar: () => aoIr(k) }, escreverLance(l[k].san), SINAL_TEXTO[l[k].n] && criar("b", { classe: "sinal s" + l[k].n, texto: SINAL_TEXTO[l[k].n] })) : criar("span", { texto: i ? "" : "…" })))));
}
function mostrarParte(lugar, licao, i, seguir) {
  const p = licao.partes[i], l = posicoesDaParte(p); let k = 0, virado = false;
  const ir = (n, som = true) => { if (n < 0) return; if (n >= l.length) return; const frente = n === k + 1; k = n; if (som && frente) tocarLance(l[k].san); desenhar(); };
  // O texto fica na tela até o próximo comentário, para ninguém perder a explicação.
  const textoEm = n => { for (let j = n; j >= 0; j--) if (l[j].c) return { c: l[j].c, j }; return { c: "", j: 0 }; };
  function desenhar() {
    const x = l[k], t = textoEm(k), { n, brancas } = numeroDoLance(p, k), fim = k === l.length - 1;
    lugar.replaceChildren(criar("div", { classe: "partida exercicio aula" }, criar("div", {}, criar("div", { classe: "mesa" }, tabuleiroParado(x, (p.v === "b") !== virado)),
      criar("div", { classe: "controles" }, botaoCurso("«", () => ir(0), "", { "aria-label": "Início", disabled: !k }), botaoCurso("‹", () => ir(k - 1), "", { "aria-label": "Lance anterior", disabled: !k }), botaoCurso("›", () => ir(k + 1), "", { "aria-label": "Próximo lance", disabled: fim }), botaoCurso("»", () => ir(l.length - 1), "", { "aria-label": "Fim", disabled: fim }), criar("p", {}, k ? [`${n}${brancas ? "." : "..."} `, ...[escreverLance(x.san)].flat()] : "Posição inicial"), botaoCurso("Virar", () => { virado = !virado; desenhar(); }, "virar"))),
      criar("div", {}, criar("h2", { tabindex: "-1" }, comLances(p.t)), criar("div", { classe: "explica", "aria-live": "polite" }, t.c ? criar("p", { classe: t.j === k ? "" : "apoio" }, comLances(t.c)) : criar("p", { classe: "apoio", texto: "Avance os lances com as setas do teclado ou com os botões." })),
        fim && p.p && criar("dl", { classe: "planos" }, p.p.map(([quem, plano]) => criar("div", {}, criar("dt", { texto: quem }), criar("dd", {}, comLances(plano))))),
        l.length > 1 && listaDeLances(p, l, k, ir),
        criar("div", { classe: "acoes" }, fim ? botaoCurso("Continuar", seguir, "botao", { id: "curso-seguir" }) : botaoCurso("Próximo lance", () => ir(k + 1), "botao", { id: "curso-seguir" }), !fim && botaoCurso("Pular esta parte", seguir, "seguir")), opcoesDaMesa()))); mostrarAtual(lugar);
  }
  CASA.teclas = { ArrowRight: () => ir(k + 1), ArrowLeft: () => ir(k - 1), Home: () => ir(0), End: () => ir(l.length - 1) }; CASA.desenhar = desenhar; desenhar();
}

// ---------- 4. Tabuleiro que se joga: linha de memória, exercício e partida ----------
// Um só motor de toque para as três coisas. tentar(uci) diz o que fazer com o lance.
function mesaViva({ lugar, brancas, lado, tentar, estado }) {
  let de = -1;
  const mover = (a, b) => { const { pos } = estado(); if (!lancesDa(pos, a).includes(b)) return; const uci = emCasa(a) + emCasa(b); de = -1; if (pos.casas[a].toUpperCase() === "P" && (b < 8 || b > 55)) escolherPromocao(uci, pos.brancas, tentar); else tentar(uci); };
  function desenhar() {
    const e = estado(); if (esperarArrasto(desenhar)) return;
    const t = tabuleiroDeJogo({ pos: e.pos, brancas, de, minhas: !e.parado, dicaDe: e.dicaDe ?? -1, dicaPara: e.dicaPara ?? -1, selos: e.selos || {}, aoTocar: i => { const p = e.pos.casas[i]; if (de >= 0 && lancesDa(e.pos, de).includes(i)) { mover(de, i); return; } de = p && ehBranca(p) === brancas && de !== i ? i : -1; desenhar(); lugar.querySelector(`[data-casa="${i}"]`)?.focus({ preventScroll: true }); }, aoSoltar: mover });
    lugar.replaceChildren(criar("div", { classe: "partida exercicio aula" }, criar("div", {}, criar("div", { classe: "mesa" }, e.cima, t, e.baixo)), criar("div", {}, ...lado().flat(3).filter(Boolean)))); mostrarAtual(lugar);
  }
  CASA.teclas = null; CASA.desenhar = desenhar; return desenhar;
}
const recadoDe = (texto, tipo = "") => criar("p", { classe: "recado-treino " + tipo, role: "status" }, comLances(texto));
const vezDe = (brancas, texto) => criar("p", { classe: "vez" }, corDaCasa(brancas), ` ${brancas ? "Brancas" : "Pretas"} jogam. ${texto}`);

function treinarLinha(lugar, licao, i, seguir) {
  const p = licao.partes[i], l = posicoesDaParte(p), eu = p.d === "b", chave = `linha:${licao.id}:${i}`, vez = ++CASA.vez; let k = 0, erros = 0, aqui = 0, recado = "", tipo = "", fim = false;
  const meu = n => numeroDoLance(p, n).brancas === eu;
  const desenhar = mesaViva({ lugar, brancas: eu, estado: () => ({ pos: l[k].pos, parado: fim || k + 1 >= l.length || !meu(k + 1), ...(aqui > 1 && !fim ? { dicaDe: casaDe(p.m[k].u.slice(0, 2)), dicaPara: aqui > 2 ? casaDe(p.m[k].u.slice(2, 4)) : -1 } : {}) }), tentar,
    lado: () => [criar("h2", { tabindex: "-1" }, comLances("De memória: " + p.t)), !fim && vezDe(eu, "Repita a linha que você acabou de ver."), recadoDe(recado, tipo), l[k].c && criar("p", { classe: "apoio" }, comLances(l[k].c)), k > 0 && listaDeLances(p, l.slice(0, k + 1), k, () => {}),
      criar("div", { classe: "acoes" }, fim ? [botaoCurso("Continuar", seguir, "botao", { id: "curso-seguir" }), botaoCurso("Repetir", () => treinarLinha(lugar, licao, i, seguir), "botao contorno")] : [botaoCurso("Dica", () => { aqui = Math.max(2, aqui + 1); erros++; recado = ""; desenhar(); }, "botao contorno"), botaoCurso("Pular", seguir, "seguir")])] });
  function avancar() { k++; aqui = 0; tocarLance(l[k].san); if (k === l.length - 1) { fim = true; recado = erros ? `Linha completa, com ${erros === 1 ? "1 ajuda" : erros + " ajudas"}. Ela volta na revisão.` : "Linha completa, sem nenhum erro."; tipo = erros ? "" : "bom"; agendar(chave, { l: licao.id, i }, !erros); } desenhar(); if (!fim && !meu(k + 1)) setTimeout(() => { if (vez === CASA.vez && !fim) avancar(); }, 550); }
  function tentar(u) { if (u === p.m[k].u) { recado = "Certo."; tipo = "bom"; avancar(); return; } erros++; aqui++; recado = `${emSan(l[k].pos, u)} pode até servir, mas não é o lance desta linha.`; tipo = "ruim"; desenhar(); }
  desenhar(); if (!meu(1)) setTimeout(() => { if (vez === CASA.vez) avancar(); }, 600);
}

// Exercícios, um depois do outro. prova: uma tentativa só.
function fazerExercicio(lugar, e, { titulo, conta, prova, aoFim }) {
  const lances = Array.isArray(e.l) ? e.l : e.l.split(" "), eu = lerFen(e.fen).brancas, vez = ++CASA.vez; let pos = lerFen(e.fen), k = 0, outra = Boolean(e.linha), errou = false, dica = 0, fim = false, recado = "", tipo = "";
  const san = linhaEmSan(e.fen, lances), mate = /#$/.test(san.at(-1));
  const desenhar = mesaViva({ lugar, brancas: eu, estado: () => ({ pos, parado: fim || pos.brancas !== eu, ...(!fim && dica ? { dicaDe: casaDe(lances[k].slice(0, 2)), dicaPara: dica > 1 ? casaDe(lances[k].slice(2, 4)) : -1 } : {}) }), tentar,
    lado: () => [criar("h2", { tabindex: "-1", texto: titulo }), conta && criar("p", { classe: "apoio", texto: conta }), vezDe(eu, e.pede || (mate ? `Mate em ${(lances.length + 1) / 2}.` : "Ache o melhor lance.")), e.origem && criar("p", { classe: "apoio", texto: e.origem }), recadoDe(recado, tipo), fim && criar("p", {}, criar("b", { texto: "Solução: " }), comLances(san.join(", "))),
      criar("div", { classe: "acoes" }, fim ? botaoCurso("Próximo", () => aoFim(!errou), "botao", { id: "curso-seguir" }) : prova ? botaoCurso("Não sei", () => { errou = true; acabar(); }, "botao contorno") : [dica < 2 && botaoCurso(dica ? "Mostrar a casa" : "Dica", () => { dica++; errou = true; desenhar(); }, "botao contorno"), botaoCurso("Ver a solução", () => { errou = true; acabar(); }, "seguir")]), opcoesDaMesa()] });
  function acabar() { fim = true; if (k < lances.length) for (; k < lances.length; k++) pos = jogarUci(pos, lances[k]); recado = errou ? prova ? "Não foi desta vez." : "Veja a solução. Este exercício volta na revisão." : "Isso!"; tipo = errou ? prova ? "ruim" : "" : "bom"; desenhar(); document.getElementById("curso-seguir")?.focus({ preventScroll: true }); }
  function tentar(u) {
    const d = jogarUci(pos, u), vale = u === lances[k] || ehMate(d);
    if (!vale && prova && outra) { outra = false; recado = `${emSan(pos, u)} pode até servir, mas não é o lance da lição. Você tem mais uma tentativa.`; desenhar(); return; }
    if (!vale) { errou = true; if (prova) { acabar(); return; } recado = `${emSan(pos, u)} não é o melhor. Tente de novo.`; tipo = "ruim"; desenhar(); return; }
    tocarLance(emSan(pos, u)); pos = d; k++; dica = 0; if (ehMate(d)) k = lances.length; if (k >= lances.length) { acabar(); return; }
    recado = "Certo. Continue."; tipo = "bom"; desenhar(); setTimeout(() => { if (vez !== CASA.vez || fim) return; tocarLance(emSan(pos, lances[k])); pos = jogarUci(pos, lances[k]); k++; desenhar(); }, 500);
  }
  desenhar();
}
// Partidas do clube com o mesmo tema entram no fim da série, com o nome de quem jogou.
const TEMA_DO_CLUBE = { garfo: "garfo", "valor-trocas": "peca", presa: "peca", promocao: "promocao", corredor: "mate", beijo: "mate", "mate-tres": "mate", "presente-grego": "sacrificio", atracao: "sacrificio", combinar: "tatica", calculo: "tatica", quadrado: "final" };
const doClube = id => DADOS_ESCOLA.exercicios.filter(x => x.tema === TEMA_DO_CLUBE[id] && !(DADOS_ESCOLA.ocultos || []).includes(x.id)).slice(0, 3).map(x => ({ id: x.id, fen: x.fen, l: x.lances, origem: `Aconteceu no clube. ${x.origem || ""}`.trim() }));
function serieDeExercicios(lugar, licao, seguir) {
  const l = [...(licao.ex || []), ...doClube(licao.id)]; let i = 0, certos = 0;
  const um = () => { if (i >= l.length) { lugar.replaceChildren(criar("div", { classe: "fim-serie" }, criar("h2", { texto: `${certos} de ${l.length} de primeira` }), criar("p", { classe: "apoio", texto: certos === l.length ? "Sem dica e sem erro." : "Os que você errou voltam na revisão, amanhã." }), criar("div", { classe: "acoes" }, botaoCurso("Continuar", seguir, "botao", { id: "curso-seguir" }), botaoCurso("Repetir a série", () => serieDeExercicios(lugar, licao, seguir), "botao contorno")))); CASA.teclas = null; CASA.desenhar = null; return; }
    const e = l[i]; fazerExercicio(lugar, e, { titulo: "Exercícios", conta: `${i + 1} de ${l.length}, do mais fácil ao mais difícil`, aoFim: limpo => { if (limpo) { certos++; mudarCurso(x => { x.x[e.id] = 1; }); } agendar("ex:" + e.id, { l: licao.id }, limpo); i++; um(); } }); };
  um();
}

// ---------- 5. Perguntas ----------
// As opções trocam de lugar. A mesma ordem vale até a pessoa responder.
function embaralhadas(n) { const o = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
function fazerPergunta(lugar, q, { titulo, conta, aoFim }) {
  const ordem = embaralhadas(q.r.length); let escolha = -1; CASA.teclas = null; CASA.desenhar = null; ++CASA.vez;
  const desenhar = () => lugar.replaceChildren(criar("div", { classe: "pergunta" }, criar("p", { classe: "apoio", texto: `${titulo}${conta ? ". " + conta : ""}` }), criar("h2", { tabindex: "-1" }, comLances(q.q)),
    criar("ul", {}, ordem.map(i => criar("li", {}, criar("button", { type: "button", classe: escolha < 0 ? "" : i === q.c ? "certa" : i === escolha ? "errada" : "", disabled: escolha >= 0, aoClicar: () => { escolha = i; desenhar(); document.getElementById("curso-seguir")?.focus({ preventScroll: true }); } }, criar("span", {}, comLances(q.r[i])), escolha >= 0 && (i === q.c || i === escolha) && criar("b", { texto: i === q.c ? "Certa" : "Sua resposta" }))))),
    escolha >= 0 && criar("div", { role: "status" }, criar("p", { classe: "recado-treino " + (escolha === q.c ? "bom" : "ruim"), texto: escolha === q.c ? "Isso mesmo." : "Não é essa." }), criar("p", {}, comLances(q.e)), criar("div", { classe: "acoes" }, botaoCurso("Continuar", () => aoFim(escolha === q.c), "botao", { id: "curso-seguir" })))));
  desenhar();
}
function serieDePerguntas(lugar, licao, seguir) { let i = 0; const uma = () => { if (i >= licao.quiz.length) { seguir(); return; } fazerPergunta(lugar, licao.quiz[i], { titulo: "Para pensar", conta: `${i + 1} de ${licao.quiz.length}`, aoFim: () => { i++; uma(); } }); }; uma(); }

// ---------- 6. Jogar a posição contra o Cavalo ----------
const soRei = (casas, brancas) => !casas.some(p => p && ehBranca(p) === brancas && p.toUpperCase() !== "K"), chaveDa = p => p.casas.map(c => c || ".").join("") + p.brancas + p.roque;
function semForca(casas) { const l = casas.filter(p => p && p.toUpperCase() !== "K"); return !l.length || l.length === 1 && /[bn]/i.test(l[0]); }
function jogarPosicao(lugar, licao, i, seguir) {
  const g = licao.jogar[i], eu = g.v === "b", h = [lerFen(g.fen)], uci = [], vez = ++CASA.vez, sozinho = soRei(h[0].casas, !eu) && h[0].casas.some(p => p && ehBranca(p) === eu && /[qr]/i.test(p)); let fim = "", ok = false, pensando = false, falha = "";
  const pos = () => h.at(-1), meus = () => Math.ceil(uci.length / 2);
  function julgar() {
    const p = pos(), acaba = (t, bom) => { fim = t; ok = bom; };
    if (ehMate(p)) acaba(p.brancas === eu ? "Você levou mate." : "Xeque-mate. Você conseguiu!", p.brancas !== eu);
    else if (semSaida(p)) acaba("Afogado: empate.", g.meta === "empatar"); else if (semForca(p.casas)) acaba("Não há peças para dar mate: empate.", g.meta === "empatar");
    else if (h.filter(x => chaveDa(x) === chaveDa(p)).length >= 3) acaba("A posição se repetiu três vezes: empate.", g.meta === "empatar");
    else if (g.meta === "empatar" && meus() >= 30) acaba("Você segurou 30 lances. Posição defendida!", true); else if (g.meta === "vencer" && meus() >= 70) acaba("Passaram 70 lances sem decidir. Tente um caminho mais curto.", false);
    else if (g.meta === "vencer" && !sozinho && soRei(p.casas, !eu) && p.casas.some(x => x && ehBranca(x) === eu && /q/i.test(x)) && p.brancas !== eu && !p.casas.some((x, c) => x && ehBranca(x) === eu && /q/i.test(x) && atacada(p.casas, c, !eu))) acaba("O peão virou dama e o rei dele está sozinho. Posição ganha!", true);
    if (fim && ok) mudarCurso(x => { x.x[`jogo-${licao.id}-${i}`] = 1; });
  }
  const aplicar = u => { tocarLance(emSan(pos(), u)); h.push(jogarUci(pos(), u)); uci.push(u); julgar(); };
  async function cavalo() {
    if (fim || pos().brancas === eu) return; pensando = true; falha = ""; desenhar(); const n = uci.length;
    try { const [u] = await Promise.all([lanceDoComputador(g.fen, uci, fenDe(pos()), g.elo), new Promise(r => setTimeout(r, 450))]); if (vez !== CASA.vez || uci.length !== n) return; pensando = false; aplicar(u); } catch (e) { if (e === PARADO || vez !== CASA.vez) return; pensando = false; falha = e.message; } desenhar();
  }
  const tentar = u => { aplicar(u); desenhar(); cavalo(); };
  const desenhar = mesaViva({ lugar, brancas: eu, estado: () => ({ pos: pos(), parado: Boolean(fim) || pensando || pos().brancas !== eu }), tentar,
    lado: () => [criar("h2", { tabindex: "-1", texto: g.t }), criar("p", {}, corDaCasa(eu), ` Você joga de ${eu ? "brancas" : "pretas"}. Objetivo: ${g.meta}. O Cavalo joga com rating ${g.elo}.`), recadoDe(falha || fim || (pensando ? "O Cavalo está pensando…" : reiEmXeque(pos().casas, pos().brancas) ? "Xeque." : ""), falha || fim && !ok ? "ruim" : fim ? "bom" : ""), uci.length > 0 && criar("p", { classe: "apoio", texto: `${meus()} ${meus() === 1 ? "lance" : "lances"}` }),
      criar("div", { classe: "acoes" }, falha && botaoCurso("Tentar de novo", cavalo), fim && ok && botaoCurso("Continuar", seguir, "botao", { id: "curso-seguir" }), (fim && !ok || uci.length > 1) && botaoCurso("Recomeçar", () => { pararMotor(); jogarPosicao(lugar, licao, i, seguir); }, fim && !ok ? "botao" : "botao contorno"), !fim && !pensando && uci.length > 1 && botaoCurso("Voltar um lance", () => { const n = pos().brancas === eu ? 2 : 1; h.splice(-n); uci.splice(-n); desenhar(); }, "botao contorno"), !(fim && ok) && botaoCurso("Pular", () => { pararMotor(); seguir(); }, "seguir")), opcoesDaMesa()] });
  desenhar(); cavalo();
}

// ---------- 7. A lição inteira ----------
function passosDa(l) {
  const x = l.partes.flatMap((p, i) => [{ r: p.t, f: (a, s) => mostrarParte(a, l, i, s) }, ...(p.d ? [{ r: "De memória", f: (a, s) => treinarLinha(a, l, i, s) }] : [])]);
  if (l.quiz) x.push({ r: "Perguntas", f: (a, s) => serieDePerguntas(a, l, s) }); if (l.ex || doClube(l.id).length) x.push({ r: "Exercícios", f: (a, s) => serieDeExercicios(a, l, s) });
  (l.jogar || []).forEach((g, i) => x.push({ r: "Contra o Cavalo", f: (a, s) => jogarPosicao(a, l, i, s) })); x.push({ r: "Para lembrar", f: a => fimDaLicao(a, l) }); return x;
}
async function telaLicao(id) {
  const info = acharLicao(id); if (!info) { irPara(""); return; } const m = acharModulo(info.m), endereco = location.hash; document.title = `${info.t} — Escola O.C.`;
  pagina(voltarPara("modulo/" + m.id, m.t), criar("p", { classe: "vazio", texto: "Abrindo a lição…" })); let l;
  try { l = await lerLicao(id); } catch (e) { pagina(voltarPara("modulo/" + m.id, m.t), criar("p", { classe: "vazio", role: "alert", texto: e.message }), botaoCurso("Tentar de novo", () => telaLicao(id))); return; }
  if (location.hash !== endereco) return; mudarCurso(x => { x.u = id; });
  const passos = passosDa(l), lugar = criar("div", { classe: "lugar-aula" }), trilho = criar("ol", { classe: "trilho", "aria-label": "Partes da lição" }); let atual = 0;
  const ir = n => { pararMotor(); ++CASA.vez; atual = n; CASA.teclas = null; trilho.replaceChildren(...passos.map((p, i) => criar("li", {}, criar("button", { type: "button", classe: i < n ? "passou" : "", "aria-current": i === n && "step", aoClicar: () => ir(i) }, criar("span", {}, comLances(p.r)))))); passos[n].f(lugar, () => ir(Math.min(passos.length - 1, n + 1))); trilho.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" }); const y = trilho.getBoundingClientRect().top + scrollY - 76; if (n && Math.abs(scrollY - y) > 40) scrollTo(0, y); };
  pagina(criar("div", { classe: "topo-licao" }, voltarPara("modulo/" + m.id, m.t), botaoCurso("Apresentar", () => apresentar(l), "botao contorno")), criar("h1", { classe: "titulo-licao", texto: l.t }), criar("p", { classe: "ideia", texto: l.ideia }), trilho, lugar); ir(0);
}
function fimDaLicao(lugar, l) {
  mudarCurso(x => { x.l[l.id] = hojeTreino(); if (x.u === l.id) x.u = ""; }); const i = LICOES.findIndex(x => x.id === l.id), prox = LICOES[i + 1]; CASA.desenhar = null;
  lugar.replaceChildren(criar("div", { classe: "fim-licao" }, criar("h2", { texto: "Para lembrar na próxima partida" }), criar("ul", { classe: "lembretes" }, l.lembre.map(t => criar("li", {}, comLances(t)))), criar("div", { classe: "acoes" }, prox && botaoCurso(`Próxima: ${prox.t}`, () => irPara("licao/" + prox.id), "botao", { id: "curso-seguir" }), botaoCurso("Ver o módulo", () => irPara("modulo/" + acharLicao(l.id).m), "botao contorno")), semEntrar()));
}

// ---------- 8. Revisão e prova ----------
async function telaRevisao() {
  document.title = "Revisão — Escola O.C."; const lugar = criar("div", {}), fila = paraRever(), endereco = location.hash; let i = 0; pagina(voltarPara("", "Escola O.C."), criar("h1", { classe: "titulo-licao", texto: "Revisão" }), lugar);
  const um = async () => {
    if (location.hash !== endereco) return; if (i >= fila.length) { CASA.desenhar = null; lugar.replaceChildren(criar("p", { texto: fila.length ? "Revisão do dia feita. O que você acertou volta mais tarde; o que errou, amanhã." : "Nada para revisar hoje. O que você errar nas lições aparece aqui." }), criar("div", { classe: "acoes" }, botaoCurso("Voltar à escola", () => irPara(""))), semEntrar() || ""); return; }
    const [chave, v] = fila[i++], [tipo, a, b] = chave.split(":"); let l; try { l = await lerLicao(v.l); } catch (e) { lugar.replaceChildren(criar("p", { role: "alert", texto: e.message })); return; }
    if (tipo === "linha" && l.partes[b]?.d) { treinarLinha(lugar, l, Number(b), um); return; }
    const e = (l.ex || []).find(x => x.id === a) || doClube(l.id).find(x => x.id === a); if (!e) { mudarCurso(x => { delete x.r[chave]; }); um(); return; }
    fazerExercicio(lugar, e, { titulo: `Revisão: ${l.t}`, conta: `${i} de ${fila.length}`, aoFim: limpo => { if (limpo) mudarCurso(x => { x.x[a] = 1; }); agendar(chave, { l: l.id }, limpo); um(); } });
  }; um();
}
// Módulo de abertura pede o lance da linha; o de partidas-modelo, o golpe que foi jogado.
function lancesDasLinhas(licoes) {
  return licoes.flatMap(l => l.partes.flatMap((p, i) => {
    const pos = posicoesDaParte(p), serve = p.m.map((x, k) => k).filter(k => p.d ? k > 2 && numeroDoLance(p, k + 1).brancas === (p.d === "b") : l.ex ? false : acharLicao(l.id).m === "modelo" && (p.m[k].n === 1 || p.m[k].n === 3));
    return embaralhadas(serve.length).slice(0, p.d ? 2 : 9).map(j => serve[j]).map(k => ({ id: `${l.id}-${i}-${k}`, fen: fenDe(pos[k].pos), l: p.m[k].u, pede: p.d ? `Jogue o lance da linha. Lição: ${l.t}, ${p.t}.` : `O golpe da partida. Lição: ${l.t}.`, linha: 1 }));
  }));
}
const TAMANHO_PROVA = 10, PASSA_COM = 8;
async function telaProva(id) {
  const m = acharModulo(id), endereco = location.hash; if (!m) { irPara(""); return; } document.title = `Prova: ${m.t} — Escola O.C.`; const lugar = criar("div", {}, criar("p", { classe: "vazio", texto: "Preparando a prova…" })); pagina(voltarPara("modulo/" + id, m.t), criar("h1", { classe: "titulo-licao", texto: "Prova: " + m.t }), lugar);
  try { await carregarCurso(id); } catch (e) { lugar.replaceChildren(criar("p", { role: "alert", texto: e.message })); return; } if (location.hash !== endereco) return;
  const sorteio = l => embaralhadas(l.length).map(i => l[i]), comuns = CURSO.licoes[id].flatMap(l => l.ex || []), ex = sorteio(comuns.length >= TAMANHO_PROVA ? comuns : [...comuns, ...lancesDasLinhas(CURSO.licoes[id])]), qs = sorteio(CURSO.licoes[id].flatMap(l => l.quiz || [])), nEx = Math.min(ex.length, Math.max(5, TAMANHO_PROVA - qs.length)), q = sorteio([...ex.slice(0, nEx).map(e => ({ e })), ...qs.slice(0, TAMANHO_PROVA - nEx).map(p => ({ p }))]); let i = 0, certas = 0; const minimo = Math.ceil(q.length * PASSA_COM / TAMANHO_PROVA);
  const uma = () => {
    if (i >= q.length) { const r = { c: certas, t: q.length, em: hojeTreino(), ok: certas >= minimo }; CASA.desenhar = null; mudarCurso(x => { if (!x.p[id]?.ok || r.ok) x.p[id] = r; });
      lugar.replaceChildren(criar("div", { classe: "fim-licao" }, criar("h2", { texto: r.ok ? `Você passou: ${certas} de ${q.length}` : `${certas} de ${q.length}. Faltou pouco ou muito, agora você sabe o quê.` }), criar("p", { texto: r.ok ? EU.membro ? "O certificado já pode ser baixado." : "Membros do clube baixam o certificado com o nome." : `Para passar são ${minimo}. As questões mudam a cada tentativa.` }), criar("div", { classe: "acoes" }, r.ok && EU.membro && botaoCurso("Baixar certificado", () => baixarDiploma(m, r)), !r.ok && botaoCurso("Tentar de novo", () => telaProva(id)), botaoCurso("Ver o módulo", () => irPara("modulo/" + id), "botao contorno")), semEntrar())); return; }
    const x = q[i++], conta = `Questão ${i} de ${q.length}`, aoFim = ok => { if (ok) certas++; uma(); }; if (x.e) fazerExercicio(lugar, x.e, { titulo: x.e.linha ? "Qual é o lance?" : "Ache o melhor lance", conta: conta + (x.e.linha ? ". São duas tentativas." : ". Vale o primeiro lance."), prova: true, aoFim }); else fazerPergunta(lugar, x.p, { titulo: conta, aoFim });
  }; uma();
}
async function baixarDiploma(m, p) {
  const L = 1600, A = 1130, tela = criar("canvas", { width: L, height: A }), c = tela.getContext("2d"), tinta = TINTAS.claro; await Promise.all([document.fonts.load("800 60px Archivo"), document.fonts.load("400 30px Archivo")]).catch(() => {});
  c.fillStyle = "#fff"; c.fillRect(0, 0, L, A); c.strokeStyle = "#000"; c.lineWidth = 6; c.strokeRect(40, 40, L - 80, A - 80); const marca = await lerFigura("img/logo/cavalo.svg"); if (marca) { c.save(); c.filter = "invert(1)"; c.drawImage(marca, L / 2 - 75, 100, 150, 150); c.restore(); }
  c.textAlign = "center"; c.fillStyle = "#000"; const linha = (t, y, n, peso, larga, cor = "#000") => { c.fillStyle = cor; escreverCabendo(c, t, L / 2, y, L - 280, n, peso, larga, .5); };
  linha("Certificado", 360, 84, 800, true); linha("A Organização Cavalo certifica que", 450, 32, 400, false, tinta.apoio); linha(EU.membro.nome, 560, 76, 800, true); c.fillStyle = "#f2c230"; c.fillRect(L / 2 - 180, 596, 360, 8); linha("concluiu o módulo", 680, 32, 400, false, tinta.apoio); linha(m.t, 760, 56, 700, true); linha(`da Escola O.C., com ${p.c} acertos em ${p.t} na prova final.`, 830, 32, 400, false, tinta.apoio); linha(`${EU.membro.id_publico}, ${p.em.split("-").reverse().join("/")}`, 930, 28, 600, false); linha(rodapeDoClube(), 1020, 26, 400, false, tinta.apoio);
  tela.toBlob(b => { const url = URL.createObjectURL(b), a = criar("a", { href: url, download: `certificado-${m.id}.png` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); });
}

// ---------- 9. Biblioteca de aberturas ----------
async function telaAberturas() {
  document.title = "Aberturas — Escola O.C."; const lista = criar("ul", { classe: "achados-abertura" }), quadro = criar("div", {}), busca = criar("input", { type: "search", id: "busca-abertura", placeholder: "Siciliana, e4 c5, B20…", autocomplete: "off" }), aviso = criar("p", { classe: "apoio", role: "status", texto: "Abrindo a lista…" }), endereco = location.hash;
  pagina(voltarPara("", "Escola O.C."), criar("h1", { classe: "titulo-licao", texto: "Biblioteca de aberturas" }), criar("p", { classe: "ideia", texto: "Procure por nome, código ou lances. As principais têm lição completa em Aberturas de brancas e Defesas de pretas." }), criar("div", { classe: "biblioteca" }, criar("div", {}, criar("label", { classe: "oculto", for: "busca-abertura", texto: "Buscar abertura" }), busca, aviso, lista), quadro));
  try { await carregarCurso("biblioteca"); } catch (e) { aviso.textContent = e.message; return; } if (location.hash !== endereco) return;
  const todas = CURSO.biblioteca.trim().split("\n").map(x => { const [eco, nome, lances] = x.split("|"); return { eco, nome, lances, chave: simplificar(nome), jogo: lances.toLowerCase() }; }); let escolhida = null;
  const abrir = a => {
    escolhida = a; let pos = posicaoInicialDoCurso(), k; const sans = a.lances.split(" "), pp = montarPartida(a.lances), p = { m: [], v: /^(Defesa|Siciliana|Índia)/.test(a.nome) ? "p" : "b" };
    pp.slice(1).forEach(x => { const u = emCasa(x.de) + emCasa(x.para) + (/=([QRBN])/.exec(x.lance)?.[1].toLowerCase() || ""); p.m.push({ u }); }); const l = posicoesDaParte(p); k = l.length - 1;
    const ir = n => { if (n < 0 || n >= l.length) return; k = n; desenhar(); }, desenhar = () => quadro.replaceChildren(criar("h2", { texto: a.nome }), criar("p", { classe: "apoio", texto: `Código ${a.eco}` }), criar("div", { classe: "mesa" }, tabuleiroParado(l[k], p.v === "b")), criar("div", { classe: "controles" }, botaoCurso("‹", () => ir(k - 1), "", { "aria-label": "Lance anterior", disabled: !k }), botaoCurso("›", () => ir(k + 1), "", { "aria-label": "Próximo lance", disabled: k === l.length - 1 }), botaoCurso("Virar", () => { p.v = p.v === "b" ? "p" : "b"; desenhar(); }, "virar")), listaDeLances(p, l, k, ir)); CASA.teclas = { ArrowRight: () => ir(k + 1), ArrowLeft: () => ir(k - 1) }; CASA.desenhar = desenhar; desenhar(); mostrar(false);
  };
  const mostrar = (mudou = true) => { const t = busca.value.trim(), s = simplificar(t), lances = t.toLowerCase().replace(/\d+\.\s*/g, ""), eco = /^[a-e]\d{0,2}$/i.test(t); const r = !t ? todas.filter(a => !a.nome.includes(":")) : todas.filter(a => a.chave.includes(s) || a.jogo.startsWith(lances) || eco && a.eco.startsWith(t.toUpperCase())).sort((a, b) => a.lances.length - b.lances.length);   // a mais curta é a família
    aviso.textContent = t ? `${r.length} ${r.length === 1 ? "abertura" : "aberturas"}${r.length > 300 ? ". Estas são as 300 mais curtas" : ""}` : `${todas.length} aberturas e variantes. Estas são as famílias principais.`; lista.replaceChildren(...r.slice(0, 300).map(a => criar("li", {}, criar("button", { type: "button", "aria-current": a === escolhida && "true", aoClicar: () => abrir(a) }, criar("strong", { texto: a.nome }), criar("span", { classe: "apoio" }, comLances(a.lances)))))); if (mudou) lista.scrollTop = 0; };
  busca.addEventListener("input", () => mostrar()); mostrar(); abrir(todas.find(a => a.nome === "Abertura Italiana") || todas[0]);
}
const posicaoInicialDoCurso = () => lerFen(INICIAL);

// ---------- 10. Modo apresentação ----------
// Cada lance é um passo. Espaço e setas avançam. N mostra as notas, F a tela cheia, B escurece.
function slidesDa(l) {
  const s = [{ tipo: "capa", t: l.t, x: l.ideia }];
  for (const p of l.partes) { const q = posicoesDaParte(p); let c = ""; q.forEach((x, k) => { if (x.c) c = x.c; s.push({ tipo: "mesa", p, x, k, c, novo: Boolean(x.c), ultimo: k === q.length - 1 }); }); if (p.p) s.push({ tipo: "planos", p, x: q.at(-1) }); }
  (l.quiz || []).forEach(q => { s.push({ tipo: "pergunta", q }); s.push({ tipo: "pergunta", q, resposta: true }); }); (l.ex || []).slice(0, 4).forEach((e, i, t) => { s.push({ tipo: "exercicio", e, i, t: t.length }); s.push({ tipo: "exercicio", e, i, t: t.length, resposta: true }); }); s.push({ tipo: "fim", l: l.lembre }); return s;
}
function apresentar(l) {
  const s = slidesDa(l), d = criar("dialog", { classe: "apresentacao", "aria-label": "Apresentação: " + l.t }); let i = 0, notas = false, escuro = false;
  const mesaDe = (x, v) => criar("div", { classe: "mesa-slide" }, tabuleiroParado(x, v === "b"));
  function corpo(z) {
    if (z.tipo === "capa") return criar("div", { classe: "slide capa" }, criar("img", { src: "img/logo/cavalo.svg", alt: "" }), criar("h1", { texto: z.t }), criar("p", { texto: z.x }));
    if (z.tipo === "mesa") { const { n, brancas } = numeroDoLance(z.p, z.k); return criar("div", { classe: "slide com-mesa" }, mesaDe(z.x, z.p.v), criar("div", {}, criar("h2", {}, comLances(z.p.t)), z.k > 0 && criar("p", { classe: "lance-slide" }, `${n}${brancas ? "." : "..."} `, escreverLance(z.x.san), SINAL_TEXTO[z.x.n]), z.c && criar("p", { classe: "fala" + (z.novo ? "" : " velha") }, comLances(z.c)))); }
    if (z.tipo === "planos") return criar("div", { classe: "slide com-mesa" }, mesaDe(z.x, z.p.v), criar("div", {}, criar("h2", { texto: "Planos" }), criar("dl", { classe: "planos" }, z.p.p.map(([q, t]) => criar("div", {}, criar("dt", { texto: q }), criar("dd", {}, comLances(t)))))));
    if (z.tipo === "pergunta") return criar("div", { classe: "slide" }, criar("h2", {}, comLances(z.q.q)), criar("ul", { classe: "opcoes-slide" }, ordemFixa(z.q).map(k => criar("li", { classe: z.resposta ? k === z.q.c ? "certa" : "fraca" : "" }, comLances(z.q.r[k])))), z.resposta && criar("p", { classe: "fala" }, comLances(z.q.e)));
    if (z.tipo === "exercicio") { const pos = lerFen(z.e.fen), lances = z.e.l.split(" "), san = linhaEmSan(z.e.fen, lances), x = { pos: { ...pos, de: -1, para: -1 }, s: z.resposta ? [lances[0]] : [], n: 0 }; return criar("div", { classe: "slide com-mesa" }, mesaDe(x, pos.brancas ? "b" : "p"), criar("div", {}, criar("h2", { texto: `Exercício ${z.i + 1} de ${z.t}` }), criar("p", { classe: "fala" }, `${pos.brancas ? "Brancas" : "Pretas"} jogam. ${/#$/.test(san.at(-1)) ? `Mate em ${(san.length + 1) / 2}.` : "Qual é o melhor lance?"}`), z.resposta && criar("p", { classe: "lance-slide" }, comLances(san.join(", "))))); }
    return criar("div", { classe: "slide" }, criar("h2", { texto: "Para lembrar" }), criar("ul", { classe: "lembretes" }, z.l.map(t => criar("li", {}, comLances(t)))));
  }
  const ir = n => { const a = i; i = Math.max(0, Math.min(s.length - 1, n)); if (i === a + 1 && s[i].tipo === "mesa" && s[i].k) tocarLance(s[i].x.san); desenhar(); };
  // Pula para o começo da próxima parte.
  const pular = passo => { let n = i + passo; while (n > 0 && n < s.length - 1 && !(s[n].tipo !== "mesa" || s[n].k === 0)) n += passo; ir(n); };
  function desenhar() {
    d.replaceChildren(escuro ? criar("div", { classe: "slide" }) : corpo(s[i]), criar("div", { classe: "barra-slide" }, botaoCurso("‹", () => ir(i - 1), "", { "aria-label": "Voltar", disabled: !i }), botaoCurso("›", () => ir(i + 1), "", { "aria-label": "Avançar", disabled: i === s.length - 1 }), botaoCurso("Próxima parte", () => pular(1), "texto"), criar("span", { texto: `${i + 1} de ${s.length}` }), l.notas && botaoCurso("Notas", () => { notas = !notas; desenhar(); }, "texto", { "aria-pressed": String(notas) }), document.fullscreenEnabled && botaoCurso("Tela cheia", cheia, "texto"), botaoCurso("Sair", () => d.close(), "texto")), notas && l.notas ? criar("div", { classe: "notas-slide" }, l.notas.map(t => criar("p", {}, comLances(t)))) : "");
  }
  const cheia = () => document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen?.().catch(() => {});
  d.addEventListener("keydown", e => { const f = { ArrowRight: () => ir(i + 1), PageDown: () => ir(i + 1), " ": () => ir(i + 1), ArrowLeft: () => ir(i - 1), PageUp: () => ir(i - 1), ArrowDown: () => pular(1), ArrowUp: () => pular(-1), Home: () => ir(0), End: () => ir(s.length - 1), n: () => { notas = !notas; desenhar(); }, f: cheia, b: () => { escuro = !escuro; desenhar(); } }[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!f || e.key === " " && e.target.closest("button")) return; e.preventDefault(); e.stopPropagation(); f(); d.focus(); });
  d.addEventListener("close", () => { if (document.fullscreenElement) document.exitFullscreen(); d.remove(); }); d.tabIndex = -1; document.body.append(d); desenhar(); d.showModal(); d.focus();
}
// Na tela grande, a certa não pode estar sempre no mesmo lugar, nem mudar entre a pergunta e a resposta.
const ordemFixa = q => { const k = [...q.q].reduce((a, c) => a + c.charCodeAt(0), 0) % q.r.length; return q.r.map((_, i) => (i + k) % q.r.length); };

// ---------- 11. Entrar, endereços e teclado ----------
// Nesta página não há torneios nem mural: só o nome de quem entrou.
function depoisDeEntrar() {
  const b = document.getElementById("botao-entrar"); b.replaceChildren(...(EU.membro ? [fotoMembro(EU.membro, "minima"), criar("span", { texto: EU.membro.nome.split(" ")[0] })] : [criar("span", {}, "Entrar", criar("span", { classe: "so-largo", texto: " com ID-OC" }))]));
  b.setAttribute("aria-label", EU.membro ? `Área de ${EU.membro.nome}` : "Entrar com ID-OC"); b.classList.toggle("dentro", Boolean(EU.membro)); aplicarTabuleiro(); document.documentElement.classList.toggle("membro-dentro", Boolean(EU.membro));
  if (!/^#(licao|prova|revisao)/.test(location.hash)) abrirEndereco(); else CASA.desenhar?.();
}
function abrirArea() {
  const j = document.getElementById("area-membro"); if (EU.membro) { location.href = "./"; return; }
  j.replaceChildren(botaoCurso("×", () => j.close(), "fechar", { "aria-label": "Fechar" }), ...telaDeEntrar(j, () => {})); j.querySelector('a[href="#inscricao"]')?.setAttribute("href", "./#inscricao"); if (!j.open) j.showModal();
}
const TELAS_CURSO = { licao: telaLicao, modulo: telaModulo, prova: telaProva, revisao: telaRevisao, aberturas: telaAberturas };
function abrirEndereco() { const [t, id] = decodeURIComponent(location.hash.slice(1)).split("/"); pararMotor(); ++CASA.vez; CASA.teclas = CASA.desenhar = null; (TELAS_CURSO[t] || telaInicial)(id); scrollTo(0, 0); }
window.addEventListener("hashchange", abrirEndereco);
window.addEventListener("mesa", () => CASA.desenhar?.());
document.addEventListener("keydown", e => { if (e.ctrlKey || e.altKey || e.metaKey || document.querySelector("dialog[open]") || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const f = CASA.teclas?.[e.key]; if (f) { e.preventDefault(); f(); } });
document.getElementById("botao-entrar").addEventListener("click", () => abrirArea());
document.getElementById("area-membro").addEventListener("click", e => { if (e.target.id === "area-membro") e.target.close(); });
document.querySelector(".botao-tema").addEventListener("click", alternarTema); aplicarTema(document.documentElement.dataset.tema);
abrirEndereco(); lembrarDeMim();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
