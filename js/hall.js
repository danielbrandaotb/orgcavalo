/* ============================================================
   js/hall.js  —  HALL DA FAMA
   Atualizado em 01/01/2027 às 15:20
   Endereço: .../orgcavalo/#hall
   Campeões, títulos e recordes saem dos torneios. As homenagens vêm de
   dados/mural.js.
   ============================================================ */

function todasAsPartidas() {
  return doMaisNovo(LISTA_TORNEIOS).flatMap(t => resolverTorneio(t).jogos.filter(j => j.pronto).flatMap(j => j.partidas.map((p, i) => {
    const a = j.brancasPorPartida[i] === "a", pgn = (j.pgns || [])[i] || ""; return { t, j, brancas: a ? j.A.nome : j.B.nome, pretas: a ? j.B.nome : j.A.nome, pontos: a ? p[0] : p[1], wo: ehWo(j.resultados[i]), pgn, lances: Math.ceil(lancesDoPgn(pgn).length / 2) };
  }))).filter(x => !x.wo);
}
function recordesDoClube() {
  const l = todasAsPartidas(), com = l.filter(x => x.lances > 1), r = [], onde = x => `${nomeCurto(x.t)}, J${x.j.n}`, maior = (lista, f) => [...lista].sort((a, b) => f(b) - f(a))[0];
  const seq = maior(LISTA_MEMBROS.map(m => ({ m, s: sequenciaDe(m.nome).maior })), x => x.s); if (seq?.s > 1) r.push(["Maior sequência", `${seq.s} vitórias`, seq.m.nome]);
  if (com.length) {
    const longa = maior(com, x => x.lances); r.push(["Partida mais longa", `${longa.lances} lances`, `${longa.brancas} × ${longa.pretas}. ${onde(longa)}`]);
    const curta = maior(com.filter(x => x.pontos !== 0.5), x => -x.lances); if (curta) r.push(["Vitória mais rápida", `${curta.lances} lances`, `${curta.pontos ? curta.brancas : curta.pretas}, contra ${curta.pontos ? curta.pretas : curta.brancas}. ${onde(curta)}`]);
    const precisas = com.filter(x => x.lances >= 20).flatMap(x => { const p = precisaoDoPgn(x.pgn); return p ? [{ x, nome: x.brancas, p: p[0] }, { x, nome: x.pretas, p: p[1] }] : []; }), p = maior(precisas, y => y.p); if (p) r.push(["Maior precisão", Math.round(p.p) + "%", `${p.nome}. ${onde(p.x)}`]);
  }
  const jogou = new Map(); l.forEach(x => [x.brancas, x.pretas].forEach(n => jogou.set(n, (jogou.get(n) || 0) + 1))); const mais = maior([...jogou], x => x[1]);
  if (mais) r.push(["Mais partidas", String(mais[1]), [...jogou].filter(x => x[1] === mais[1]).map(x => x[0]).join(", ")]);
  return r;
}
function mostrarHall() {
  const pessoa = nome => acharMembro(nome) || { nome }, torneios = doMaisNovo(LISTA_TORNEIOS), titulos = LISTA_MEMBROS.map(m => ({ m, t: estatisticas(LISTA_TORNEIOS).de(m.nome).titulos })).filter(x => x.t).sort((a, b) => valorTitulos(b.t) - valorTitulos(a.t));
  const rosto = (nome, tamanho, ...mais) => criar("button", { type: "button", classe: "rosto", aoClicar: () => abrirPerfil(pessoa(nome)) }, fotoMembro(pessoa(nome), tamanho), criar("span", {}, criar("strong", { texto: nome }), ...mais));
  const invictos = LISTA_MEMBROS.flatMap(m => torneios.filter(t => terminouInvicto(m.nome, t)).map(t => ({ m, t }))), melhores = torneios.map(t => ({ t, m: melhorPartidaDe(t) })).filter(x => x.m), pioneiros = LISTA_MEMBROS.filter(m => m.pioneiro), homenagens = typeof HOMENAGENS !== "undefined" ? HOMENAGENS : [];
  const parte = (titulo, ...x) => [criar("h2", { texto: titulo }), ...x];
  preencher("hall", torneios.some(t => t.podio?.[0]) ? criar("ol", { classe: "campeoes" }, torneios.filter(t => t.podio?.[0]).map(t => criar("li", {}, insignia(ehSuper(t) ? SELO.superOc : 0), criar("div", {}, rosto(t.podio[0], "enorme", criar("small", { texto: `Campeão ${comArtigo("da", t)}` })), criar("p", { classe: "apoio", texto: [t.inicio.slice(0, 10), t.podio[1] && `vice: ${t.podio[1]}`, t.podio[2] && `3º: ${t.podio[2]}`].filter(Boolean).join(", ") }), criar("a", { classe: "seguir", href: "#torneio-" + idTorneio(t) }, "Ver o torneio"))))) : criar("p", { classe: "vazio", texto: "O primeiro campeão aparece aqui." }),
    temporadasEncerradas().length > 0 && parte("Temporadas", ...[...temporadasEncerradas()].reverse().flatMap(x => [criar("h3", { texto: `Temporada ${x.nome}` }), criar("ul", { classe: "lista-hall" }, premiosDaTemporada(x).flatMap(([rotulo, nomes, detalhe]) => nomes.map(n => criar("li", {}, rosto(n, "grande", criar("small", { texto: detalhe ? `${rotulo}. ${detalhe}` : rotulo }))))))])),
    homenagens.length > 0 && parte("Homenagens", criar("ul", { classe: "lista-hall" }, homenagens.map(h => criar("li", {}, rosto(h.nome, "grande", criar("small", { texto: [h.motivo, h.data].filter(Boolean).join(". ") })))))),
    titulos.length > 0 && parte("Quem tem mais títulos", criar("ol", { classe: "lista-hall" }, titulos.map(({ m, t }) => criar("li", {}, rosto(m.nome, "grande", criar("small", { classe: "medalhas-hall", texto: t })))))),
    parte("Recordes do clube", criar("dl", { classe: "recordes-hall" }, recordesDoClube().map(([r, v, q]) => criar("div", {}, criar("dt", { texto: r }), criar("dd", {}, criar("b", { texto: v }), criar("span", { texto: q })))))),
    melhores.length > 0 && parte("Melhores Partidas", criar("ul", { classe: "lista-hall" }, melhores.map(({ t, m }) => criar("li", {}, insignia(3, "media"), criar("span", {}, criar("strong", { texto: `${m.brancas} × ${m.pretas}` }), criar("small", { texto: `${nomeCurto(t)}, prêmio de ${m.premiados.join(" e ")}` }), criar("a", { classe: "seguir", href: "#torneio-" + idTorneio(t) }, "Ver o torneio")))))),
    invictos.length > 0 && parte("Invictos", criar("ul", { classe: "lista-hall" }, invictos.map(({ m, t }) => criar("li", {}, rosto(m.nome, "grande", criar("small", { texto: nomeCurto(t) })))))),
    pioneiros.length > 0 && parte("Pioneiros", criar("p", { classe: "apoio", texto: "A formação original do clube." }), criar("ul", { classe: "lista-hall" }, pioneiros.map(m => criar("li", {}, rosto(m.nome, "grande", m.desde && criar("small", { texto: "Desde " + m.desde })))))));
}
