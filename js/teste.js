/* ============================================================
   js/teste.js  —  ESTIMAR MEU RATING
   Atualizado em 01/01/2027 às 11:30
   São 15 posições, uma tentativa em cada. Acertou, vem uma mais difícil;
   errou, uma mais fácil. Não entra no ranking do clube.
   ============================================================ */

const TAMANHO_TESTE = 15, DIAS_TESTE = 7, TESTE = { n: 0, grade: [], usados: [], erros: [], certos: 0 };
const dificuldadeDe = e => e.dif || NOTA_NIVEL[e.nivel];
// Chance de alguém com rating r acertar um exercício de dificuldade d.
const chanceDeAcerto = (r, d) => 0.04 + 0.94 / (1 + 10 ** ((d - r) / 400));
// A grade guarda o quanto cada rating, de 100 a 2600, combina com as respostas.
const comecarGrade = centro => Array.from({ length: 51 }, (_, i) => { const r = 100 + i * 50; return { r, p: Math.exp(-((r - centro) ** 2) / (2 * 450 ** 2)) }; });
function resumoDaGrade(grade) { const t = grade.reduce((a, x) => a + x.p, 0), r = grade.reduce((a, x) => a + x.r * x.p, 0) / t, dp = Math.sqrt(grade.reduce((a, x) => a + (x.r - r) ** 2 * x.p, 0) / t); return { r, dp }; }
const atualizarGrade = (grade, d, certo) => grade.map(({ r, p }) => ({ r, p: p * (certo ? chanceDeAcerto(r, d) : 1 - chanceDeAcerto(r, d)) }));
function proximaDoTeste(lista, grade, usados, ultimoTema, sorte = Math.random) {
  const { r } = resumoDaGrade(grade), l = lista.filter(e => !usados.includes(e.id)).sort((a, b) => Math.abs(dificuldadeDe(a) - r) + (a.tema === ultimoTema ? 80 : 0) - Math.abs(dificuldadeDe(b) - r) - (b.tema === ultimoTema ? 80 : 0)); return l[Math.floor(sorte() * Math.min(6, l.length))];
}
const arredondar = (n, de = 50) => Math.round(n / de) * de;

const diasParaTeste = () => { const t = lerProgresso().testes.at(-1); return t ? Math.max(0, Math.round((Date.parse(somarDias(t.em, DIAS_TESTE)) - Date.parse(hojeTreino())) / 86400000)) : 0; };
const testeAberto = () => TESTE.n > 0 && TESTE.n <= TAMANHO_TESTE;
function abrirTeste() {
  if (testeAberto()) { TREINO.modo = "teste"; proximaPosicao(true); return; }
  const t = lerProgresso().testes.at(-1), falta = diasParaTeste(); TREINO.ex = null;
  preencher("treino", voltarAosTreinos(), falaDoCavalo("São 15 posições, em uns 10 minutos. Uma tentativa em cada, sem dica. No fim eu digo o seu rating aproximado.", "", "teste-titulo", "Estimar meu rating"),
    t && blocoResultado(t), falta ? criar("p", { classe: "apoio", texto: `Você pode refazer em ${falta === 1 ? "1 dia" : `${falta} dias`}. Treine um pouco antes.` }) : criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao", aoClicar: comecarTeste }, "Começar o teste")),
    criar("p", { classe: "apoio", texto: "Mede mais a tática do que uma partida inteira, então pode não bater com o Chess.com. Fica só neste aparelho e não entra no ranking." }));
  document.getElementById("teste-titulo").focus({ preventScroll: true });
}
function comecarTeste() { const t = lerProgresso().testes.at(-1); Object.assign(TESTE, { n: 1, grade: comecarGrade(t ? t.r : 1000), usados: [], erros: [], certos: 0 }); TREINO.modo = "teste"; proximaPosicao(); }
function proximaPosicao(mesma) {
  if (TESTE.n > TAMANHO_TESTE) { acabarTeste(); return; }
  const x = lerProgresso(), novos = EXERCICIOS.filter(e => !(e.id in x.feitos)), e = mesma ? acharExercicio(TESTE.usados.at(-1)) : proximaDoTeste(novos.length >= 120 ? novos : EXERCICIOS, TESTE.grade, TESTE.usados, acharExercicio(TESTE.usados.at(-1))?.tema);
  if (!mesma) TESTE.usados.push(e.id); treinar("teste", e);
}
function responderTeste(certo) {
  const e = TREINO.ex; TREINO.fim = true; TREINO.vez++; TESTE.grade = atualizarGrade(TESTE.grade, dificuldadeDe(e), certo); if (certo) TESTE.certos++; else TESTE.erros.push(e.id); TESTE.n++;
  mostrarExercicio(certo ? "Certo." : "Não foi dessa vez.", certo ? "bom" : "ruim"); const vez = TREINO.vez; setTimeout(() => { if (TREINO.vez === vez && TREINO.ex === e) proximaPosicao(); }, 1100);
}
function acabarTeste() {
  const { r, dp } = resumoDaGrade(TESTE.grade), x = lerProgresso(), t = { em: hojeTreino(), r: arredondar(r), de: Math.max(100, arredondar(r - dp)), ate: arredondar(r + dp), certos: TESTE.certos }, erros = TESTE.erros.slice();
  x.testes = [...x.testes, t].slice(-20); if (!x.dias.includes(t.em)) x.dias.push(t.em); erros.forEach(id => { x.revisar[id] ||= { passo: 0, em: t.em }; }); gravarProgresso(x); TESTE.n = 0; TREINO.ex = null;
  const temas = erros.map(id => acharExercicio(id).tema), fraco = temas.sort((a, b) => temas.filter(y => y === b).length - temas.filter(y => y === a).length)[0], elo = ratingSugerido();
  preencher("treino", voltarAosTreinos(), falaDoCavalo(`Você acertou ${t.certos} de ${TAMANHO_TESTE}.${fraco ? ` O que mais pegou foi: ${TEMAS[fraco].toLowerCase()}.` : " Impecável!"}`, "", "teste-titulo", "Seu rating aproximado"), blocoResultado(t),
    criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao", aoClicar: () => { ESCOLHA.elo = elo; escolherJogo(); } }, `Jogar contra o Cavalo ${elo}`), erros.length > 0 && criar("button", { type: "button", classe: "botao contorno", aoClicar: () => treinar("revisar") }, "Rever o que errei")));
  document.getElementById("teste-titulo").focus({ preventScroll: true });
}
function blocoResultado(t) { return criar("div", { classe: "resultado-teste" }, criar("b", { texto: String(t.r) }), criar("p", { texto: `entre ${t.de} e ${t.ate}` }), criar("p", { classe: "apoio", texto: `Teste de ${t.em.split("-").reverse().join("/")}` })); }
