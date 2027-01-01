/* ============================================================
   js/mesa.js  —  O QUE FICA EM VOLTA DO TABULEIRO
   Atualizado em 01/01/2027 às 14:17
   Nomes, peças capturadas, coordenadas, notação, gráfico e destaques.
   As partidas dos torneios e as partidas contra o Cavalo usam o mesmo.
   ============================================================ */

// ---------- 1. Preferências, neste aparelho ----------
const NOTACOES = { icone: "peça", pt: "Cf3", en: "Nf3" }, MESA = { som: true, notacao: "icone", icones: true, tabuleiro: "clube", pecas: "clube" };
// Cores do tabuleiro [nome, casa clara, casa escura] e desenhos das peças. Só para membros.
const TABULEIROS = { clube: ["Clube", "#e6d9b0", "#55524a"], madeira: ["Madeira", "#ecd3a8", "#9c6840"], campo: ["Campo", "#e9ead0", "#66874f"], mar: ["Mar", "#dde6ee", "#587a9c"], pedra: ["Pedra", "#dcdcdc", "#7b7b7b"], noite: ["Noite", "#a3a7bd", "#3d4160"] }, ESTILOS_PECAS = { clube: "Clube", reta: "Retas", letra: "Letras" };
try { const x = JSON.parse(localStorage.getItem("orgcavalo-mesa")); if (typeof x?.som === "boolean") MESA.som = x.som; if (typeof x?.icones === "boolean") MESA.icones = x.icones; if (TABULEIROS[x?.tabuleiro]) MESA.tabuleiro = x.tabuleiro; if (ESTILOS_PECAS[x?.pecas]) MESA.pecas = x.pecas; if (NOTACOES[x?.notacao]) MESA.notacao = x.notacao; } catch { /* fica o padrão */ }
// Com os ícones desligados, o estilo esconde os selos em todas as telas.
const aplicarIcones = () => { document.documentElement.dataset.icones = MESA.icones ? "sim" : "nao"; }; aplicarIcones();
function mudarMesa(novo) { Object.assign(MESA, novo); aplicarIcones(); aplicarTabuleiro(); try { localStorage.setItem("orgcavalo-mesa", JSON.stringify(MESA)); } catch { /* sem armazenamento */ } window.dispatchEvent(new Event("mesa")); }

const ehMembro = () => typeof EU !== "undefined" && Boolean(EU.membro);
function aplicarTabuleiro() { const [, clara, escura] = TABULEIROS[ehMembro() ? MESA.tabuleiro : "clube"], s = document.documentElement.style; s.setProperty("--casa-clara-t", clara); s.setProperty("--casa-escura-t", escura); }
// Peças retas, feitas só com formas simples. As de letra usam R D T B C P.
const PECAS_RETAS = { P: '<path d="M15 33l4-12h7l4 12z"/><circle cx="22.5" cy="15.500" r="6"/><path d="M12 33h21v6H12z"/>', R: '<path d="M12 8h5v4h3V8h5v4h3V8h5v10H12z"/><path d="M15 18h15v15H15z"/><path d="M11 33h23v6H11z"/>', B: '<path d="M22.500 6l9 14-5 13h-8l-5-13z"/><path d="M22.500 14v9M18.500 18.500h8" fill="none"/><path d="M12 33h21v6H12z"/>',
  Q: '<path d="M8 11l7.500 9 7-13 7 13L37 11l-4.500 22h-20z"/><path d="M11 33h23v6H11z"/>', K: '<path d="M20.500 4h4v4h4v4h-4v5h-4v-5h-4V8h4z"/><path d="M11 17h23l-4 16H15z"/><path d="M11 33h23v6H11z"/>', N: '<path d="M15 33l1-8-6-1-1-6 10-7 1-5 4 4c8 2 11 12 9 23z"/><circle class="traco" cx="18.500" cy="16" r="1.700"/><path d="M12 33h22v6H12z"/>' };
function pecaDoTabuleiro(p) {
  const estilo = ehMembro() ? MESA.pecas : "clube"; if (estilo === "clube") return desenharPeca(p);
  const t = p.toUpperCase(), m = document.createElement("template"); m.innerHTML = `<svg viewBox="0 0 45 45" class="peca ${ehBranca(p) ? "branca" : "preta"}" aria-hidden="true">${estilo === "reta" ? PECAS_RETAS[t] : `<circle cx="22.500" cy="22.500" r="17.500"/><text class="traco" x="22.500" y="30.500" text-anchor="middle" font-size="23" font-weight="800">${{ ...EM_PORTUGUES, P: "P" }[t]}</text>`}</svg>`; return m.content.firstChild;
}

const ICONES = { voltar: '<path d="M9 7 4 12l5 5M4.500 12H15a5 5 0 0 1 0 10h-3"/>', dica: '<path d="M9 18h6M10 21.500h4M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.100 1 1.900V15.500h5v-.2c0-.8.4-1.400 1-1.900A6 6 0 0 0 12 3z"/>', analise: '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>', desistir: '<path d="M5 21V4M5 4h12l-3 4 3 4H5"/>', antes: '<path d="M15 5l-7 7 7 7"/>', depois: '<path d="M9 5l7 7-7 7"/>',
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

// Som, ícones e notação, embaixo da lista de lances.
function opcoesDaMesa() {
  return criar("div", { classe: "opcoes-mesa" },
    criar("button", { type: "button", classe: "opcao-som", "aria-pressed": String(MESA.som), "aria-label": "Som das peças", "data-foco": "som", aoClicar: () => { mudarMesa({ som: !MESA.som }); tocarSom("movimento"); } }, icone(MESA.som ? "som" : "mudo"), MESA.som ? "Som ligado" : "Som desligado"),
    criar("button", { type: "button", classe: "opcao-som opcao-icones", "aria-pressed": String(MESA.icones), "data-foco": "icones", aoClicar: () => mudarMesa({ icones: !MESA.icones }) }, desenharSelo("excelente"), MESA.icones ? "Ícones ligados" : "Ícones desligados"),
    criar("div", { classe: "opcao-notacao", role: "group", "aria-label": "Notação dos lances" }, Object.keys(NOTACOES).map(n => {
      const antes = MESA.notacao; MESA.notacao = n; const exemplo = escreverLance("Nf3"); MESA.notacao = antes;
      return criar("button", { type: "button", "aria-pressed": String(n === antes), "data-foco": "notacao-" + n, aoClicar: () => mudarMesa({ notacao: n }) }, exemplo);
    })), ehMembro() && blocoAparencia());
}
// Cores e peças, guardadas neste aparelho.
let aparenciaAberta = false;
function blocoAparencia() {
  const d = criar("details", { classe: "aparencia", open: aparenciaAberta }, criar("summary", { "data-foco": "aparencia", texto: "Tabuleiro e peças" }),
    criar("div", { classe: "amostras", role: "group", "aria-label": "Cor do tabuleiro" }, Object.entries(TABULEIROS).map(([id, [nome, clara, escura]]) => criar("button", { type: "button", "aria-pressed": String(MESA.tabuleiro === id), "data-foco": "tab-" + id, aoClicar: () => mudarMesa({ tabuleiro: id }) }, criar("i", { style: `background:conic-gradient(${escura} 25%,${clara} 0 50%,${escura} 0 75%,${clara} 0)` }), nome))),
    criar("div", { classe: "amostras", role: "group", "aria-label": "Desenho das peças" }, Object.entries(ESTILOS_PECAS).map(([id, nome]) => { const antes = MESA.pecas; MESA.pecas = id; const pecas = [pecaDoTabuleiro("N"), pecaDoTabuleiro("q")]; MESA.pecas = antes; return criar("button", { type: "button", "aria-pressed": String(antes === id), "data-foco": "pecas-" + id, aoClicar: () => mudarMesa({ pecas: id }) }, criar("span", { classe: "amostra-pecas" }, pecas), nome); })));
  d.addEventListener("toggle", () => { aparenciaAberta = d.open; }); return d;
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

// Setas das sugestões. A primeira é a melhor; as outras ficam mais finas e claras.
function desenharSetas(setas, brancas) {
  if (!setas.length) return ""; const meio = i => { const q = brancas ? i : 63 - i; return [q % 8 + 0.5, Math.floor(q / 8) + 0.5]; };
  const uma = (u, n) => {
    const [x1, y1] = meio(casaDe(u.slice(0, 2))), [x2, y2] = meio(casaDe(u.slice(2, 4))), d = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, g = n ? 0.055 : 0.09, p = n ? 0.17 : 0.24;
    return `<path class="${n ? "outra" : ""}" transform="translate(${x1} ${y1}) rotate(${a.toFixed(2)})" d="M0.3 ${-g}H${d - 0.42}V${-p}L${d - 0.06} 0L${d - 0.42} ${p}V${g}H0.3z"/>`;
  };
  const m = document.createElement("template"); m.innerHTML = `<svg viewBox="0 0 8 8" class="setas" aria-hidden="true">${setas.map(uma).reverse().join("")}</svg>`; return m.content.firstChild;
}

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
const montarMesa = (tabuleiro, deCima, deBaixo) => criar("div", { classe: "mesa" }, deCima, tabuleiro, deBaixo);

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
    if (e.button || ARRASTO.ativo || !e.isPrimary) return;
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
