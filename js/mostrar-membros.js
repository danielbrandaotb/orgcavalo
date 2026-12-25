/* ============================================================
   js/mostrar-membros.js  —  DESENHA OS MEMBROS E O PERFIL
   Atualizado em 25/12/2026 às 10:06
   Lê dados/membros.js. A cor do aro vem do cargo, definido em
   dados/config.js. As insígnias vêm do pódio e da Melhor Partida
   de cada torneio.
   ============================================================ */

// As insígnias do clube, na ordem: pódio e, por último, o prêmio de honra.
const INSIGNIAS = [["campeao.webp", "Campeão"], ["vice.webp", "Vice-campeão"], ["terceiro.webp", "3º lugar"], ["melhor-partida.webp", "Melhor Partida"]];
function insignia(i, classe = "") {
  const img = criar("img", { classe: "insignia " + classe, src: caminhoImagem("insignias", INSIGNIAS[i][0]), alt: "", width: 400, height: 400, loading: "lazy" });
  img.addEventListener("error", () => img.remove());   // sem a imagem, fica só o texto
  return img;
}
// "2ª Edição Torneio OC Rapid..." vira "2ª Edição".
const nomeCurto = t => (/^\d+ª edição/i.exec(t.nome) || [t.nome])[0];

// Tudo que a pessoa ganhou, do torneio mais novo ao mais antigo.
function conquistasDe(nome) {
  const eu = n => n && simplificar(n) === simplificar(nome);
  return torneiosAnteriores().flatMap(t => {
    const melhor = melhorPartidaDe(t), lista = (t.podio || []).map((p, i) => eu(p) ? { i, t } : null);
    return [...lista, melhor && melhor.premiados.some(eu) ? { i: 3, t } : null].filter(Boolean);
  });
}
// No cartão do membro: selo pequeno. A dica explica a sigla ali mesmo.
function medalhasDe(nome) {
  return conquistasDe(nome).map(({ i, t }) => {
    const formato = LISTA_FORMATOS.find(f => f.sigla === t.formato);
    return criar("button", { type: "button", classe: "medalha", "data-dica": `${INSIGNIAS[i][1]}: ${t.nome}. ${t.formato} é o formato ${formato ? formato.nome : "do torneio"}, em ritmo ${t.ritmo}.` },
      insignia(i, "mini"), i === 3 ? "Melhor Partida" : `${t.formato} ${t.ritmo}`.trim());
  });
}
// No perfil: a coleção em tamanho grande.
function colecaoDe(nome) {
  const lista = conquistasDe(nome);
  return lista.length > 0 && criar("div", { classe: "colecao" }, criar("h3", { texto: "Insígnias" }),
    criar("ul", {}, lista.map(({ i, t }) => criar("li", {}, insignia(i), criar("b", { texto: INSIGNIAS[i][1] }), criar("span", { texto: nomeCurto(t) })))));
}

function linkChesscom(m) {
  return m.usuario && linkExterno(`https://www.chess.com/member/${encodeURIComponent(m.usuario.toLowerCase())}`, "usuario", "@" + m.usuario);
}

// Nome do cargo na cor da pedra. Membro comum não leva rótulo.
function rotuloCargo(m) {
  const c = cargoDe(m);
  return m.cargo && criar("span", { classe: "cargo", style: `--cor:${c.cor}`, texto: c.nome });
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
      m.desde && criar("p", { classe: "desde", texto: "Desde " + m.desde }),
      medalhas.length > 0 && criar("div", { classe: "medalhas" }, medalhas)));
}

function mostrarMembros() {
  const vazio = criar("p", { classe: "vazio", texto: "A lista de membros não carregou. Tente recarregar a página." });
  preencher("lista-equipe", LISTA_MEMBROS.length ? LISTA_MEMBROS.filter(m => m.cargo).map(m => cartaoMembro(m, "enorme")) : vazio);
  preencher("lista-membros", LISTA_MEMBROS.filter(m => !m.cargo).map(m => cartaoMembro(m, "grande")));
  if (LISTA_MEMBROS.length) {
    preencher("frase-membros", `São ${LISTA_MEMBROS.length} jogadores no elenco. Toque em um nome para ver campanha, títulos e rating.`);
    preencher("total-membros", `${LISTA_MEMBROS.length} membros`);
  }
  // Legenda das pedras: mostra só os cargos que alguém ocupa.
  preencher("legenda-cargos", (CONFIG.cargos || []).filter(c => LISTA_MEMBROS.some(m => cargoDe(m) === c)).map(c =>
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
        m.desde && criar("p", { classe: "desde", texto: "No clube desde " + m.desde }))),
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

// Extra: rating atual e foto do Chess.com. Se não responder, o perfil
// continua normal, sem mensagem de erro.
async function completarComChesscom(m, foto, ratings, dado) {
  const base = "https://api.chess.com/pub/player/" + encodeURIComponent(m.usuario.toLowerCase());
  try {
    const notas = await (await fetch(base + "/stats")).json();
    for (const [nome, chave] of [["Rapid", "chess_rapid"], ["Blitz", "chess_blitz"], ["Bullet", "chess_bullet"]]) {
      const rating = notas[chave]?.last?.rating;
      if (rating) ratings.append(dado(nome + " no Chess.com", rating));
    }
    if (!m.foto) {
      const perfil = await (await fetch(base)).json();
      if (/^https:\/\//.test(perfil.avatar || "")) foto.firstChild.append(criar("img", { src: perfil.avatar, alt: "" }));
    }
  } catch { /* sem resposta do Chess.com */ }
}
