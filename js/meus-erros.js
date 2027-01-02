/* ============================================================
   js/meus-erros.js  —  MEUS ERROS (Treinar, só para membros)
   Atualizado em 02/01/2027 às 10:57
   Busca as últimas partidas do membro no Chess.com, junta com as dos
   torneios e lê tudo com o Stockfish, no aparelho da pessoa. Mostra onde
   ela mais erra, leva à lição e transforma erro em exercício.
   Nada sai daqui: o resultado fica só neste aparelho, na gaveta do membro.
   ============================================================ */

const ERROS = { rodando: false, buscando: false, vez: 0, aviso: "", fez: 0, total: 0, quantas: 10, mapa: null, curso: null };
// A lição de cada tema fica em dados/curso. Os finais escolhem a lição pelas peças que sobraram.
const TEMA_ERRO = {
  peca: ["Peças entregues", "Uma peça ficou sem defesa, ou foi trocada por menos do que vale.", "como-pensar"],
  garfo: ["Garfos", "Um lance atacou duas peças ao mesmo tempo.", "garfo"],
  cravada: ["Cravadas", "Uma peça ficou presa na frente do rei ou da dama.", "cravada"],
  espeto: ["Espetos", "O rei ou a dama saiu da linha e deixou a peça de trás.", "espeto"],
  descoberto: ["Ataques descobertos", "Uma peça saiu da frente e a de trás atacou.", "descoberto"],
  mate: ["Mates que passaram", "Você tinha mate e jogou outro lance.", "mate-tres"],
  rei: ["Rei em perigo", "O lance deixou o adversário com mate.", "rei-seguro"],
  promocao: ["Promoção", "Um peão chegou, ou podia ter chegado, ao fim.", "promocao"],
  abertura: ["Jogo de abertura", "Nenhum golpe: o lance atrasou as peças ou cedeu o centro.", "abertura-principios"],
  plano: ["Falta de plano", "Nenhum golpe: o lance não ajudou a posição.", "achar-plano"],
  final: ["Finais", "Com poucas peças, um lance muda o resultado.", ""]
};
const FASES = { a: "Abertura", m: "Meio-jogo", f: "Final" }, LICAO_FINAL = { t: "torre-ativa", p: "rei-peao", b: "bispos-opostos", o: "converter" };

// ---------- 1. Guardado neste aparelho, por membro ----------
// partidas: { id, em, br (jogou de brancas), outro, onde, res, link, l: lances, n: avaliações até acabar, ok, erros, ab }
const gavetaDeErros = () => `orgcavalo-erros:${EU.membro.id_publico}`;
function lerMeusErros() {
  try { const x = JSON.parse(localStorage.getItem(gavetaDeErros())); return { q: x.q === 20 ? 20 : 10, em: Number(x.em) || 0, partidas: x.partidas.filter(p => typeof p.id === "string" && Array.isArray(p.l) && p.l.every(u => /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u)) && Number.isFinite(p.em) && (!p.ok || Array.isArray(p.erros))) }; } catch { return { q: 10, em: 0, partidas: [] }; }
}
function gravarMeusErros(x) { try { localStorage.setItem(gavetaDeErros(), JSON.stringify(x)); } catch { ERROS.aviso = "Este navegador não deixa guardar o resultado. Ele vale até fechar a página."; } }
function mudarPartida(p) { const x = lerMeusErros(), i = x.partidas.findIndex(y => y.id === p.id); if (i >= 0) { x.partidas[i] = p; gravarMeusErros(x); } }

// ---------- 2. Buscar as partidas ----------
const lancesEmUci = pgn => montarPartida(pgn).slice(1).map(q => emCasa(q.de) + emCasa(q.para) + (/=([QRBN])/.exec(q.lance)?.[1] || "").toLowerCase());
const RITMO_CHESSCOM = { bullet: "Bullet", blitz: "Blitz", rapid: "Rápida", daily: "Diária" };
function partidaDoChesscom(g, eu) {
  if (g.rules !== "chess" || !g.pgn || /^\[(SetUp "1"|FEN )/m.test(g.pgn)) return null; const br = g.white?.username?.toLowerCase() === eu, eles = br ? g.black : g.white, r = (br ? g.white : g.black)?.result; if (!br && g.black?.username?.toLowerCase() !== eu) return null;
  let l; try { l = lancesEmUci(g.pgn); } catch { return null; } if (l.length < 6) return null;
  return { id: "c" + String(g.url || g.end_time).split("/").pop(), em: g.end_time * 1000, br, outro: String(eles?.username || "?").slice(0, 40), onde: `Chess.com, ${RITMO_CHESSCOM[g.time_class] || "partida"}`, res: r === "win" ? 1 : /^(agreed|repetition|stalemate|insufficient|50move|timevsinsufficient)$/.test(r) ? 0.5 : 0, link: /^https:\/\/(www\.)?chess\.com\//.test(g.url || "") ? g.url : "", l };
}
async function pedirAoChesscom(url) {
  let r; try { r = await fetch(url, { signal: AbortSignal.timeout(20000) }); } catch { throw new Error("O Chess.com não respondeu. Confira a internet e tente de novo."); }
  if (r.status === 404) throw new Error("Não achei o seu usuário no Chess.com. Se ele mudou, avise em Atualizar meus dados."); if (!r.ok) throw new Error(r.status === 429 ? "O Chess.com pediu para esperar um pouco. Tente de novo em um minuto." : "O Chess.com não respondeu. Tente de novo daqui a pouco."); return r.json();
}
// Do mês mais novo para trás, até juntar as que faltam. Um pedido por vez, como o Chess.com pede.
async function ultimasDoChesscom(usuario, quantas) {
  const eu = usuario.toLowerCase(), base = `https://api.chess.com/pub/player/${encodeURIComponent(eu)}/games/`, meses = ((await pedirAoChesscom(base + "archives")).archives || []).map(u => /\/(\d{4}\/\d\d)$/.exec(u)?.[1]).filter(Boolean).reverse(), l = [];
  for (const m of meses.slice(0, 12)) { l.push(...((await pedirAoChesscom(base + m)).games || []).sort((a, b) => b.end_time - a.end_time).map(g => partidaDoChesscom(g, eu)).filter(Boolean)); if (l.length >= quantas) break; }
  return l.slice(0, quantas);
}
const minhasDosTorneios = () => minhasPartidas().filter(x => x.pgn).map(x => { try { return { id: `t${x.t.id}-${x.j.n}-${x.i}`, em: lerData(x.t.inicio)?.getTime() || 0, br: x.brancas, outro: x.outro, onde: nomeDaPartida(x), res: x.pontos, link: "", l: lancesEmUci(x.pgn) }; } catch { return null; } }).filter(p => p?.l.length >= 6);
async function buscarMeusErros(quantas) {
  const membro = EU.membro, usuario = (membro.usuario || "").trim(), antes = lerMeusErros(), vez = ++ERROS.vez; ERROS.buscando = true; ERROS.aviso = ""; mostrarMeusErros();
  const torneio = minhasDosTorneios(); let novas = [], falha = "";
  try { if (!usuario) throw new Error("O seu usuário do Chess.com não está no site. Peça em Atualizar meus dados."); novas = await ultimasDoChesscom(usuario, quantas); } catch (e) { falha = e.message; }
  if (vez !== ERROS.vez || EU.membro !== membro) { ERROS.buscando = false; return; } ERROS.buscando = false;
  // Sem resposta do Chess.com, as que já estavam aqui continuam. Partida de torneio que também veio de lá conta uma vez só.
  const de = falha ? antes.partidas.filter(p => p.id[0] === "c") : novas, iguais = new Set(torneio.map(p => p.l.join())), todas = [...torneio, ...de.filter(p => !iguais.has(p.l.join()))].map(p => antes.partidas.find(y => y.id === p.id) || p).sort((a, b) => b.em - a.em);
  gravarMeusErros({ q: quantas, em: falha ? antes.em : Date.now(), partidas: todas }); ERROS.aviso = falha || (todas.length ? "" : "Não achei partidas terminadas. Jogue algumas e volte."); analisarMeusErros();
}

// ---------- 3. Entender cada erro ----------
const pecasDe = casas => casas.filter(p => p && !"PK".includes(p.toUpperCase())).map(p => p.toUpperCase());
function faseDaPosicao(pos, k) { const l = pecasDe(pos.casas); return l.length <= 4 || l.length <= 6 && !l.includes("Q") ? "f" : k <= 20 ? "a" : "m"; }
const materialDoFinal = pos => { const t = new Set(pecasDe(pos.casas)); return !t.size ? "p" : t.size === 1 && t.has("R") ? "t" : !t.has("Q") && !t.has("R") ? "b" : "o"; };
// A linha de uma torre, bispo ou dama que passa por uma peça inimiga e chega a outra.
function linhaDupla(casas, de, eu) {
  const t = casas[de].toUpperCase(), dirs = [...(t !== "B" ? [[0, 1], [0, -1], [1, 0], [-1, 0]] : []), ...(t !== "R" ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [])]; if (!"BRQ".includes(t)) return "";
  for (const [dl, dc] of dirs) { let l = Math.floor(de / 8) + dl, c = de % 8 + dc; const vistas = []; while (l >= 0 && l < 8 && c >= 0 && c < 8 && vistas.length < 2) { const p = casas[l * 8 + c]; if (p) { if (ehBranca(p) === eu) break; vistas.push(p); } l += dl; c += dc; }
    if (vistas.length < 2 || vistas[0].toUpperCase() === "P") continue; const [a, b] = vistas.map(pesoDe); if (b > a && b >= 9) return "cravada"; if (a > b && a >= 9 && b >= 3) return "espeto"; }
  return "";
}
// O golpe que um lance faz. Vazio quando é um lance calmo.
function golpeDoLance(pos, u) {
  const t = temaDoExercicio(pos, [u]); if (["mate", "promocao", "peca", "garfo"].includes(t)) return t;
  const de = casaDe(u.slice(0, 2)), para = casaDe(u.slice(2, 4)), eu = pos.brancas, alvo = pos.casas[para], d = jogarUci(pos, u).casas; if (alvo && pesoDe(alvo) > pesoDe(pos.casas[de])) return "peca";
  const veio = d.some((p, i) => p && ehBranca(p) === eu && i !== para && "BRQ".includes(p.toUpperCase()) && d.some((x, j) => x && ehBranca(x) !== eu && pesoDe(x) >= 5 && pesoDe(x) > pesoDe(p) && alcanca(d, i, j, -1) && !alcanca(pos.casas, i, j, -1)));
  // Ataca uma peça solta ou de mais valor, que antes não atacava, de uma casa segura.
  const segura = !atacada(d, para, !eu), solta = segura && d.some((x, i) => x && ehBranca(x) !== eu && !"PK".includes(x.toUpperCase()) && alcanca(d, para, i, -1) && !alcanca(pos.casas, de, i, -1) && (pesoDe(x) > pesoDe(d[para]) || !atacada(d, i, !eu)));
  return veio ? "descoberto" : linhaDupla(d, para, eu) || (solta ? "peca" : "");
}
function temaDoErro(antes, a, depois, b, fase) {
  const s = antes.brancas ? 1 : -1, tinhaMate = a.mate !== null && a.mate * s > 0; if (tinhaMate) return "mate"; if (b.mate !== null && b.mate * s < 0) return "rei";
  const castigo = b.melhor && golpeDoLance(depois, b.melhor), perdido = a.melhor && golpeDoLance(antes, a.melhor), minha = s > 0 ? chanceBrancas(b) : 100 - chanceBrancas(b);
  // Ainda está bem depois do erro: então o que houve foi um golpe que passou.
  const golpe = minha >= 50 ? perdido || castigo : castigo || perdido; return golpe === "mate" ? "rei" : golpe || { a: "abertura", m: "plano", f: "final" }[fase];
}
const licaoDoErro = e => e.t === "final" ? LICAO_FINAL[e.m] || "converter" : TEMA_ERRO[e.t][2];

// ---------- 4. Até onde seguiu o Treinador ----------
// Baixa o índice da Escola e as linhas do Treinador só quando precisa.
function carregarEscola() {
  const pegar = arquivo => new Promise((ok, falhou) => { const s = criar("script", { src: `dados/curso/${arquivo}.js` }); s.addEventListener("load", ok); s.addEventListener("error", () => { s.remove(); falhou(new Error("Não consegui abrir as lições.")); }); document.head.append(s); });
  return ERROS.curso ||= (async () => { if (typeof CURSO === "undefined") await pegar("indice"); if (!CURSO.repertorio) await pegar("repertorio"); })().catch(e => { ERROS.curso = null; throw e; });
}
const tituloDaLicao = id => typeof CURSO === "undefined" ? "Ver a lição" : CURSO.modulos.flatMap(m => m.licoes).find(l => l.id === id)?.t || "Ver a lição";
// Todas as posições do Treinador, depois do ponto que dá nome à abertura. Vale também quando se chega nela por outra ordem de lances.
function mapaDoTreinador() {
  if (ERROS.mapa) return ERROS.mapa; const mapa = new Map();
  for (const a of CURSO.repertorio) {
    const base = (a.lados.com || a.lados.contra).linhas.filter(l => !l.o); let nome = 0; while (base.every(l => l.m[nome] && l.m[nome].u === base[0].m[nome].u)) nome++; if (nome < 2) nome = 3;   // o começo comum é curto demais para dar nome
    for (const [lado, d] of Object.entries(a.lados)) for (const l of d.linhas) { let pos = lerFen(INICIAL); l.m.forEach((x, i) => { pos = jogarUci(pos, x.u); if (i + 1 < nome) return; const c = chavePosicao(pos.casas, pos.brancas); if (!mapa.has(c)) mapa.set(c, []); mapa.get(c).push({ a, lado, l, j: i + 1 }); }); }
  }
  return ERROS.mapa = mapa;
}
const meuRepertorio = () => { try { return JSON.parse(localStorage.getItem("orgcavalo-curso:" + EU.membro.id_publico))?.o || {}; } catch { return {}; } };
function compararComTreinador(p, pos) {
  const mapa = mapaDoTreinador(), meu = meuRepertorio(), serve = x => ((x.a.v === "b") === (x.lado === "com")) === p.br, valor = x => (meu[`${x.a.id}:${x.lado}`] > 0 ? 4 : 0) + (x.a.g ? 0 : 2) + (x.l.o ? 0 : 1);
  for (let k = Math.min(p.l.length, 30); k >= 2; k--) {
    const l = (mapa.get(chavePosicao(pos[k].casas, pos[k].brancas)) || []).filter(serve).sort((x, y) => valor(y) - valor(x)); if (!l.length) continue;
    const x = l[0], y = l.find(z => z.a === x.a && z.lado === x.lado && z.l.m[z.j]), eu = pos[k].brancas === p.br, u = p.l[k];
    return { id: x.a.id, lado: x.lado, linha: (y || x).l.id, t: x.a.t, k, quem: !y || !u ? "fim" : eu ? "eu" : "ele", ...(y && u && { jogou: emSan(pos[k], u), era: emSan(pos[k], y.l.m[y.j].u) }) };
  }
  return null;
}
const lanceN = k => Math.floor(k / 2) + 1;
function fraseDoTreinador(ab) {
  const nome = `${ab.t}${ab.lado === "contra" ? ", contra ela" : ""}`, ate = Math.ceil(ab.k / 2);
  return ab.quem === "fim" ? `${nome}: seguiu a linha até o fim, no lance ${ate}.` : ab.quem === "eu" ? `${nome}: seguiu até o lance ${ate}. Depois você jogou ${ab.jogou}, e a linha pede ${ab.era}.` : `${nome}: seguiu até o lance ${ate}. Quem saiu da linha foi o adversário, com ${ab.jogou}.`;
}

// ---------- 5. Ler as partidas ----------
// Um lance por vez. Parar, sair da tela ou fechar a página não perde nada: continua do mesmo lance.
const naTelaDeErros = () => Boolean(document.querySelector(".tela-erros"));
async function analisarMeusErros() {
  if (ERROS.rodando) return; const vez = ++ERROS.vez, membro = EU.membro, vale = () => vez === ERROS.vez && EU.membro === membro && naTelaDeErros() && !analiseFechada(); ERROS.rodando = true; ERROS.fez = 0; mostrarMeusErros();
  const parou = () => { if (vez === ERROS.vez) ERROS.rodando = false; if (EU.membro === membro && naTelaDeErros()) mostrarMeusErros(); };
  try {
    await Promise.all([carregarAberturas(), carregarEscola().catch(() => {})]);
    for (;;) {
      const x = lerMeusErros(), i = x.partidas.findIndex(p => !p.ok), p = x.partidas[i]; if (!p || !vale()) break; p.n ||= [];
      const pos = [lerFen(INICIAL)]; p.l.forEach(u => pos.push(jogarUci(pos.at(-1), u)));
      const j = { p: { lances: p.l, notas: p.n.map(n => n && { valor: n[0], mate: n[1], melhor: n[2] }) }, pos }, guardar = () => { p.n = j.p.notas.map(n => n && [n.valor, n.mate, n.melhor]); mudarPartida(p); };
      for (let k = j.p.notas.length; k < pos.length; k++) { await notaDe(k, 1, j); ERROS.fez = k / pos.length; if (k % 10 === 9) guardar(); if (!vale()) { guardar(); parou(); return; } andamentoDosErros(); }
      guardar(); acertarNotas(j); await concluirPartida(p, j, vale); if (!p.ok) { parou(); return; } mudarPartida(p); ERROS.fez = 0; if (vale()) mostrarMeusErros();
    }
  } catch (e) { if (e !== PARADO) { console.error(e); ERROS.aviso = e.message; } }
  parou();
}
// Os erros da partida, a abertura e até dois exercícios.
async function concluirPartida(p, j, vale) {
  const meus = [], conta = { a: 0, m: 0, f: 0 };
  for (let k = p.br ? 1 : 2; k < j.pos.length; k += 2) {
    const fase = faseDaPosicao(j.pos[k - 1], k); conta[fase]++; if (ehDeLivro(j.pos, k)) continue; const perda = perdaEm(k, j); if (perda < 10) continue;
    const t = temaDoErro(j.pos[k - 1], j.p.notas[k - 1], j.pos[k], j.p.notas[k], fase); meus.push({ k, q: Math.round(perda), f: fase, t, ...(t === "final" && { m: materialDoFinal(j.pos[k - 1]) }) });
  }
  const novos = []; for (const e of [...meus].sort((a, b) => b.q - a.q).slice(0, 2)) {
    const antes = j.pos[e.k - 1], fen = fenDe(antes), x = await criarExercicio(antes, 12); if (!vale()) return;
    if (x && x.lances[0] !== p.l[e.k - 1] && x.tambem !== p.l[e.k - 1]) { const id = "eu-" + resumoDe(fen); novos.push({ id, fen, ...x, quem: EU.membro.nome, jogado: emSan(antes, p.l[e.k - 1]), origem: `Da sua partida contra ${p.outro}, ${p.onde}, lance ${Math.ceil(e.k / 2)}` }); e.x = id; }
  }
  // Voltam em 1, 3, 7 e 21 dias. No máximo 10 novos por dia, para a revisão não virar uma montanha.
  const y = lerProgresso(), ineditos = novos.filter(n => !y.proprios.some(z => z.id === n.id)), noDia = d => Object.entries(y.revisar).filter(([id, v]) => id.startsWith("eu-") && v.em === d).length;
  y.proprios = [...ineditos, ...y.proprios].slice(0, MAXIMO_PROPRIOS); ineditos.forEach(n => { let d = 1; while (noDia(somarDias(hojeTreino(), d)) >= 10) d++; y.revisar[n.id] = { passo: 0, em: somarDias(hojeTreino(), d) }; }); gravarProgresso(y);
  try { await carregarEscola(); p.ab = compararComTreinador(p, j.pos); } catch { p.ab = null; }
  p.nome = nomeDaAbertura(j.pos); p.erros = meus; p.conta = conta; p.ok = true; delete p.n;
}
function pararMeusErros() { ERROS.vez++; ERROS.rodando = false; pararMotor(); mostrarMeusErros(); }

// ---------- 6. Tela ----------
function contaDosErros(x) {
  const prontas = x.partidas.filter(p => p.ok), erros = prontas.flatMap(p => p.erros), fases = Object.keys(FASES).map(f => ({ f, n: erros.filter(e => e.f === f).length, lances: prontas.reduce((s, p) => s + p.conta[f], 0) })), temas = Object.keys(TEMA_ERRO).map(t => ({ t, l: erros.filter(e => e.t === t) })).filter(y => y.l.length).sort((a, b) => b.l.length - a.l.length);
  // Compara pela frequência: errar 3 vezes em 20 lances é pior do que 5 em 200. Fase com menos de 15 lances não decide.
  const pior = [...fases].filter(y => y.lances >= 15 && y.n).sort((a, b) => b.n / b.lances - a.n / a.lances)[0]; return { prontas, erros, fases, temas, pior };
}
const textoDoAndamento = x => { const feitas = x.partidas.filter(p => p.ok).length, t = x.partidas.length; return feitas < t ? `Partida ${feitas + 1} de ${t}` : `${t} partidas lidas`; };
function andamentoDosErros() { const b = document.querySelector(".tela-erros progress"); if (!b) return; const x = lerMeusErros(); b.max = x.partidas.length; b.value = x.partidas.filter(p => p.ok).length + ERROS.fez; }
function resumoDeMeusErros() { const x = lerMeusErros(), { prontas, pior } = contaDosErros(x); return !prontas.length ? "" : pior ? `Você erra mais ${{ a: "na abertura", m: "no meio-jogo", f: "no final" }[pior.f]}.` : "Poucos erros nas últimas partidas."; }
function mostrarMeusErros() {
  if (!EU.membro) { mostrarTreino(); return; } TREINO.ex = null;
  const titulo = criar("h2", { id: "erros-titulo", tabindex: "-1", texto: "Meus erros" }), fechada = analiseFechada();
  if (fechada) { if (ERROS.rodando) { ERROS.vez++; ERROS.rodando = false; pararMotor(); } preencher("treino", criar("div", { classe: "tela-erros" }, voltarAosTreinos(), titulo, criar("p", { classe: "nota-aprovacao", texto: temTorneioAgora() ? "Tem torneio do clube acontecendo. Meus erros volta quando ele acabar." : fechada }))); return; }
  const x = lerMeusErros(), c = contaDosErros(x), faltam = x.partidas.length - c.prontas.length, usuario = EU.membro.usuario, exercicios = errosDe(EU.membro.nome), y = lerProgresso(), resolver = exercicios.filter(e => y.feitos[e.id] !== 1).length, ocupado = ERROS.buscando || ERROS.rodando, antigo = document.activeElement?.dataset?.foco;
  const botao = (rotulo, f, classe, foco) => criar("button", { type: "button", classe, "data-foco": foco, aoClicar: f }, rotulo);
  const quantas = criar("fieldset", { classe: "opcao-jogo" }, criar("legend", { texto: "Quantas partidas do Chess.com" }), criar("div", {}, [10, 20].map(n => { const r = criar("input", { type: "radio", name: "erros-quantas", value: n, checked: (ERROS.escolheu || x.q) === n }); r.addEventListener("change", () => { ERROS.escolheu = n; }); return criar("label", {}, r, criar("span", {}, criar("b", { texto: `Últimas ${n}` }))); })));
  const buscar = [criar("p", { texto: `O site busca as suas partidas terminadas${usuario ? ` de ${usuario}` : ""} no Chess.com e junta com as dos torneios. O computador lê tudo aqui, no seu aparelho. Só você vê o resultado.` }), quantas, criar("div", { classe: "acoes" }, botao(x.partidas.length ? "Buscar partidas novas" : "Buscar e analisar", () => buscarMeusErros(ERROS.escolheu || x.q), c.prontas.length || faltam ? "botao contorno" : "botao", "buscar"))];
  const andamento = (ocupado || faltam > 0) && criar("section", { classe: "andamento-erros" }, criar("p", { role: "status" }, criar("b", { texto: ERROS.buscando ? "Buscando no Chess.com…" : ERROS.rodando ? textoDoAndamento(x) : `Parado. ${textoDoAndamento(x)}` })), !ERROS.buscando && criar("progress", { max: x.partidas.length, value: c.prontas.length + ERROS.fez, "aria-label": "Andamento" }),
    ERROS.rodando && criar("p", { classe: "apoio", texto: "Pode levar alguns minutos. Se sair desta tela, ele para, e depois continua do mesmo lance." }), !ERROS.buscando && criar("div", { classe: "acoes" }, ERROS.rodando ? botao("Parar", pararMeusErros, "botao contorno", "parar") : botao("Continuar", analisarMeusErros, "botao", "parar")));
  const maior = Math.max(...c.fases.map(f => f.lances ? f.n / f.lances : 0), 0.001), aprender = id => criar("a", { classe: "botao contorno", href: "estudo.html#licao/" + id }, "Ver a lição");
  const porAbertura = Object.values(c.prontas.filter(p => p.ab).reduce((o, p) => { const k = p.ab.id + p.ab.lado; (o[k] ||= { ab: p.ab, l: [] }).l.push(p.ab); return o; }, {})).sort((a, b) => b.l.length - a.l.length);
  const primeiro = c.temas[0], licao = e => licaoDoErro(e.l.at(-1)), resultado = c.prontas.length > 0 && [
    c.erros.length ? criar("section", { classe: "resultado-teste" }, criar("h3", { texto: "Comece por aqui" }), criar("p", {}, c.pior ? `Você erra mais ${{ a: "na abertura", m: "no meio-jogo", f: "no final" }[c.pior.f]}: um erro a cada ${Math.round(c.pior.lances / c.pior.n)} lances. ` : "", `O tema que mais se repete: ${TEMA_ERRO[primeiro.t][0].toLowerCase()}.`), criar("div", { classe: "acoes" }, criar("a", { classe: "botao", href: "estudo.html#licao/" + licao(primeiro) }, tituloDaLicao(licao(primeiro))), resolver > 0 && botao(`Treinar os meus erros (${resolver})`, () => treinar("meus"), "botao contorno", "treinar"))) : criar("p", { classe: "nota-aprovacao", texto: "Nenhum erro grande nas partidas lidas. Muito bem!" }),
    c.erros.length > 0 && [criar("h3", { texto: "Em que parte da partida" }), criar("p", { classe: "apoio", texto: `${c.erros.length} ${c.erros.length === 1 ? "erro" : "erros"} em ${c.prontas.length} ${c.prontas.length === 1 ? "partida" : "partidas"}. Conta lance que tirou 10 pontos ou mais da sua chance de vencer.` }),
      criar("ul", { classe: "temas" }, c.fases.map(f => criar("li", {}, criar("span", { texto: FASES[f.f] }), criar("span", { classe: "faixa-nivel", "aria-hidden": "true" }, criar("i", { style: `width:${f.lances ? f.n / f.lances / maior * 100 : 0}%` })), criar("b", { texto: f.n })))), criar("p", { classe: "apoio", texto: "A barra mostra a frequência, e o número, quantos erros." }),
      criar("h3", { texto: "Que tipo de erro" }), criar("ul", { classe: "modos" }, c.temas.map(t => criar("li", {}, criar("div", {}, criar("h4", { texto: `${TEMA_ERRO[t.t][0]}: ${t.l.length}` }), criar("p", { classe: "apoio", texto: `${TEMA_ERRO[t.t][1]} Lição: ${tituloDaLicao(licao(t))}.` })), aprender(licao(t)))))],
    porAbertura.length > 0 && [criar("h3", { texto: "Até onde você seguiu o Treinador" }), criar("ul", { classe: "modos" }, porAbertura.map(({ ab, l }) => { const media = Math.round(l.reduce((s, z) => s + Math.ceil(z.k / 2), 0) / l.length), eu = l.filter(z => z.quem === "eu"); return criar("li", {}, criar("div", {}, criar("h4", { texto: `${ab.t}${ab.lado === "contra" ? ", contra ela" : ""}` }), criar("p", { classe: "apoio" }, l.length === 1 ? comLances(fraseDoTreinador(l[0]).split(": ").slice(1).join(": ").replace(/^s/, "S")) : [`${l.length} partidas. Em média, até o lance ${media}. `, eu.length ? criar("span", {}, `Você saiu primeiro em ${eu.length}. Na última, jogou `, ...comLances(eu[0].jogou), ", e a linha pede ", ...comLances(eu[0].era), ".") : "Quem saiu foi sempre o adversário."])), criar("a", { classe: "botao contorno", href: `estudo.html#abertura/${ab.id}/${ab.lado}/aprender/${(eu[0] || ab).linha}` }, "Ver a linha")); }))],
    criar("details", { classe: "partidas-lidas", open: ERROS.aberto }, criar("summary", { texto: `Partidas lidas (${c.prontas.length})` }), criar("ul", { classe: "lista-area" }, c.prontas.map(p => criar("li", {}, criar("span", { classe: "resultado " + (p.res === 1 ? "v" : p.res ? "e" : "d"), texto: p.res === 1 ? "Venceu" : p.res ? "Empatou" : "Perdeu" }), criar("span", { classe: "contra" }, criar("b", { texto: p.outro }), criar("small", { texto: `${p.onde}, ${escreverData(new Date(p.em)).slice(0, 10)}, de ${p.br ? "brancas" : "pretas"}. ${p.erros.length ? p.erros.length === 1 ? `1 erro, no lance ${Math.ceil(p.erros[0].k / 2)}` : `${p.erros.length} erros, nos lances ${p.erros.map(e => Math.ceil(e.k / 2)).join(", ")}` : "Sem erro grande"}.` }), criar("small", {}, p.ab ? comLances(fraseDoTreinador(p.ab)) : p.nome ? `${p.nome}. Ainda não está no Treinador.` : "")), botao("Rever", () => reverMinhaPartida(p), "seguir")))))];
  preencher("treino", criar("div", { classe: "tela-erros" }, voltarAosTreinos(), titulo, ERROS.aviso && criar("p", { classe: "nota-aprovacao", role: "alert", texto: ERROS.aviso }), andamento, resultado ? resultado.flat(3).filter(Boolean) : !x.partidas.length && !ocupado && buscar, x.partidas.length > 0 && !ocupado && criar("section", { classe: "buscar-erros" }, criar("h3", { texto: "Partidas novas" }), ...buscar, x.em > 0 && criar("p", { classe: "apoio", texto: `Última busca: ${escreverData(new Date(x.em))}. O Chess.com pode demorar até 12 horas para mostrar as mais novas.` }))));
  const d = document.querySelector(".partidas-lidas"); d?.addEventListener("toggle", () => { ERROS.aberto = d.open; }); if (antigo) document.querySelector(`.tela-erros [data-foco="${antigo}"]`)?.focus({ preventScroll: true });
}
function abrirMeusErros() { sairDoJogo(); mostrarMeusErros(); document.getElementById("erros-titulo")?.focus({ preventScroll: true }); if (typeof CURSO === "undefined" && lerMeusErros().partidas.some(p => p.ok)) carregarEscola().then(() => { if (naTelaDeErros() && !ERROS.rodando) mostrarMeusErros(); }).catch(() => {}); }
// A partida abre na Análise, com selos, gráfico e as três melhores ideias.
function reverMinhaPartida(p) { carregarAberturas(); novaAnalise(INICIAL, [...p.l], p.br ? [EU.membro.nome, p.outro] : [p.outro, EU.membro.nome]); LIVRE.p.colada = true; LIVRE.baixo = p.br; lerAnalise(); document.getElementById("analise-titulo")?.focus({ preventScroll: true }); }
