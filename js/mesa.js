/* ============================================================
   js/mesa.js  —  O QUE FICA EM VOLTA DO TABULEIRO
   Atualizado em 02/01/2027 às 11:44
   Nomes, peças capturadas, coordenadas, notação, gráfico e destaques.
   As partidas dos torneios e as partidas contra o Cavalo usam o mesmo.
   ============================================================ */

// ---------- 1. Preferências, neste aparelho ----------
const NOTACOES = { icone: "peça", pt: "Cf3", en: "Nf3" }, MESA = { som: true, notacao: "icone", icones: true, tabuleiro: "clube", pecas: "clube" };
// Cores do tabuleiro [nome, casa clara, casa escura] e desenhos das peças. Só para membros.
const TABULEIROS = { clube: ["Clube", "#e6d9b0", "#55524a"], madeira: ["Madeira", "#ecd3a8", "#9c6840"], campo: ["Campo", "#e9ead0", "#66874f"], mar: ["Mar", "#dde6ee", "#587a9c"], pedra: ["Pedra", "#dcdcdc", "#7b7b7b"], noite: ["Noite", "#a3a7bd", "#3d4160"],
  grama: ["Grama", "#f1f1da", "#6f9a52"], cafe: ["Café", "#e8d8c3", "#7d5a46"], gelo: ["Gelo", "#eef5f8", "#8fb3c6"], uva: ["Uva", "#e9e0f0", "#82699f"], coral: ["Coral", "#f8e4da", "#c9765f"], lagoa: ["Lagoa", "#dcefe9", "#3f8a83"], areia: ["Areia", "#f4ead2", "#c2a06a"], jornal: ["Jornal", "#f5f5f5", "#a6a6a6"], rosa: ["Rosa", "#fbe6ee", "#c2718f"] }, ESTILOS_PECAS = { clube: "Clube", reta: "Retas", classica: "Clássicas", cheia: "Cheias", ficha: "Fichas", madeira: "Madeira", pixel: "Pixel" };
try { const x = JSON.parse(localStorage.getItem("orgcavalo-mesa")); if (typeof x?.som === "boolean") MESA.som = x.som; if (typeof x?.icones === "boolean") MESA.icones = x.icones; if (TABULEIROS[x?.tabuleiro]) MESA.tabuleiro = x.tabuleiro; if (ESTILOS_PECAS[x?.pecas]) MESA.pecas = x.pecas; if (NOTACOES[x?.notacao]) MESA.notacao = x.notacao; } catch { /* fica o padrão */ }
// Com os ícones desligados, o estilo esconde os selos em todas as telas.
const aplicarIcones = () => { document.documentElement.dataset.icones = MESA.icones ? "sim" : "nao"; }; aplicarIcones();
function mudarMesa(novo) { Object.assign(MESA, novo); aplicarIcones(); aplicarTabuleiro(); try { localStorage.setItem("orgcavalo-mesa", JSON.stringify(MESA)); } catch { /* sem armazenamento */ } window.dispatchEvent(new Event("mesa")); }

const ehMembro = () => typeof EU !== "undefined" && Boolean(EU.membro);
function aplicarTabuleiro() { if (typeof corDoMembro === "function") corDoMembro(ehMembro()); const [, clara, escura] = TABULEIROS[ehMembro() ? MESA.tabuleiro : "clube"], s = document.documentElement.style; s.setProperty("--casa-clara-t", clara); s.setProperty("--casa-escura-t", escura); }
// Peças retas, feitas só com formas simples.
const PECAS_RETAS = { P: '<path d="M15 33l4-12h7l4 12z"/><circle cx="22.5" cy="15.500" r="6"/><path d="M12 33h21v6H12z"/>', R: '<path d="M12 8h5v4h3V8h5v4h3V8h5v10H12z"/><path d="M15 18h15v15H15z"/><path d="M11 33h23v6H11z"/>', B: '<path d="M22.500 6l9 14-5 13h-8l-5-13z"/><path d="M22.500 14v9M18.500 18.500h8" fill="none"/><path d="M12 33h21v6H12z"/>',
  Q: '<path d="M8 11l7.500 9 7-13 7 13L37 11l-4.500 22h-20z"/><path d="M11 33h23v6H11z"/>', K: '<path d="M20.500 4h4v4h4v4h-4v5h-4v-5h-4V8h4z"/><path d="M11 17h23l-4 16H15z"/><path d="M11 33h23v6H11z"/>', N: '<path d="M15 33l1-8-6-1-1-6 10-7 1-5 4 4c8 2 11 12 9 23z"/><circle class="traco" cx="18.500" cy="16" r="1.700"/><path d="M12 33h22v6H12z"/>' };
// Clássicas: feitas no torno, com anéis e detalhes. Desenho do clube.
const BASE_CLASSICA = '<path d="M13 33.500h19c2 1 3.500 2.500 3.500 5.500h-26c0-3 1.500-4.500 3.500-5.500z"/>';
const PECAS_CLASSICAS = { P: '<path d="M19.500 19.500c0 6-2 10-6.500 14h19c-4.500-4-6.500-8-6.500-14z"/><path d="M16.500 18.500q6-2.500 12 0v2q-6 1.800-12 0z"/><circle cx="22.500" cy="12.500" r="5.500"/>' + BASE_CLASSICA,
  R: '<path d="M16 16.500c0 7-.8 12-3 17h19c-2.200-5-3-10-3-17z"/><path d="M12 7.500h5v3h3.200v-3h4.600v3H28v-3h5v6.800l-3.500 3h-14l-3.500-3z"/><path d="M14.800 29.500h15.400" fill="none"/>' + BASE_CLASSICA,
  B: '<path d="M19 27c0 3-1.800 5-5 6.500h17c-3.200-1.500-5-3.500-5-6.500z"/><path d="M22.500 8.500c5 3.500 8 8 8 12 0 3.500-2.500 6-5 7h-6c-2.500-1-5-3.500-5-7 0-4 3-8.500 8-12z"/><circle cx="22.500" cy="6.800" r="2.300"/><path d="M25.500 13l-4 6.500M17.500 27.500h10" fill="none"/>' + BASE_CLASSICA,
  Q: '<path d="M10 14.500l5 15.500c.3 1.500-.5 2.500-2 3.500h19c-1.500-1-2.300-2-2-3.500l5-15.500-6 7-2.200-10-4.300 9-4.300-9-2.200 10z"/><circle cx="9.500" cy="13" r="2.200"/><circle cx="18" cy="10" r="2.200"/><circle cx="27" cy="10" r="2.200"/><circle cx="35.500" cy="13" r="2.200"/><path d="M15 29q7.500-2 15 0" fill="none"/>' + BASE_CLASSICA,
  K: '<path d="M22.500 17c4-5 13-3.500 13 3 0 4.500-4.500 7-5.500 10-.3 1.500.5 2.500 2 3.500H13c1.500-1 2.300-2 2-3.500-1-3-5.500-5.500-5.500-10 0-6.500 9-8 13-3z"/><path d="M21 3.500h3v3h3v3h-3V15h-3V9.500h-3v-3h3z"/><path d="M15 29q7.500-2 15 0M22.500 17v9.500" fill="none"/>' + BASE_CLASSICA,
  N: '<path d="M14 33.500c-.5-6 6-8.500 6-13-2 1.800-4.500 2-6 3.500-1.200 1.200-2.500 1.500-3.800.3-1.500-1.300-1.800-2.800-.7-4.300l5-7.500c.8-1.500 1.300-3.500 1.200-5.500l4 3c9 .5 14 8 12.800 23.500z"/><path d="M22.500 13.500c5 2 7.500 8 7 16.500M26 11.800c1 .6 2 1.400 2.800 2.400" fill="none"/><circle class="traco" cx="17.200" cy="14.800" r="1.400"/>' + BASE_CLASSICA };
// Cheias: silhuetas largas e sem detalhes, boas para tela pequena.
const PECAS_CHEIAS = { P: '<path d="M22.500 8a6.500 6.500 0 0 1 4.800 10.900c4 2.100 5.700 6.100 6.200 11.100H36v8H9v-8h2.500c.5-5 2.200-9 6.200-11.100A6.500 6.500 0 0 1 22.500 8z"/>',
  R: '<path d="M9 6h7v4h3.500V6h6v4H29V6h7v11l-4 3 1 10h3v8H9v-8h3l1-10-4-3z"/>', B: '<path d="M22.500 4a3.200 3.200 0 0 1 2.300 5.400c5 3.600 7.700 7.600 7.700 12 0 3.400-1.500 6.100-4 8.600H36v8H9v-8h7.500c-2.500-2.500-4-5.200-4-8.600 0-4.400 2.700-8.400 7.700-12A3.200 3.200 0 0 1 22.500 4z"/><path class="traco" d="M21 14h3v4h4v3h-4v4h-3v-4h-4v-3h4z"/>',
  Q: '<path d="M6 11a2.800 2.800 0 1 1 4.300 1.300L15 19l2-9.500a2.800 2.800 0 1 1 3 0l2.500 8 2.500-8a2.800 2.800 0 1 1 3 0L30 19l4.700-6.700A2.800 2.800 0 1 1 37.500 13L33 30h3v8H9v-8h3L7.500 13A2.800 2.800 0 0 1 6 11z"/>', K: '<path d="M20 3h5v3.500h3.500v5H25V16c5-4.500 13-2 13 4.500 0 4.500-3 7-5 9.500h3v8H9v-8h3c-2-2.500-5-5-5-9.500C7 14 15 11.500 20 16v-4.500h-3.500v-5H20z"/>',
  N: '<path d="M15 5l5.500 3.500C31 9 36 17 34.500 30H36v8H9v-8h4c0-5 4-6.500 5-9.500-2.500.3-4 1.500-5.500 3-1.800 1.600-4 1.200-5.300-.8-1.200-1.800-.8-3.500.5-5.200L14 10z"/><circle class="traco" cx="18" cy="14.500" r="1.900"/>' };
// Pixel: cada # é um quadrado de 3 unidades.
const PONTOS = { P: "....##....|...####...|...####...|....##....|...####...|....##....|...####...|..######..|..######..", R: "##..##..##|##..##..##|##########|.########.|..######..|..######..|..######..|.########.|##########|##########", N: "....#.#...|...#####..|..#.#####.|.########.|##########|###..#####|##..#####.|...######.|..########|.#########", B: "....##....|...####...|..####.#..|..###.##..|..######..|...####...|....##....|...####...|.########.|.########.", Q: "#..#..#..#|#..#..#..#|##.####.##|##########|.########.|.########.|..######..|..######..|.########.|.########.", K: "....##....|..######..|....##....|....##....|###.##.###|##########|.########.|..######..|.########.|.########." };
const pixels = t => { const l = PONTOS[t].split("|"), topo = 38 - l.length * 3; return l.map((x, y) => [...x].map((c, i) => c === "#" ? `M${7.5 + i * 3} ${topo + y * 3}h3v3h-3z` : "").join("")).join(""); };
const DESENHO_ESTILO = {
  reta: t => PECAS_RETAS[t], classica: t => PECAS_CLASSICAS[t], cheia: t => PECAS_CHEIAS[t], madeira: t => PECAS_CLASSICAS[t],
  ficha: t => `<circle cx="22.500" cy="22.500" r="20"/><circle cx="22.500" cy="22.500" r="17" fill="none"/><g class="traco" transform="translate(7.200 6.500) scale(.68)">${t === "B" ? PECAS_CHEIAS.B.replace('"/><path class="traco" d="', "").replace("<path", '<path fill-rule="evenodd"') : PECAS_CHEIAS[t].replace(/<circle class="traco"[^>]*>/, "")}</g>`,
  pixel: t => { const d = pixels(t); return `<path d="${d}" stroke-width="3.400" stroke-linejoin="miter"/><path d="${d}" style="stroke:none" shape-rendering="crispEdges"/>`; }
};
function pecaDoTabuleiro(p) {
  const estilo = ehMembro() ? MESA.pecas : "clube"; if (estilo === "clube") return desenharPeca(p);
  const m = document.createElement("template"); m.innerHTML = `<svg viewBox="0 0 45 45" class="peca ${ehBranca(p) ? "branca" : "preta"} peca-${estilo}" aria-hidden="true">${DESENHO_ESTILO[estilo](p.toUpperCase())}</svg>`; return m.content.firstChild;
}

const ICONES = { foco: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', virar: '<path d="M7 20V5M3.500 8.500 7 5l3.500 3.500M17 4v15M13.500 15.500 17 19l3.500-3.500"/>', teclas: '<path d="M3 6.500h18v11H3zM6.500 10h.2M10 10h.2M13.500 10h.2M17 10h.2M8 14h8"/>', lapis: '<path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19zM14 6.500l3.500 3.500"/>', ameaca: '<path d="M12 3 2.500 20h19zM12 10v4.500M12 17.300v.2"/>', voltar: '<path d="M9 7 4 12l5 5M4.500 12H15a5 5 0 0 1 0 10h-3"/>', dica: '<path d="M9 18h6M10 21.500h4M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.100 1 1.900V15.500h5v-.2c0-.8.4-1.400 1-1.900A6 6 0 0 0 12 3z"/>', analise: '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>', desistir: '<path d="M5 21V4M5 4h12l-3 4 3 4H5"/>', antes: '<path d="M15 5l-7 7 7 7"/>', depois: '<path d="M9 5l7 7-7 7"/>',
  som: '<path d="M4 9.500v5h4l5 4v-13l-5 4z"/><path d="M16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>', mudo: '<path d="M4 9.500v5h4l5 4v-13l-5 4z"/><path d="M17 9.500l5 5M22 9.500l-5 5"/>',
  // Ritmos: bala, raio, cronômetro e tartaruga
  bullet: '<path d="M3.500 8.500h10c4 0 6.500 1.800 7.500 3.500-1 1.700-3.500 3.500-7.500 3.500h-10zM6.500 8.500v7M13.500 8.500v7" fill="none"/>', blitz: '<path d="M13.500 2.500 5 13.500h6l-1.500 8 9-11.500h-6z" fill="currentColor"/>', rapida: '<circle cx="12" cy="14" r="7.500"/><path d="M12 14V9.500M9.500 2.500h5M12 2.500v4M18 7l1.500-1.500"/>',
  classica: '<path d="M4 15.500c0-5 3-8 7-8s7 3 7 8z"/><path d="M18 13.500c.5-2 1.500-3 2.700-3 1.200 0 1.800.9 1.800 1.900 0 2-1.800 3.100-4.500 3.100M6.500 15.500v2.800h2.500v-2.800M13 15.500v2.800h2.500v-2.800M4 15.500l-2 1M8.500 8v7.500M13.500 8v7.500M5 12h12"/>' };
function icone(nome) { const m = document.createElement("template"); m.innerHTML = `<svg viewBox="0 0 24 24" class="icone" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nome]}</svg>`; return m.content.firstChild; }

// ---------- 2. Notação: Nf2#, Cf2# ou o desenho da peça ----------
const EM_PORTUGUES = { K: "R", Q: "D", R: "T", B: "B", N: "C" }, PECA_FALADA = { K: "Rei", Q: "Dama", R: "Torre", B: "Bispo", N: "Cavalo" };
function escreverLance(san) {
  return String(san).split(/([KQRBN])/).filter(Boolean).map(t => {
    if (!PECA_FALADA[t] || MESA.notacao === "en") return t; if (MESA.notacao === "pt") return EM_PORTUGUES[t];
    const s = desenharPeca(t); s.setAttribute("class", "peca-nota"); s.removeAttribute("aria-hidden"); s.setAttribute("role", "img"); s.setAttribute("aria-label", PECA_FALADA[t]); return s;
  });
}
// Troca só os lances dentro de uma frase. O resto do texto fica igual.
const comLances = texto => String(texto).split(/(\b(?:[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|(?:[a-h]x)?[a-h][18]=[QRBN])[+#]?)/).map((t, i) => i % 2 ? criar("span", { classe: "lance-escrito" }, escreverLance(t)) : t);

// Som, ícones, notação e a lista das teclas, embaixo da lista de lances.
function opcoesDaMesa() {
  return criar("div", { classe: "opcoes-mesa" },
    criar("button", { type: "button", classe: "opcao-som", "aria-pressed": String(MESA.som), "aria-label": "Som das peças", "data-foco": "som", aoClicar: () => { mudarMesa({ som: !MESA.som }); tocarSom("movimento"); } }, icone(MESA.som ? "som" : "mudo"), MESA.som ? "Som ligado" : "Som desligado"),
    criar("button", { type: "button", classe: "opcao-som opcao-icones", "aria-pressed": String(MESA.icones), "data-foco": "icones", aoClicar: () => mudarMesa({ icones: !MESA.icones }) }, desenharSelo("excelente"), MESA.icones ? "Ícones ligados" : "Ícones desligados"),
    criar("div", { classe: "opcao-notacao", role: "group", "aria-label": "Notação dos lances" }, Object.keys(NOTACOES).map(n => {
      const antes = MESA.notacao; MESA.notacao = n; const exemplo = escreverLance("Nf3"); MESA.notacao = antes;
      return criar("button", { type: "button", "aria-pressed": String(n === antes), "data-foco": "notacao-" + n, aoClicar: () => mudarMesa({ notacao: n }) }, exemplo);
    })), typeof mostrarTeclas === "function" && criar("button", { type: "button", classe: "opcao-som opcao-teclas", "data-foco": "teclas", aoClicar: mostrarTeclas }, icone("teclas"), "Teclas"));
}
// Personalizar: tema do site, tabuleiro e peças. Abre em Treinar e na tela antes da partida, nunca no meio dela.
const POSICAO_EXEMPLO = "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4";
function abrirPersonalizar() {
  const d = document.getElementById("area-membro"); if (!ehMembro() || !d) return;
  const opcao = (foco, marcado, aoClicar, ...x) => criar("button", { type: "button", "aria-pressed": String(marcado), "data-foco": foco, aoClicar }, ...x), grupo = (nome, itens) => [criar("h3", { texto: nome }), criar("div", { classe: "amostras", role: "group", "aria-label": nome }, itens)];
  const desenhar = () => manterFoco(d, () => d.replaceChildren(criar("button", { type: "button", classe: "fechar", "aria-label": "Fechar", aoClicar: () => d.close() }, "×"), criar("div", { classe: "personalizar" }, criar("h2", { id: "area-titulo", texto: "Personalizar" }), criar("p", { classe: "apoio", texto: "Muda na hora e fica guardado neste aparelho." }),
    ...grupo("Tema do site", Object.entries(TEMAS_SITE).map(([id, [nome, fundo, destaque]]) => opcao("tema-" + id, temaAtual() === id, () => { escolherTema(id); desenhar(); }, criar("i", { classe: "amostra-tema", style: `background:linear-gradient(135deg,${fundo} 62%,${destaque} 62%)` }), nome))),
    criar("div", { classe: "exemplo-mesa", "aria-hidden": "true", inert: true }, tabuleiroDeJogo({ pos: lerFen(POSICAO_EXEMPLO), brancas: true, minhas: false })),
    ...grupo("Tabuleiro", Object.entries(TABULEIROS).map(([id, [nome, clara, escura]]) => opcao("tab-" + id, MESA.tabuleiro === id, () => { mudarMesa({ tabuleiro: id }); desenhar(); }, criar("i", { style: `background:conic-gradient(${escura} 25%,${clara} 0 50%,${escura} 0 75%,${clara} 0)` }), nome))),
    ...grupo("Peças", Object.entries(ESTILOS_PECAS).map(([id, nome]) => { const antes = MESA.pecas; MESA.pecas = id; const pecas = [pecaDoTabuleiro("N"), pecaDoTabuleiro("q")]; MESA.pecas = antes; return opcao("pecas-" + id, antes === id, () => { mudarMesa({ pecas: id }); desenhar(); }, criar("span", { classe: "amostra-pecas" }, pecas), nome); })),
    criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao", aoClicar: () => d.close() }, "Pronto")))));
  desenhar(); if (!d.open) d.showModal(); d.addEventListener("close", () => { if (d.querySelector(".personalizar")) d.replaceChildren(); }, { once: true });
}
// Depois de redesenhar, o teclado continua no mesmo botão.
function manterFoco(lugar, desenhar) {
  const a = lugar?.contains(document.activeElement) && document.activeElement.dataset, seletor = a && (a.foco ? `[data-foco="${a.foco}"]` : a.casa ? `.jogavel [data-casa="${a.casa}"]` : ""); desenhar();
  if (seletor) lugar.querySelector(seletor)?.focus({ preventScroll: true });
}

// ---------- 3. Tabuleiro: coordenadas e selo no canto da casa ----------
// Números na primeira coluna da tela e letras na última fileira, dos dois lados.
const coordenadas = (i, posicao) => [posicao % 8 === 0 && criar("i", { classe: "coord fileira", "aria-hidden": "true", texto: String(8 - Math.floor(i / 8)) }), posicao > 55 && criar("i", { classe: "coord coluna", "aria-hidden": "true", texto: "abcdefgh"[i % 8] })].filter(Boolean);
// Nas bordas, o selo fica para dentro do tabuleiro.
function seloNaCasa(id, posicao) { return desenharSelo(id, `na-casa ${posicao % 8 === 7 ? "na-direita" : ""} ${posicao < 8 ? "no-topo" : ""}`); }

// O desenho de uma seta, do centro de uma casa ao centro da outra. A do cavalo faz o "L".
function caminhoDaSeta(de, para, brancas) {
  const meio = i => { const q = brancas ? i : 63 - i; return [q % 8 + 0.5, Math.floor(q / 8) + 0.5]; }, [x1, y1] = meio(de), [x2, y2] = meio(para), dx = x2 - x1, dy = y2 - y1;
  const g = 0.105, p = 0.27, c = 0.4, sai = 0.34, d = Math.hypot(dx, dy);   // meia grossura, meia largura e comprimento da ponta, e onde a seta começa
  // Pontos em um sistema próprio: a anda na direção da seta (ou da perna longa do "L"), b para o lado.
  let pontos, eixo, lado;
  if (Math.abs(dx * dy) === 2) {
    if (Math.abs(dx) === 2) { eixo = [dx / 2, 0]; lado = [0, dy]; } else { eixo = [0, dy / 2]; lado = [dx, 0]; }
    pontos = [[sai, -g], [2 + g, -g], [2 + g, 1 - c], [2 + p, 1 - c], [2, 1], [2 - p, 1 - c], [2 - g, 1 - c], [2 - g, g], [sai, g]];
  } else { eixo = [dx / d, dy / d]; lado = [-eixo[1], eixo[0]]; pontos = [[sai, -g], [d - c, -g], [d - c, -p], [d, 0], [d - c, p], [d - c, g], [sai, g]]; }
  return "M" + pontos.map(([a, b]) => `${(x1 + a * eixo[0] + b * lado[0]).toFixed(3)} ${(y1 + a * eixo[1] + b * lado[1]).toFixed(3)}`).join("L") + "z";
}
const camadaDeSetas = (classe, dentro) => { const m = document.createElement("template"); m.innerHTML = `<svg viewBox="0 0 8 8" class="${classe}" aria-hidden="true">${dentro}</svg>`; return m.content.firstChild; };
// Setas das sugestões. A primeira é a melhor; as outras ficam mais claras. iguais: todas valem o mesmo. ameaca: o que o adversário quer jogar.
function desenharSetas(setas, brancas, { iguais = false, ameaca = "" } = {}) {
  if (!setas.length && !ameaca) return ""; const uma = (u, classe) => `<path class="${classe}" d="${caminhoDaSeta(casaDe(u.slice(0, 2)), casaDe(u.slice(2, 4)), brancas)}"/>`;
  return camadaDeSetas("setas", setas.map((u, n) => uma(u, !n || iguais ? "" : n === 1 ? "outra" : "outra terceira")).reverse().join("") + (ameaca ? uma(ameaca, "ameaca") : ""));
}

// ---------- 3B. Desenhar no tabuleiro ----------
// Botão direito (ou o botão Desenhar, no celular): arrastar faz uma seta, e soltar na mesma casa marca a casa.
// Repetir apaga só aquele desenho. Um clique normal apaga tudo. Mudou a posição, o desenho sai.
const DESENHO = { chave: "", itens: [], celular: false, agora: null };
const chaveDoDesenho = pos => pos.casas.map(p => p || ".").join("") + (pos.de ?? "") + "," + (pos.para ?? "");
// Toda tela que redesenha o tabuleiro passa por aqui, para o desenho continuar na mesma posição.
function comDesenhos(tabuleiro, pos) { const c = chaveDoDesenho(pos); tabuleiro.chaveDesenho = c; if (c !== DESENHO.chave) { DESENHO.chave = c; DESENHO.itens = []; } pintarDesenhos(tabuleiro); return tabuleiro; }
const mesmoDesenho = (a, b) => a.de === b.de && a.para === b.para;
function pintarDesenhos(tabuleiro) {
  const a = DESENHO.agora, novo = a && a.para >= 0 && tabuleiro === a.tabuleiro ? a : null, l = tabuleiro.chaveDesenho === DESENHO.chave ? DESENHO.itens.filter(x => !novo || !mesmoDesenho(x, novo)) : [], todos = novo ? [...l, novo] : l, brancas = tabuleiro.querySelector("[data-casa]")?.dataset.casa === "0";
  tabuleiro.querySelector(".desenhos")?.remove(); tabuleiro.querySelectorAll(".marcada").forEach(c => c.classList.remove("marcada", "cor-1", "cor-2", "cor-3"));
  todos.filter(x => x.de === x.para).forEach(x => tabuleiro.querySelector(`[data-casa="${x.de}"]`)?.classList.add("marcada", ...(x.cor ? ["cor-" + x.cor] : [])));
  const setas = todos.filter(x => x.de !== x.para); if (setas.length) tabuleiro.append(camadaDeSetas("setas desenhos", setas.map(x => `<path class="cor-${x.cor}" d="${caminhoDaSeta(x.de, x.para, brancas)}"/>`).join("")));
}
// Devolve se havia algo para apagar.
function apagarDesenhos() { const havia = DESENHO.itens.length > 0; DESENHO.itens = []; if (havia) document.querySelectorAll(".tabuleiro-partida").forEach(t => { if (t.chaveDesenho) pintarDesenhos(t); }); return havia; }
const tabuleiroEm = alvo => { const t = alvo?.closest?.(".tabuleiro-partida"); return t?.chaveDesenho ? t : null; };
document.addEventListener("contextmenu", e => { if (tabuleiroEm(e.target)) e.preventDefault(); });
document.addEventListener("pointerdown", e => {
  const t = tabuleiroEm(e.target); if (!t || !e.isPrimary && e.pointerType !== "mouse") return;
  const direito = e.button === 2 || e.button === 0 && e.ctrlKey, modo = DESENHO.celular && e.button === 0;
  // Clique normal: apaga tudo. Durante um desenho, qualquer outro botão cancela.
  if (DESENHO.agora) { DESENHO.agora.cancelar(); e.preventDefault(); e.stopPropagation(); return; }
  if (!direito && !modo) { if (e.button === 0 && apagarDesenhos()) t.dataset.apagou = "sim"; else delete t.dataset.apagou; return; }
  if (ARRASTO.ativo) return; e.preventDefault(); e.stopPropagation();
  const casaEm = ev => { const r = t.getBoundingClientRect(), x = Math.floor(8 * (ev.clientX - r.left) / r.width), y = Math.floor(8 * (ev.clientY - r.top) / r.height); return x < 0 || y < 0 || x > 7 || y > 7 ? -1 : Number(t.querySelectorAll("[data-casa]")[y * 8 + x].dataset.casa); };
  const corDe = ev => ev.altKey ? 3 : ev.shiftKey ? 1 : ev.ctrlKey && e.button === 2 ? 2 : 0, de = casaEm(e); if (de < 0) return;
  // Enquanto a pessoa desenha, a tela espera para se redesenhar.
  ARRASTO.ativo = true; const agora = DESENHO.agora = { tabuleiro: t, de, para: de, cor: corDe(e), cancelar: () => acabar(null) };
  const mover = ev => { if (ev.pointerId !== e.pointerId) return; const para = casaEm(ev), cor = corDe(ev); if (para !== agora.para || cor !== agora.cor) { Object.assign(agora, { para, cor }); pintarDesenhos(t); } };
  const soltar = ev => { if (ev.pointerId === e.pointerId) { mover(ev); acabar(agora.para >= 0 ? { de: agora.de, para: agora.para, cor: agora.cor } : null); } }, largar = ev => { if (ev.pointerId === e.pointerId) acabar(null); };
  function acabar(x) {
    window.removeEventListener("pointermove", mover); window.removeEventListener("pointerup", soltar); window.removeEventListener("pointercancel", largar); DESENHO.agora = null; ARRASTO.ativo = false;
    if (x) { if (t.chaveDesenho !== DESENHO.chave) { DESENHO.chave = t.chaveDesenho; DESENHO.itens = []; } const igual = DESENHO.itens.find(y => mesmoDesenho(x, y)); DESENHO.itens = DESENHO.itens.filter(y => y !== igual); if (igual?.cor !== x.cor) DESENHO.itens.push(x); }
    pintarDesenhos(t); const depois = ARRASTO.depois; ARRASTO.depois = null; if (depois) depois();
    // No modo Desenhar, o toque não joga.
    if (e.button === 0) { const calar = c => { c.stopPropagation(); c.preventDefault(); }; window.addEventListener("click", calar, { capture: true, once: true }); setTimeout(() => window.removeEventListener("click", calar, { capture: true }), 60); }
  }
  window.addEventListener("pointermove", mover); window.addEventListener("pointerup", soltar); window.addEventListener("pointercancel", largar); pintarDesenhos(t);
}, true);
// Só aparece em tela de toque. Ligado, o dedo desenha em vez de jogar.
function ligarDesenho(sim) { DESENHO.celular = sim; document.documentElement.classList.toggle("desenhando", sim); document.querySelectorAll(".botao-desenhar").forEach(b => { b.setAttribute("aria-pressed", String(sim)); b.lastChild.textContent = sim ? "Parar de desenhar" : "Desenhar"; }); }
const botaoDesenhar = () => criar("button", { type: "button", classe: "botao-desenhar", "aria-pressed": String(DESENHO.celular), "data-foco": "desenhar", aoClicar: () => ligarDesenho(!DESENHO.celular) }, icone("lapis"), criar("span", { texto: DESENHO.celular ? "Parar de desenhar" : "Desenhar" }));

// Embaixo do tabuleiro: virar (onde não há outro botão para isso), modo foco e Desenhar. O foco é de js/atalhos.js e só aparece no computador.
const botaoDaMesa = (nome, texto, aoClicar, mais = {}) => criar("button", { type: "button", classe: "botao-mesa", "data-foco": "mesa-" + nome, aoClicar, ...mais }, icone(nome), criar("span", { texto }));
const botoesDaMesa = virar => [criar("div", { classe: "pe-mesa" }, virar && botaoDaMesa("virar", "Virar", virar), typeof mudarFoco === "function" && botaoDaMesa("foco", "Modo foco", () => mudarFoco(), { classe: "botao-mesa botao-foco" }), botaoDesenhar())];

// ---------- 4. Nome, peças capturadas e relógio ----------
const VALE = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 }, ORDEM_PECAS = "PNBRQ";
// O que cada lado capturou até a posição k, e quantos pontos as brancas têm a mais.
function materialAte(posicoes, k) {
  const conta = casas => { const n = {}; casas.forEach(p => { if (p) n[p] = (n[p] || 0) + 1; }); return n; }, tomadas = [[], []];
  for (let i = 1; i <= k; i++) {
    const antes = conta(posicoes[i - 1].casas), depois = conta(posicoes[i].casas), moveu = posicoes[i].casas[posicoes[i].para]; if (!moveu) continue;
    const brancas = ehBranca(moveu); for (const p in antes) if (ehBranca(p) !== brancas && antes[p] > (depois[p] || 0)) tomadas[brancas ? 0 : 1].push(p);
  }
  tomadas.forEach(l => l.sort((a, b) => ORDEM_PECAS.indexOf(a.toUpperCase()) - ORDEM_PECAS.indexOf(b.toUpperCase())));
  return { tomadas, vantagem: posicoes[k].casas.reduce((s, p) => s + (p ? (ehBranca(p) ? 1 : -1) * VALE[p.toUpperCase()] : 0), 0) };
}
// A faixa do jogador, em cima ou embaixo do tabuleiro.
function faixaJogador({ nome, rating = "", bot = false, brancas, material, relogio = null }) {
  const membro = !bot && acharMembro(nome), tomadas = material.tomadas[brancas ? 0 : 1], mais = brancas ? material.vantagem : -material.vantagem;
  const fala = [tomadas.length && "Capturou: " + tomadas.map(p => ({ P: "peão" }[p.toUpperCase()] || PECA_FALADA[p.toUpperCase()].toLowerCase())).join(", "), mais > 0 && `${mais} a mais de material`].filter(Boolean).join(". ");
  return criar("div", { classe: "faixa-jogador" }, bot ? criar("span", { classe: "retrato", "aria-hidden": "true" }, desenharPeca("N")) : fotoMembro(membro || { nome }, "pequena"),
    criar("div", { classe: "quem-joga" }, criar("p", { classe: "nome-jogador" }, criar("b", { texto: nome }), bot && criar("span", { classe: "marca-bot", texto: "BOT" }), rating && criar("span", { classe: "apoio", texto: `(${rating})` })),
      criar("p", { classe: "tomadas", role: "img", "aria-label": fala || "Nenhuma captura" }, tomadas.map((p, i) => { const s = desenharPeca(p); if (i && tomadas[i - 1] !== p) s.classList.add("outro-tipo"); return s; }), mais > 0 && criar("span", { texto: "+" + mais }))),
    relogio !== null && criar("span", { classe: "relogio-jogo " + (brancas ? "das-brancas" : "das-pretas"), role: "timer", "data-relogio": brancas ? 0 : 1, texto: relogio }));
}
// Junta as duas faixas e o tabuleiro. Quem joga (ou vê) fica embaixo.
const montarMesa = (tabuleiro, deCima, deBaixo, virar) => criar("div", { classe: "mesa" }, deCima, tabuleiro, deBaixo, ...botoesDaMesa(virar));

// ---------- 5. Gráfico, destaques e resumo ----------
const DESTAQUES = ["brilhante", "excelente", "traicoeiro", "chancePerdida", "erro", "capivarada"];
// selos[i] é o selo do lance i + 1. Passou do último destaque, volta ao primeiro.
function outroDestaque(selos, atual, passo = 1, tipos = DESTAQUES) {
  const l = selos.map((s, i) => tipos.includes(s?.id) ? i + 1 : 0).filter(Boolean); return !l.length ? 0 : passo > 0 ? l.find(k => k > atual) || l[0] : l.findLast(k => k < atual) || l.at(-1);
}
// A linha mostra a chance das brancas em cada posição. Tocar leva até o lance.
function graficoDaPartida({ chances, selos, atual, nomeDoLance, aoIr }) {
  const n = chances.length - 1; if (n < 2) return null; const x = k => (100 * k / n), ponto = k => `${(10 * x(k)).toFixed(1)},${(200 - 2 * chances[k]).toFixed(1)}`, linha = chances.map((_, k) => ponto(k)).join(" ");
  const m = document.createElement("template"); m.innerHTML = `<svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,200 ${linha} 1000,200"/><path d="M0 100H1000"/></svg>`;
  const falar = k => `${k ? nomeDoLance(k) : "Começo"}. Brancas com ${Math.round(chances[k])}% de chance`, agora = criar("i", { classe: "agora" });
  const g = criar("div", { classe: "grafico-partida", role: "slider", tabindex: "0", "data-foco": "grafico", "aria-label": "Gráfico da partida", "aria-valuemin": 0, "aria-valuemax": n }, m.content.firstChild,
    selos.map((s, i) => i < n && DESTAQUES.includes(s?.id) && criar("i", { classe: "marco", style: `left:${x(i + 1)}%;top:${100 - chances[i + 1]}%;--selo:${SELOS[s.id].fundo}` })), agora);
  g.marcar = k => { agora.style.left = x(k) + "%"; g.setAttribute("aria-valuenow", k); g.setAttribute("aria-valuetext", falar(k)); }; g.marcar(atual);
  g.addEventListener("click", e => { const r = g.getBoundingClientRect(); aoIr(Math.max(0, Math.min(n, Math.round(n * (e.clientX - r.left) / r.width)))); });
  g.addEventListener("keydown", e => { const k = Number(g.getAttribute("aria-valuenow")), p = { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: n }[e.key]; if (p === undefined) return; e.preventDefault(); e.stopPropagation(); aoIr(Math.max(0, Math.min(n, p))); });
  return g;
}
const botoesDestaque = (selos, atual, aoIr) => selos.some(s => DESTAQUES.includes(s?.id)) && criar("div", { classe: "botoes-destaque" }, criar("button", { type: "button", "data-foco": "destaque-antes", aoClicar: () => aoIr(outroDestaque(selos, atual(), -1)) }, icone("antes"), "Destaque anterior"), criar("button", { type: "button", "data-foco": "destaque-depois", aoClicar: () => aoIr(outroDestaque(selos, atual(), 1)) }, "Próximo destaque", icone("depois")));
// Precisão e quantidade de cada selo. Tocar em um selo vai para o próximo lance dele.
function resumoDaPartida({ nomes, precisao, selos, atual, aoIr }) {
  const conta = contarSelos(selos);
  return nomes.map((nome, lado) => criar("div", {}, criar("b", { classe: lado ? "lado-pretas" : "lado-brancas", texto: nome }), precisao && criar("p", { classe: "precisao" }, criar("b", { texto: precisao[lado].toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%" }), " de precisão"),
    criar("p", {}, conta[lado].length ? conta[lado].map(([id, n]) => criar("button", { type: "button", "aria-label": `${SELOS[id].nome}: ${n}. Ir para o próximo`, "data-foco": `selo-${lado}-${id}`, aoClicar: () => aoIr(outroDestaque(selos.map((s, i) => i % 2 === lado ? s : null), atual(), 1, [id])) }, desenharSelo(id), String(n))) : "Nenhum selo")));
}

// ---------- 6. Arrastar as peças ----------
// Tocar na peça e depois na casa continua valendo. Enquanto a pessoa arrasta,
// a tela não é redesenhada: o que mudar espera ela soltar.
const ARRASTO = { ativo: false, depois: null };
function esperarArrasto(desenhar) { if (!ARRASTO.ativo) return false; ARRASTO.depois = desenhar; return true; }
function deixarArrastar(casa, { pode, aoSoltar }) {
  casa.classList.add("arrastavel");
  casa.addEventListener("pointerdown", e => {
    if (e.button || ARRASTO.ativo || !e.isPrimary || e.pointerType === "touch" && getComputedStyle(casa).touchAction !== "none") return;
    const de = Number(casa.dataset.casa), x = e.clientX, y = e.clientY, tabuleiro = casa.parentNode; let copia = null, alvo = null;
    const casaEm = ev => { const c = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-casa]"); return c && tabuleiro.contains(c) ? c : null; };
    const mover = ev => {
      if (ev.pointerId !== e.pointerId) return;
      if (!copia) {
        if (Math.hypot(ev.clientX - x, ev.clientY - y) < 6) return;
        ARRASTO.ativo = true; copia = casa.querySelector(".peca").cloneNode(true); copia.classList.add("peca-solta"); copia.style.width = casa.offsetWidth * (ev.pointerType === "touch" ? 1.5 : 1) + "px"; document.body.append(copia); casa.classList.add("levando");
        tabuleiro.querySelectorAll(".pode, .pega").forEach(c => c.classList.remove("pode", "pega")); pode().forEach(i => tabuleiro.querySelector(`[data-casa="${i}"]`).classList.add("pode"));
      }
      // No celular a peça fica um pouco acima do dedo, para dar para ver.
      copia.style.left = ev.clientX + "px"; copia.style.top = ev.clientY - (ev.pointerType === "touch" ? casa.offsetWidth * 0.55 : 0) + "px";
      const c = casaEm(ev); if (c !== alvo) { alvo?.classList.remove("sobre"); alvo = c; alvo?.classList.add("sobre"); }
    };
    const soltar = ev => {
      if (ev.pointerId !== e.pointerId) return; for (const [t, f] of [["pointermove", mover], ["pointerup", soltar], ["pointercancel", soltar]]) window.removeEventListener(t, f);
      if (!copia) return; copia.remove(); casa.classList.remove("levando"); alvo?.classList.remove("sobre"); ARRASTO.ativo = false; const depois = ARRASTO.depois; ARRASTO.depois = null;
      // O navegador ainda manda um clique depois de soltar: esse não vale.
      const calar = c => { c.stopPropagation(); c.preventDefault(); }; window.addEventListener("click", calar, { capture: true, once: true }); setTimeout(() => window.removeEventListener("click", calar, { capture: true }), 60);
      const para = ev.type === "pointerup" && casaEm(ev), vale = para && pode().includes(Number(para.dataset.casa)); tabuleiro.querySelectorAll(".pode").forEach(c => c.classList.remove("pode"));
      if (depois) depois(); if (vale) aoSoltar(de, Number(para.dataset.casa));
    };
    for (const [t, f] of [["pointermove", mover], ["pointerup", soltar], ["pointercancel", soltar]]) window.addEventListener(t, f);
  });
}
