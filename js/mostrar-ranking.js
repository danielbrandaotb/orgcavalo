/* ============================================================
   js/mostrar-ranking.js  —  DESENHA O RANKING
   Atualizado em 01/01/2027 às 15:20
   Monta pódio, tabela, busca, ordenação e o resumo do Início.
   Os números vêm de dados/ranking.js.
   ============================================================ */

// Memória do ranking enquanto o site está aberto.
// linhas: temporada atual. vistas: as que estão na tela. temporada: vazio é a atual.
const RANKING = { linhas: [], vistas: [], temporada: "", ordenarPor: "ordem", crescente: true, busca: "" };

const numeroBr = n => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
const jogou = l => l.partidas > 0;

// 🥇 vale mais que 🥈, que vale mais que 🥉.
function valorTitulos(texto) {
  const contar = medalha => texto.split(medalha).length - 1;
  return contar("🥇") * 10000 + contar("🥈") * 100 + contar("🥉");
}

// Calcula a tabela de dados/ranking.js e desenha.
function atualizarRanking() {
  const aviso = document.getElementById("ranking-aviso");
  try {
    RANKING.linhas = linhasDoRanking(DADOS.ranking, LISTA_TORNEIOS);
    aviso.textContent = "Atualizado em " + DADOS.ranking.atualizadoEm;
    const velha = temporadasEncerradas().find(x => x.nome === RANKING.temporada); if (!velha) RANKING.temporada = "";
    RANKING.vistas = velha ? linhasDoRanking({ celulas: velha.celulas, formatos: DADOS.ranking.formatos }, []) : RANKING.linhas;
  } catch (erro) {
    console.warn("Ranking:", erro.message);
    aviso.textContent = "O ranking não carregou. Tente recarregar a página.";
  }
  mostrarRanking();
  mostrarRivais();
}

function abrirDoRanking(l) { abrirPerfil(acharMembro(l.jogador) || { nome: l.jogador }); }

// Os prêmios de uma temporada encerrada: [rótulo, nomes, detalhe].
function premiosDaTemporada(x) {
  const p = x.premios || {}, lista = [["Campeão da temporada", p.campeao], ["Revelação", p.revelacao], ["Mais presente", p.presente], ["Melhor Partida da temporada", p.melhor?.premiados, p.melhor && `${p.melhor.jogadores}, ${p.melhor.edicao}`]];
  return lista.filter(([, nomes]) => nomes?.length);
}
// Qual temporada está na tela, a escolha de outra e as vagas do Super OC.
function mostrarTemporada() {
  const velhas = [...temporadasEncerradas()].reverse(), nome = RANKING.temporada || temporadaAtual(), velha = velhas.find(x => x.nome === RANKING.temporada), vagas = DADOS.ranking.vagasSuper || VAGAS_SUPER;
  const escolha = velhas.length > 0 && criar("select", { id: "ranking-temporadas", "aria-label": "Temporada" }, [["", `Temporada ${temporadaAtual()} (atual)`], ...velhas.map(x => [x.nome, `Temporada ${x.nome}`])].map(([v, r]) => criar("option", { value: v, selected: v === RANKING.temporada, texto: r })));
  if (escolha) escolha.addEventListener("change", () => { RANKING.temporada = escolha.value; atualizarRanking(); document.getElementById("ranking-temporadas")?.focus(); });
  preencher("ranking-temporada", [escolha || criar("strong", { texto: `Temporada ${nome}` }), criar("span", { classe: "apoio", texto: `${velha ? "Encerrada. De" : "De"} ${periodoDaTemporada(nome)}.` })]);
  const premios = velha ? premiosDaTemporada(velha) : [];
  preencher("ranking-premios", premios.length ? criar("dl", { classe: "premios-temporada" }, premios.map(([r, nomes, detalhe]) => criar("div", {}, criar("dt", { texto: r }), criar("dd", {}, criar("b", { texto: nomes.join(" e ") }), detalhe && criar("span", { classe: "apoio", texto: detalhe }))))) : []);
  // Zona do Super OC: só na temporada atual, depois das primeiras partidas.
  const nomes = RANKING.linhas.filter(l => jogou(l) && (m => !m || estaAtivo(m))(acharMembro(l.jogador))).map(l => l.jogador);
  RANKING.zona = velha || !nomes.length ? [] : classificados(nomes, campeoesDosEnvios(DADOS.ranking.envios), vagas).entram;
  preencher("ranking-zona", RANKING.zona.length ? criar("p", { classe: "apoio" }, criar("i", { classe: "marca-zona", "aria-hidden": "true" }), `Quem teria vaga hoje no Super OC ${nome}: ${vagas} vagas, com lugar garantido para campeão de edição.`) : []);
}

function mostrarRanking() {
  mostrarTemporada();
  // 1. Pódio: aparece quando há três colocados que já jogaram.
  const tres = [1, 2, 3].map(p => RANKING.vistas.find(l => l.posicao === p && jogou(l)));
  preencher("ranking-podio", tres.every(Boolean) ? [tres[1], tres[0], tres[2]].map(l =>
    criar("button", { type: "button", classe: `degrau lugar-${l.posicao}`, aoClicar: () => abrirDoRanking(l) },
      fotoMembro(acharMembro(l.jogador) || { nome: l.jogador }, "grande"),
      criar("strong", { texto: l.jogador }),
      criar("span", { classe: "degrau-pontos", texto: `${numeroBr(l.pontos)} ${l.pontos === 1 ? "ponto" : "pontos"}` }),
      criar("span", { classe: "degrau-base", texto: l.posicao + "º" }))) : []);

  // 2. Filtra pela busca e ordena pela coluna escolhida.
  const campo = RANKING.ordenarPor, sinal = RANKING.crescente ? 1 : -1;
  const valor = l => campo === "titulos" ? valorTitulos(l.titulos) : campo === "jogador" ? simplificar(l.jogador) : l[campo];
  const linhas = RANKING.vistas
    .filter(l => combinaBusca(acharMembro(l.jogador) || { nome: l.jogador }, RANKING.busca))
    .sort((a, b) => (valor(a) > valor(b) ? 1 : valor(a) < valor(b) ? -1 : 0) * sinal || a.ordem - b.ordem);

  // 3. Desenha a tabela.
  preencher("ranking-corpo", linhas.length ? linhas.map(l => {
    const barra = criar("span", { classe: "barra", "aria-hidden": "true" });
    if (jogou(l)) for (const [classe, n] of [["v", l.vitorias], ["e", l.empates], ["d", l.derrotas]])
      if (n) barra.append(criar("i", { classe, style: `flex-grow:${n}` }));
    const placar = () => [criar("span", { classe: "v", texto: l.vitorias + "V" }), " ", criar("span", { classe: "e", texto: l.empates + "E" }), " ", criar("span", { classe: "d", texto: l.derrotas + "D" })];
    return criar("tr", { classe: [jogou(l) && l.posicao <= 3 && "lugar-" + l.posicao, RANKING.zona.includes(l.jogador) && "zona"].filter(Boolean).join(" "), style: `view-transition-name:linha-${l.ordem}` },
      criar("td", { classe: "pos", texto: l.posicao ? l.posicao + "º" : "—" }),
      criar("td", { classe: "jogador" }, criar("div", {}, fotoMembro(acharMembro(l.jogador) || { nome: l.jogador }, "pequena"),
        criar("div", {}, criar("button", { type: "button", classe: "abrir-perfil", aoClicar: () => abrirDoRanking(l) }, l.jogador), RANKING.zona.includes(l.jogador) && criar("span", { classe: "oculto", texto: "na zona do Super OC" }),
          criar("span", { classe: "so-celular" }, l.titulos ? l.titulos + " " : "", ...placar())))),
      criar("td", { classe: "so-computador", texto: l.titulos || "—" }),
      criar("td", { classe: "pontos", texto: numeroBr(l.pontos) }),
      criar("td", { classe: "so-computador", texto: jogou(l) ? numeroBr(l.aproveitamento) + "%" : "—" }),
      criar("td", { classe: "so-computador" }, criar("div", { classe: "placar" }, criar("span", {}, ...placar()), barra)),
      criar("td", { classe: "so-computador", texto: l.partidas }));
  }) : criar("tr", {}, criar("td", { colspan: "7", classe: "vazio", texto: RANKING.busca ? "Ninguém com esse nome, usuário ou matrícula." : "O ranking ainda não tem dados." })));

  // 4. Mostra a setinha na coluna usada para ordenar.
  document.querySelectorAll("#aba-ranking th[data-campo]").forEach(th => {
    if (th.dataset.campo === campo) th.setAttribute("aria-sort", RANKING.crescente ? "ascending" : "descending");
    else th.removeAttribute("aria-sort");
  });

  // 5. Total de partidas no Início, somado de todos os chaveamentos.
  const total = estatisticas(LISTA_TORNEIOS).partidas;
  preencher("total-partidas", total ? `${total} partidas oficiais` : "");

  // 6. Resumo dos líderes no Início.
  const lideres = RANKING.linhas.filter(jogou).slice(0, 3);
  preencher("inicio-lideres", lideres.length ? lideres.map(l => criar("li", {},
    criar("span", { classe: "pos", texto: l.posicao ? l.posicao + "º" : "—" }), fotoMembro(acharMembro(l.jogador) || { nome: l.jogador }, "pequena"),
    criar("span", { classe: "nome", texto: l.jogador }), criar("b", { texto: `${numeroBr(l.pontos)} ${l.pontos === 1 ? "pt" : "pts"}` })))
    : criar("li", { classe: "vazio", texto: "O ranking aparece aqui depois das primeiras partidas." }));
}

// Liga a busca, os títulos das colunas e o botão de atualizar.
function prepararRanking() {
  document.getElementById("ranking-busca").addEventListener("input", e => { RANKING.busca = e.target.value; mostrarRanking(); });
  document.getElementById("ranking-atualizar").addEventListener("click", () => buscarNovidades(true));
  document.querySelectorAll("#aba-ranking th[data-campo] button").forEach(b => b.addEventListener("click", () => {
    const campo = b.parentElement.dataset.campo;
    const mesmaColuna = RANKING.ordenarPor === campo;
    RANKING.crescente = mesmaColuna ? !RANKING.crescente : ["ordem", "jogador"].includes(campo);
    RANKING.ordenarPor = campo;
    // As linhas deslizam até o novo lugar, onde o navegador permite.
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(mostrarRanking);
    else mostrarRanking();
  }));
}
