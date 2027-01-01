/* ============================================================
   js/mostrar-chaves.js  —  PÁGINA DE UM TORNEIO
   Atualizado em 01/01/2027 às 14:17
   Endereço: .../orgcavalo/#torneio-2a-edicao
   Mostra o chaveamento em etapas, a classificação (nos formatos com
   rodadas) e os participantes. Tocar em um nome acende o caminho dele.
   ============================================================ */

const nomePartida = j => `J${j.n}`;
const ehConvidado = (t, nome) => aceitaConvidado(t) && !acharMembro(nome);
const corDaCasa = c => criar("span", { classe: "cor-peca " + (c ? "brancas" : "pretas"), title: c ? "Brancas" : "Pretas" }, criar("span", { classe: "oculto", texto: c ? "brancas" : "pretas" }));

function linhaJogador(j, qual, t) {
  const L = j[qual.toUpperCase()], outra = qual === "a" ? 1 : 0, ultima = j.partidas.at(-1);
  // Mostra a partida decisiva; em ida e volta e nas rodadas, a soma.
  const pontos = !j.partidas.length ? "" : t.idaEVolta || j.rodada ? (qual === "a" ? j.pontosA : j.pontosB) : ultima[1 - outra];
  const cor = j.brancasPorPartida[j.decidido || !j.partidas.length ? (t.idaEVolta ? 0 : Math.max(0, j.partidas.length - 1)) : j.partidas.length] || j.brancasPorPartida.at(-1);
  const faltou = j.wo && j.venceu !== qual;
  return criar("div", { classe: `lado ${j.venceu === qual ? "venceu" : j.venceu ? "perdeu" : ""}`, "data-jogador": L.nome ? simplificar(L.nome) : "" },
    // Cor por alternância só aparece quando os dois lados são conhecidos.
    !j.folga && !j.wo && (j.pronto || j.brancas) && corDaCasa(cor === qual),
    L.nome ? criar("button", { type: "button", classe: "nome", aoClicar: () => acenderCaminho(L.nome) }, L.nome, ehConvidado(t, L.nome) && criar("small", { classe: "etiqueta-convidado", texto: "Convidado" })) : criar("span", { classe: "nome vago", texto: L.texto }),
    criar("b", { texto: faltou ? "W.O." : pontos === "" ? "" : pontos === 0.5 ? "½" : String(pontos).replace(".5", "½").replace(/^0½$/, "½") }));
}

function cartaoJogo(j, t, jogos) {
  const vai = tipo => jogos.find(x => x.a === tipo + j.n || x.b === tipo + j.n);
  const [v, d] = [vai("VJ"), vai("DJ")], empates = j.partidas.filter(p => p[0] === 0.5).length;
  const nota = j.passou ? (j.vencedor ? `${j.vencedor} passa direto, sem adversário` : "Não acontece: ninguém chegou aqui")
    : j.wo ? (j.wo === "duplo" ? "W.O. duplo: nenhum dos dois compareceu" : `${j.perdedor} não compareceu`)
    : j.folga ? "Folga: ganha o ponto sem jogar"
    : j.revanche ? (empates === 1 ? "Empate. Falta a revanche" : `${empates} empates. Falta a revanche`)
    : !j.rodada && !t.idaEVolta && j.decidido && empates ? `Decidido na revanche, após ${empates} ${empates === 1 ? "empate" : "empates"}` : "";
  return criar("article", { classe: "jogo" + (j.pronto && !j.decidido ? " aberto" : "") },
    criar("h4", {}, nomePartida(j), !j.rodada && criar("span", { texto: j.fase })),
    linhaJogador(j, "a", t), (!j.folga || j.passou) && linhaJogador(j, "b", t),
    nota && criar("p", { classe: "nota", texto: nota }),
    partidasGuardadas(j).length > 0 && criar("button", { type: "button", classe: "seguir ver-partida", "aria-label": `Ver a partida do J${j.n}`, aoClicar: () => verPartidaDoTorneio(t, j) }, partidasGuardadas(j).length > 1 ? `Ver ${partidasGuardadas(j).length} partidas` : "Ver partida"),
    (v || d) && criar("p", { classe: "destino", texto: [v && `Vencedor vai ao J${v.n}`, d && `derrotado vai ao J${d.n}`].filter(Boolean).join(", ") }));
}

// As partidas do jogo que têm os lances, com quem estava de brancas em cada uma.
const partidasGuardadas = j => (j.pgns || []).map((pgn, i) => ({ pgn, i })).filter(x => x.pgn && x.i < j.partidas.length);
// Abre o tabuleiro em uma janela, ali mesmo, para membros e visitantes.
function verPartidaDoTorneio(t, j, qual = 0) {
  const l = partidasGuardadas(j), x = l[qual], aBrancas = j.brancasPorPartida[x.i] === "a", [b, p] = aBrancas ? [j.A.nome, j.B.nome] : [j.B.nome, j.A.nome], lugar = criar("div", { classe: "conteudo-area" });
  janelaTorneio(`J${j.n}, ${j.fase}`, l.length > 1 && criar("div", { classe: "escolha", role: "group", "aria-label": "Qual partida" }, l.map((y, k) => criar("button", { type: "button", "aria-pressed": String(k === qual), aoClicar: () => verPartidaDoTorneio(t, j, k) }, `${y.i + 1}ª partida`))), lugar);
  pegarTabuleiro(lugar, { titulo: `${b} × ${p}`, brancas: b, pretas: p, local: nomeCurto(t), data: (t.inicio || "").slice(0, 10), comentario: "", pgn: x.pgn, abrirNoLance: 0, link: (/\[Link "(https:[^"]+)"\]/.exec(x.pgn) || [])[1] || "" }, false, fecharJanela, "Voltar ao chaveamento");
}

function tabelaClassificacao(r, t) {
  const suico = t.formato !== "OCRR";
  return criar("div", { classe: "rola" }, criar("table", { classe: "classificacao" },
    criar("thead", {}, criar("tr", {}, ["", "Jogador", "Pontos", "V", "E", "D", "Desempate"].map((x, i) => criar("th", { classe: i === 1 ? "jogador" : "", texto: x })))),
    criar("tbody", {}, r.classificacao.map((x, i) => criar("tr", { classe: t.formato === "OCSK" && i < (t.avancam || 4) ? "avanca" : "" },
      criar("td", { classe: "pos", texto: i + 1 + "º" }), criar("td", { classe: "jogador" }, criar("div", {}, fotoMembro(acharMembro(x.nome) || { nome: x.nome }, "pequena"), x.nome)),
      criar("td", { classe: "pontos", texto: numeroBr(x.pontos) }), criar("td", { texto: x.v }), criar("td", { texto: x.e }), criar("td", { texto: x.d }),
      criar("td", {}, criar("span", { tabindex: "0", "data-dica": suico ? "Soma dos pontos dos adversários que este jogador enfrentou." : "Pontos dos adversários vencidos, mais metade dos pontos de quem empatou com este jogador.", texto: numeroBr(x.desempate) })))))));
}

// Lista os empates: revanche na eliminação, meio ponto nas rodadas.
function blocoEmpates(r, t) {
  const lista = empatesDe(r);
  if (!resumoPartidas(r) || !lista.length && !r.completo) return null;
  const elimina = r.jogos.some(j => !j.rodada), rodadas = r.jogos.some(j => j.rodada);
  const regra = [rodadas && (elimina ? "Na fase de rodadas, o empate vale meio ponto para cada um." : "Aqui o empate vale meio ponto para cada um."), elimina && (rodadas ? "No mata-mata, quem empata joga a revanche." : "Quem empata joga a revanche até alguém vencer.")].filter(Boolean).join(" ");
  return [criar("h2", { texto: "Empates" }), criar("p", { classe: "apoio", texto: lista.length ? regra : "Nenhuma partida terminou empatada." }),
    lista.length > 0 && criar("ul", { classe: "empates" }, lista.map(x => criar("li", {}, criar("b", { texto: `J${x.n}, ${x.fase}` }), criar("span", { texto: `${x.jogo}. ${x.frase}` }))))];
}

let acesoAgora = "";
function acenderCaminho(nome) {
  const chave = simplificar(nome);
  acesoAgora = acesoAgora === chave ? "" : chave;
  const pagina = document.getElementById("aba-torneio");
  pagina.classList.toggle("com-caminho", Boolean(acesoAgora));
  pagina.querySelectorAll("[data-jogador]").forEach(x => {
    const meu = acesoAgora && x.dataset.jogador === acesoAgora;
    x.classList.toggle("aceso", Boolean(meu));
    if (meu) x.closest(".jogo")?.classList.add("aceso");
  });
  pagina.querySelectorAll(".jogo").forEach(x => x.classList.toggle("aceso", Boolean(x.querySelector(".lado.aceso"))));
}

// Prêmio de honra, logo abaixo do pódio.
function blocoMelhor(m) {
  const pessoa = nome => acharMembro(nome) || { nome }, i = m.pgn ? LISTA_PARTIDAS.findIndex(p => mesmosLances(p.pgn, m.pgn)) : -1;
  // Só dá para rever a partida que está em destaque no Início.
  const rever = () => { window.addEventListener("hashchange", () => { abrirPartida(i); document.getElementById("secao-partida").scrollIntoView(); }, { once: true }); location.hash = "#inicio"; };
  return criar("div", { classe: "largura melhor-partida" }, insignia(3), criar("div", {}, criar("h2", { texto: "Melhor Partida" }),
    criar("p", {}, m.premiados.flatMap((nome, k) => [k > 0 && " e ", criar("button", { type: "button", aoClicar: () => abrirPerfil(pessoa(nome)) }, nome)])),
    criar("p", { classe: "desde", texto: `${m.brancas} × ${m.pretas}, J${m.jogo.n}, ${m.jogo.fase}` }),
    i >= 0 && CONFIG.secoes?.partida !== false && criar("button", { type: "button", classe: "seguir", aoClicar: rever }, "Rever a partida")));
}

// Pódio em degraus e, ao lado, quem ficou do 4º lugar em diante.
function blocoPodio(podio, outros, melhor) {
  const pessoa = nome => acharMembro(nome) || { nome };
  return criar("section", { classe: "faixa inverso faixa-podio", "aria-label": "Pódio" }, criar("div", { classe: "largura podio-completo" + (outros.length ? "" : " sozinho") },
    criar("ol", { classe: "degraus" }, podio.map((nome, i) => nome && criar("li", { classe: "degrau-" + (i + 1) },
      criar("button", { type: "button", aoClicar: () => abrirPerfil(pessoa(nome)) }, fotoMembro(pessoa(nome), i ? "grande" : "enorme"), criar("strong", { texto: nome })),
      criar("div", { classe: "degrau" }, insignia(i), criar("b", { texto: i + 1 + "º" }), criar("span", { texto: ["Campeão", "Vice", "3º lugar"][i] }))))),
    outros.length > 0 && criar("div", { classe: "outros-colocados" }, criar("h2", { texto: "Outros colocados" }),
      criar("ol", {}, outros.map(x => criar("li", {}, criar("b", { texto: x.lugar + "º" }), criar("button", { type: "button", aoClicar: () => abrirPerfil(pessoa(x.nome)) }, fotoMembro(pessoa(x.nome), "pequena"), criar("span", { texto: x.nome }))))))),
    melhor && blocoMelhor(melhor));
}

// Desenha a página pedida no endereço e devolve o título da aba.
function mostrarChaveamento() {
  const id = location.hash.replace("#torneio-", ""), t = LISTA_TORNEIOS.find(x => idTorneio(x) === id);
  if (!location.hash.startsWith("#torneio-")) return "";
  const voltar = criar("a", { classe: "seguir", href: "#torneios" }, "Todos os torneios");
  if (!t) { preencher("aba-torneio", criar("div", { classe: "largura cabeca" }, criar("h1", { texto: "Torneio não encontrado" }), criar("p", { texto: "O endereço mudou ou o torneio foi removido." }), voltar)); return "Torneio não encontrado — Organização Cavalo"; }

  const r = resolverTorneio(t), situacao = situacaoTorneio(t), rodada = r.jogos.filter(j => j.rodada), mata = r.jogos.filter(j => !j.rodada);
  const feitos = r.jogos.filter(j => j.decidido && !j.folga).length, total = r.jogos.filter(j => !j.folga).length;
  const formato = LISTA_FORMATOS.find(f => f.sigla === t.formato), podio = (t.podio || []).filter(Boolean).length ? t.podio : r.podio;
  const colunas = (jogos, classe = "") => criar("div", { classe: "etapas " + classe }, etapasDe(jogos).map(e => criar("section", {}, criar("h3", { texto: e.titulo }), e.jogos.map(j => cartaoJogo(j, t, r.jogos)))));

  preencher("aba-torneio",
    criar("div", { classe: "largura cabeca pagina-torneio" }, voltar,
      criar("h1", { texto: t.nome }),
      criar("p", {}, criar("span", { classe: `situacao ${situacao}`, texto: `${NOME_SITUACAO[situacao]}, ${textoQuando(t)}` })),
      criar("p", { texto: [formato && `Formato ${formato.nome} (${t.formato})`, t.ritmo && `ritmo ${t.ritmo}`, total && `${feitos} de ${total} jogos decididos`, resumoPartidas(r)].filter(Boolean).join(", ") + "." }),
      detalhesDoTorneio(t),
      criar("div", { classe: "acoes" }, botaoPresenca(t), situacao === "embreve" && botaoAgenda(t))),
    podio && podio[0] && blocoPodio(podio, demaisColocados(t, r, podio), melhorPartidaDe(t, r)),
    criar("div", { classe: "largura" },
      mata.length > 0 && [criar("h2", { texto: rodada.length ? "Mata-mata" : "Chaveamento" }), !rodada.length && criar("p", { classe: "apoio", texto: "Toque em um nome para acender o caminho dele." }), colunas(mata)],
      (rodada.length > 0 || t.formato === "OCA") && [criar("h2", { texto: "Classificação" }), tabelaClassificacao(r, t), t.formato === "OCSK" && criar("p", { classe: "desde", texto: `Os ${t.avancam || 4} primeiros vão ao mata-mata.` })],
      rodada.length > 0 && [criar("h2", { texto: t.formato === "OCA" ? "Partidas" : "Rodadas" }), colunas(rodada, "rodadas")],
      blocoEmpates(r, t),
      !r.jogos.length && criar("p", { classe: "vazio", texto: "Os jogos aparecem aqui quando a organização montar o chaveamento." }),
      criar("h2", { texto: "Participantes" }),
      criar("ul", { classe: "participantes" }, (t.jogadores || []).map(nome => {
        const m = acharMembro(nome) || { nome };
        return criar("li", { "data-jogador": simplificar(nome) }, criar("button", { type: "button", aoClicar: () => abrirPerfil(m) }, fotoMembro(m, "pequena"), criar("span", {}, nome, ehConvidado(t, nome) && criar("small", { classe: "etiqueta-convidado", texto: "Convidado" }))));
      }))));
  if (acesoAgora) { const a = acesoAgora; acesoAgora = ""; acenderCaminho(a); }
  return `${t.nome} — Organização Cavalo`;
}
