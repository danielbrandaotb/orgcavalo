/* ============================================================
   js/mostrar-partida.js  —  PARTIDA EM DESTAQUE (Início)
   Atualizado em 02/01/2027 às 11:44
   Lê dados/partidas.js e monta um tabuleiro para rever a partida
   lance a lance. A primeira da lista abre primeiro. Nomes, peças
   capturadas, gráfico e destaques vêm de js/mesa.js.
   ============================================================ */

const REVISAO = { p: null, pos: [], indice: -1, grafico: null, quadros: [], atual: 0, virado: false, notas: [], selos: [], comentarios: [], empate: false, mostrar: true };
try { REVISAO.mostrar = localStorage.getItem("orgcavalo-avaliacao") !== "nao"; } catch { /* sem armazenamento */ }

// Avaliações e selos já salvos no PGN. Nenhum motor roda aqui: só lê e desenha.
function mostrarAvaliacao() {
  let lugar = document.getElementById("partida-avaliacao");
  if (!lugar) { lugar = criar("div", { id: "partida-avaliacao", classe: "avaliacao" }); document.querySelector("#secao-partida .mesa").after(lugar); }
  const comNotas = REVISAO.notas.some(Boolean), tem = comNotas || REVISAO.selos.some(Boolean), selo = REVISAO.selos[REVISAO.atual - 1], ligada = tem && REVISAO.mostrar, n = REVISAO.atual, nota = REVISAO.notas[n - 1], lance = REVISAO.quadros[n]?.lance || "";
  // O gráfico e os destaques ficam embaixo dos botões de passar os lances.
  let embaixo = document.getElementById("partida-grafico"); if (!embaixo) { embaixo = criar("div", { id: "partida-grafico", classe: "avaliacao" }); document.querySelector("#secao-partida .controles").after(embaixo); }
  embaixo.hidden = !ligada; if (embaixo.dataset.partida !== String(REVISAO.vez)) { embaixo.dataset.partida = REVISAO.vez; preencher("partida-grafico", REVISAO.grafico, botoesDestaque(REVISAO.selos, () => REVISAO.atual, passarPara)); }
  lugar.hidden = !tem;
  document.getElementById("secao-partida").classList.toggle("com-avaliacao", ligada);
  if (!tem) return;
  const chance = nota ? chanceBrancas(nota) : /#$/.test(lance) ? (n % 2 ? 100 : 0) : 50;
  const lado = !nota ? "" : nota.mate !== null ? (nota.mate > 0 ? "Brancas: " : "Pretas: ") : Math.abs(nota.valor) < 0.3 ? "Equilíbrio: " : nota.valor > 0 ? "Brancas melhor: " : "Pretas melhor: ";
  REVISAO.grafico?.marcar(n);
  manterFoco(lugar, () => preencher("partida-avaliacao",
    ligada && comNotas && criar("div", { classe: "medidor", "aria-hidden": "true" }, criar("span", { style: `width:${chance.toFixed(1)}%` })),
    criar("p", {}, ligada && criar("span", {}, selo && desenharSelo(selo.id), selo && criar("b", { texto: SELOS[selo.id].nome + ". " }), nota ? comLances(lado + textoAvaliacao(nota) + (nota.melhor ? `. O melhor lance era ${nota.melhor}` : "")) : /#$/.test(lance) ? "Xeque-mate" : !comNotas ? (n ? "" : "Lances marcados") : n ? (selo ? "" : "Sem avaliação neste lance") : "Avaliação do Stockfish"),
      criar("button", { type: "button", "aria-pressed": String(ligada), aoClicar: () => { REVISAO.mostrar = !REVISAO.mostrar; try { localStorage.setItem("orgcavalo-avaliacao", REVISAO.mostrar ? "sim" : "nao"); } catch { /* sem armazenamento */ } irPara(REVISAO.atual); } }, ligada ? "Esconder avaliação" : "Mostrar avaliação"))));
}

function abrirPartida(indice) {
  // Aceita a posição na lista ou uma partida avulsa, da área do membro.
  const p = typeof indice === "object" ? indice : LISTA_PARTIDAS[indice];
  let quadros;
  try { quadros = montarPartida(p.pgn); }
  catch (erro) { console.warn(p.titulo + ":", erro.message); quadros = [{ casas: posicaoInicial(), lance: "", de: -1, para: -1 }]; }
  carregarAberturas(); REVISAO.vez = (REVISAO.vez || 0) + 1; REVISAO.p = p; REVISAO.indice = indice; REVISAO.quadros = quadros;
  // As mesmas posições, com vez, roque e en passant: servem para testar outro lance.
  REVISAO.pos = quadros.slice(1).reduce((l, x) => [...l, jogarUci(l.at(-1), emCasa(x.de) + emCasa(x.para) + (/=([QRBN])/.exec(x.lance)?.[1] || "").toLowerCase())], [lerFen(INICIAL)]);
  REVISAO.notas = avaliacoesDoPgn(p.pgn).slice(0, quadros.length - 1);
  REVISAO.selos = selosDoPgn(p.pgn).slice(0, quadros.length - 1);
  // Comentários escritos para um lance, sem as marcas do computador.
  REVISAO.comentarios = comentariosDoPgn(p.pgn).map(c => c.texto.replace(/[{}]/g, " ").replace(/\[%[^\]]*\]/g, "").replace(/Melhor: \S+\./g, "").replace(/\s+/g, " ").trim());
  REVISAO.empate = /(1\/2-1\/2)\s*$/.test(p.pgn || "");
  REVISAO.atual = Math.min(Number(p.abrirNoLance) || 0, quadros.length - 1);
  REVISAO.virado = false;
  const chances = quadros.length > 1 && chancesDoPgn(p.pgn);
  REVISAO.grafico = chances ? graficoDaPartida({ chances, selos: REVISAO.selos, atual: REVISAO.atual, nomeDoLance: k => quadros[k].lance, aoIr: passarPara }) : null;

  // A partida pode ter ganhado o prêmio de Melhor Partida do torneio.
  const premio = lancesDoPgn(p.pgn).length > 0 && LISTA_TORNEIOS.find(t => { const m = melhorPartidaDe(t); return m && m.pgn && mesmosLances(m.pgn, p.pgn); });
  preencher("partida-texto",
    premio && criar("p", { classe: "premio" }, insignia(3), criar("b", { texto: `Melhor Partida ${comArtigo("da", premio)}` })),
    criar("h3", { texto: p.titulo }),
    linhaDaAbertura(nomeDaAbertura(quadros)),
    (p.local || p.data) && criar("p", { classe: "desde", texto: [p.local, p.data].filter(Boolean).join(", ") }),
    p.comentario && criar("p", { classe: "comentario", texto: p.comentario }),
    linkExterno(p.link, "seguir", "Abrir a partida original"));
  preencher("partida-lances", quadros.slice(1).map((q, i) => criar("li", { classe: i % 2 ? "" : "brancas" },
    i % 2 === 0 && criar("span", { classe: "numero", texto: i / 2 + 1 + "." }),
    criar("button", { type: "button", aoClicar: () => passarPara(i + 1) }, criar("span", {}, escreverLance(q.lance)), REVISAO.selos[i] && desenharSelo(REVISAO.selos[i].id)))));
  mostrarResumo(p);
  document.querySelectorAll("#partida-escolha button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === indice)));
  irPara(REVISAO.atual);
}

// O que foi escrito sobre o lance atual. Sem comentário, nada aparece.
function mostrarComentario() {
  let lugar = document.getElementById("partida-comentario");
  if (!lugar) { lugar = criar("p", { id: "partida-comentario", classe: "comentario", "aria-live": "polite" }); (document.getElementById("partida-avaliacao") || document.querySelector("#secao-partida .mesa")).after(lugar); }
  const texto = REVISAO.atual ? REVISAO.comentarios[REVISAO.atual - 1] : "";
  lugar.textContent = texto || ""; lugar.hidden = !texto;
}

// Embaixo dos lances: a precisão e os selos de cada jogador, e as opções.
function mostrarResumo(p) {
  let lugar = document.getElementById("partida-resumo");
  if (!lugar) { lugar = criar("div", { id: "partida-resumo", classe: "resumo-selos" }); document.getElementById("partida-lances").after(lugar); }
  preencher("partida-resumo", REVISAO.selos.some(Boolean) && resumoDaPartida({ nomes: [p.brancas, p.pretas], precisao: precisaoDoPgn(p.pgn), selos: REVISAO.selos, atual: () => REVISAO.atual, aoIr: passarPara }));
  let opcoes = document.getElementById("partida-opcoes"); if (!opcoes) { opcoes = criar("div", { id: "partida-opcoes" }); lugar.after(opcoes); } manterFoco(opcoes, () => opcoes.replaceChildren(opcoesDaMesa()));
}
// Vai para o lance n, com o som dele.
function passarPara(n) { const antes = REVISAO.atual; irPara(n); if (REVISAO.atual !== antes && REVISAO.atual) tocarLance(REVISAO.quadros[REVISAO.atual].lance); }

// A seta mostra o lance que era melhor, escrito na análise do PGN.
function setaDaRevisao() {
  const n = REVISAO.atual, melhor = REVISAO.mostrar && REVISAO.notas[n - 1]?.melhor; if (!melhor) return [];
  const pos = REVISAO.pos[n - 1], limpo = melhor.replace(/[+#!?]/g, "");
  for (let de = 0; de < 64; de++) for (const para of lancesDa(pos, de)) { const u = emCasa(de) + emCasa(para) + (pos.casas[de].toUpperCase() === "P" && (para < 8 || para > 55) ? (/=(.)/.exec(limpo)?.[1] || "q").toLowerCase() : ""); if (emSan(pos, u).replace(/[+#]/g, "") === limpo) return [u]; }
  return [];
}

function irPara(n) { if (testando("revisao")) pararTeste(); REVISAO.atual = Math.max(0, Math.min(n, REVISAO.quadros.length - 1)); desenharRevisao(); }
function desenharRevisao() {
  if (esperarArrasto(desenharRevisao)) return;
  const q = REVISAO.quadros[REVISAO.atual];
  // No fim, o rei recebe o selo de xeque-mate, ou os dois reis o de empate.
  const fim = REVISAO.atual > 0 && REVISAO.atual === REVISAO.quadros.length - 1, selo = REVISAO.selos[REVISAO.atual - 1];
  const reis = !fim ? [] : /#$/.test(q.lance) ? [REVISAO.atual % 2 ? "k" : "K"] : REVISAO.empate ? ["K", "k"] : [];
  const selos = {}; if (REVISAO.mostrar) { q.casas.forEach((p, i) => { if (reis.includes(p)) selos[i] = REVISAO.empate ? "empate" : "mate"; }); if (selo && q.para >= 0) selos[q.para] = selo.id; }
  const tabuleiro = document.getElementById("partida-tabuleiro"), novo = tabuleiroDeTeste({ dono: "revisao", pos: REVISAO.pos[REVISAO.atual], brancas: !REVISAO.virado, setas: setaDaRevisao(), selos, redesenhar: desenharRevisao, promover: () => document.getElementById("partida-promover") });
  manterFoco(tabuleiro, () => { tabuleiro.className = novo.className; tabuleiro.setAttribute("role", "group"); tabuleiro.setAttribute("aria-label", "Tabuleiro da partida. Mexa uma peça para testar outro lance."); tabuleiro.replaceChildren(...novo.childNodes); tabuleiro.chaveDesenho = novo.chaveDesenho; });
  mostrarTeste();
  mostrarNomes();
  const total = REVISAO.quadros.length - 1, vez = Math.ceil(REVISAO.atual / 2);
  document.getElementById("partida-situacao").replaceChildren(...REVISAO.atual === 0 ? ["Posição inicial"]
    : [`${vez}${REVISAO.atual % 2 ? "." : "..."} `, ...escreverLance(q.lance), REVISAO.atual === total ? " (fim)" : ""]);
  document.querySelectorAll("#partida-lances button").forEach((b, i) => {
    const ativo = i + 1 === REVISAO.atual;
    b.toggleAttribute("aria-current", ativo);
    // Rola só a lista de lances, nunca a página.
    if (ativo) { const lista = b.closest("ol"); lista.scrollTop = b.offsetTop - lista.clientHeight / 2; }
  });
  mostrarAvaliacao();
  mostrarComentario();
  document.getElementById("partida-voltar").disabled = document.getElementById("partida-inicio").disabled = REVISAO.atual === 0;
  document.getElementById("partida-avancar").disabled = document.getElementById("partida-fim").disabled = REVISAO.atual === total;
}

// Embaixo do tabuleiro: o lance que está sendo testado, ou o botão da ameaça.
function mostrarTeste() {
  let lugar = document.getElementById("partida-teste"); if (!lugar) lugar = criar("div", { id: "partida-teste" });
  // Testando, fica logo embaixo dos botões. Fora disso, embaixo do gráfico.
  const controles = document.querySelector("#secao-partida .controles"), t = testando("revisao"), vizinho = t ? controles : document.getElementById("partida-grafico") || controles; if (vizinho.nextElementSibling !== lugar) vizinho.after(lugar);
  const pos = t ? TESTAR.pos.at(-1) : REVISAO.pos[REVISAO.atual], fala = textoDaAmeaca(pos); document.getElementById("secao-partida").classList.toggle("testando", t);
  manterFoco(lugar, () => preencher("partida-teste", criar("p", { id: "partida-promover", classe: "recado-treino curto" }), t && quadroDoTeste(desenharRevisao), fala && criar("p", { classe: "texto-ameaca", role: "status" }, comLances(fala)),
    criar("div", { classe: "linha-teste" }, !t && criar("p", { classe: "apoio", texto: "Mexa uma peça para testar outro lance." }), !semSaida(pos) && botaoAmeaca(pos, desenharRevisao))));
}

// O nome, a foto e as peças capturadas de cada um, em cima e embaixo do tabuleiro.
function mostrarNomes() {
  const tabuleiro = document.getElementById("partida-tabuleiro"); let mesa = tabuleiro.closest(".mesa"); if (!mesa) { mesa = criar("div", { classe: "mesa" }); tabuleiro.before(mesa); mesa.append(tabuleiro); }
  const { p } = REVISAO, t = testando("revisao") ? TESTAR.pos.slice(1) : [], material = materialAte([...REVISAO.pos.slice(0, REVISAO.atual + 1), ...t], REVISAO.atual + t.length), faixa = brancas => faixaJogador({ nome: (brancas ? p.brancas : p.pretas) || (brancas ? "Brancas" : "Pretas"), brancas, material });
  mesa.replaceChildren(faixa(REVISAO.virado), tabuleiro, faixa(!REVISAO.virado), ...botoesDaMesa());
}

function prepararPartida() {
  const secao = document.getElementById("secao-partida");
  if (LISTA_PARTIDAS.length > 1) preencher("partida-escolha", LISTA_PARTIDAS.map((p, i) => criar("button", { type: "button", aoClicar: () => abrirPartida(i) }, p.titulo)));
  const botoes = { inicio: () => 0, voltar: () => REVISAO.atual - 1, avancar: () => REVISAO.atual + 1, fim: () => Infinity };
  for (const [nome, destino] of Object.entries(botoes)) document.getElementById("partida-" + nome).addEventListener("click", () => passarPara(destino()));
  document.getElementById("partida-virar").addEventListener("click", () => { REVISAO.virado = !REVISAO.virado; desenharRevisao(); });
  secao.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") passarPara(REVISAO.atual + 1);
    if (e.key === "ArrowLeft") passarPara(REVISAO.atual - 1);
  });
  // Mudou o som ou a notação: redesenha no mesmo lance.
  ["mesa", "aberturas"].forEach(e => window.addEventListener(e, () => { if (!REVISAO.p) return; const { atual, virado } = REVISAO; manterFoco(secao, () => { abrirPartida(REVISAO.indice); REVISAO.virado = virado; irPara(atual); }); }));
  // Dentro de uma janela, as setas do teclado também passam os lances.
  document.addEventListener("keydown", e => { const j = secao.closest("dialog[open]"); if (!j || secao.contains(e.target) || e.target.closest?.("input, select, textarea") || !["ArrowLeft", "ArrowRight"].includes(e.key)) return; passarPara(REVISAO.atual + (e.key === "ArrowRight" ? 1 : -1)); });
  if (LISTA_PARTIDAS.length) abrirPartida(0); else secao.hidden = true;
}
