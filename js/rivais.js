/* ============================================================
   js/rivais.js  —  COMPARADOR DE RIVAIS
   Atualizado em 30/12/2026 às 12:30
   Escolha dois jogadores e veja o confronto direto e a campanha de
   cada um. Tudo sai dos chaveamentos de dados/torneios.js.
   ============================================================ */

const DUELO = { a: "", b: "" };

// Partidas entre os dois, da mais nova para a mais antiga.
function confrontos(a, b) {
  return [...LISTA_TORNEIOS].sort((x, y) => (lerData(y.inicio) || 0) - (lerData(x.inicio) || 0)).flatMap(t => resolverTorneio(t).jogos.filter(j => j.pronto && [j.A.nome, j.B.nome].some(n => mesmaPessoa(n, a)) && [j.A.nome, j.B.nome].some(n => mesmaPessoa(n, b)))
    .flatMap(j => j.partidas.map((p, i) => ({ t, j, i, a: p[mesmaPessoa(j.A.nome, a) ? 0 : 1], wo: ehWo(j.resultados[i]), duplo: j.resultados[i] === "WO" }))).reverse());
}

function mostrarRivais() {
  const jogadores = LISTA_MEMBROS.filter(estaAtivo); if (jogadores.length < 2) { preencher("comparador", criar("p", { classe: "vazio", texto: "O comparador aparece com dois membros ou mais." })); return; }
  const nomes = jogadores.map(m => m.nome), porRanking = RANKING.linhas.map(l => l.jogador).filter(n => nomes.includes(n));
  if (!nomes.includes(DUELO.a)) DUELO.a = porRanking[0] || nomes[0];
  if (!nomes.includes(DUELO.b) || DUELO.b === DUELO.a) DUELO.b = [...porRanking, ...nomes].find(n => n !== DUELO.a);
  const escolher = (k, rotulo) => {
    const outro = k === "a" ? "b" : "a", s = criar("select", { id: "rival-" + k }, [...jogadores].sort((x, y) => x.nome.localeCompare(y.nome, "pt-BR")).map(m => criar("option", { value: m.nome, selected: m.nome === DUELO[k], texto: m.usuario ? `${m.nome} (@${m.usuario})` : m.nome })));
    // Escolher quem já está do outro lado troca os dois de lugar.
    s.addEventListener("change", () => { if (s.value === DUELO[outro]) DUELO[outro] = DUELO[k]; DUELO[k] = s.value; mostrarRivais(); document.getElementById("rival-" + k).focus(); });
    return campoForm("rival-" + k, rotulo, s);
  };
  const lista = confrontos(DUELO.a, DUELO.b), placar = lista.reduce((s, x) => { if (!x.duplo) s[x.a === 1 ? 0 : x.a ? 1 : 2]++; return s; }, [0, 0, 0]), tudo = estatisticas(LISTA_TORNEIOS);
  const lado = nome => { const m = acharMembro(nome); return criar("button", { type: "button", classe: "rival", aoClicar: () => abrirPerfil(m) }, fotoMembro(m, "enorme"), criar("strong", { texto: nome }), m.usuario && criar("span", { texto: "@" + m.usuario })); };
  const dados = nome => { const x = tudo.de(nome), n = x.v + x.e + x.d, r = RANKING.linhas.find(l => mesmaPessoa(l.jogador, nome)); return [["No ranking", r && r.posicao && jogou(r) ? r.posicao + "º" : "—", r && jogou(r) ? -r.posicao : -999], ["Pontos", r ? numeroBr(r.pontos) : "0", r ? r.pontos : 0], ["Vitórias", x.v, x.v], ["Empates", x.e, null], ["Derrotas", x.d, null], ["Aproveitamento", n ? numeroBr((x.v + x.e / 2) / n * 100) + "%" : "—", n ? (x.v + x.e / 2) / n : -1], ["Maior sequência", sequenciaDe(nome).maior, sequenciaDe(nome).maior], ["Insígnias", conquistasDe(nome).length, conquistasDe(nome).length]]; };
  const [da, db] = [dados(DUELO.a), dados(DUELO.b)], frase = lista.length ? [`${DUELO.a.split(" ")[0]} venceu ${placar[0]}`, `${DUELO.b.split(" ")[0]} venceu ${placar[2]}`, placar[1] ? `${placar[1]} ${placar[1] === 1 ? "empate" : "empates"}` : "nenhum empate"].join(", ") + "." : "Os dois ainda não se enfrentaram.";
  preencher("comparador",
    criar("div", { classe: "formulario duplo" }, escolher("a", "Jogador"), escolher("b", "Contra")),
    criar("div", { classe: "duelo" }, lado(DUELO.a), criar("p", { classe: "placar-duelo", role: "status" }, criar("b", { texto: lista.length ? `${numeroBr(placar[0] + placar[1] / 2)} × ${numeroBr(placar[2] + placar[1] / 2)}` : "×" }), criar("span", { texto: frase })), lado(DUELO.b)),
    criar("table", { classe: "tabela-duelo" }, criar("caption", { classe: "oculto", texto: `Campanha de ${DUELO.a} e de ${DUELO.b}` }), criar("tbody", {}, da.map(([rotulo, v, n], i) => criar("tr", {}, criar("td", { classe: n !== null && n > db[i][2] ? "melhor" : "", texto: v }), criar("th", { scope: "row", texto: rotulo }), criar("td", { classe: n !== null && db[i][2] > n ? "melhor" : "", texto: db[i][1] }))))),
    lista.length > 0 && criar("ul", { classe: "historico-duelo" }, lista.map(x => criar("li", {}, criar("a", { classe: "seguir", href: "#torneio-" + idTorneio(x.t) }, `${nomeCurto(x.t)}, J${x.j.n}`), criar("span", { texto: `${x.j.fase}: ${x.duplo ? "W.O. duplo" : x.a === 0.5 ? "empate" : `${x.a ? DUELO.a : DUELO.b} venceu${x.wo ? " por W.O." : ""}`}` })))));
}
