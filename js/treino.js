/* ============================================================
   js/treino.js  —  ESCOLA DO CLUBE
   Atualizado em 01/01/2027 às 07:33
   Exercícios em um tabuleiro que joga. Vêm de dois lugares:
     dados/escola.js       erros das partidas do clube, já conferidos
     dados/exercicios.js   exercícios prontos, por tema e nível
   O progresso fica só neste aparelho. O que a pessoa erra volta para
   revisão em 1, 3, 7 e 21 dias.
   ============================================================ */

const DADOS_ESCOLA = typeof ESCOLA !== "undefined" ? ESCOLA : { semana: { id: "", texto: "" }, exercicios: [] };
const TEMAS = { mate: "Dar mate", peca: "Peça de graça", garfo: "Ataque duplo", sacrificio: "Sacrifício", promocao: "Promoção", final: "Finais", tatica: "Tática" };
const NIVEL_TREINO = ["", "Iniciante", "Intermediário", "Avançado"];
const DICA_TEMA = { mate: "Há um mate. Comece pelos lances que dão xeque.", peca: "Uma peça do adversário está sem defesa.", garfo: "Um lance ataca duas coisas ao mesmo tempo.", sacrificio: "Entregar material agora rende mais depois.", promocao: "Um peão está perto de virar dama.", final: "Poucas peças: conte os lances antes de jogar.", tatica: "Procure xeques, capturas e ameaças, nesta ordem." };
const EXERCICIOS = (typeof PRONTOS !== "undefined" ? PRONTOS : "").trim().split("\n").filter(Boolean).map(l => { const [id, fen, lances, tema, nivel] = l.split("|"); return { id, fen, lances: lances.split(" "), tema, nivel: Number(nivel) }; });
const acharExercicio = id => DADOS_ESCOLA.exercicios.find(x => x.id === id) || EXERCICIOS.find(x => x.id === id);

// ---------- 1. Regras: posição, lances possíveis e notação ----------
function lerFen(fen) {
  const [linhas, vez, roque = "-", passagem = "-"] = fen.split(" ");
  return { casas: [...linhas.replace(/\//g, "").replace(/\d/g, n => " ".repeat(n))].map(c => c.trim()), brancas: vez === "w", roque, passagem: passagem === "-" ? -1 : casaDe(passagem) };
}
const emCasa = i => "abcdefgh"[i % 8] + (8 - Math.floor(i / 8));
function jogarUci(pos, uci) {
  const de = casaDe(uci.slice(0, 2)), para = casaDe(uci.slice(2, 4)), casas = [...pos.casas], p = casas[de], tipo = p.toUpperCase();
  if (tipo === "P" && para === pos.passagem) casas[para + (pos.brancas ? 8 : -8)] = "";
  if (tipo === "K" && Math.abs(para - de) === 2) { const torre = para > de ? de + 3 : de - 4; casas[(de + para) / 2] = casas[torre]; casas[torre] = ""; }
  casas[para] = uci[4] ? (pos.brancas ? uci[4].toUpperCase() : uci[4]) : p; casas[de] = "";
  let roque = pos.roque; const perde = { 60: "KQ", 63: "K", 56: "Q", 4: "kq", 7: "k", 0: "q" };
  for (const c of [de, para]) for (const l of perde[c] || "") roque = roque.replace(l, "");
  return { casas, brancas: !pos.brancas, roque: roque || "-", passagem: tipo === "P" && Math.abs(para - de) === 16 ? (de + para) / 2 : -1, de, para };
}
const atacada = (casas, i, porBrancas) => casas.some((p, k) => p && ehBranca(p) === porBrancas && (p.toUpperCase() === "P" ? Math.abs(k % 8 - i % 8) === 1 && Math.floor(i / 8) - Math.floor(k / 8) === (porBrancas ? -1 : 1) : alcanca(casas[i] ? casas.map((x, n) => n === i ? "" : x) : casas, k, i, -1)));
function lancesDa(pos, de) {
  const p = pos.casas[de]; if (!p || ehBranca(p) !== pos.brancas) return [];
  const l = [...Array(64).keys()].filter(para => alcanca(pos.casas, de, para, pos.passagem) && !reiEmXeque(jogarUci(pos, emCasa(de) + emCasa(para)).casas, pos.brancas));
  if (p.toUpperCase() === "K" && de === (pos.brancas ? 60 : 4)) for (const [lado, passo, torre] of [["k", 1, 3], ["q", -1, -4]]) {
    if (!pos.roque.includes(pos.brancas ? lado.toUpperCase() : lado) || pos.casas[de + torre]?.toUpperCase() !== "R") continue;
    const vazias = passo > 0 ? [1, 2] : [-1, -2, -3]; if (vazias.every(v => !pos.casas[de + v]) && [0, passo, 2 * passo].every(v => !atacada(pos.casas, de + v, !pos.brancas))) l.push(de + 2 * passo);
  }
  return l;
}
const semSaida = pos => pos.casas.every((p, i) => !p || ehBranca(p) !== pos.brancas || !lancesDa(pos, i).length);
const ehMate = pos => reiEmXeque(pos.casas, pos.brancas) && semSaida(pos);
function emSan(pos, uci) {
  const de = casaDe(uci.slice(0, 2)), para = casaDe(uci.slice(2, 4)), p = pos.casas[de], tipo = p.toUpperCase(), depois = jogarUci(pos, uci); let s;
  if (tipo === "K" && Math.abs(para - de) === 2) s = para > de ? "O-O" : "O-O-O";
  else {
    const captura = pos.casas[para] || tipo === "P" && de % 8 !== para % 8, outros = tipo === "P" ? [] : pos.casas.map((x, i) => i).filter(i => i !== de && pos.casas[i] === p && lancesDa(pos, i).includes(para)), n = emCasa(de);
    s = (tipo === "P" ? (captura ? n[0] : "") : tipo + (!outros.length ? "" : !outros.some(i => i % 8 === de % 8) ? n[0] : !outros.some(i => Math.floor(i / 8) === Math.floor(de / 8)) ? n[1] : n)) + (captura ? "x" : "") + emCasa(para) + (uci[4] ? "=" + uci[4].toUpperCase() : "");
  }
  return s + (ehMate(depois) ? "#" : reiEmXeque(depois.casas, depois.brancas) ? "+" : "");
}
function linhaEmSan(fen, lances) { let pos = lerFen(fen); return lances.map(u => { const s = emSan(pos, u); pos = jogarUci(pos, u); return s; }); }

// ---------- 2. Progresso, neste aparelho ----------
const CHAVE_TREINO = "orgcavalo-treino", ESPERAS = [1, 3, 7, 21], TREINO_VAZIO = { forca: 1000, certos: 0, tentados: 0, dias: [], feitos: {}, revisar: {} };
const hojeTreino = () => escreverData(new Date()).slice(0, 10).split("/").reverse().join("-");
const somarDias = (dia, n) => new Date(Date.parse(dia + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10);
function limparProgresso(x) {
  const numero = (v, padrao) => Number.isFinite(v) ? v : padrao, dia = d => /^\d{4}-\d{2}-\d{2}$/.test(d), pares = (o, serve) => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {}).filter(([k, v]) => /^[\w-]{1,120}$/.test(k) && serve(v)));
  return { forca: Math.min(2400, Math.max(400, numero(x?.forca, 1000))), certos: Math.max(0, numero(x?.certos, 0)), tentados: Math.max(0, numero(x?.tentados, 0)), dias: [...new Set((Array.isArray(x?.dias) ? x.dias : []).filter(dia))].sort(), feitos: pares(x?.feitos, v => v === 0 || v === 1), revisar: pares(x?.revisar, v => dia(v?.em) && v.passo >= 0 && v.passo < ESPERAS.length) };
}
function lerProgresso() { try { return limparProgresso(JSON.parse(localStorage.getItem(CHAVE_TREINO))); } catch { return structuredClone(TREINO_VAZIO); } }
function gravarProgresso(x) { try { localStorage.setItem(CHAVE_TREINO, JSON.stringify(x)); } catch { /* sem armazenamento: vale só agora */ } }
const paraRevisar = x => Object.entries(x.revisar).filter(([id, v]) => v.em <= hojeTreino() && acharExercicio(id)).map(([id]) => acharExercicio(id));
function diasSeguidos(x) { let n = 0, d = hojeTreino(); if (!x.dias.includes(d)) d = somarDias(d, -1); while (x.dias.includes(d)) { n++; d = somarDias(d, -1); } return n; }
const NOTA_NIVEL = [0, 850, 1200, 1550];
const nivelPela = forca => forca < 1025 ? 1 : forca < 1375 ? 2 : 3;
// Acertou de primeira conta como acerto. Com erro, dica ou solução, vai para a revisão.
function registrar(ex, limpo) {
  const x = lerProgresso(), hoje = hojeTreino(), espera = 1 / (1 + 10 ** ((NOTA_NIVEL[ex.nivel] - x.forca) / 400)), novo = !(ex.id in x.feitos), antes = x.revisar[ex.id];
  if (novo) x.forca = Math.round(Math.min(2400, Math.max(400, x.forca + 32 * ((limpo ? 1 : 0) - espera))));
  x.tentados++; if (limpo) x.certos++; if (!x.dias.includes(hoje)) x.dias.push(hoje); x.dias = x.dias.slice(-400);
  x.feitos[ex.id] = limpo ? 1 : 0;
  if (!limpo) x.revisar[ex.id] = { passo: 0, em: somarDias(hoje, ESPERAS[0]) };
  else if (antes) { if (antes.passo + 1 >= ESPERAS.length) delete x.revisar[ex.id]; else x.revisar[ex.id] = { passo: antes.passo + 1, em: somarDias(hoje, ESPERAS[antes.passo + 1]) }; }
  gravarProgresso(x); return x;
}

// ---------- 3. Escolher o que treinar ----------
const TREINO = { modo: "", tema: "", nivel: 0, ex: null, pos: null, passo: 0, errou: false, dica: 0, de: -1, fim: false, vez: 0, recentes: [] };
const errosDe = nome => DADOS_ESCOLA.exercicios.filter(x => mesmaPessoa(x.quem, nome));
function listaDoModo(modo) {
  if (modo === "semana") return [acharExercicio(DADOS_ESCOLA.semana?.id)].filter(Boolean);
  if (modo === "meus") return EU.membro ? errosDe(EU.membro.nome) : [];
  if (modo === "clube") return DADOS_ESCOLA.exercicios.filter(x => !EU.membro || !mesmaPessoa(x.quem, EU.membro.nome));
  if (modo === "revisar") return paraRevisar(lerProgresso());
  const nivel = TREINO.nivel || nivelPela(lerProgresso().forca); return EXERCICIOS.filter(x => x.nivel === nivel && (!TREINO.tema || x.tema === TREINO.tema));
}
// Primeiro os que a pessoa nunca fez. Depois, os que errou.
function proximoExercicio() {
  const x = lerProgresso(), l = listaDoModo(TREINO.modo).filter(e => !TREINO.recentes.includes(e.id)), novos = l.filter(e => !(e.id in x.feitos)), errados = l.filter(e => x.feitos[e.id] === 0);
  const de = TREINO.modo === "revisar" ? l : novos.length ? novos : errados.length ? errados : TREINO.modo === "prontos" ? l : [];
  return TREINO.modo === "prontos" ? de[Math.floor(Math.random() * de.length)] : de[0];
}
function treinar(modo, ex) {
  TREINO.modo = modo; const e = ex || proximoExercicio(); if (!e) { TREINO.ex = null; mostrarTreino(modo); return; }
  Object.assign(TREINO, { ex: e, pos: lerFen(e.fen), passo: 0, errou: false, dica: 0, de: -1, fim: false, vez: TREINO.vez + 1 }); TREINO.recentes = [...TREINO.recentes, e.id].slice(-12);
  mostrarExercicio(); document.getElementById("treino-titulo")?.focus({ preventScroll: true });
}

// ---------- 4. Tela de escolha ----------
function mostrarTreino(vazio = "") {
  TREINO.ex = null;
  // A Escola é só para membros.
  if (!EU.membro) { preencher("treino", criar("p", { classe: "so-para-membros", texto: "O treino é para membros do clube. Entre com o seu ID-OC para começar." }), criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao", aoClicar: () => abrirArea(() => mostrarTreino()) }, "Entrar com ID-OC"))); return; }
  const x = lerProgresso(), rev = paraRevisar(x), semana = acharExercicio(DADOS_ESCOLA.semana?.id), meus = EU.membro ? errosDe(EU.membro.nome) : [], outros = listaDoModo("clube"), seguidos = diasSeguidos(x);
  const falta = l => l.filter(e => x.feitos[e.id] !== 1).length, dado = (r, v) => criar("div", {}, criar("dt", { texto: r }), criar("dd", { texto: v }));
  const linha = (titulo, texto, botao, fazer, forte) => criar("li", {}, criar("div", {}, criar("h3", { texto: titulo }), criar("p", { classe: "apoio", texto })), botao && criar("button", { type: "button", classe: forte ? "botao destaque-botao" : "botao contorno", aoClicar: fazer }, botao));
  const aviso = { meus: "Você já resolveu todos os seus. Aparecem mais depois do próximo torneio.", clube: "Você já resolveu todos os do clube.", revisar: "Nada para revisar hoje.", semana: "O desafio da semana já foi resolvido.", prontos: "Não há exercícios com esse tema neste nível. Escolha outro." }[vazio];
  const escolher = (id, rotulo, itens, valor, gravar) => { const s = criar("select", { id }, itens.map(([v, r]) => criar("option", { value: v, selected: String(v) === String(valor), texto: r }))); s.addEventListener("change", () => gravar(s.value)); return campoForm(id, rotulo, s); };
  preencher("treino", aviso && criar("p", { classe: "nota-aprovacao", role: "status", texto: aviso }),
    criar("dl", { classe: "dados-perfil placar-treino" }, dado("Força no treino", x.tentados ? x.forca : "—"), dado("Nível", NIVEL_TREINO[nivelPela(x.forca)]), dado("Resolvidos de primeira", x.tentados ? `${x.certos} de ${x.tentados}` : "—"), dado("Dias seguidos", seguidos)),
    criar("ul", { classe: "modos" },
      semana && linha("Desafio da semana", DADOS_ESCOLA.semana.texto || (x.feitos[semana.id] === 1 ? "Você já resolveu. O próximo sai em breve." : "O mesmo para o clube todo."), x.feitos[semana.id] === 1 ? "Rever" : "Resolver", () => treinar("semana", semana), true),
      rev.length > 0 && linha("Revisão", rev.length === 1 ? "1 exercício que você errou voltou hoje." : `${rev.length} exercícios que você errou voltaram hoje.`, "Revisar", () => treinar("revisar"), !semana),
      linha("Meus erros", meus.length ? (falta(meus) ? `${falta(meus)} de ${meus.length} para resolver, tirados das suas partidas.` : "Todos resolvidos. Aparecem mais depois do próximo torneio.") : "Aparecem depois que uma partida sua for analisada.", falta(meus) > 0 && "Treinar", () => treinar("meus")),
      outros.length > 0 && linha("Erros do clube", falta(outros) ? `${falta(outros)} de ${outros.length} para resolver, das partidas ${EU.membro ? "dos outros membros" : "dos torneios"}.` : "Todos resolvidos.", falta(outros) > 0 && "Treinar", () => treinar("clube"))),
    EXERCICIOS.length > 0 && [criar("h2", { texto: "Exercícios por tema" }), criar("p", { classe: "apoio", texto: `São ${EXERCICIOS.length}. No nível automático, a dificuldade acompanha os seus acertos.` }),
      criar("div", { classe: "formulario duplo" }, escolher("treino-tema", "Tema", [["", "Todos misturados"], ...Object.entries(TEMAS).filter(([t]) => EXERCICIOS.some(e => e.tema === t))], TREINO.tema, v => { TREINO.tema = v; }), escolher("treino-nivel", "Nível", [[0, `Automático (${NIVEL_TREINO[nivelPela(x.forca)]})`], [1, "Iniciante"], [2, "Intermediário"], [3, "Avançado"]], TREINO.nivel, v => { TREINO.nivel = Number(v); }),
        criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao", aoClicar: () => treinar("prontos") }, "Começar")))],
    criar("h2", { texto: "Meu progresso" }), criar("p", { classe: "apoio", texto: "Fica só neste aparelho. Para continuar em outro, copie o código e cole lá." }), blocoLevar());
}
function blocoLevar() {
  const recado = criar("p", { classe: "apoio", role: "status" }), texto = criar("textarea", { id: "codigo-progresso", rows: 3, spellcheck: "false", "aria-label": "Código do progresso" });
  return criar("div", { classe: "formulario" }, texto, criar("div", { classe: "acoes" },
    criar("button", { type: "button", classe: "botao contorno", aoClicar: async () => { texto.value = btoa(JSON.stringify(lerProgresso())); texto.select(); try { await navigator.clipboard.writeText(texto.value); recado.textContent = "Código copiado. Cole no outro aparelho."; } catch { recado.textContent = "Copie o código acima."; } } }, "Gerar código"),
    criar("button", { type: "button", classe: "botao contorno", aoClicar: () => {
      let novo; try { novo = JSON.parse(atob(texto.value.trim())); if (!novo.feitos) throw new Error(); } catch { recado.textContent = "Esse código não serve. Copie inteiro no outro aparelho."; return; }
      // Junta os dois: nada do que já foi feito aqui se perde.
      const a = lerProgresso(), b = limparProgresso(novo), maior = b.tentados > a.tentados ? b : a;
      gravarProgresso({ ...maior, dias: [...new Set([...a.dias, ...b.dias])].sort(), feitos: { ...a.feitos, ...b.feitos }, revisar: { ...b.revisar, ...a.revisar } }); mostrarTreino(); document.querySelector("#treino .formulario:last-child [role=status]").textContent = "Progresso trazido.";
    } }, "Usar código")), recado);
}

// ---------- 5. Tabuleiro do exercício ----------
function mostrarExercicio(recado = "", tipo = "") {
  const { ex, pos, passo, fim } = TREINO, minhas = lerFen(ex.fen).brancas, ordem = [...Array(64).keys()], alvo = !fim && ex.lances[passo], livres = TREINO.de >= 0 ? lancesDa(pos, TREINO.de) : [];
  if (!minhas) ordem.reverse();
  const casas = ordem.map(i => {
    const p = pos.casas[i], minha = p && !fim && ehBranca(p) === minhas && pos.brancas === minhas, nome = p ? `${NOME_PECA[p.toUpperCase()]} ${ehBranca(p) ? "branca" : "preta"}` : "vazia";
    return criar("button", { type: "button", "data-casa": i, classe: ["casa", (Math.floor(i / 8) + i) % 2 ? "escura" : "", i === pos.de || i === pos.para ? "ultima" : "", i === TREINO.de ? "pega" : "", livres.includes(i) ? "pode" : "", alvo && TREINO.dica >= 1 && i === casaDe(alvo.slice(0, 2)) ? "dica-de" : "", alvo && TREINO.dica >= 2 && i === casaDe(alvo.slice(2, 4)) ? "dica-para" : ""].join(" "), "aria-label": `${emCasa(i)}, ${nome}`, tabindex: minha || livres.includes(i) ? "0" : "-1", aoClicar: () => tocarCasa(i) }, p ? desenharPeca(p) : "");
  });
  const titulo = { semana: "Desafio da semana", meus: "Meus erros", clube: "Erros do clube", revisar: "Revisão", prontos: TEMAS[ex.tema] }[TREINO.modo] || "Treino", san = fim && linhaEmSan(ex.fen, ex.lances);
  preencher("treino", criar("button", { type: "button", classe: "seguir", aoClicar: () => mostrarTreino() }, "Voltar aos treinos"),
    criar("div", { classe: "partida exercicio" }, criar("div", { classe: "tabuleiro-partida jogavel" + (fim ? " fim" : ""), role: "group", "aria-label": `Tabuleiro. Você joga de ${minhas ? "brancas" : "pretas"}` }, casas),
      criar("div", {}, criar("h2", { id: "treino-titulo", tabindex: "-1", texto: titulo }), criar("p", { classe: "vez" }, corDaCasa(minhas), ` ${minhas ? "Brancas" : "Pretas"} jogam. ${ex.tema === "mate" ? `Mate em ${(ex.lances.length + 1) / 2}.` : "Ache o melhor lance."}`),
        ex.origem && criar("p", { classe: "apoio", texto: ex.origem }), criar("p", { classe: "recado-treino " + tipo, role: "status", texto: recado || (passo ? "Certo. Continue." : "") }), !fim && TREINO.dica > 0 && criar("p", { classe: "apoio", texto: DICA_TEMA[ex.tema] }),
        fim && criar("div", { classe: "explicacao" }, criar("p", {}, criar("b", { texto: "Solução: " }), san.join(", ") + (ex.tambem ? ` ou ${emSan(lerFen(ex.fen), ex.tambem)}` : "")), ex.jogado && criar("p", { classe: "apoio", texto: `Na partida, ${ex.quem.split(" ")[0]} jogou ${ex.jogado}.` }), criar("p", { classe: "apoio", texto: `Tema: ${TEMAS[ex.tema].toLowerCase()}, nível ${NIVEL_TREINO[ex.nivel].toLowerCase()}.` })),
        criar("div", { classe: "acoes" }, fim ? [TREINO.modo !== "semana" && criar("button", { type: "button", classe: "botao", id: "treino-proximo", aoClicar: () => treinar(TREINO.modo) }, "Próximo"), criar("button", { type: "button", classe: "botao contorno", aoClicar: () => treinar(TREINO.modo, ex) }, "Repetir")]
          : [TREINO.dica < 2 && criar("button", { type: "button", classe: "botao contorno", aoClicar: () => { TREINO.dica++; TREINO.errou = true; mostrarExercicio(); } }, TREINO.dica ? "Mostrar a casa" : "Dica"), criar("button", { type: "button", classe: "seguir", aoClicar: verSolucao }, "Ver solução")]))));
}
const NOME_PECA = { P: "peão", N: "cavalo", B: "bispo", R: "torre", Q: "dama", K: "rei" };
function tocarCasa(i) {
  const { pos, ex, fim } = TREINO, minhas = lerFen(ex.fen).brancas; if (fim || pos.brancas !== minhas) return;
  const p = pos.casas[i], focar = () => document.querySelector(`.jogavel [data-casa="${i}"]`)?.focus({ preventScroll: true });
  if (TREINO.de >= 0 && lancesDa(pos, TREINO.de).includes(i)) {
    const uci = emCasa(TREINO.de) + emCasa(i); if (pos.casas[TREINO.de].toUpperCase() === "P" && (i < 8 || i > 55)) { escolherPromocao(uci); return; }
    tentarLance(uci); return;
  }
  TREINO.de = p && ehBranca(p) === minhas && TREINO.de !== i ? i : -1; mostrarExercicio(); focar();
}
function escolherPromocao(uci) {
  const lugar = document.querySelector(".recado-treino"); lugar.replaceChildren("Promover a: ", ...["q", "n", "r", "b"].map(l => criar("button", { type: "button", classe: "promove", "aria-label": NOME_PECA[l.toUpperCase()], aoClicar: () => tentarLance(uci + l) }, desenharPeca(TREINO.pos.brancas ? l.toUpperCase() : l)))); lugar.querySelector("button").focus();
}
function tentarLance(uci) {
  const { pos, ex, passo } = TREINO, depois = jogarUci(pos, uci); TREINO.de = -1;
  // Qualquer mate serve, e alguns exercícios têm dois lances bons.
  const vale = uci === ex.lances[passo] || !passo && uci === ex.tambem || ehMate(depois);
  if (!vale) { TREINO.errou = true; mostrarExercicio(`${emSan(pos, uci)} não é o melhor. Tente de novo.`, "ruim"); return; }
  TREINO.pos = depois; TREINO.passo++; TREINO.dica = 0;
  if (ehMate(depois) || TREINO.passo >= ex.lances.length) { terminarExercicio(); return; }
  mostrarExercicio("Certo. Continue.", "bom"); responder();
}
// O adversário responde depois de um instante.
function responder() { const minha = TREINO.vez; setTimeout(() => { if (minha !== TREINO.vez || TREINO.fim) return; TREINO.pos = jogarUci(TREINO.pos, TREINO.ex.lances[TREINO.passo]); TREINO.passo++; mostrarExercicio("Certo. Continue.", "bom"); }, 500); }
function terminarExercicio() {
  const limpo = !TREINO.errou; TREINO.fim = true; const x = registrar(TREINO.ex, limpo);
  mostrarExercicio(limpo ? `Isso! Força no treino: ${x.forca}.` : "Resolvido com ajuda. Ele volta amanhã para revisão.", limpo ? "bom" : ""); document.getElementById("treino-proximo")?.focus({ preventScroll: true }); mostrarMural();
}
function verSolucao() {
  TREINO.errou = true; TREINO.dica = 0; const minha = ++TREINO.vez;
  const passo = () => { if (minha !== TREINO.vez || !TREINO.ex) return; if (TREINO.passo >= TREINO.ex.lances.length) { terminarExercicio(); return; } TREINO.pos = jogarUci(TREINO.pos, TREINO.ex.lances[TREINO.passo]); TREINO.passo++; mostrarExercicio("Veja a solução.", ""); setTimeout(passo, 650); };
  passo();
}
