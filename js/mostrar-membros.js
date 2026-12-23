/* ============================================================
   js/mostrar-membros.js  —  DESENHA OS MEMBROS E O PERFIL
   ------------------------------------------------------------
   Versão 2.0 — 22/12/2026 às 20:52
   O QUE FAZ: lê dados/membros.js e monta os cartões. As medalhas
              vêm sozinhas do pódio de dados/torneios.js.
   No dia a dia você NÃO precisa mexer aqui.
   ============================================================ */

// Procura o nome nos pódios de todos os torneios.
function medalhasDe(nome) {
  return torneiosAnteriores().flatMap(t => (t.podio || []).map((p, i) =>
    p && simplificar(p) === simplificar(nome)
      ? criar("span", { classe: "medalha", title: t.nome, texto: `${MEDALHAS[i]} ${t.formato} ${t.ritmo}`.trim() })
      : null)).filter(Boolean);
}

function linkChesscom(m, classe) {
  return m.usuario && linkExterno(`https://www.chess.com/member/${encodeURIComponent(m.usuario.toLowerCase())}`, classe, "@" + m.usuario);
}

function cartaoMembro(m) {
  const medalhas = medalhasDe(m.nome);
  return criar("article", { classe: "membro" },
    fotoMembro(m),
    criar("div", { classe: "membro-info" },
      m.cargo && criar("span", { classe: `cargo cargo-${simplificar(m.cargo)}`, texto: m.cargo }),
      criar("h3", {},
        criar("button", { type: "button", classe: "abrir-perfil", "aria-label": `Ver perfil de ${m.nome}`, aoClicar: () => abrirPerfil(m) }, m.nome),
        m.pioneiro && criar("span", { classe: "pioneiro", title: "Pioneiro: formação original", texto: " ♞" })),
      linkChesscom(m, "usuario"),
      m.desde && criar("p", { classe: "desde", texto: "Desde " + m.desde }),
      medalhas.length > 0 && criar("div", { classe: "medalhas" }, medalhas)));
}

function mostrarMembros() {
  const equipe = LISTA_MEMBROS.filter(m => m.cargo), demais = LISTA_MEMBROS.filter(m => !m.cargo);
  const vazio = criar("p", { classe: "vazio", texto: "Não foi possível ler a lista de membros. Confira dados/membros.js." });
  preencher("lista-equipe", LISTA_MEMBROS.length ? equipe.map(cartaoMembro) : vazio);
  preencher("lista-membros", demais.map(cartaoMembro));
  const total = document.getElementById("total-membros");
  if (total) total.textContent = LISTA_MEMBROS.length;
}

// ---------- Janela de perfil ----------
function abrirPerfil(m) {
  const janela = document.getElementById("perfil");
  const linha = RANKING.linhas.find(l => simplificar(l.jogador) === simplificar(m.nome));
  const medalhas = medalhasDe(m.nome);
  const dado = (rotulo, valor) => criar("div", {}, criar("dt", { texto: rotulo }), criar("dd", { texto: valor }));
  const foto = fotoMembro(m, "grande");
  const ratings = criar("dl", { classe: "dados-perfil" });

  janela.replaceChildren(
    criar("button", { type: "button", classe: "fechar", "aria-label": "Fechar perfil", aoClicar: () => janela.close() }, "×"),
    criar("div", { classe: "perfil-topo" }, foto,
      criar("div", {},
        m.cargo && criar("span", { classe: `cargo cargo-${simplificar(m.cargo)}`, texto: m.cargo }),
        criar("h2", { id: "perfil-nome", texto: m.nome }),
        linkChesscom(m, "usuario"),
        m.desde && criar("p", { classe: "desde", texto: "No clube desde " + m.desde }))),
    linha && linha.partidas > 0
      ? criar("dl", { classe: "dados-perfil" },
          dado("Posição", linha.posicao ? linha.posicao + "º" : "—"), dado("Pontos", numeroBr(linha.pontos)),
          dado("Aproveitamento", numeroBr(linha.aproveitamento) + "%"),
          dado("Vitórias", linha.vitorias), dado("Empates", linha.empates), dado("Derrotas", linha.derrotas))
      : criar("p", { classe: "apoio", texto: "Ainda não disputou partidas oficiais do clube." }),
    medalhas.length > 0 && criar("div", { classe: "medalhas" }, medalhas),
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
      if (/^https:\/\//.test(perfil.avatar || "")) foto.append(criar("img", { src: perfil.avatar, alt: "" }));
    }
  } catch { /* sem resposta do Chess.com */ }
}
