/* ============================================================
   js/repertorio.js  —  TREINADOR DE ABERTURAS E GAMBITOS (estudo.html)
   Atualizado em 02/01/2027 às 10:57
   As linhas ficam em dados/curso/repertorio.js, baixado só quando alguém abre.
   Endereços: #treinador, #treinador/treinar, #gambitos, #abertura/italiana/com,
   #abertura/italiana/contra, e depois /aprender/linha, /treinar, /treinar/linha
   /jogar/linha ou /saiu (lances fora do livro).
   Vem antes de curso.js, que dá o tabuleiro, as rotas e o progresso.
   ============================================================ */

// ---------- 1. O que já sei ----------
// No progresso da Escola: a["italiana:com:linha"] = { p: passo de 0 a 4, em: dia em que volta, t: hora da anotação }
// e o["italiana:com"] = hora em que entrou no repertório, com sinal de menos se saiu.
const DIAS_LINHA = [1, 3, 7, 21, 60], LINHA_CERTA = /^[a-z0-9-]+:(com|contra):[a-z0-9-]+$/, LADO_CERTO = /^[a-z0-9-]+:(com|contra)$/, agoraSeg = () => Math.floor(Date.now() / 1000);
const limparLinhas = y => Object.fromEntries(Object.entries(y).filter(([k, v]) => LINHA_CERTA.test(k) && v && Number.isInteger(v.p) && v.p >= 0 && v.p <= 4 && DATA_CERTA.test(v.em) && Number.isInteger(v.t)).map(([k, v]) => [k, { p: v.p, em: v.em, t: v.t }]));
const limparLados = y => Object.fromEntries(Object.entries(y).filter(([k, v]) => LADO_CERTO.test(k) && Number.isInteger(v) && v));
// Junta dois aparelhos: vale a anotação mais nova de cada linha.
function juntarLinhas(x, y) { for (const [k, v] of Object.entries(y.a)) if (!x.a[k] || v.t > x.a[k].t) x.a[k] = v; for (const [k, v] of Object.entries(y.o)) if (!x.o[k] || Math.abs(v) > Math.abs(x.o[k])) x.o[k] = v; }
// Errou: volta amanhã. Acertou no dia certo: 3, 7, 21 e 60 dias. Treinar antes da hora não adianta a fila.
function anotarLinha(chave, limpo) {
  mudarCurso(x => { const v = x.a[chave], hoje = hojeTreino(), t = agoraSeg(); if (!limpo) x.a[chave] = { p: 0, em: somarDias(hoje, DIAS_LINHA[0]), t }; else if (!v || v.em <= hoje) { const p = Math.min(4, (v?.p ?? 0) + 1); x.a[chave] = { p, em: somarDias(hoje, DIAS_LINHA[p]), t }; } marcarDia(x); });
}
const anotarAprendida = chave => mudarCurso(x => { x.a[chave] ||= { p: 0, em: hojeTreino(), t: agoraSeg() }; marcarDia(x); });
// As linhas que voltaram hoje. Quem tirou a abertura do repertório não é mais cobrado.
const linhasParaRever = () => { const x = lerCurso(), hoje = hojeTreino(); return Object.entries(x.a).filter(([k, v]) => v.em <= hoje && !(x.o[k.split(":").slice(0, 2).join(":")] < 0)).sort((a, b) => a[1].em < b[1].em ? -1 : 1).slice(0, 10).map(([k]) => k); };

// ---------- 2. Peças ----------
const acharAbertura = id => CURSO.repertorio.find(a => a.id === id), corMinha = (a, lado) => (a.v === "b") === (lado === "com"), ladoDe = (a, lado) => `${a.id}:${lado}`, chaveLinha = (a, lado, l) => `${a.id}:${lado}:${l.id}`;
const enderecoDe = (a, lado, ...x) => ["abertura", a.id, lado, ...x].join("/"), NOME_LADO = { com: "Jogar com ela", contra: "Jogar contra ela" };
const nomeDoTipo = (a, l) => l.o ? "Outro caminho" : { p: a.g ? "Resposta do Stockfish" : "Linha principal", r: "Resposta importante", a: "Armadilha" }[l.k];
const SELO_MEU = { l: "livro", m: "melhor", o: "otimo" }, parteDaLinha = l => ({ m: l.m.map(({ u, c, n }) => ({ u, c, n })) });
const seloDoLance = (l, q, k) => { if (!k) return {}; const x = l.m[k - 1], s = x.s ? SELO_MEU[x.s] : SINAL_SELO[x.n]; return s ? { [q[k].pos.para]: s } : {}; };
const mesmoComeco = (a, b, k) => a.m.length > k && a.m.slice(0, k).every((x, i) => x.u === b.m[i].u);
const passosDaLinha = v => criar("span", { classe: "passos-linha", role: "img", "aria-label": v ? `${v.p} de 4 passos` : "Linha nova" }, [1, 2, 3, 4].map(n => criar("i", { classe: v && v.p >= n ? "cheio" : "" })));
const estadoDaLinha = v => !v ? "Nova" : v.em <= hojeTreino() ? "Para treinar hoje" : `${v.p > 2 ? "Dominada" : v.p ? "Sei" : "Errei"}. Volta em ${v.em.slice(5).split("-").reverse().join("/")}`;
const sabidas = (a, lado, x) => a.lados[lado].linhas.filter(l => x.a[chaveLinha(a, lado, l)]?.p > 0).length;
const planosDe = l => criar("dl", { classe: "planos" }, ["Plano das brancas", "Plano das pretas"].map((t, i) => criar("div", {}, criar("dt", { texto: t }), criar("dd", {}, comLances(l.p[i])))));
// Baixa as linhas e só segue se a pessoa ainda estiver na mesma página.
async function comRepertorio(titulo, f) {
  const endereco = location.hash; document.title = `${titulo} — Escola O.C.`; if (!CURSO.repertorio) pagina(voltarPara("", "Escola O.C."), criar("p", { classe: "vazio", texto: "Abrindo…" }));
  try { await carregarCurso("repertorio"); } catch (e) { if (location.hash === endereco) pagina(voltarPara("", "Escola O.C."), criar("p", { classe: "vazio", role: "alert", texto: e.message }), botaoCurso("Tentar de novo", abrirEndereco)); return; }
  if (location.hash === endereco) f();
}

// ---------- 3. As listas ----------
function ladoNaLista(a, lado, x) {
  const n = a.lados[lado].linhas.length, s = sabidas(a, lado, x), meu = x.o[ladoDe(a, lado)] > 0;
  return criar("a", { classe: "lado-abertura" + (meu ? " meu" : ""), href: "#" + enderecoDe(a, lado), "aria-label": `${a.t}: ${NOME_LADO[lado].toLowerCase()}. ${s} de ${n} linhas sabidas.${meu ? " No meu repertório." : ""}` }, criar("strong", { texto: NOME_LADO[lado] }), barraDe(s, n), criar("span", { classe: "apoio", texto: `${s} de ${n} linhas${meu ? ", no repertório" : ""}` }));
}
const linhaDaLista = (a, x) => criar("li", {}, criar("div", {}, criar("h3", { texto: a.t }), criar("p", { classe: "apoio", texto: a.s })), criar("div", { classe: "lados-abertura" }, Object.keys(a.lados).map(l => ladoNaLista(a, l, x))));
function telaTreinador(acao) {
  return comRepertorio("Treinador de aberturas", () => {
    const x = lerCurso(), meus = CURSO.repertorio.filter(a => !a.g).flatMap(a => ["com", "contra"].filter(l => x.o[ladoDe(a, l)] > 0).map(l => [a, l])), hoje = linhasParaRever().filter(k => x.o[k.split(":").slice(0, 2).join(":")] > 0).length;
    if (acao === "treinar") { if (!meus.length) { irPara("treinador"); return; } sessaoDeTreino("Meu repertório", "treinador", meus.flatMap(([a, l]) => a.lados[l].linhas.filter(y => !y.o).map(y => [a, l, y]))); return; }
    const grupo = (t, v) => [criar("h2", { classe: "todas-trilhas", texto: t }), criar("ul", { classe: "lista-aberturas" }, CURSO.repertorio.filter(a => !a.g && a.v === v).map(a => linhaDaLista(a, x)))];
    pagina(voltarPara("", "Escola O.C."), criar("h1", { classe: "titulo-licao", texto: "Treinador de aberturas" }), criar("p", { classe: "ideia", texto: "Aprenda com a seta e o motivo de cada lance. Depois treine sem ajuda: o Cavalo joga o outro lado e muda as respostas." }),
      criar("section", { classe: "meu-repertorio" }, criar("h2", { texto: "Meu repertório" }), meus.length ? [criar("ul", {}, meus.map(([a, l]) => criar("li", {}, corDaCasa(corMinha(a, l)), " ", criar("a", { href: "#" + enderecoDe(a, l) }, l === "com" ? a.t : `Contra: ${a.t}`), criar("span", { classe: "apoio", texto: ` ${sabidas(a, l, x)} de ${a.lados[l].linhas.length}` })))), criar("div", { classe: "acoes" }, botaoCurso(hoje ? `Treinar (${hoje} para hoje)` : "Treinar o repertório", () => irPara("treinador/treinar")))]
        : criar("p", { classe: "apoio", texto: "Ainda vazio. Abra uma abertura e toque em Pôr no meu repertório. Uma de brancas e duas de pretas já bastam para começar." })),
      criar("details", { classe: "principios" }, criar("summary", { texto: "Os seis princípios da abertura" }), criar("ol", {}, PRINCIPIOS.map(([t, x]) => criar("li", {}, criar("b", { texto: t + ". " }), x))), criar("a", { classe: "seguir", href: "#licao/abertura-principios" }, "Ver a lição completa")), grupo("De brancas", "b"), grupo("De pretas", "p"), criar("p", { classe: "aviso-curso" }, "Tem medo de gambito? ", criar("a", { classe: "seguir", href: "#gambitos" }, "Aprenda a refutar ou a sair bem"), "."), semEntrar());
  });
}
const telaGambitos = () => comRepertorio("Refutar gambitos", () => {
  const x = lerCurso();
  pagina(voltarPara("", "Escola O.C."), criar("h1", { classe: "titulo-licao", texto: "Refutar gambitos" }), criar("p", { classe: "ideia", texto: "Para quem tem medo de jogar contra eles. Nem todo gambito tem refutação. Quando não tem, você aprende a sair bem da abertura." }),
    criar("ul", { classe: "lista-aberturas" }, CURSO.repertorio.filter(a => a.g).map(a => { const n = a.lados.contra.linhas.length, s = sabidas(a, "contra", x);
      return criar("li", {}, criar("div", {}, criar("h3", { texto: a.t }), criar("p", { classe: "apoio", texto: a.s }), criar("p", {}, criar("b", { texto: a.verdade[0] + "." }))), criar("div", { classe: "lados-abertura" }, criar("a", { classe: "lado-abertura", href: "#" + enderecoDe(a, "contra"), "aria-label": `Aprender a defesa: ${a.t}. ${s} de ${n} linhas sabidas.` }, criar("strong", {}, corDaCasa(corMinha(a, "contra")), " Aprender a defesa"), barraDe(s, n), criar("span", { classe: "apoio", texto: `${s} de ${n} linhas` })))); })), semEntrar());
});

// ---------- 4. Uma abertura: a ideia, a árvore e o tabuleiro ----------
// A árvore junta o começo igual das linhas e abre um ramo onde elas se separam.
function arvoreDeLinhas(a, lado, x, posicoes, atual, aoIr) {
  const L = a.lados[lado].linhas, u = (i, k) => L[i].m[k]?.u, aqui = (i, k) => mesmoComeco({ m: [...L[i].m, 0] }, L[atual.i], k) && k === atual.k;
  const trecho = (i, de, ate) => ate > de && criar("p", { classe: "trecho" }, [...Array(ate - de).keys()].map(j => { const k = de + j, branca = k % 2 === 0; return criar("button", { type: "button", "aria-current": aqui(i, k + 1) && "true", aoClicar: () => aoIr(i, k + 1) }, (branca || !j) && criar("span", { classe: "numero", texto: `${Math.floor(k / 2) + 1}${branca ? "." : "..."}` }), escreverLance(posicoes[i][k + 1].san), SINAL_TEXTO[L[i].m[k].n]); }));
  const folha = i => { const l = L[i], v = x.a[chaveLinha(a, lado, l)]; return criar("div", { classe: "folha" }, criar("div", {}, criar("strong", {}, comLances(l.t)), criar("span", { classe: "apoio", texto: nomeDoTipo(a, l) }), criar("span", { classe: "apoio estado-linha" }, passosDaLinha(v), estadoDaLinha(v))),
    criar("div", { classe: "acoes" }, criar("a", { classe: "botao menor" + (v ? " contorno" : ""), href: "#" + enderecoDe(a, lado, "aprender", l.id), "aria-label": `Aprender: ${l.t}` }, "Aprender"), criar("a", { classe: "botao menor" + (v ? "" : " contorno"), href: "#" + enderecoDe(a, lado, "treinar", l.id), "aria-label": `Treinar: ${l.t}` }, "Treinar"))); };
  const ramo = (ids, de) => {
    let ate = de; while (ids.every(i => u(i, ate) && u(i, ate) === u(ids[0], ate))) ate++; if (ids.length === 1) return [trecho(ids[0], de, ate), folha(ids[0])];
    const grupos = new Map(); ids.forEach(i => grupos.set(u(i, ate), [...(grupos.get(u(i, ate)) || []), i])); return [trecho(ids[0], de, ate), criar("ul", {}, [...grupos.values()].map(g => criar("li", {}, ramo(g, ate))))];
  };
  return criar("div", { classe: "arvore" }, ramo(L.map((_, i) => i), 0));
}
function telaAbertura(id, lado, acao, linha) {
  return comRepertorio("Aberturas", () => {
    const a = acharAbertura(id), dados = a?.lados[lado]; if (!dados) { irPara(a ? enderecoDe(a, Object.keys(a.lados)[0]) : "treinador"); return; }
    const L = dados.linhas, l = L.find(y => y.id === linha), casa = enderecoDe(a, lado); document.title = `${a.t}, ${a.g ? "a defesa" : NOME_LADO[lado].toLowerCase()} — Escola O.C.`;
    if (acao === "aprender" && l) { telaDeLinha(a, lado, casa, e => aprenderLinha(e, a, lado, l)); return; }
    if (acao === "jogar" && l) { telaDeLinha(a, lado, casa, e => continuarPartida(e, a, lado, l)); return; }
    if (acao === "treinar") { sessaoDeTreino(a.t, casa, (l ? [l] : L.filter(y => !y.o)).map(y => [a, lado, y])); return; }
    if (acao === "saiu" && dados.saiu) { telaDeLinha(a, lado, casa, e => saiuDaLinha(e, a, lado)); return; }
    if (acao) { irPara(casa); return; }
    const posicoes = L.map(y => posicoesDaParte(parteDaLinha(y))), nova = () => { const x = lerCurso(); return L.find(y => !x.a[chaveLinha(a, lado, y)]); }, eu = corMinha(a, lado), quadro = criar("div", { classe: "quadro-abertura" }), arvore = criar("div", {}), botoes = criar("div", { classe: "acoes" }); let virado = false;
    // Abre já na posição que dá nome à abertura: onde as linhas se separam.
    let k0 = 0; while (L.filter(y => !y.o).every(y => y.m[k0]?.u === L[0].m[k0]?.u) && L[0].m[k0]) k0++; const atual = { i: 0, k: k0 < 2 ? 3 : k0 };
    const ir = (i, k) => { if (k < 0 || k > L[i].m.length) return; const frente = k === atual.k + 1; atual.i = i; atual.k = k; if (frente) tocarLance(posicoes[i][k].san); desenhar(); };
    function desenhar() {
      const { i, k } = atual, q = posicoes[i], x = lerCurso(), fim = k === L[i].m.length, meu = x.o[ladoDe(a, lado)] > 0, falta = nova();
      quadro.replaceChildren(criar("div", { classe: "mesa" }, tabuleiroParado({ pos: q[k].pos, s: [], n: 0 }, eu !== virado), botaoDesenhar()), criar("div", { classe: "controles" }, botaoCurso("‹", () => ir(i, k - 1), "", { "aria-label": "Lance anterior", disabled: !k }), botaoCurso("›", () => ir(i, k + 1), "", { "aria-label": "Próximo lance", disabled: fim }), criar("p", {}, k ? [`${Math.ceil(k / 2)}${k % 2 ? "." : "..."} `, escreverLance(q[k].san)].flat() : "Posição inicial"), botaoCurso("Virar", () => { virado = !virado; desenhar(); }, "virar")), criar("p", { classe: "motivo", "aria-live": "polite" }, q[k].c ? comLances(q[k].c) : ""));
      // O foco continua no mesmo botão da árvore depois de redesenhar.
      const foco = [...arvore.querySelectorAll("button")].indexOf(document.activeElement); arvore.replaceChildren(arvoreDeLinhas(a, lado, x, posicoes, atual, ir)); if (foco >= 0) arvore.querySelectorAll("button")[foco]?.focus({ preventScroll: true });
      botoes.replaceChildren(falta ? criar("a", { classe: "botao", href: "#" + enderecoDe(a, lado, "aprender", falta.id) }, falta === L[0] ? "Aprender" : "Aprender a próxima linha") : "", criar("a", { classe: "botao" + (falta ? " contorno" : ""), href: "#" + enderecoDe(a, lado, "treinar") }, "Treinar"),
        a.g ? criar("a", { classe: "botao contorno", href: "#" + enderecoDe(a, lado, "jogar", L[0].id) }, "Jogar contra o Cavalo") : botaoCurso(meu ? "Tirar do repertório" : "Pôr no meu repertório", () => { mudarCurso(y => { y.o[ladoDe(a, lado)] = (meu ? -1 : 1) * agoraSeg(); }); desenhar(); botoes.querySelector(".por-repertorio").focus({ preventScroll: true }); }, "botao contorno por-repertorio"));
    }
    const caixa = (t, forte, x) => criar("section", { classe: "recomendada" }, criar("h2", { texto: t }), criar("p", {}, criar("strong", {}, comLances(forte)), ". ", comLances(x)));
    pagina(a.g ? voltarPara("gambitos", "Refutar gambitos") : voltarPara("treinador", "Treinador de aberturas"), criar("h1", { classe: "titulo-licao", texto: a.t }), criar("p", { classe: "ideia", texto: a.s }),
      !a.g && criar("nav", { classe: "lados", "aria-label": "Lado" }, ["com", "contra"].map(y => criar("a", { href: "#" + enderecoDe(a, y), "aria-current": y === lado && "page" }, corDaCasa(corMinha(a, y)), " ", NOME_LADO[y]))),
      criar("div", { classe: "abertura" }, quadro, criar("div", {}, a.g ? [caixa("Aceitar ou recusar?", a.vale[0], a.vale[1]), caixa("Tem refutação?", a.verdade[0], a.verdade[1])] : dados.r && caixa("Resposta recomendada", dados.r[0], dados.r[1]), lado === "contra" && !a.g && planosDe(L[0]), botoes, a.g ? momentosDe(a) : [ideiaDe(a, lado), convitePraSair(a, lado)], meioDestaAbertura(a, lado), criar("h2", { texto: "Árvore de linhas" }), arvore, a.l && criar("p", { classe: "aviso-curso" }, criar("a", { classe: "seguir", href: "#licao/" + a.l }, "Ver a lição desta abertura")), semEntrar())));
    CASA.teclas = { ArrowRight: () => ir(atual.i, atual.k + 1), ArrowLeft: () => ir(atual.i, atual.k - 1) }; CASA.desenhar = desenhar; desenhar();
  });
}

// Quando as linhas acabam: as lições de meio-jogo que nascem daqui (o vem: de curso/licoes/meio.txt).
function meioDestaAbertura(a, lado) {
  const l = meioDaAbertura(`${a.id}/${lado}`); return l.length > 0 && criar("section", { classe: "recomendada" }, criar("h2", { texto: "E depois da abertura?" }), criar("ul", { classe: "depois-dela" }, l.map(x => criar("li", {}, criar("a", { classe: "seguir", href: "#licao/" + x.id }, x.t)))));
}

// Gambito: a resposta do Stockfish em cada momento, com a avaliação, e as alternativas mais fáceis.
const avaliacaoEscrita = v => typeof v === "string" ? textoAvaliacao({ mate: Number(v.slice(1)), valor: null }) : Math.abs(v) < 0.05 ? "0,0" : textoAvaliacao({ mate: null, valor: v });
const inicioEscrito = us => posicoesDaParte({ m: us.map(u => ({ u })) }).slice(1).flatMap((x, i) => [i % 2 ? " " : `${i ? " " : ""}${i / 2 + 1}.`, ...[escreverLance(x.san)].flat()]);
function momentosDe(a) {
  return criar("section", { classe: "momentos" }, criar("h2", { texto: "O que o Stockfish responde" }), criar("p", { classe: "apoio", texto: "Nota positiva é boa para as brancas. Negativa, para as pretas." }), ...(a.mom || []).map(m => { const pos = posicoesDaParte({ m: m.m.map(u => ({ u })) }).at(-1).pos;
    return criar("div", {}, criar("h3", {}, "Depois de\u00a0", ...[inicioEscrito(m.m)].flat()), criar("ul", {}, m.o.map(([u, v, rotulo, linha], i) => criar("li", { classe: i ? "" : "melhor" }, criar("b", {}, escreverLance(emSan(pos, u))), criar("span", { classe: "nota-motor", texto: avaliacaoEscrita(v) }), criar("span", {}, rotulo[0].toUpperCase() + rotulo.slice(1)), linha && criar("a", { classe: "seguir", href: "#" + enderecoDe(a, "contra", "aprender", linha), "aria-label": `Aprender: ${rotulo}` }, "Aprender"))))); }));
}
// A ideia: só os peões no tabuleiro, com a seta da quebra.
function ideiaDe(a, lado) {
  if (!a.ideia) return null; const q = posicoesDaParte(parteDaLinha(a.lados.com.linhas[0])).at(-1).pos, pos = { ...q, de: -1, para: -1, casas: q.casas.map(p => "pP".includes(p) ? p : "") };
  return criar("section", { classe: "ideia-abertura" }, criar("h2", { texto: lado === "com" ? "A ideia" : "A ideia de quem joga com ela" }), criar("div", {}, criar("div", { "aria-hidden": "true", inert: true }, tabuleiroParado({ pos, s: [a.ideia.seta], n: 0 }, a.v === "b")), criar("dl", {}, [["Estrutura de peões", "estrutura"], ["Onde vai cada peça", "pecas"], ["A quebra", "quebra"], ["Erro comum", "erro"]].map(([t, k]) => criar("div", {}, criar("dt", { texto: t }), criar("dd", {}, comLances(a.ideia[k])))))));
}
const convitePraSair = (a, lado) => a.lados[lado].saiu && criar("section", { classe: "convite-saiu" }, criar("h2", { texto: "Saiu da linha, e agora?" }), criar("p", {}, "O Cavalo joga um lance comum que não está no livro. Ache uma boa resposta."), criar("a", { classe: "botao contorno", href: "#" + enderecoDe(a, lado, "saiu") }, "Responder"));
const PRINCIPIOS = [["Centro primeiro", "Um peão em e4 ou d4, ou o que impede o outro de ter os dois."], ["Uma peça por lance", "Cavalos e bispos antes da dama. Não mova a mesma peça duas vezes sem motivo."], ["Rei seguro cedo", "Roque até o lance 8 ou 9. Com o centro aberto, antes ainda."], ["Todo lance do outro tem uma pergunta", "O que ele ameaça? Se não ameaça nada, continue o seu plano."], ["Perdeu tempo? Abra", "Se o outro gastou lances, abra o centro. Se foi você, feche."], ["Ligue as torres", "Quando não há mais peças entre elas, a abertura acabou."]];

// ---------- 5. Aprender: seta, motivo e o que evitar ----------
function telaDeLinha(a, lado, casa, f) {
  const lugar = criar("div", { classe: "lugar-aula" }); pagina(criar("div", { classe: "topo-aula" }, criar("a", { classe: "sair-aula", href: "#" + casa, "aria-label": "Sair" }, "×"), criar("p", { classe: "apoio nome-aula" }, corDaCasa(corMinha(a, lado)), ` ${a.t}${a.g ? ", a defesa" : lado === "com" ? "" : ", contra ela"}`)), lugar); f(lugar);
}
const botaoCavalo = (a, lado, l) => criar("a", { classe: "botao contorno", href: "#" + enderecoDe(a, lado, "jogar", l.id) }, "Continuar contra o Cavalo");
function aprenderLinha(lugar, a, lado, l) {
  const eu = corMinha(a, lado), p = parteDaLinha(l), q = posicoesDaParte(p), vez = ++CASA.vez, meu = n => n <= l.m.length && q[n - 1].pos.brancas === eu; let k = 0, demo = null, recado = "", tipo = "", fim = false, relogio = 0;
  const desenhar = mesaViva({ lugar, brancas: eu, tentar, estado: () => demo ? { pos: demo.q[demo.i].pos, parado: true, selos: demo.i === 1 ? { [demo.q[1].pos.para]: seloDaPerda(demo.e.q) } : {} } : { pos: q[k].pos, parado: fim || !meu(k + 1), setas: !fim && meu(k + 1) ? [l.m[k].u] : [], selos: seloDoLance(l, q, k) }, lado: painel });
  function painel() {
    if (demo) return [criar("h2", { tabindex: "-1" }, "Por que evitar ", escreverLance(demo.q[1].san)), criar("div", { classe: "explica" }, criar("p", {}, comLances(demo.e.c))), listaDeLances({ m: p.m, fen: fenNoLance(k) }, demo.q.slice(0, demo.i + 1), demo.i, () => {}), criar("div", { classe: "acoes" }, botaoCurso("Voltar à linha", () => { clearTimeout(relogio); demo = null; desenhar(); }))];
    const lances = k > 0 && listaDeLances(p, q.slice(0, k + 1), k, n => { if (n < k) irAte(n); });
    if (fim) { const x = lerCurso(), falta = a.lados[lado].linhas.find(y => !x.a[chaveLinha(a, lado, y)]);
      return [criar("h2", { tabindex: "-1" }, comLances(l.t)), recadoDe("Linha aprendida. Agora tente sem a seta.", "bom"), l.m[k - 1].c && criar("p", {}, comLances(l.m[k - 1].c)), planosDe(l), lances, criar("div", { classe: "acoes" }, criar("a", { classe: "botao", id: "curso-seguir", href: "#" + enderecoDe(a, lado, "treinar", l.id) }, "Treinar agora"), falta && criar("a", { classe: "botao contorno", href: "#" + enderecoDe(a, lado, "aprender", falta.id) }, "Próxima linha"), botaoCavalo(a, lado, l)), semEntrar()]; }
    const x = l.m[k], minha = meu(k + 1), antes = k && !meu(k) ? l.m[k - 1].c : "";
    return [criar("h2", { tabindex: "-1" }, comLances(l.t)), criar("p", { classe: "apoio", texto: nomeDoTipo(a, l) }), criar("div", { classe: "explica", "aria-live": "polite" }, antes && criar("p", { classe: "apoio" }, comLances(antes)), minha ? criar("p", {}, criar("b", {}, "Jogue ", escreverLance(q[k + 1].san), "."), " ", comLances(x.c)) : criar("p", { classe: "apoio" }, k ? comLances(l.m[k - 1].c) : "As brancas começam.")),
      recado && recadoDe(recado, tipo), minha && x.e?.map(e => criar("div", { classe: "cuidado" }, criar("p", {}, criar("b", {}, "Cuidado com ", escreverLance(emSan(q[k].pos, e.u[0])), "."), " ", comLances(e.c)), botaoCurso("Ver no tabuleiro", () => mostrarErro(e), "seguir"))), lances, criar("div", { classe: "acoes" }, k > 1 && botaoCurso("Voltar um lance", () => irAte(Math.max(0, k - 2)), "botao contorno"))];
  }
  // A mesma posição, com o número certo do lance.
  const fenNoLance = n => fenDe(q[n].pos).split(" ").slice(0, 4).join(" ") + ` 0 ${Math.floor(n / 2) + 1}`;
  function mostrarErro(e) { demo = { e, i: 0, q: posicoesDaParte({ fen: fenNoLance(k), m: e.u.map(u => ({ u })) }) }; const passo = () => { if (vez !== CASA.vez || !demo || demo.i >= demo.q.length - 1) return; demo.i++; tocarLance(demo.q[demo.i].san); desenhar(); relogio = setTimeout(passo, 1100); }; desenhar(); relogio = setTimeout(passo, 500); }
  function irAte(n) { clearTimeout(relogio); k = n; fim = false; recado = ""; desenhar(); outroLado(); }
  function outroLado() { if (!fim && !meu(k + 1)) { clearTimeout(relogio); relogio = setTimeout(() => { if (vez === CASA.vez && !fim && !demo) avancar(); }, k ? 650 : 500); } }
  function avancar() { k++; recado = ""; tocarLance(q[k].san); if (k === l.m.length) { fim = true; anotarAprendida(chaveLinha(a, lado, l)); } desenhar(); if (fim) document.getElementById("curso-seguir")?.focus({ preventScroll: true }); else outroLado(); }
  function tentar(u) { if (u === l.m[k].u) { avancar(); return; } const e = l.m[k].e?.find(y => y.u[0] === u); if (e) { mostrarErro(e); return; } recado = `${emSan(q[k].pos, u)} não é o lance desta linha. Siga a seta.`; tipo = "ruim"; desenhar(); }
  desenhar(); outroLado();
}

// ---------- 6. Treinar: sem seta, e o Cavalo varia ----------
// Primeiro o que voltou hoje, depois o que é novo. O que já sei aparece menos.
function escolherLinha(fila, menos, sorte = Math.random) {
  const x = lerCurso(), hoje = hojeTreino(), livres = fila.length > 1 ? fila.filter(f => f[2] !== menos) : fila, peso = ([a, lado, l]) => { const v = x.a[chaveLinha(a, lado, l)]; return !v ? 4 : v.em <= hoje ? 12 : 1 / (1 + v.p); };
  let n = sorte() * livres.reduce((s, f) => s + peso(f), 0); return livres.find(f => (n -= peso(f)) < 0) || livres.at(-1);
}
function sessaoDeTreino(titulo, casa, fila) {
  const lugar = criar("div", { classe: "lugar-aula" }), endereco = location.hash; let feitas = 0; const conta = criar("p", { classe: "apoio nome-aula" }); pagina(criar("div", { classe: "topo-aula" }, criar("a", { classe: "sair-aula", href: "#" + casa, "aria-label": "Sair do treino" }, "×"), conta), lugar);
  const uma = (f, antes) => { if (location.hash !== endereco) return; const [a, lado, l] = f || escolherLinha(fila, antes); conta.replaceChildren(`Treino: ${titulo}${feitas ? `. ${feitas} ${feitas === 1 ? "linha feita" : "linhas feitas"}` : ""}`); treinarAbertura(lugar, a, lado, l, { seguir: fila.length > 1 && (() => uma(null, l)), repetir: () => uma([a, lado, l]), aoFim: () => { feitas++; } }); }; uma();
}
function treinarAbertura(lugar, a, lado, l, { seguir, repetir, aoFim, rotulo = "Próxima linha" }) {
  const eu = corMinha(a, lado), p = parteDaLinha(l), q = posicoesDaParte(p), vez = ++CASA.vez, irmas = a.lados[lado].linhas, meu = n => n <= l.m.length && q[n - 1].pos.brancas === eu; let k = 0, erros = 0, aqui = 0, tent = null, recado = "", tipo = "", fim = false;
  // O nome da variante só aparece quando o tabuleiro já mostra qual é, para não entregar a resposta.
  const nome = () => l.o || fim || irmas.filter(y => !y.o && mesmoComeco(y, l, k)).length < 2 ? l.t : "";
  const desenhar = mesaViva({ lugar, brancas: eu, tentar, estado: () => tent ? { pos: tent.pos, parado: true, selos: tent.selo ? { [tent.pos.para]: tent.selo } : {}, ameaca: tent.castigo } : { pos: q[k].pos, parado: fim || !meu(k + 1), selos: seloDoLance(l, q, k), ...(!fim && aqui > 1 && meu(k + 1) ? { dicaDe: casaDe(l.m[k].u.slice(0, 2)), setas: aqui > 2 ? [l.m[k].u] : [] } : {}) }, lado: painel });
  function painel() {
    const topo = [criar("h2", { tabindex: "-1", texto: a.t }), criar("p", { classe: "nome-variante" }, nome() ? comLances(nome()) : "Variante: descubra jogando")], lances = k > 0 && listaDeLances(p, q.slice(0, k + 1), k, () => {});
    if (fim) return [...topo, recadoDe(recado, tipo), planosDe(l), lances, criar("div", { classe: "acoes" }, seguir && botaoCurso(rotulo, seguir, "botao", { id: "curso-seguir" }), repetir && botaoCurso("Repetir", repetir, seguir ? "botao contorno" : "botao", { id: seguir ? null : "curso-seguir" }), botaoCavalo(a, lado, l)), semEntrar()];
    return [...topo, !tent && vezDe(eu, l.o ? "Siga este caminho, sem seta." : "Jogue o lance do seu repertório."), recadoDe(recado, tipo), !tent && k > 1 && meu(k + 1) && l.m[k - 2]?.c && criar("p", { classe: "apoio" }, comLances(l.m[k - 2].c)), !tent && lances,
      criar("div", { classe: "acoes" }, tent ? !tent.lendo && botaoCurso("Tentar de novo", () => { tent = null; recado = aqui > 2 ? "Siga a seta." : aqui > 1 ? "A peça certa está marcada." : ""; tipo = ""; desenhar(); }, "botao", { id: "curso-seguir" }) : meu(k + 1) && aqui < 3 && botaoCurso(aqui > 1 ? "Mostrar o lance" : "Dica", () => { aqui = Math.max(2, aqui + 1); erros++; recado = ""; desenhar(); }, "botao contorno")), tent && lances, opcoesDaMesa()];
  }
  function avancar() {
    k++; aqui = 0; tocarLance(q[k].san); if (k === l.m.length) { fim = true; recado = erros ? `Linha completa, com ${erros === 1 ? "1 erro ou dica" : erros + " erros ou dicas"}. Ela volta amanhã.` : "Linha completa, sem nenhum erro."; tipo = erros ? "" : "bom"; anotarLinha(chaveLinha(a, lado, l), !erros); aoFim?.(); }
    desenhar(); if (fim) document.getElementById("curso-seguir")?.focus({ preventScroll: true }); else outroLado();
  }
  function outroLado() { if (!fim && !meu(k + 1)) setTimeout(() => { if (vez === CASA.vez && !fim) avancar(); }, k ? 600 : 500); }
  // Fora da linha: lance bom não é erro. Lance ruim mostra a resposta que castiga.
  async function tentar(u) {
    if (tent || fim) return; if (u === l.m[k].u) { recado = `${SELOS[SELO_MEU[l.m[k].s]].nome}.`; tipo = "bom"; avancar(); return; }
    const d = jogarUci(q[k].pos, u), san = emSan(q[k].pos, u), e = irmas.filter(y => mesmoComeco(y, l, k)).flatMap(y => y.m[k].e || []).find(y => y.u[0] === u), aFoco = () => document.getElementById("curso-seguir")?.focus({ preventScroll: true }); tocarLance(san);
    const ruim = (selo, castigo, texto) => { erros++; aqui++; tent = { pos: d, selo, castigo }; recado = `${san}: ${SELOS[selo].nome.toLowerCase()}. ${texto}`; tipo = "ruim"; desenhar(); aFoco(); };
    if (e) { ruim(seloDaPerda(e.q), e.u[1], `${e.c} A resposta que castiga é ${emSan(d, e.u[1])}.`); return; }
    tent = { pos: d, lendo: true }; recado = "Conferindo com o Stockfish…"; tipo = ""; desenhar();
    try {
      const r = semSaida(d) ? [] : await olharPosicao(fenDe(d), 13, 1); if (vez !== CASA.vez) return; const perda = l.m[k].v - (r[0] ? 100 - r[0].chance : ehMate(d) ? 100 : 50);
      if (perda < 5) { tent = { pos: d, selo: "otimo" }; recado = `${san} também serve e não conta como erro. Mas ${a.g ? "nesta linha" : "no seu repertório"} o lance é outro.`; tipo = "bom"; desenhar(); aFoco(); return; }
      ruim(seloDaPerda(perda), r[0]?.uci, r[0] ? `A resposta que castiga é ${emSan(d, r[0].uci)}.` : "");
    } catch (x) { if (x === PARADO || vez !== CASA.vez) return; tent = { pos: d }; recado = `${san} não é o lance da linha. Não consegui conferir agora se ele serve, então não conta como erro.`; desenhar(); aFoco(); }
  }
  desenhar(); outroLado();
}

// ---------- 7. Continuar a partida contra o Cavalo ----------
const RATINGS_TREINO = [400, 600, 900, 1200, 1600, 2000, 2400, 2800, 3200]; let eloDoTreino = 0;
// ---------- 8. Saiu da linha, e agora? ----------
// Os lances que servem já vêm conferidos no fundo 20. Fora deles, o Stockfish olha na hora e mostra o castigo.
function saiuDaLinha(lugar, a, lado) {
  const eu = corMinha(a, lado), fila = a.lados[lado].saiu, conta = { certos: 0 }; let i = 0;
  const um = () => {
    if (i >= fila.length) { mudarCurso(marcarDia); CASA.desenhar = null; lugar.replaceChildren(criar("div", { classe: "fim-licao" }, criar("h2", { texto: `${conta.certos} de ${fila.length} de primeira` }), criar("p", { texto: "Fora do livro, a pergunta é sempre a mesma: o que esse lance deixou de fazer?" }), criar("div", { classe: "acoes" }, criar("a", { classe: "botao", id: "curso-seguir", href: "#" + enderecoDe(a, lado) }, "Voltar à árvore"), botaoCurso("Repetir", () => { i = conta.certos = 0; um(); }, "botao contorno")), semEntrar())); return; }
    const e = fila[i], q = posicoesDaParte({ m: e.m.map(u => ({ u })) }), ultimo = q.length - 1, vez = ++CASA.vez, chave = `saiu-${a.id}-${lado}-${i}`; let k = ultimo - 1, tent = null, fim = false, errou = false, dica = false, recado = "", tipo = "";
    const desenhar = mesaViva({ lugar, brancas: eu, tentar, estado: () => tent ? { pos: tent.pos, parado: true, selos: tent.selo ? { [tent.pos.para]: tent.selo } : {}, ameaca: tent.castigo } : { pos: q[k].pos, parado: k < ultimo }, lado: () => [criar("h2", { tabindex: "-1", texto: "Saiu da linha, e agora?" }), criar("p", { classe: "apoio", texto: `${i + 1} de ${fila.length}` }), k === ultimo && criar("p", {}, "O Cavalo jogou ", criar("b", {}, escreverLance(q[ultimo].san)), ", que não está nas suas linhas. Ache uma boa resposta."), recadoDe(recado, tipo), (fim || dica) && criar("p", {}, comLances(e.c)), fim && criar("p", { classe: "apoio" }, "O melhor do Stockfish: ", escreverLance(emSan(q[ultimo].pos, e.b)), ` (${avaliacaoEscrita(e.n)}).`),
      criar("div", { classe: "acoes" }, fim ? [botaoCurso(i + 1 < fila.length ? "Próxima" : "Terminar", () => { i++; um(); }, "botao", { id: "curso-seguir" }), botaoCurso("Continuar contra o Cavalo", () => partidaDaqui(lugar, a, lado, a.t, tent.pos), "botao contorno")] : tent ? !tent.lendo && botaoCurso("Tentar de novo", () => { tent = null; recado = ""; desenhar(); }, "botao", { id: "curso-seguir" }) : k === ultimo && [!dica && botaoCurso("Dica", () => { dica = errou = true; desenhar(); }, "botao contorno"), botaoCurso("Ver a resposta", () => { errou = true; acertou(e.b, "Veja a resposta."); }, "seguir")]), listaDeLances({ m: q.slice(1) }, q.slice(0, k + 1), k, () => {}), opcoesDaMesa()] });
    const aFoco = () => document.getElementById("curso-seguir")?.focus({ preventScroll: true });
    function acertou(u, texto) { const pos = q[ultimo].pos, melhor = u === e.b; tocarLance(emSan(pos, u)); tent = { pos: jogarUci(pos, u), selo: melhor ? "melhor" : "otimo" }; fim = true; recado = texto || (melhor ? "Isso! É o lance do Stockfish." : `${emSan(pos, u)} resolve bem.`); tipo = texto ? "" : "bom"; if (!errou) { conta.certos++; mudarCurso(x => { x.x[chave] = 1; }); } desenhar(); aFoco(); }
    async function tentar(u) {
      if (e.s.includes(u)) { acertou(u); return; } const d = jogarUci(q[ultimo].pos, u), san = emSan(q[ultimo].pos, u); tocarLance(san); tent = { pos: d, lendo: true }; recado = "Conferindo com o Stockfish…"; tipo = ""; desenhar();
      try {
        const r = semSaida(d) ? [] : await olharPosicao(fenDe(d), 13, 1); if (vez !== CASA.vez) return; const perda = e.v - (r[0] ? 100 - r[0].chance : ehMate(d) ? 100 : 50); if (perda < 5) { acertou(u); return; }
        errou = true; tent = { pos: d, selo: seloDaPerda(perda), castigo: r[0]?.uci }; recado = `${san}: ${SELOS[tent.selo].nome.toLowerCase()}.${r[0] ? ` A resposta que castiga é ${emSan(d, r[0].uci)}.` : ""}`; tipo = "ruim"; desenhar(); aFoco();
      } catch (x) { if (x === PARADO || vez !== CASA.vez) return; tent = { pos: d }; recado = `${san} não está entre as respostas que já conferimos, e não consegui olhar agora.`; desenhar(); aFoco(); }
    }
    desenhar(); setTimeout(() => { if (vez !== CASA.vez) return; k = ultimo; tocarLance(q[k].san); desenhar(); }, 800);
  }; um();
}
const continuarPartida = (lugar, a, lado, l) => partidaDaqui(lugar, a, lado, l.t, posicoesDaParte(parteDaLinha(l)).at(-1).pos, () => planosDe(l));
function partidaDaqui(lugar, a, lado, titulo, fim, plano) {
  eloDoTreino ||= (r => RATINGS_TREINO.reduce((x, y) => Math.abs(y - r) < Math.abs(x - r) ? y : x))(nivelDoAluno()?.r || [900, 600, 1200, 1600][meuNivel()]);
  const g = { t: titulo, fen: fenDe(fim), v: corMinha(a, lado) ? "b" : "p", meta: "", elo: eloDoTreino, plano }; g.escolha = () => { const s = criar("select", { id: "rating-cavalo" }, RATINGS_TREINO.map(n => criar("option", { value: n, selected: n === g.elo }, String(n)))); s.addEventListener("change", () => { g.elo = eloDoTreino = Number(s.value); }); return criar("p", { classe: "rating-cavalo" }, criar("label", { for: "rating-cavalo", texto: "Rating aproximado do Cavalo" }), s); };
  jogarPosicao(lugar, { id: a.id, jogar: [g] }, 0, () => irPara(enderecoDe(a, lado)));
}
