/* ============================================================
   js/mostrar-membros.js  —  DESENHA OS MEMBROS E O PERFIL
   Atualizado em 01/01/2027 às 15:20
   Lê dados/membros.js. A cor do aro vem do cargo, definido em
   dados/config.js. As insígnias vêm de js/conquistas.js.
   Cada perfil tem endereço próprio: .../orgcavalo/#membro-OC-001
   ============================================================ */

// No cartão do membro: selo pequeno. A dica explica a sigla ali mesmo.
function medalhasDe(nome) {
  return conquistasDe(nome).map(({ i, t, quantas, agora }) => {
    const formato = LISTA_FORMATOS.find(f => f.sigla === t.formato);
    const dica = i === SELO.sequencia ? `Sequência: ${quantas} vitórias seguidas em partidas jogadas${agora ? ", e ainda está valendo" : ""}.`
      : i === SELO.invicto ? `Invicto: terminou sem nenhuma derrota. ${t.nome}.`
      : i === SELO.temporada ? `Campeão da ${t.nome.toLowerCase()}: terminou em 1º no ranking.`
      : `${INSIGNIAS[i][1]}: ${t.nome}. ${t.formato} é o formato ${formato ? formato.nome : "do torneio"}, em ritmo ${t.ritmo}.`;
    return criar("button", { type: "button", classe: "medalha", "data-dica": dica },
      insignia(i, "mini"), i === SELO.sequencia ? `${quantas} seguidas` : i >= SELO.melhor ? INSIGNIAS[i][1] : `${t.formato} ${t.ritmo}`.trim());
  });
}
// No perfil: a coleção em tamanho grande.
function colecaoDe(nome) {
  const lista = conquistasDe(nome);
  return lista.length > 0 && criar("div", { classe: "colecao" }, criar("h3", { texto: "Insígnias" }),
    criar("ul", {}, lista.map(x => { const [titulo, detalhe] = textoDaConquista(x); return criar("li", {}, insignia(x.i), criar("b", { texto: titulo }), criar("span", { texto: detalhe })); })));
}

function linkChesscom(m) {
  return m.usuario && linkExterno(`https://www.chess.com/member/${encodeURIComponent(m.usuario.toLowerCase())}`, "usuario", "@" + m.usuario);
}

// Nome do cargo na cor da pedra. Membro comum não leva rótulo.
function rotuloCargo(m) {
  const c = cargoDe(m);
  return m.cargo && simplificar(m.cargo) !== "membro" && criar("span", { classe: "cargo", style: `--cor:${c.cor}`, texto: c.nome });
}

function seloPioneiro(m) {
  return m.pioneiro && criar("button", { type: "button", classe: "pioneiro", "aria-label": "Pioneiro", "data-dica": "Pioneiro: fez parte da formação original do clube." }, "♞\uFE0E");
}

function cartaoMembro(m, tamanho) {
  const medalhas = medalhasDe(m.nome);
  return criar("article", { classe: "membro " + tamanho },
    criar("button", { type: "button", classe: "abrir-foto", tabindex: "-1", "aria-hidden": "true", aoClicar: () => abrirPerfil(m) }, fotoMembro(m, tamanho)),
    criar("div", { classe: "membro-info" },
      rotuloCargo(m),
      criar("h3", {}, criar("button", { type: "button", classe: "abrir-perfil", "aria-label": `Ver perfil de ${m.nome}`, aoClicar: () => abrirPerfil(m) }, m.nome), seloPioneiro(m)),
      linkChesscom(m),
      criar("p", { classe: "desde", texto: [m.id_publico, m.desde && "desde " + m.desde].filter(Boolean).join(", ") }),
      medalhas.length > 0 && criar("div", { classe: "medalhas" }, medalhas)));
}

function mostrarMembros() {
  const vazio = criar("p", { classe: "vazio", texto: "A lista de membros não carregou. Tente recarregar a página." });
  const ativos = LISTA_MEMBROS.filter(estaAtivo), busca = document.getElementById("membros-busca").value, achados = ativos.filter(m => combinaBusca(m, busca));
  const comum = m => !m.cargo || simplificar(m.cargo) === "membro", equipe = achados.filter(m => !comum(m)), outros = achados.filter(comum);
  preencher("lista-equipe", LISTA_MEMBROS.length ? equipe.map(m => cartaoMembro(m, "enorme")) : vazio);
  preencher("lista-membros", outros.map(m => cartaoMembro(m, "grande")));
  // Na busca, some o título da parte que ficou sem ninguém.
  document.querySelector('[data-texto="titulo-equipe"]').hidden = Boolean(busca) && !equipe.length;
  document.querySelector('[data-texto="titulo-membros"]').hidden = Boolean(busca) && !outros.length;
  preencher("membros-aviso", busca ? (achados.length ? `${achados.length} de ${ativos.length} membros` : "Ninguém com esse nome, usuário ou matrícula.") : "");
  if (ativos.length) {
    preencher("frase-membros", `São ${ativos.length} jogadores no elenco. Toque em um nome para ver campanha, títulos e rating.`);
    preencher("total-membros", `${ativos.length} membros`);
  }
  // Legenda das pedras: mostra só os cargos que alguém ocupa.
  preencher("legenda-cargos", (CONFIG.cargos || []).filter(c => LISTA_MEMBROS.some(m => estaAtivo(m) && cargoDe(m) === c)).map(c =>
    criar("li", { style: `--cor:${c.cor}` }, criar("span", { classe: "foto amostra" }, criar("span", { classe: "miolo" })), criar("b", { texto: c.pedra || c.nome }), criar("span", { texto: c.pedra ? c.nome : "" }))));
}

// ---------- Janela de perfil ----------
function abrirPerfil(m) {
  const janela = document.getElementById("perfil");
  const linha = RANKING.linhas.find(l => simplificar(l.jogador) === simplificar(m.nome));
  // Campanha em todos os torneios, contem ou não no ranking.
  const x = estatisticas(LISTA_TORNEIOS).de(m.nome), jogos = x.v + x.e + x.d, total = r => r.v + r.e + r.d;
  const rivais = [...x.contra].sort((a, b) => total(b[1]) - total(a[1])).slice(0, 3);
  const dado = (rotulo, valor) => criar("div", {}, criar("dt", { texto: rotulo }), criar("dd", { texto: valor }));
  const foto = fotoMembro(m, "enorme");
  const ratings = criar("dl", { classe: "dados-perfil" });

  janela.replaceChildren(
    criar("button", { type: "button", classe: "fechar", "aria-label": "Fechar perfil", aoClicar: () => janela.close() }, "×"),
    criar("div", { classe: "perfil-topo" }, foto,
      criar("div", {},
        rotuloCargo(m),
        criar("h2", { id: "perfil-nome" }, m.nome, seloPioneiro(m)),
        linkChesscom(m),
        (m.id_publico || m.desde) && criar("p", { classe: "desde", texto: [m.id_publico, m.desde && "no clube desde " + m.desde, !estaAtivo(m) && "inativo"].filter(Boolean).join(", ") }),
        criar("div", { classe: "acoes-perfil" }, m.usuario && !(EU.membro && mesmaPessoa(EU.membro.nome, m.nome)) && linkExterno(`https://www.chess.com/member/${encodeURIComponent(m.usuario.toLowerCase())}`, "botao contorno menor", "Chamar no Chess.com"), m.id_publico && botaoLink(m)))),
    jogos > 0
      ? criar("dl", { classe: "dados-perfil" },
          dado("Vitórias", x.v), dado("Empates", x.e), dado("Derrotas", x.d),
          dado("Torneios", x.torneios), dado("Aproveitamento", numeroBr((x.v + x.e / 2) / jogos * 100) + "%"), dado("No ranking", linha && linha.posicao ? linha.posicao + "º" : "—"))
      : criar("p", { classe: "apoio", texto: "Ainda não disputou partidas oficiais do clube." }),
    rivais.length > 0 && criar("div", { classe: "rivais" }, criar("h3", { texto: "Rivais mais enfrentados" }), criar("ul", {}, rivais.map(([nome, r]) => criar("li", {}, criar("span", { texto: nome }), criar("b", {}, criar("span", { classe: "v", texto: r.v + "V " }), criar("span", { classe: "e", texto: r.e + "E " }), criar("span", { classe: "d", texto: r.d + "D" })))))),
    colecaoDe(m.nome),
    ratings);
  janela.showModal();
  if (CONFIG.usarChesscom && m.usuario) completarComChesscom(m, foto, ratings, dado);
}

// ---------- Endereço de cada perfil ----------
const linkDoMembro = m => `${location.href.split("#")[0]}#membro-${m.id_publico}`;
function botaoLink(m) {
  const b = criar("button", { type: "button", classe: "seguir copiar-link", aoClicar: async () => {
    try { await navigator.clipboard.writeText(linkDoMembro(m)); b.textContent = "Link copiado"; } catch { b.textContent = linkDoMembro(m); }
  } }, "Copiar link do perfil");
  return b;
}
// .../#membro-OC-001 abre a aba Membros com o perfil da pessoa.
function abrirMembroDoLink() {
  const id = decodeURIComponent((/^#membro-(.+)$/i.exec(location.hash) || [])[1] || ""); if (!id) return;
  const m = acharPeloId(id); if (m) abrirPerfil(m); else preencher("membros-aviso", `Não existe membro com a matrícula ${id}.`);
}

// Extra: rating atual e foto do Chess.com. Se não responder, o perfil
// continua normal, sem mensagem de erro.
async function completarComChesscom(m, foto, ratings, dado) {
  const x = await dadosDoChesscom(m.usuario);
  for (const [nome, nota] of Object.entries(x.ratings)) ratings.append(dado(nome + " no Chess.com", nota));
  if (!m.foto && x.avatar) foto.firstChild.append(criar("img", { src: x.avatar, alt: "" }));
}
