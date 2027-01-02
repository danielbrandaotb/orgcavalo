/* ============================================================
   js/curso.js  —  ESCOLA O.C. (página estudo.html)
   Atualizado em 02/01/2027 às 11:44
   As lições ficam em dados/curso/, uma lista por módulo, e só são
   baixadas quando alguém abre o módulo.
   Endereços: estudo.html#aula/garfo/0, #licao/garfo, #modulo/taticas, #revisao, #nivel,
   #aberturas, #prova/taticas, #apresentacoes e #apresentacoes/peao. Os do treinador: js/repertorio.js.
   Só para membros: sem entrar com o ID-OC, todo endereço mostra telaDeMembros.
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
// a: linhas do treinador. o: repertório (js/repertorio.js). l: lições feitas. c: aulas da trilha. d: dias de estudo. rec: recorde da ofensiva. x: exercícios certos. r: o que volta para revisão. p: provas. u: última lição aberta.
const CHAVE_CURSO = "orgcavalo-curso", CURSO_VAZIO = () => ({ l: {}, c: {}, x: {}, r: {}, p: {}, a: {}, o: {}, d: [], rec: 0, u: "", n: 0, z: "" });
const limparCurso = x => { const o = k => x?.[k] && typeof x[k] === "object" && !Array.isArray(x[k]) ? x[k] : {}, so = (y, f) => Object.fromEntries(Object.entries(y).filter(([, v]) => f(v))); return { l: so(o("l"), v => DATA_CERTA.test(v)), c: so(o("c"), v => DATA_CERTA.test(v)), x: so(o("x"), v => v === 1), r: so(o("r"), v => v && DATA_CERTA.test(v.em) && acharLicao(v.l) && Number.isInteger(v.passo)), p: so(o("p"), v => v && Number.isInteger(v.c) && Number.isInteger(v.t) && DATA_CERTA.test(v.em)), a: limparLinhas(o("a")), o: limparLados(o("o")), d: Array.isArray(x?.d) ? x.d.filter(v => DATA_CERTA.test(v)) : [], rec: Number.isInteger(x?.rec) ? Math.min(9999, Math.max(0, x.rec)) : 0, u: acharLicao(x?.u) ? x.u : "", n: [1, 2, 3].includes(x?.n) ? x.n : 0, z: /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(x?.z) ? x.z : "" }; };
// Cada ID-OC tem a sua gaveta. O que foi guardado antes disso fica com quem entrar primeiro neste aparelho.
const gavetaDe = m => `${CHAVE_CURSO}:${m.id_publico}`;
function adotarAntigo() { try { const a = localStorage.getItem(CHAVE_CURSO), g = gavetaDe(EU.membro); if (a && !localStorage.getItem(g)) localStorage.setItem(g, JSON.stringify({ ...JSON.parse(a), n: nivelEscolhido })); if (a) localStorage.removeItem(CHAVE_CURSO); } catch { /* sem armazenamento */ } }
let progressoSolto = CURSO_VAZIO();   // sem membro não há gaveta: nada é gravado
function lerCurso() {
  if (!EU.membro) return progressoSolto;
  try { return limparCurso(JSON.parse(localStorage.getItem(gavetaDe(EU.membro)))); } catch { return CURSO_VAZIO(); }
}
function mudarCurso(f) { const x = lerCurso(); f(x); if (!EU.membro) progressoSolto = x; else { try { localStorage.setItem(gavetaDe(EU.membro), JSON.stringify(x)); } catch { /* sem armazenamento */ } prepararEnvio(); } return x; }
// Errou: volta amanhã, depois em 3, 7 e 21 dias. Acertou todas: sai da lista.
function agendar(chave, dados, limpo) {
  mudarCurso(x => { const antes = x.r[chave]; if (!limpo) x.r[chave] = { ...dados, passo: 0, em: somarDias(hojeTreino(), ESPERAS[0]) }; else if (antes) { if (antes.passo + 1 >= ESPERAS.length) delete x.r[chave]; else x.r[chave] = { ...antes, passo: antes.passo + 1, em: somarDias(hojeTreino(), ESPERAS[antes.passo + 1]) }; } });
}
const paraRever = () => [...Object.entries(lerCurso().r).filter(([, v]) => v.em <= hojeTreino() && acharLicao(v.l)), ...linhasParaRever().map(k => ["abertura:" + k, {}])];
// O rating do teste ou a força do treino dizem por onde começar.
function nivelDoAluno() { const t = lerProgresso(), r = t.testes.at(-1)?.r || (t.tentados > 9 ? t.forca : 0); return r ? { r, n: r < 1000 ? 1 : r < 1500 ? 2 : 3 } : null; }
// O nível acompanha o ID-OC. Sem escolha, a página pergunta. nivelEscolhido é de quando a Escola era aberta a visitantes.
const CHAVE_NIVEL = "orgcavalo-curso-nivel"; let nivelEscolhido = 0; try { nivelEscolhido = Number(localStorage.getItem(CHAVE_NIVEL)) || 0; } catch { /* sem armazenamento */ }
const meuNivel = () => EU.membro ? lerCurso().n : [1, 2, 3].includes(nivelEscolhido) ? nivelEscolhido : 0, noNivel = l => l.n >= (meuNivel() || 1);
function gravarNivel(n) { if (EU.membro) { mudarCurso(x => { x.n = n; }); return; } nivelEscolhido = n; try { localStorage.setItem(CHAVE_NIVEL, n); } catch { /* vale só nesta visita */ } }

// Lição feita: terminou todas as aulas dela, ou passou na prova da trilha. Cada lição tem aulas curtas (campo c do índice).
const licaoFeita = (x, l) => Boolean(x.l[l.id] || x.p[l.m]?.ok), aulaFeita = (x, l, k) => licaoFeita(x, l) || Boolean(x.c[`${l.id}/${k}`]);
const aulasFeitas = (x, l) => l.c.filter((_, k) => aulaFeita(x, l, k)).length;
// A próxima aula: a da lição que ficou aberta ou a primeira que falta no nível. Em uma trilha só, se vier o id.
function proximaAula(trilha) {
  const x = lerCurso(), livres = LICOES.filter(l => !licaoFeita(x, l) && noNivel(l) && (!trilha || l.m === trilha)), l = livres.find(y => y.id === x.u) || livres[0];
  return l ? { l, k: l.c.findIndex((_, k) => !aulaFeita(x, l, k)) } : null;
}
function marcarAula(l, k) { mudarCurso(x => { x.c[`${l.id}/${k}`] = hojeTreino(); x.u = l.id; if (l.c.every((_, i) => x.c[`${l.id}/${i}`])) { x.l[l.id] ||= hojeTreino(); x.u = ""; } marcarDia(x); }); }

// Ofensiva: dias seguidos de estudo. Uma falta é perdoada, desde que a anterior tenha mais de uma semana.
const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
function contarOfensiva(dias, hoje) {
  let n = 0, antes = "", perdao = "", recorde = 0; const perdoa = falta => !perdao || diasEntre(perdao, falta) >= 7;
  for (const d of [...new Set(dias)].filter(x => x <= hoje).sort()) { const pulo = antes ? diasEntre(antes, d) : 9, falta = antes && somarDias(antes, 1); if (pulo === 1) n++; else if (pulo === 2 && perdoa(falta)) { n++; perdao = falta; } else { n = 1; perdao = ""; } antes = d; recorde = Math.max(recorde, n); }
  const parado = antes ? diasEntre(antes, hoje) : 9, viva = parado <= 1 || parado === 2 && perdoa(somarDias(antes, 1));
  return { n: viva ? n : 0, recorde, hoje: parado === 0, perdoada: viva && parado === 2 };
}
function marcarDia(x) { x.d = [...new Set([...x.d, hojeTreino()])].sort().slice(-800); x.rec = Math.max(x.rec, contarOfensiva(x.d, hojeTreino()).n); }
const minhaOfensiva = () => { const x = lerCurso(), o = contarOfensiva(x.d, hojeTreino()); return { ...o, recorde: Math.max(o.recorde, x.rec), dias: x.d }; };
const emDias = n => `${n} ${n === 1 ? "dia" : "dias"}`;

// Cópia do progresso, para levar a outro aparelho. Abrir junta com o que já existe: nada é perdido.
const DATA_CERTA = /^\d{4}-\d\d-\d\d$/;
function baixarCopia() {
  const b = new Blob([JSON.stringify({ copia: "escola-orgcavalo", membro: EU.membro.id_publico, dados: lerCurso() })], { type: "application/json" }), url = URL.createObjectURL(b), a = criar("a", { href: url, download: `escola-oc-${EU.membro.id_publico}.json` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function juntarCopia(texto) {
  let c; try { c = JSON.parse(texto); } catch { c = null; } if (c?.copia !== "escola-orgcavalo" || !c.dados || typeof c.dados !== "object") return "Este arquivo não é uma cópia da Escola.";
  if (c.membro !== EU.membro.id_publico) return "Esta cópia é de outro membro."; const y = limparCurso(c.dados);
  mudarCurso(x => juntarProgresso(x, y)); return "";
}
// Junta dois progressos sem perder nada. Se um deles foi reiniciado depois, o anterior não volta.
function juntarProgresso(x, y) {
  if (y.z > x.z) Object.assign(x, structuredClone(y)); else if (y.z === x.z) {
    x.l = { ...y.l, ...x.l }; x.c = { ...y.c, ...x.c }; x.x = { ...y.x, ...x.x }; x.r = { ...y.r, ...x.r }; for (const [m, p] of Object.entries(y.p)) if (!x.p[m] || p.ok && !x.p[m].ok) x.p[m] = p; juntarLinhas(x, y);
    x.d = [...new Set([...x.d, ...y.d])].sort().slice(-800); x.rec = Math.max(x.rec, y.rec); x.u ||= y.u; x.n ||= y.n;
  }
}

// ---------- 1B. Progresso pelo ID-OC, em qualquer aparelho ----------
// Vai para uma tabela do Baserow só da Escola: formulário público para enviar e lista pública para ler.
// O conteúdo sai daqui trancado com o ID completo (com o PIN). Quem olha a lista vê a matrícula e texto embaralhado.
const NUVEM = { estado: "", chave: null, dono: "", campos: null, pronto: null, timer: 0, ultimo: 0, mudou: false, vez: 0 };
const pedaco = url => encodeURIComponent((url || "").split(/[?#]/)[0].replace(/\/+$/, "").split("/").pop()), VISTAS = "https://api.baserow.io/api/database/views/";
const nuvemLigada = () => /^https:\/\/\S+\/form\//.test(CONFIG.escolaFormulario || "") && /^https:\/\/\S+\/public\/grid\//.test(CONFIG.escolaLista || ""), emTexto = b => { let s = ""; for (const c of new Uint8Array(b)) s += String.fromCharCode(c); return btoa(s); }, emBytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function chaveDaNuvem() {
  if (NUVEM.dono === EU.codigo && NUVEM.chave) return NUVEM.chave; const dono = EU.codigo, k = await crypto.subtle.importKey("raw", new TextEncoder().encode(dono), "PBKDF2", false, ["deriveKey"]);
  const chave = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode("escola-orgcavalo"), iterations: 210000 }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]); NUVEM.chave = chave; NUVEM.dono = dono; return chave;
}
const pedirJson = async (url, o = {}) => { const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15000), ...o }); if (!r.ok) throw new Error("erro " + r.status); return r.json(); };
async function camposDaNuvem() {
  if (NUVEM.campos) return NUVEM.campos; const l = (await pedirJson(`${VISTAS}form/${pedaco(CONFIG.escolaFormulario)}/submit/`)).fields.map(f => f.field), curto = l.find(f => f.type === "text"), longo = l.find(f => f.type === "long_text");
  if (!curto || !longo) throw new Error("faltam campos"); return NUVEM.campos = { curto: `field_${curto.id}`, longo: `field_${longo.id}` };
}
async function trancar(x) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await chaveDaNuvem(), new TextEncoder().encode(JSON.stringify(x))); return `escola1.${emTexto(iv)}.${emTexto(c)}`; }
async function abrirTrancado(t) { const [v, iv, c] = String(t).split("."); if (v !== "escola1" || !c) return null; try { return limparCurso(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: emBytes(iv) }, await chaveDaNuvem(), emBytes(c))))); } catch { return null; } }
// O envio mais novo que abre com este ID. O que outra pessoa mandar com a matrícula alheia não abre, e é ignorado.
async function lerDaNuvem() {
  const c = await camposDaNuvem(), m = EU.membro.id_publico, url = n => `${VISTAS}grid/${pedaco(CONFIG.escolaLista)}/public/rows/?limit=50&offset=${n}&filter__${c.curto}__equal=${encodeURIComponent("escola " + m)}`;
  let r = await pedirJson(url(0)); if (r.count > 50) r = await pedirJson(url(r.count - 50)); for (const l of r.results.sort((a, b) => b.id - a.id)) { if (l[c.curto] !== "escola " + m) continue; const x = await abrirTrancado(l[c.longo]); if (x) return x; } return null;
}
// Nestas telas a pessoa está no meio de alguma coisa: entrar ou sincronizar não recomeça a tela.
const NO_MEIO = /^#(licao|aula|prova|revisao|aberturas|apresentacoes|treinador\/treinar|abertura\/[^/]+\/\w+\/)/;
function mudarEstadoDaNuvem(e) { NUVEM.estado = e; const p = document.querySelector(".estado-nuvem"); if (p) p.textContent = textoDaNuvem(); }
const textoDaNuvem = () => ({ salvo: "Guardado no seu ID-OC. Entre com ele em qualquer aparelho para continuar.", enviando: "Guardando no seu ID-OC…", espera: "Vai para o seu ID-OC em instantes ou quando você sair da página.", falta: "Ainda não foi para o seu ID-OC. Está neste aparelho e vai assim que a internet voltar." })[NUVEM.estado] || "Procurando o seu progresso…";
// Deixa o envio pronto, para dar tempo mesmo se a pessoa fechar a página. Manda no máximo a cada 5 minutos ou ao sair.
function prepararEnvio() {
  if (!nuvemLigada() || !EU.membro || !EU.codigo) return; NUVEM.mudou = true; NUVEM.pronto = null; mudarEstadoDaNuvem("espera"); clearTimeout(NUVEM.timer); const vez = ++NUVEM.vez, m = EU.membro.id_publico;
  NUVEM.timer = setTimeout(async () => { try { const c = await camposDaNuvem(), t = await trancar(lerCurso()); if (vez !== NUVEM.vez) return; NUVEM.pronto = JSON.stringify({ [c.curto]: "escola " + m, [c.longo]: t }); if (document.hidden || Date.now() - NUVEM.ultimo > 3e5) enviarParaNuvem(); else NUVEM.timer = setTimeout(enviarParaNuvem, 3e5 - (Date.now() - NUVEM.ultimo)); } catch { mudarEstadoDaNuvem("falta"); } }, 1200);
}
async function enviarParaNuvem() {
  const corpo = NUVEM.pronto; if (!corpo) return; NUVEM.pronto = null; clearTimeout(NUVEM.timer); const vez = NUVEM.vez, antes = NUVEM.ultimo; NUVEM.ultimo = Date.now(); mudarEstadoDaNuvem("enviando");
  try { await pedirJson(`${VISTAS}form/${pedaco(CONFIG.escolaFormulario)}/submit/`, { method: "POST", keepalive: corpo.length < 6e4, headers: { "Content-Type": "application/json" }, body: corpo }); if (vez === NUVEM.vez) NUVEM.mudou = false; mudarEstadoDaNuvem("salvo"); } catch { NUVEM.ultimo = antes; if (vez === NUVEM.vez) NUVEM.pronto = corpo; mudarEstadoDaNuvem("falta"); }
}
// Ao entrar: busca o que está no ID-OC, junta com o deste aparelho e devolve se faltava algo lá.
async function sincronizar() {
  if (!nuvemLigada() || !EU.membro || !EU.codigo) return; const m = EU.membro;
  try {
    const la = await lerDaNuvem(); if (EU.membro !== m) return; const antes = JSON.stringify(lerCurso()), x = lerCurso(), igual = (a, b) => { const o = y => JSON.stringify(Object.keys(y).sort().map(k => [k, y[k] && typeof y[k] === "object" && !Array.isArray(y[k]) ? Object.entries(y[k]).sort((p, q) => p[0] < q[0] ? -1 : 1) : y[k]])); return o(a) === o(b); };
    if (la) juntarProgresso(x, la); if (la && !igual(JSON.parse(antes), x)) { try { localStorage.setItem(gavetaDe(m), JSON.stringify(x)); } catch { /* sem armazenamento */ } if (!NO_MEIO.test(location.hash)) abrirEndereco(); }
    if (la ? igual(la, x) : igual(x, CURSO_VAZIO())) mudarEstadoDaNuvem("salvo"); else prepararEnvio();
  } catch { mudarEstadoDaNuvem("falta"); }
}
// Quem escolheu o nível como visitante, quando a Escola era aberta, não precisa escolher de novo.
function nivelDoVisitante() { if (EU.membro && !lerCurso().n && [1, 2, 3].includes(nivelEscolhido)) { mudarCurso(x => { x.n = nivelEscolhido; }); if (document.querySelector(".niveis")) abrirEndereco(); } }
document.addEventListener("visibilitychange", () => { if (document.hidden) enviarParaNuvem(); });
window.addEventListener("online", () => { if (NUVEM.mudou || NUVEM.estado === "falta") sincronizar(); });

// Reiniciar: só com a palavra escrita. A hora fica anotada, para o progresso velho de outro aparelho não voltar.
function pedirReinicio() {
  const d = document.getElementById("area-membro"), palavra = criar("input", { type: "text", id: "palavra-reiniciar", autocomplete: "off", autocapitalize: "characters", spellcheck: "false", "aria-describedby": "reiniciar-erro" }), erro = criar("p", { id: "reiniciar-erro", classe: "erro-campo", role: "alert" }), x = lerCurso();
  const f = criar("form", { classe: "formulario" }, criar("label", { for: "palavra-reiniciar", texto: "Para confirmar, escreva REINICIAR" }), palavra, erro, criar("div", { classe: "acoes" }, criar("button", { classe: "botao" }, "Apagar e recomeçar"), botaoCurso("Cancelar", () => d.close(), "botao contorno")));
  f.addEventListener("submit", e => { e.preventDefault(); if (palavra.value.trim().toUpperCase() !== "REINICIAR") { erro.textContent = "Escreva REINICIAR para confirmar. Nada foi apagado."; palavra.focus(); return; } mudarCurso(y => { Object.keys(y).forEach(k => delete y[k]); Object.assign(y, CURSO_VAZIO(), { z: new Date().toISOString() }); }); NUVEM.ultimo = 0; d.close(); if (/^#?(inicio)?$/.test(location.hash)) abrirEndereco(); else irPara("inicio"); });
  d.replaceChildren(botaoCurso("×", () => d.close(), "fechar", { "aria-label": "Fechar" }), criar("h2", { id: "area-titulo", texto: "Reiniciar o progresso?" }), criar("p", { texto: `Você vai perder as aulas feitas (${LICOES.reduce((s, l) => s + aulasFeitas(x, l), 0)}), os exercícios certos (${Object.keys(x.x).length}), a ofensiva de ${emDias(minhaOfensiva().n)}, o recorde, as provas, a revisão e o treinador de aberturas da Escola, em todos os aparelhos. Não dá para desfazer.` }), criar("p", { classe: "apoio", texto: "Treinar, o rating e os torneios não mudam." }), f); if (!d.open) d.showModal(); palavra.focus();
}

// ---------- 2. Peças da página ----------
const CASA = { atual: "", partida: null, teclas: null, virar: null, vez: 0 };
const pagina = (...x) => { document.getElementById("curso").replaceChildren(...x.flat(4).filter(Boolean)); };
const botaoCurso = (rotulo, f, classe = "botao", mais = {}) => criar("button", { type: "button", classe, aoClicar: f, ...mais }, rotulo);
const irPara = h => { location.hash = h; };
const corDaCasa = c => criar("span", { classe: "cor-peca " + (c ? "brancas" : "pretas"), "aria-hidden": "true" });
const NIVEL_CURSO = ["", "Iniciante", "Intermediário", "Avançado"], NOME_NIVEL = ["", "Peão", "Cavalo", "Dama"];
const barraDe = (feito, total) => criar("span", { classe: "barra-curso", role: "img", "aria-label": `${feito} de ${total}` }, criar("i", { style: `width:${total ? feito / total * 100 : 0}%` }));

// Primeira visita: escolher o nível. Dá para trocar depois, no lado da trilha.
const TEXTO_NIVEL = ["", "Ainda perco peças sem perceber. Quero começar do começo.", "Já conheço o básico e quero parar de errar.", "Quero calcular fundo e estudar teoria."];
function escolhaDeNivel(aoEscolher) {
  const a = nivelDoAluno();
  return criar("div", { classe: "niveis", role: "group", "aria-label": "Nível" }, [1, 2, 3].map(n => botaoCurso([criar("span", { classe: "retrato", "aria-hidden": "true" }, desenharPeca("PNQ"[n - 1])), criar("span", {}, criar("strong", { texto: NOME_NIVEL[n] }), criar("span", { classe: "apoio", texto: NIVEL_CURSO[n] }), criar("span", { texto: TEXTO_NIVEL[n] }), a?.n === n && criar("b", { texto: `Combina com o seu rating estimado, ${a.r}` }))], () => { gravarNivel(n); aoEscolher(); }, "", { "aria-pressed": String(n === meuNivel()) })));
}
function telaDeNivel() {
  document.title = "Seu nível — Escola O.C.";
  pagina(meuNivel() > 0 && voltarPara("", "Escola O.C."), criar("div", { classe: "cabeca" + (meuNivel() ? " curta" : "") }, criar("h1", { texto: meuNivel() ? "Trocar de nível" : "Escola O.C." }), criar("p", { texto: meuNivel() ? "O que você já fez continua guardado." : `O curso de xadrez do clube. São ${LICOES.length} lições, em aulas de uns 5 minutos. Escolha por onde começar; dá para trocar quando quiser.` })),
    escolhaDeNivel(() => { if (/^#nivel/.test(location.hash)) irPara("inicio"); else abrirEndereco(); }), EU.membro && !nivelDoAluno() && criar("p", { classe: "apoio aviso-curso" }, "Em dúvida? ", criar("a", { classe: "seguir", href: "./#treinar" }, "Faça o teste de rating em Treinar"), "."), criar("p", { classe: "aviso-curso" }, criar("a", { classe: "seguir", href: "#aberturas" }, "Ir direto para a biblioteca de aberturas")));
}

// A trilha: uma casa por aula. Nada fica trancado.
const TIPO_AULA = { e: "Estudo", t: "Treino", j: "Contra o Cavalo", p: "Prova" };
const DESENHO_AULA = { e: '<path d="M12 6.500C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500zM12 6.500V20"/>', t: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="3.500"/>', p: '<path d="M7.500 4h9v5.500a4.500 4.500 0 0 1-9 0zM7.500 6H4v1.500A3.500 3.500 0 0 0 7.500 11M16.500 6H20v1.500a3.500 3.500 0 0 1-3.500 3.500M12 14v3.500M8 20.500h8"/>', f: '<path d="M5 12.500l4.500 4.500L19 7.500"/>' };
function desenhoDaAula(t) { if (t === "j") return desenharPeca("N"); const m = document.createElement("template"); m.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${DESENHO_AULA[t]}</svg>`; return m.content.firstChild; }
const CURVA = [0, 1, 2, 3, 2, 1];
function casaDaTrilha(tipo, { href, titulo, detalhe, feita, atual, n }) {
  return criar("li", { style: `--curva:${CURVA[n % CURVA.length]}` }, criar("a", { href, classe: ["casa-trilha", feita ? "feita" : "", atual ? "atual" : ""].join(" "), "aria-current": atual && "step" }, criar("span", { classe: "bola" }, desenhoDaAula(feita ? "f" : tipo)), criar("span", {}, atual && criar("b", { texto: "Próxima" }), criar("strong", {}, comLances(titulo)), criar("span", { classe: "apoio", texto: detalhe }), feita && criar("span", { classe: "oculto", texto: "feita" }))));
}
function nomeDaAula(l, k) { const [t, a] = l.c[k], iguais = l.c.filter(c => c[0] === t).length, qual = l.c.slice(0, k + 1).filter(c => c[0] === t).length; return t === "j" ? "Contra o Cavalo" + (iguais > 1 ? ` ${qual}` : "") : TIPO_AULA[t] + (iguais > 1 ? ` ${qual}` : ""); }
function trilhaDe(m, x) {
  const prox = proximaAula(m.id), dela = LICOES.filter(l => l.m === m.id), minhas = dela.filter(noNivel), antes = dela.filter(l => !noNivel(l)), p = x.p[m.id]; let n = 0;
  const bloco = l => criar("section", { classe: "licao-trilha" }, criar("div", {}, criar("h3", { texto: l.t }), criar("p", { classe: "apoio", texto: l.ideia }), criar("a", { classe: "seguir", href: "#licao/" + l.id, "aria-label": `Ver a lição inteira: ${l.t}` }, "Ver inteira ou apresentar")),
    criar("ol", {}, l.c.map((_, k) => casaDaTrilha(l.c[k][0], { href: `#aula/${l.id}/${k}`, titulo: nomeDaAula(l, k), detalhe: `${l.c[k].at(-1)} min`, feita: aulaFeita(x, l, k), atual: prox?.l.id === l.id && prox.k === k, n: n++ }))));
  return [...minhas.map(bloco), !minhas.length && criar("p", { classe: "nota-aprovacao", texto: "Todas as lições desta trilha são mais fáceis que o seu nível. Elas continuam abertas." }),
    criar("section", { classe: "licao-trilha" }, criar("div", {}, criar("h3", { texto: "Prova da trilha" }), criar("p", { classe: "apoio", texto: p ? `${p.ok ? "Você passou" : "Ainda não passou"}: ${p.c} de ${p.t}, em ${p.em.split("-").reverse().join("/")}.` : "Dez questões. Com 8 certas, a trilha conta como feita e sai o certificado." }), p?.ok && EU.membro && botaoCurso("Baixar certificado", () => baixarDiploma(m, p), "seguir")),
      criar("ol", {}, casaDaTrilha("p", { href: "#prova/" + m.id, titulo: p?.ok ? "Fazer de novo" : "Fazer a prova", detalhe: "10 min", feita: p?.ok, atual: !prox && minhas.length > 0 && !p?.ok, n: n++ }))),
    antes.length > 0 && criar("details", { classe: "abaixo", open: !minhas.length }, criar("summary", { texto: `Mais fáceis que o seu nível (${antes.length})` }), antes.map(bloco))];
}
function quadroDaOfensiva() {
  const o = minhaOfensiva(), hoje = hojeTreino(), semana = [...Array(7).keys()].map(i => somarDias(hoje, i - 6));
  return criar("section", { classe: "ofensiva" + (o.hoje ? " acesa" : "") }, criar("h2", { texto: "Ofensiva" }), criar("p", { classe: "dias-seguidos" }, criar("strong", { texto: o.n }), ` ${o.n === 1 ? "dia seguido" : "dias seguidos"}`),
    criar("ol", { "aria-label": "Últimos 7 dias" }, semana.map(d => { const fez = o.dias.includes(d); return criar("li", { classe: (fez ? "fez" : "") + (d === hoje ? " hoje" : "") }, criar("span", { texto: "DSTQQSS"[new Date(d + "T12:00").getDay()] }), criar("span", { classe: "oculto", texto: `${d.split("-").reverse().join("/")}: ${fez ? "estudou" : "não estudou"}` })); })),
    criar("p", { classe: "apoio", texto: `${o.hoje ? "Hoje já está garantido." : o.perdoada ? "Ontem ficou perdoado. Estude hoje para não perder." : o.n ? "Faça uma aula ou a revisão para manter." : "Faça uma aula ou a revisão para começar."} Recorde: ${emDias(o.recorde)}. Uma falta por semana é perdoada.` }));
}
function quadroDaCopia() {
  const aviso = criar("p", { classe: "apoio", role: "status" }), arquivo = criar("input", { type: "file", accept: ".json,application/json", classe: "oculto", id: "abrir-copia", tabindex: "-1", "aria-label": "Arquivo da cópia" });
  arquivo.addEventListener("change", async () => { const f = arquivo.files[0]; arquivo.value = ""; if (!f) return; const erro = f.size > 2e6 ? "Este arquivo não é uma cópia da Escola." : juntarCopia(await f.text()); if (erro) { aviso.textContent = erro; return; } telaInicial(); const a = document.querySelector(".copia [role=status]"); if (a) { a.closest("details").open = true; a.textContent = "Cópia aberta. O progresso foi juntado com o deste aparelho."; } });
  return criar("details", { classe: "copia" }, criar("summary", { texto: "Usar em outro aparelho" }), criar("p", { classe: "apoio", texto: "O progresso fica só neste navegador. Baixe uma cópia e abra no outro aparelho." }), criar("div", { classe: "acoes" }, botaoCurso("Baixar cópia", () => { baixarCopia(); aviso.textContent = "Cópia baixada."; }, "botao contorno menor"), botaoCurso("Abrir cópia", () => arquivo.click(), "botao contorno menor")), arquivo, aviso);
}
function telaInicial(id) {
  if (!meuNivel()) { telaDeNivel(); return; }
  const x = lerCurso(), geral = proximaAula(), m = acharModulo(id) || acharModulo(geral?.l.m) || CURSO.modulos[0], minhas = LICOES.filter(noNivel), feitas = minhas.filter(l => licaoFeita(x, l)).length, rever = paraRever().length, prox = proximaAula(m.id), i = CURSO.modulos.indexOf(m);
  document.title = id ? `${m.t} — Escola O.C.` : "Escola O.C. — Organização Cavalo";
  const conta = y => { const l = LICOES.filter(z => z.m === y.id && noNivel(z)); return [l.reduce((s, z) => s + aulasFeitas(x, z), 0), l.reduce((s, z) => s + z.c.length, 0)]; }, [f, t] = conta(m);
  const continuar = prox && botaoCurso(aulasFeitas(x, prox.l) || f ? "Continuar" : "Começar", () => irPara(`aula/${prox.l.id}/${prox.k}`));
  pagina(criar("div", { classe: "escola" },
    criar("div", { classe: "trilha" }, criar("div", { classe: "nome-trilha" }, criar("p", { classe: "apoio", texto: `Escola O.C., trilha ${i + 1} de ${CURSO.modulos.length}` }), criar("h1", { texto: m.t }), criar("p", { texto: `${m.s}. ${m.d}` }), t > 0 && criar("p", { classe: "pe-modulo" }, barraDe(f, t), criar("span", { texto: x.p[m.id]?.ok ? "Trilha feita" : `${f} de ${t} aulas` })),
      criar("div", { classe: "acoes" }, continuar || criar("a", { classe: "botao", href: "#prova/" + m.id }, x.p[m.id]?.ok ? "Refazer a prova" : "Fazer a prova"), continuar && !x.p[m.id] && criar("a", { classe: "seguir", href: "#prova/" + m.id }, "Já sei isso: pular com a prova"))), trilhaDe(m, x)),
    criar("aside", { classe: "lado-escola", "aria-label": "Seu estudo" }, quadroDaOfensiva(),
      criar("section", {}, criar("h2", { texto: "Revisão do dia" }), criar("p", { classe: "apoio", texto: rever ? `${rever} ${rever === 1 ? "item voltou" : "itens voltaram"} para você acertar.` : "Nada para hoje. O que você errar volta aqui." }), rever > 0 && criar("div", { classe: "acoes" }, botaoCurso(`Revisar ${rever}`, () => irPara("revisao"), "botao menor"))),
      criar("section", {}, criar("h2", { texto: "Seu nível" }), criar("p", {}, criar("strong", { texto: NOME_NIVEL[meuNivel()] }), ` (${NIVEL_CURSO[meuNivel()].toLowerCase()})`), criar("dl", { classe: "numeros-curso" }, [["Lições feitas", `${feitas} de ${minhas.length}`], ["Exercícios certos", String(Object.keys(x.x).length)]].map(([r, v]) => criar("div", {}, criar("dt", { texto: r }), criar("dd", { texto: v })))), criar("a", { classe: "seguir", href: "#nivel" }, "Trocar de nível")),
      criar("section", {}, criar("h2", { texto: "Aberturas" }), criar("p", { classe: "apoio", texto: "Monte o seu repertório, aprenda o motivo de cada lance e treine contra o Cavalo." }), criar("div", { classe: "acoes botoes-aberturas" }, criar("a", { classe: "botao menor", href: "#treinador" }, "Treinar aberturas"), criar("a", { classe: "botao contorno menor", href: "#gambitos" }, "Refutar gambitos"), criar("a", { classe: "botao contorno menor", href: "#aberturas" }, "Abrir a biblioteca"))),
      criar("section", {}, criar("h2", { texto: "Apresentações" }), criar("p", { classe: "apoio", texto: "Três aulas prontas, de uns 40 minutos, para dar na frente da turma." }), criar("a", { classe: "botao contorno menor", href: "#apresentacoes" }, "Ver as apresentações")), EU.membro && criar("section", {}, criar("h2", { texto: "Seu progresso" }), nuvemLigada() ? criar("p", { classe: "apoio estado-nuvem", role: "status", texto: textoDaNuvem() }) : quadroDaCopia(), criar("button", { type: "button", classe: "seguir", aoClicar: pedirReinicio }, "Reiniciar progresso")))),
    criar("h2", { classe: "todas-trilhas", texto: "Todas as trilhas" }),
    criar("ol", { classe: "modulos" }, CURSO.modulos.map(y => { const [g, h] = conta(y); return criar("li", {}, criar("a", { href: "#modulo/" + y.id, "aria-current": y === m && "true" }, criar("h3", { texto: y.t }), criar("p", { classe: "apoio", texto: `${y.s}. ${y.d}` }), criar("span", { classe: "pe-modulo" }, h > 0 && barraDe(g, h), criar("span", { texto: x.p[y.id]?.ok ? "Trilha feita ✓" : h ? `${g} de ${h} aulas` : "Abaixo do seu nível" })))); })));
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
  const t = tabuleiroDeJogo({ pos: x.pos, brancas, minhas: false, selos: SINAL_SELO[x.n] && x.pos.para >= 0 ? { [x.pos.para]: SINAL_SELO[x.n] } : {}, setas: x.s.filter(s => s.length === 4), setasIguais: true, aoTocar() {} });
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
    lugar.replaceChildren(criar("div", { classe: "partida exercicio aula" }, criar("div", {}, criar("div", { classe: "mesa" }, tabuleiroParado(x, (p.v === "b") !== virado), botaoDesenhar()),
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
  let de = -1, virado = false;
  const mover = (a, b) => { const { pos } = estado(); if (!lancesDa(pos, a).includes(b)) return; const uci = emCasa(a) + emCasa(b); de = -1; if (pos.casas[a].toUpperCase() === "P" && (b < 8 || b > 55)) escolherPromocao(uci, pos.brancas, tentar); else tentar(uci); };
  function desenhar() {
    const e = estado(); if (esperarArrasto(desenhar)) return;
    const t = tabuleiroDeJogo({ pos: e.pos, brancas, virado, de, minhas: !e.parado, dicaDe: e.dicaDe ?? -1, dicaPara: e.dicaPara ?? -1, selos: e.selos || {}, setas: e.setas || [], ameaca: e.ameaca || "", aoTocar: i => { const p = e.pos.casas[i]; if (de >= 0 && lancesDa(e.pos, de).includes(i)) { mover(de, i); return; } de = p && ehBranca(p) === brancas && de !== i ? i : -1; desenhar(); lugar.querySelector(`[data-casa="${i}"]`)?.focus({ preventScroll: true }); }, aoSoltar: mover });
    lugar.replaceChildren(criar("div", { classe: "partida exercicio aula" }, criar("div", {}, criar("div", { classe: "mesa" }, e.cima, t, e.baixo, botaoDesenhar())), criar("div", {}, ...lado().flat(3).filter(Boolean)))); mostrarAtual(lugar);
  }
  CASA.teclas = null; CASA.desenhar = desenhar; CASA.virar = () => { virado = !virado; desenhar(); }; return desenhar;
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
      criar("div", { classe: "acoes" }, fim ? botaoCurso("Próximo", () => aoFim(!errou), "botao", { id: "curso-seguir" }) : prova ? botaoCurso("Não sei", () => { errou = true; acabar(); }, "botao contorno") : [dica < 2 && botaoCurso(dica ? "Mostrar a casa" : "Dica", () => { dica++; errou = true; desenhar(); }, "botao contorno"), botaoCurso("Ver a solução", () => { errou = true; acabar(true); }, "seguir")]), opcoesDaMesa()] });
  function acabar(mostrou) { fim = true; if (k < lances.length) for (; k < lances.length; k++) pos = jogarUci(pos, lances[k]); recado = errou ? mostrou === true && !prova ? `Veja a solução. ${e.linha ? "Ele volta no fim da aula." : "Este exercício volta na revisão."}` : prova ? "Não foi desta vez." : e.linha ? "Agora sim. Ele volta no fim da aula." : "Agora sim. Este exercício volta na revisão." : "Isso!"; tipo = errou ? prova ? "ruim" : "" : "bom"; desenhar(); document.getElementById("curso-seguir")?.focus({ preventScroll: true }); }
  function tentar(u) {
    const d = jogarUci(pos, u), vale = u === lances[k] || ehMate(d);
    if (!vale && prova && outra) { outra = false; recado = `${emSan(pos, u)} pode até servir, mas não é o lance da lição. Você tem mais uma tentativa.`; desenhar(); return; }
    if (!vale) { errou = true; if (prova) { acabar(); return; } recado = `${emSan(pos, u)} ${e.linha ? "pode até servir, mas não é o lance da lição" : "não é o melhor"}. Tente de novo.`; tipo = "ruim"; desenhar(); return; }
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
    else if (semSaida(p)) acaba("Afogado: empate.", g.meta !== "vencer"); else if (semForca(p.casas)) acaba("Não há peças para dar mate: empate.", g.meta !== "vencer");
    else if (h.filter(x => chaveDa(x) === chaveDa(p)).length >= 3) acaba("A posição se repetiu três vezes: empate.", g.meta !== "vencer");
    else if (g.meta === "seguir" && meus() >= 15) acaba("Quinze lances jogados. Compare a posição com a do começo: o que melhorou?", true); else if (g.meta === "empatar" && meus() >= 30) acaba("Você segurou 30 lances. Posição defendida!", true); else if (g.meta === "vencer" && meus() >= 70) acaba("Passaram 70 lances sem decidir. Tente um caminho mais curto.", false);
    else if (g.meta === "vencer" && !sozinho && soRei(p.casas, !eu) && p.casas.some(x => x && ehBranca(x) === eu && /q/i.test(x)) && p.brancas !== eu && !p.casas.some((x, c) => x && ehBranca(x) === eu && /q/i.test(x) && atacada(p.casas, c, !eu))) acaba("O peão virou dama e o rei dele está sozinho. Posição ganha!", true);
    if (fim && ok && g.meta) mudarCurso(x => { x.x[`jogo-${licao.id}-${i}`] = 1; });
  }
  const aplicar = u => { tocarLance(emSan(pos(), u)); h.push(jogarUci(pos(), u)); uci.push(u); julgar(); };
  async function cavalo() {
    if (fim || pos().brancas === eu) return; pensando = true; falha = ""; desenhar(); const n = uci.length;
    try { const [u] = await Promise.all([lanceDoComputador(g.fen, uci, fenDe(pos()), g.elo), new Promise(r => setTimeout(r, 450))]); if (vez !== CASA.vez || uci.length !== n) return; pensando = false; aplicar(u); } catch (e) { if (e === PARADO || vez !== CASA.vez) return; pensando = false; falha = e.message; } desenhar();
  }
  const tentar = u => { aplicar(u); desenhar(); cavalo(); };
  const desenhar = mesaViva({ lugar, brancas: eu, estado: () => ({ pos: pos(), parado: Boolean(fim) || pensando || pos().brancas !== eu }), tentar,
    lado: () => [criar("h2", { tabindex: "-1", texto: g.t }), criar("p", {}, corDaCasa(eu), ` Você joga de ${eu ? "brancas" : "pretas"}. ${g.meta ? `Objetivo: ${g.meta === "seguir" ? "jogar 15 lances com o plano da lição" : g.meta}. O Cavalo joga com rating aproximado de ${g.elo}.` : "A abertura acabou. Agora é com você."}`), g.escolha?.(), recadoDe(falha || fim || (pensando ? "O Cavalo está pensando…" : reiEmXeque(pos().casas, pos().brancas) ? "Xeque." : ""), falha || fim && !ok ? "ruim" : fim ? "bom" : ""), uci.length > 0 && criar("p", { classe: "apoio", texto: `${meus()} ${meus() === 1 ? "lance" : "lances"}` }), !fim && g.plano?.(),
      criar("div", { classe: "acoes" }, falha && botaoCurso("Tentar de novo", cavalo), fim && ok && botaoCurso("Continuar", seguir, "botao", { id: "curso-seguir" }), (fim && !ok || uci.length > 1) && botaoCurso("Recomeçar", () => { pararMotor(); jogarPosicao(lugar, licao, i, seguir); }, fim && !ok ? "botao" : "botao contorno"), !fim && !pensando && uci.length > 1 && botaoCurso("Voltar um lance", () => { const n = pos().brancas === eu ? 2 : 1; h.splice(-n); uci.splice(-n); desenhar(); }, "botao contorno"), !(fim && ok) && botaoCurso(g.meta ? "Pular" : "Voltar à árvore", () => { pararMotor(); seguir(); }, "seguir")), opcoesDaMesa()] });
  desenhar(); cavalo();
}

// ---------- 7. A lição inteira ----------
// Lição de meio-jogo: as aberturas de onde ela nasce. A página da abertura mostra o caminho de volta.
const deOndeVem = l => l.vem && criar("p", { classe: "apoio de-onde" }, "Nasce destas aberturas: ", l.vem.flatMap(([e, t], i) => [i ? ", " : "", criar("a", { classe: "seguir", href: "#abertura/" + e }, t)]), ".");
const meioDaAbertura = e => LICOES.filter(l => l.vem?.some(x => x[0] === e));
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
  pagina(criar("div", { classe: "topo-licao" }, voltarPara("modulo/" + m.id, m.t), botaoCurso("Apresentar", () => apresentar(l), "botao contorno")), criar("h1", { classe: "titulo-licao", texto: l.t }), criar("p", { classe: "ideia", texto: l.ideia }), deOndeVem(l), trilho, lugar); ir(0);
}
function fimDaLicao(lugar, l) {
  mudarCurso(x => { x.l[l.id] = hojeTreino(); if (x.u === l.id) x.u = ""; marcarDia(x); }); const i = LICOES.findIndex(x => x.id === l.id), prox = LICOES.slice(i + 1).find(noNivel); CASA.desenhar = null;
  lugar.replaceChildren(criar("div", { classe: "fim-licao" }, criar("h2", { texto: "Para lembrar na próxima partida" }), criar("ul", { classe: "lembretes" }, l.lembre.map(t => criar("li", {}, comLances(t)))), criar("div", { classe: "acoes" }, prox && botaoCurso(`Próxima: ${prox.t}`, () => irPara("licao/" + prox.id), "botao", { id: "curso-seguir" }), botaoCurso("Ver a trilha", () => irPara("modulo/" + acharLicao(l.id).m), "botao contorno"))));
}

// ---------- 7B. Aula da trilha: uns 5 minutos, e o que errou volta no fim ----------
// Depois de ver uma parte, a pessoa joga o lance principal dela.
function suaVez(l, p, i) {
  const boas = p.m.map((x, k) => k).filter(k => numeroDoLance(p, k + 1).brancas === (p.v === "b") && ![2, 4, 6].includes(p.m[k].n)), fortes = boas.filter(k => p.m[k].n === 1 || p.m[k].n === 3), k = (fortes.length ? fortes : boas).at(-1); if (k === undefined) return null;
  return { id: `vez-${l.id}-${i}`, fen: fenDe(posicoesDaParte(p)[k].pos), l: p.m[k].u, pede: "Jogue o lance que você acabou de ver.", linha: 1 };
}
function itensDaAula(l, [tipo, a, b]) {
  if (tipo === "j") return [{ f: (e, s) => jogarPosicao(e, l, a, () => s(true)) }];
  const ex = (e, titulo) => ({ f: (lugar, s, volta) => fazerExercicio(lugar, e, { titulo, conta: volta ? "Você errou este. Agora vai." : "", aoFim: limpo => { if (!e.linha) { if (limpo && !volta) mudarCurso(x => { x.x[e.id] = 1; }); if (!volta) agendar("ex:" + e.id, { l: l.id }, limpo); } s(limpo); } }) });
  if (tipo === "t") return [...l.ex.slice(a, b), ...(b === l.ex.length ? doClube(l.id) : [])].map(e => ex(e, "Exercício"));
  const q = l.quiz || [], n = l.partes.length;
  return l.partes.slice(a, b).flatMap((p, j) => { const i = a + j, v = !p.d && suaVez(l, p, i);
    return [{ f: (e, s) => mostrarParte(e, l, i, () => s(true)) }, p.d && { f: (e, s) => treinarLinha(e, l, i, () => s(true)) }, v && ex(v, "Sua vez"), ...q.filter((_, c) => Math.ceil((c + 1) * n / q.length) - 1 === i).map(x => ({ f: (e, s, volta) => fazerPergunta(e, x, { titulo: volta ? "Você errou esta. Agora vai." : "Para pensar", aoFim: s }) }))].filter(Boolean); });
}
async function telaAula(id, k) {
  const info = acharLicao(id), casa = info?.c[k = Number(k)], endereco = location.hash; if (!casa) { irPara(info ? "licao/" + id : "inicio"); return; }
  document.title = `${info.t}, ${nomeDaAula(info, k)} — Escola O.C.`; pagina(criar("p", { classe: "vazio", texto: "Abrindo a aula…" })); let l;
  try { l = await lerLicao(id); } catch (e) { pagina(voltarPara("modulo/" + info.m, acharModulo(info.m).t), criar("p", { classe: "vazio", role: "alert", texto: e.message }), botaoCurso("Tentar de novo", () => telaAula(id, k))); return; }
  if (location.hash !== endereco) return; mudarCurso(x => { x.u = id; });
  const itens = itensDaAula(l, casa).map(x => ({ ...x, vezes: 0 })), total = itens.length, fila = [...itens], lugar = criar("div", { classe: "lugar-aula" }), barra = criar("div", { classe: "barra-aula" }); let certos = 0, primeira = 0;
  pagina(criar("div", { classe: "topo-aula" }, criar("a", { classe: "sair-aula", href: "#modulo/" + info.m, "aria-label": "Sair da aula" }, "×"), barra), criar("p", { classe: "apoio nome-aula", texto: `${l.t}, ${nomeDaAula(info, k).toLowerCase().replace("cavalo", "Cavalo")}` }), lugar);
  const um = () => {
    if (location.hash !== endereco) return; pararMotor(); ++CASA.vez; CASA.teclas = CASA.desenhar = null; barra.replaceChildren(barraDe(certos, total)); if (!fila.length) { fim(); return; }
    const it = fila.shift(); it.f(lugar, ok => { if (ok) { certos++; if (!it.vezes) primeira++; } else if (it.vezes < 2) fila.push(it); else certos++; it.vezes++; um(); }, it.vezes > 0); if (scrollY > 80) scrollTo(0, 0);
  };
  function fim() {
    const antes = minhaOfensiva(); marcarAula(info, k); const o = minhaOfensiva(), x = lerCurso(), toda = licaoFeita(x, info), prox = proximaAula(info.m) || proximaAula();
    lugar.replaceChildren(criar("div", { classe: "fim-licao fim-aula" }, criar("h2", { tabindex: "-1", texto: toda ? `Lição completa: ${l.t}` : "Aula completa" }), total > 1 && criar("p", { texto: primeira === total ? "Tudo certo de primeira." : `${primeira} de ${total} de primeira.${casa[0] === "t" ? " O que você errou volta também na revisão." : ""}` }),
      criar("p", { classe: "ganho-ofensiva" }, criar("strong", { texto: o.n }), ` ${o.n === 1 ? "dia" : "dias"} de ofensiva${antes.hoje ? "" : o.n > 1 && o.n === o.recorde ? ", o seu recorde" : ""}`), casa[0] === "e" && criar("div", {}, criar("h3", { texto: "Para lembrar" }), criar("ul", { classe: "lembretes" }, l.lembre.map(t => criar("li", {}, comLances(t)))), deOndeVem(l)),
      criar("div", { classe: "acoes" }, prox ? botaoCurso(prox.l.id === id ? `Próxima: ${nomeDaAula(prox.l, prox.k)}` : `Próxima: ${prox.l.t}`, () => irPara(`aula/${prox.l.id}/${prox.k}`), "botao", { id: "curso-seguir" }) : criar("a", { classe: "botao", href: "#prova/" + info.m }, "Fazer a prova da trilha"), criar("a", { classe: "botao contorno", href: "#modulo/" + info.m }, "Ver a trilha")))); lugar.querySelector("h2").focus({ preventScroll: true });
  }
  um();
}

// ---------- 8. Revisão e prova ----------
async function telaRevisao() {
  document.title = "Revisão — Escola O.C."; const lugar = criar("div", {}), fila = paraRever(), endereco = location.hash; let i = 0; pagina(voltarPara("", "Escola O.C."), criar("h1", { classe: "titulo-licao", texto: "Revisão" }), lugar);
  const um = async () => {
    if (location.hash !== endereco) return; if (i >= fila.length) { CASA.desenhar = null; if (fila.length) mudarCurso(marcarDia); lugar.replaceChildren(criar("p", { texto: fila.length ? `Revisão do dia feita. Ofensiva: ${emDias(minhaOfensiva().n)}. O que você acertou volta mais tarde; o que errou, amanhã.` : "Nada para revisar hoje. O que você errar nas lições aparece aqui." }), criar("div", { classe: "acoes" }, botaoCurso("Voltar à escola", () => irPara("")))); return; }
    const [chave, v] = fila[i++], [tipo, a, b, c] = chave.split(":"); let l;
    if (tipo === "abertura") { try { await carregarCurso("repertorio"); } catch (e) { lugar.replaceChildren(criar("p", { role: "alert", texto: e.message })); return; } if (location.hash !== endereco) return; const z = acharAbertura(a), y = z?.lados[b]?.linhas.find(y => y.id === c); if (!y) { mudarCurso(x => { delete x.a[`${a}:${b}:${c}`]; }); um(); return; } treinarAbertura(lugar, z, b, y, { seguir: um, rotulo: "Continuar" }); return; } try { l = await lerLicao(v.l); } catch (e) { lugar.replaceChildren(criar("p", { role: "alert", texto: e.message })); return; }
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
    if (i >= q.length) { const r = { c: certas, t: q.length, em: hojeTreino(), ok: certas >= minimo }; CASA.desenhar = null; mudarCurso(x => { if (!x.p[id]?.ok || r.ok) x.p[id] = r; marcarDia(x); });
      lugar.replaceChildren(criar("div", { classe: "fim-licao" }, criar("h2", { texto: r.ok ? `Você passou: ${certas} de ${q.length}` : `${certas} de ${q.length}. Faltou pouco ou muito, agora você sabe o quê.` }), criar("p", { texto: r.ok ? `A trilha ${m.t} conta como feita. ${EU.membro ? "O certificado já pode ser baixado." : "Membros do clube baixam o certificado com o nome."}` : `Para passar são ${minimo}. As questões mudam a cada tentativa.` }), criar("div", { classe: "acoes" }, r.ok && EU.membro && botaoCurso("Baixar certificado", () => baixarDiploma(m, r)), !r.ok && botaoCurso("Tentar de novo", () => telaProva(id)), botaoCurso("Ver a trilha", () => irPara("modulo/" + id), "botao contorno")))); return; }
    const x = q[i++], conta = `Questão ${i} de ${q.length}`, aoFim = ok => { if (ok) certas++; uma(); }; if (x.e) fazerExercicio(lugar, x.e, { titulo: x.e.linha ? "Qual é o lance?" : "Ache o melhor lance", conta: conta + (x.e.linha ? ". São duas tentativas." : ". Vale o primeiro lance."), prova: true, aoFim }); else fazerPergunta(lugar, x.p, { titulo: conta, aoFim });
  }; uma();
}
async function baixarDiploma(m, p) {
  const L = 1600, A = 1130, tela = criar("canvas", { width: L, height: A }), c = tela.getContext("2d"), tinta = TINTAS.claro; await Promise.all([document.fonts.load("800 60px Archivo"), document.fonts.load("400 30px Archivo")]).catch(() => {});
  c.fillStyle = "#fff"; c.fillRect(0, 0, L, A); c.strokeStyle = "#000"; c.lineWidth = 6; c.strokeRect(40, 40, L - 80, A - 80); const marca = await lerFigura("img/logo/cavalo.svg"); if (marca) { c.save(); c.filter = "invert(1)"; c.drawImage(marca, L / 2 - 75, 100, 150, 150); c.restore(); }
  c.textAlign = "center"; c.fillStyle = "#000"; const linha = (t, y, n, peso, larga, cor = "#000") => { c.fillStyle = cor; escreverCabendo(c, t, L / 2, y, L - 280, n, peso, larga, .5); };
  linha("Certificado", 360, 84, 800, true); linha("A Organização Cavalo certifica que", 450, 32, 400, false, tinta.apoio); linha(EU.membro.nome, 560, 76, 800, true); c.fillStyle = "#f2c230"; c.fillRect(L / 2 - 180, 596, 360, 8); linha("foi aprovado na trilha", 680, 32, 400, false, tinta.apoio); linha(m.t, 760, 56, 700, true); linha(`${m.s}, da Escola O.C., com ${p.c} acertos em ${p.t} na prova final.`, 830, 32, 400, false, tinta.apoio); linha(`${EU.membro.id_publico}, ${p.em.split("-").reverse().join("/")}`, 930, 28, 600, false); linha(rodapeDoClube(), 1020, 26, 400, false, tinta.apoio);
  tela.toBlob(b => { const url = URL.createObjectURL(b), a = criar("a", { href: url, download: `certificado-${m.id}.png` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); });
}

// ---------- 9. Biblioteca de aberturas ----------
async function telaAberturas() {
  document.title = "Aberturas — Escola O.C."; const lista = criar("ul", { classe: "achados-abertura" }), quadro = criar("div", {}), busca = criar("input", { type: "search", id: "busca-abertura", placeholder: "Siciliana, e4 c5, B20…", autocomplete: "off" }), aviso = criar("p", { classe: "apoio", role: "status", texto: "Abrindo a lista…" }), endereco = location.hash;
  pagina(voltarPara("", "Escola O.C."), criar("h1", { classe: "titulo-licao", texto: "Biblioteca de aberturas" }), criar("p", { classe: "ideia", texto: "Procure por nome, código ou lances. As principais têm lição completa nas trilhas De Brancas e De Pretas." }), criar("div", { classe: "biblioteca" }, criar("div", {}, criar("label", { classe: "oculto", for: "busca-abertura", texto: "Buscar abertura" }), busca, aviso, lista), quadro));
  try { await carregarCurso("biblioteca"); } catch (e) { aviso.textContent = e.message; return; } if (location.hash !== endereco) return;
  const todas = CURSO.biblioteca.trim().split("\n").map(x => { const [eco, nome, lances] = x.split("|"); return { eco, nome, lances, chave: simplificar(nome), jogo: lances.toLowerCase() }; }); let escolhida = null;
  const abrir = a => {
    escolhida = a; let pos = posicaoInicialDoCurso(), k; const sans = a.lances.split(" "), pp = montarPartida(a.lances), p = { m: [], v: /^(Defesa|Siciliana|Índia)/.test(a.nome) ? "p" : "b" };
    pp.slice(1).forEach(x => { const u = emCasa(x.de) + emCasa(x.para) + (/=([QRBN])/.exec(x.lance)?.[1].toLowerCase() || ""); p.m.push({ u }); }); const l = posicoesDaParte(p); k = l.length - 1;
    const ir = n => { if (n < 0 || n >= l.length) return; k = n; desenhar(); }, desenhar = () => quadro.replaceChildren(criar("h2", { texto: a.nome }), criar("p", { classe: "apoio", texto: `Código ${a.eco}` }), criar("div", { classe: "mesa" }, tabuleiroParado(l[k], p.v === "b"), botaoDesenhar()), criar("div", { classe: "controles" }, botaoCurso("‹", () => ir(k - 1), "", { "aria-label": "Lance anterior", disabled: !k }), botaoCurso("›", () => ir(k + 1), "", { "aria-label": "Próximo lance", disabled: k === l.length - 1 }), botaoCurso("Virar", () => { p.v = p.v === "b" ? "p" : "b"; desenhar(); }, "virar")), listaDeLances(p, l, k, ir)); CASA.teclas = { ArrowRight: () => ir(k + 1), ArrowLeft: () => ir(k - 1) }; CASA.desenhar = desenhar; desenhar(); mostrar(false);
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
// aula: uma das três apresentações prontas. Nela, cada slide tem as suas notas, e um clique também avança.
function apresentar(l, aula = false) {
  const s = aula ? passosDaAula(l) : slidesDa(l), d = criar("dialog", { classe: "apresentacao" + (aula ? " aula-pronta" : ""), "aria-label": "Apresentação: " + l.t }); let i = 0, notas = false, escuro = false;
  const mesaDe = (x, v) => criar("div", { classe: "mesa-slide" }, tabuleiroParado(x, v === "b"));
  function corpo(z) {
    if (z.tipo === "parte") return criar("div", { classe: "slide capa parte" }, criar("h1", { texto: z.t }), criar("p", {}, comLances(z.x)));
    if (z.tipo === "lista") return criar("div", { classe: "slide" }, criar("h2", { texto: z.t }), criar("ul", { classe: "lembretes" }, z.l.map(t => criar("li", {}, comLances(t)))));
    if (z.tipo === "capa") return criar("div", { classe: "slide capa" }, criar("img", { src: "img/logo/cavalo.svg", alt: "" }), criar("h1", { texto: z.t }), criar("p", { texto: z.x }));
    if (z.tipo === "mesa") { const { n, brancas } = numeroDoLance(z.p, z.k); return criar("div", { classe: "slide com-mesa" }, mesaDe(z.x, z.p.v), criar("div", {}, criar("h2", {}, comLances(z.p.t)), z.k > 0 && criar("p", { classe: "lance-slide" }, `${n}${brancas ? "." : "..."} `, escreverLance(z.x.san), SINAL_TEXTO[z.x.n]), z.c && criar("p", { classe: "fala" + (z.novo ? "" : " velha") }, comLances(z.c)))); }
    if (z.tipo === "planos") return criar("div", { classe: "slide com-mesa" }, mesaDe(z.x, z.p.v), criar("div", {}, criar("h2", { texto: "Planos" }), criar("dl", { classe: "planos" }, z.p.p.map(([q, t]) => criar("div", {}, criar("dt", { texto: q }), criar("dd", {}, comLances(t)))))));
    if (z.tipo === "pergunta") return criar("div", { classe: "slide" }, criar("h2", {}, comLances(z.q.q)), criar("ul", { classe: "opcoes-slide" }, ordemFixa(z.q).map(k => criar("li", { classe: z.resposta ? k === z.q.c ? "certa" : "fraca" : "" }, comLances(z.q.r[k])))), z.resposta && criar("p", { classe: "fala" }, comLances(z.q.e)));
    if (z.tipo === "exercicio") { const pos = lerFen(z.e.fen), lances = z.e.l.split(" "), san = linhaEmSan(z.e.fen, lances), x = { pos: { ...pos, de: -1, para: -1 }, s: z.resposta ? [lances[0]] : [], n: 0 }; return criar("div", { classe: "slide com-mesa" }, mesaDe(x, pos.brancas ? "b" : "p"), criar("div", {}, criar("h2", { texto: `Exercício ${z.i + 1} de ${z.t}` }), criar("p", { classe: "fala" }, `${pos.brancas ? "Brancas" : "Pretas"} jogam. ${/#$/.test(san.at(-1)) ? `Mate em ${(san.length + 1) / 2}.` : "Qual é o melhor lance?"}`), z.resposta && criar("p", { classe: "lance-slide" }, comLances(san.join(", "))))); }
    return criar("div", { classe: "slide" }, criar("h2", { texto: "Para lembrar" }), criar("ul", { classe: "lembretes" }, z.l.map(t => criar("li", {}, comLances(t)))));
  }
  const ir = n => { const a = i; i = Math.max(0, Math.min(s.length - 1, n)); if (i === a + 1 && s[i].tipo === "mesa" && s[i].k) tocarLance(s[i].x.san); desenhar(); };
  // Pula para o começo da próxima parte.
  const pular = passo => { if (aula) { const alvo = s[i].slide + (passo < 0 && s[i].comeco === false ? 0 : passo), n = s.findIndex(x => x.slide === alvo); ir(n < 0 ? (passo > 0 ? s.length - 1 : 0) : n); return; } let n = i + passo; while (n > 0 && n < s.length - 1 && !(s[n].tipo !== "mesa" || s[n].k === 0)) n += passo; ir(n); };
  function desenhar() {
    if (esperarArrasto(desenhar)) return; const escrito = aula ? s[i].notas : l.notas;
    d.classList.toggle("com-notas", notas); d.replaceChildren(escuro ? criar("div", { classe: "slide" }) : corpo(s[i]), criar("div", { classe: "barra-slide" }, botaoCurso("‹", () => ir(i - 1), "", { "aria-label": "Voltar", disabled: !i }), botaoCurso("›", () => ir(i + 1), "", { "aria-label": "Avançar", disabled: i === s.length - 1 }), botaoCurso(aula ? "Próximo slide" : "Próxima parte", () => pular(1), "texto pula-slide"), criar("span", { texto: aula ? `${s[i].slide} de ${s.at(-1).slide}` : `${i + 1} de ${s.length}` }), botaoDesenhar(), (aula || l.notas) && botaoCurso("Notas", () => { notas = !notas; desenhar(); }, "texto", { "aria-pressed": String(notas) }), document.fullscreenEnabled && botaoCurso("Tela cheia", cheia, "texto"), botaoCurso("Sair", () => d.close(), "texto")), notas && (aula || l.notas) ? criar("div", { classe: "notas-slide" }, (escrito.length ? escrito : ["Sem nota neste passo."]).map(t => criar("p", {}, comLances(t)))) : "");
  }
  const cheia = () => document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen?.().catch(() => {});
  d.addEventListener("keydown", e => { const f = { ArrowRight: () => ir(i + 1), PageDown: () => ir(i + 1), " ": () => ir(i + 1), ArrowLeft: () => ir(i - 1), PageUp: () => ir(i - 1), ArrowDown: () => pular(1), ArrowUp: () => pular(-1), Home: () => ir(0), End: () => ir(s.length - 1), n: () => { notas = !notas; desenhar(); }, f: cheia, b: () => { escuro = !escuro; desenhar(); } }[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!f || e.key === " " && e.target.closest("button")) return; e.preventDefault(); e.stopPropagation(); f(); d.focus(); });
  // Clique ou toque no slide avança. Se o clique só apagou um desenho, ou se o modo Desenhar está ligado, não.
  if (aula) d.addEventListener("click", e => { if (e.target.closest("button:not(.casa), .barra-slide, .notas-slide, a")) return; const t = e.target.closest(".tabuleiro-partida"); if (t?.dataset.apagou) { delete t.dataset.apagou; return; } if (!DESENHO.celular) { ir(i + 1); d.focus(); } });
  d.addEventListener("close", () => { ligarDesenho(false); if (document.fullscreenElement) document.exitFullscreen(); d.remove(); }); d.tabIndex = -1; document.body.append(d); desenhar(); d.showModal(); d.focus();
}
// Na tela grande, a certa não pode estar sempre no mesmo lugar, nem mudar entre a pergunta e a resposta.
const ordemFixa = q => { const k = [...q.q].reduce((a, c) => a + c.charCodeAt(0), 0) % q.r.length; return q.r.map((_, i) => (i + k) % q.r.length); };

// ---------- 10B. As três apresentações prontas ----------
// Cada slide vira um ou mais passos: no tabuleiro, um por lance. O texto fica até vir outro.
function passosDaAula(a) {
  return a.slides.flatMap((z, j) => {
    const slide = j + 1, nota = z.n || [];
    if (z.k === "quiz") { const q = { q: z.q, r: z.r, c: z.c, e: z.e }; return [{ tipo: "pergunta", q, slide, notas: nota }, { tipo: "pergunta", q, resposta: true, slide, notas: nota }]; }
    if (z.k !== "mesa") return [{ tipo: z.k, t: z.t, x: z.x, l: z.l, slide, notas: nota }];
    const p = { t: z.t, v: z.v, fen: z.fen, m: z.m, s: z.s }, q = posicoesDaParte(p), de = z.d || 0; let c = z.i || ""; if (de) q[de] = { ...q[de], n: 0, s: z.s || [] };
    return q.slice(de).map((x, n) => { const k = de + n, novo = !n || Boolean(x.c); if (n && x.c) c = x.c; const dela = z.nn?.[k]; return { tipo: "mesa", p, x, k: n ? k : 0, c, novo, ultimo: k === q.length - 1, slide, comeco: !n, notas: [...nota, ...(dela ? [dela] : [])] }; });
  });
}
async function telaApresentacoes(id) {
  document.title = "Apresentações — Escola O.C."; const lugar = criar("div", {}, criar("p", { classe: "vazio", texto: "Abrindo…" })), endereco = location.hash;
  pagina(voltarPara("", "Escola O.C."), criar("h1", { classe: "titulo-licao", texto: "Apresentações" }), criar("p", { classe: "ideia", texto: "Aulas prontas para dar na frente da turma, uma para cada nível. Cada uma leva uns 40 minutos." }), lugar);
  try { await carregarCurso("apresentacoes"); } catch (e) { lugar.replaceChildren(criar("p", { role: "alert", texto: e.message }), botaoCurso("Tentar de novo", () => telaApresentacoes(id))); return; } if (location.hash !== endereco) return;
  lugar.replaceChildren(criar("ul", { classe: "aulas-prontas" }, CURSO.apresentacoes.map(a => criar("li", {}, criar("span", { classe: "retrato", "aria-hidden": "true" }, desenharPeca("PNQ"[a.n - 1])), criar("div", {}, criar("h2", { texto: a.t }), criar("p", {}, criar("b", { texto: NOME_NIVEL[a.n] }), ` (${NIVEL_CURSO[a.n].toLowerCase()}), ${a.slides.length} slides`), criar("p", { classe: "apoio", texto: a.s }), criar("p", { classe: "apoio", texto: "Blocos: " + a.slides.filter(z => z.k === "parte").map(z => z.t).join(", ") + "." })), botaoCurso("Apresentar", () => apresentar(a, true), "botao", { "aria-label": `Apresentar: ${a.t}` })))),
    criar("h2", { classe: "todas-trilhas", texto: "Como usar" }), criar("ul", { classe: "lembretes como-apresentar" }, ["Setas do teclado, espaço, clique ou toque avançam. Os lances andam no tabuleiro.", "Seta para baixo pula para o próximo slide. Seta para cima volta.", "N mostra as notas de quem apresenta, F abre em tela cheia, B escurece e Esc sai.", "Para desenhar setas, arraste com o botão direito. No celular, toque em Desenhar."].map(t => criar("li", { texto: t }))));
  const a = CURSO.apresentacoes.find(x => x.id === id); if (a) apresentar(a, true);
}

// ---------- 11. Entrar, endereços e teclado ----------
// Nesta página não há torneios nem mural: só o nome de quem entrou.
function depoisDeEntrar() {
  if (EU.membro) { adotarAntigo(); NUVEM.estado = ""; if (nuvemLigada() && EU.codigo) sincronizar().then(nivelDoVisitante); else nivelDoVisitante(); }
  const b = document.getElementById("botao-entrar"); b.replaceChildren(...(EU.membro ? [fotoMembro(EU.membro, "minima"), criar("span", { texto: EU.membro.nome.split(" ")[0] })] : [criar("span", {}, "Entrar", criar("span", { classe: "so-largo", texto: " com ID-OC" }))]));
  b.setAttribute("aria-label", EU.membro ? `Área de ${EU.membro.nome}` : "Entrar com ID-OC"); b.classList.toggle("dentro", Boolean(EU.membro)); aplicarTabuleiro(); document.documentElement.classList.toggle("membro-dentro", Boolean(EU.membro));
  if (!NO_MEIO.test(location.hash) || CASA.dentro !== Boolean(EU.membro)) abrirEndereco(); else CASA.desenhar?.();
}
function abrirArea() {
  const j = document.getElementById("area-membro"); if (EU.membro) { location.href = "./"; return; }
  j.replaceChildren(botaoCurso("×", () => j.close(), "fechar", { "aria-label": "Fechar" }), ...telaDeEntrar(j, () => {})); j.querySelector('a[href="#inscricao"]')?.setAttribute("href", "./#inscricao"); if (!j.open) j.showModal();
}
// A porta da Escola. O endereço fica como está: depois de entrar, abre a lição pedida.
function telaDeMembros() {
  document.title = "Escola O.C. — Organização Cavalo";
  pagina(criar("div", { classe: "cabeca" }, criar("h1", { texto: "Escola O.C." })), criar("p", { classe: "so-para-membros", texto: "A Escola é para membros do clube. Entre com o seu ID-OC para começar." }),
    criar("div", { classe: "acoes" }, botaoCurso("Entrar com ID-OC", () => abrirArea()), criar("a", { classe: "botao contorno", href: "./#inscricao" }, "Pedir entrada no clube")));
}
const TELAS_CURSO = { licao: telaLicao, aula: telaAula, nivel: telaDeNivel, modulo: telaInicial, prova: telaProva, revisao: telaRevisao, aberturas: telaAberturas, apresentacoes: telaApresentacoes, treinador: telaTreinador, gambitos: telaGambitos, abertura: telaAbertura };
function abrirEndereco() { const [t, ...x] = decodeURIComponent(location.hash.slice(1)).split("/"); pararMotor(); ++CASA.vez; CASA.teclas = CASA.desenhar = CASA.virar = null; CASA.dentro = Boolean(EU.membro); if (!EU.membro) { telaDeMembros(); return; } (TELAS_CURSO[t] || (() => telaInicial()))(...x); scrollTo(0, 0); }
window.addEventListener("hashchange", abrirEndereco);
window.addEventListener("mesa", () => CASA.desenhar?.());
document.addEventListener("keydown", e => { if (e.ctrlKey || e.altKey || e.metaKey || document.querySelector("dialog[open]") || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const f = CASA.teclas?.[e.key]; if (f) { e.preventDefault(); f(); } });
document.getElementById("botao-entrar").addEventListener("click", () => abrirArea());
document.getElementById("area-membro").addEventListener("click", e => { if (e.target.id === "area-membro") e.target.close(); });
document.querySelector(".botao-tema").addEventListener("click", alternarTema); aplicarTema(document.documentElement.dataset.tema);
lembrarDeMim();   // confere o ID e só então abre o endereço
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
