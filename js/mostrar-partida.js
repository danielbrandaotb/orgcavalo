/* ============================================================
   js/mostrar-partida.js  —  PARTIDA EM DESTAQUE (Início)
   Atualizado em 23/12/2026 às 09:32
   Lê dados/partidas.js e monta um tabuleiro para rever a partida
   lance a lance. A primeira da lista abre primeiro.
   ============================================================ */

const REVISAO = { quadros: [], atual: 0, virado: false };

function abrirPartida(indice) {
  const p = LISTA_PARTIDAS[indice];
  let quadros;
  try { quadros = montarPartida(p.pgn); }
  catch (erro) { console.warn(p.titulo + ":", erro.message); quadros = [{ casas: posicaoInicial(), lance: "", de: -1, para: -1 }]; }
  REVISAO.quadros = quadros;
  REVISAO.atual = Math.min(Number(p.abrirNoLance) || 0, quadros.length - 1);
  REVISAO.virado = false;

  preencher("partida-texto",
    criar("h3", { texto: p.titulo }),
    criar("p", { classe: "jogadores" }, criar("span", { classe: "lado-brancas", texto: p.brancas }), criar("span", { classe: "lado-pretas", texto: p.pretas })),
    (p.local || p.data) && criar("p", { classe: "desde", texto: [p.local, p.data].filter(Boolean).join(", ") }),
    p.comentario && criar("p", { classe: "comentario", texto: p.comentario }),
    linkExterno(p.link, "seguir", "Abrir a partida original"));
  preencher("partida-lances", quadros.slice(1).map((q, i) => criar("li", { classe: i % 2 ? "" : "brancas" },
    i % 2 === 0 && criar("span", { classe: "numero", texto: i / 2 + 1 + "." }),
    criar("button", { type: "button", aoClicar: () => irPara(i + 1) }, q.lance))));
  document.querySelectorAll("#partida-escolha button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === indice)));
  irPara(REVISAO.atual);
}

function irPara(n) {
  REVISAO.atual = Math.max(0, Math.min(n, REVISAO.quadros.length - 1));
  const q = REVISAO.quadros[REVISAO.atual], ordem = [...Array(64).keys()];
  if (REVISAO.virado) ordem.reverse();
  preencher("partida-tabuleiro", ordem.map(i => {
    const casa = criar("span", { classe: ["casa", (Math.floor(i / 8) + i) % 2 ? "escura" : "", i === q.de || i === q.para ? "ultima" : ""].join(" ") });
    if (q.casas[i]) casa.append(desenharPeca(q.casas[i]));
    return casa;
  }));
  const total = REVISAO.quadros.length - 1, vez = Math.ceil(REVISAO.atual / 2);
  document.getElementById("partida-situacao").textContent = REVISAO.atual === 0 ? "Posição inicial"
    : `${vez}${REVISAO.atual % 2 ? "." : "..."} ${q.lance}` + (REVISAO.atual === total ? " (fim)" : "");
  document.querySelectorAll("#partida-lances button").forEach((b, i) => {
    const ativo = i + 1 === REVISAO.atual;
    b.toggleAttribute("aria-current", ativo);
    // Rola só a lista de lances, nunca a página.
    if (ativo) { const lista = b.closest("ol"); lista.scrollTop = b.offsetTop - lista.clientHeight / 2; }
  });
  document.getElementById("partida-voltar").disabled = document.getElementById("partida-inicio").disabled = REVISAO.atual === 0;
  document.getElementById("partida-avancar").disabled = document.getElementById("partida-fim").disabled = REVISAO.atual === total;
}

function prepararPartida() {
  const secao = document.getElementById("secao-partida");
  if (!LISTA_PARTIDAS.length) { secao.hidden = true; return; }
  if (LISTA_PARTIDAS.length > 1) preencher("partida-escolha", LISTA_PARTIDAS.map((p, i) => criar("button", { type: "button", aoClicar: () => abrirPartida(i) }, p.titulo)));
  const botoes = { inicio: () => 0, voltar: () => REVISAO.atual - 1, avancar: () => REVISAO.atual + 1, fim: () => Infinity };
  for (const [nome, destino] of Object.entries(botoes)) document.getElementById("partida-" + nome).addEventListener("click", () => irPara(destino()));
  document.getElementById("partida-virar").addEventListener("click", () => { REVISAO.virado = !REVISAO.virado; irPara(REVISAO.atual); });
  secao.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") irPara(REVISAO.atual + 1);
    if (e.key === "ArrowLeft") irPara(REVISAO.atual - 1);
  });
  abrirPartida(0);
}
