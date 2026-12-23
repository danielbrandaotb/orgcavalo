/* ============================================================
   js/mostrar-ranking.js  —  DESENHA O RANKING
   Atualizado em 23/12/2026 às 09:32
   Monta pódio, tabela, busca, ordenação e o resumo do Início.
   Os números se mudam na planilha do Google, nunca aqui.
   ============================================================ */

// Memória do ranking enquanto o site está aberto.
const RANKING = { linhas: [], quando: "", ordenarPor: "ordem", crescente: true, busca: "" };

const numeroBr = n => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
const jogou = l => l.partidas > 0;

// 🥇 vale mais que 🥈, que vale mais que 🥉.
function valorTitulos(texto) {
  const contar = medalha => texto.split(medalha).length - 1;
  return contar("🥇") * 10000 + contar("🥈") * 100 + contar("🥉");
}

async function atualizarRanking() {
  const botao = document.getElementById("ranking-atualizar"), aviso = document.getElementById("ranking-aviso");
  const dizer = (texto, alerta) => { aviso.textContent = texto; aviso.classList.toggle("alerta", alerta); };
  // 1. Mostra na hora a última cópia guardada.
  if (!RANKING.linhas.length) {
    const g = rankingGuardado();
    RANKING.linhas = g.linhas; RANKING.quando = g.quando;
    mostrarRanking();
  }
  // 2. Busca a planilha e troca os números.
  botao.disabled = true;
  dizer(RANKING.quando ? `Dados de ${RANKING.quando}. Conferindo a planilha…` : "Buscando na planilha…", false);
  try {
    const p = await buscarPlanilha();
    RANKING.linhas = p.linhas; RANKING.quando = p.quando;
    mostrarRanking();
    dizer(`Sincronizado com a planilha em ${p.quando}`, false);
  } catch (erro) {
    console.warn("Ranking ao vivo indisponível:", erro.message);
    dizer(RANKING.linhas.length ? `A planilha não respondeu. Dados de ${RANKING.quando}` : "O ranking não carregou. Tente de novo em alguns minutos.", true);
  }
  botao.disabled = false;
}

function abrirDoRanking(l) { abrirPerfil(acharMembro(l.jogador) || { nome: l.jogador }); }

function mostrarRanking() {
  // 1. Pódio: aparece quando há três colocados que já jogaram.
  const tres = [1, 2, 3].map(p => RANKING.linhas.find(l => l.posicao === p && jogou(l)));
  preencher("ranking-podio", tres.every(Boolean) ? [tres[1], tres[0], tres[2]].map(l =>
    criar("button", { type: "button", classe: `degrau lugar-${l.posicao}`, aoClicar: () => abrirDoRanking(l) },
      fotoMembro(acharMembro(l.jogador) || { nome: l.jogador }, "grande"),
      criar("strong", { texto: l.jogador }),
      criar("span", { classe: "degrau-pontos", texto: `${numeroBr(l.pontos)} ${l.pontos === 1 ? "ponto" : "pontos"}` }),
      criar("span", { classe: "degrau-base", texto: l.posicao + "º" }))) : []);

  // 2. Filtra pela busca e ordena pela coluna escolhida.
  const campo = RANKING.ordenarPor, sinal = RANKING.crescente ? 1 : -1;
  const valor = l => campo === "titulos" ? valorTitulos(l.titulos) : campo === "jogador" ? simplificar(l.jogador) : l[campo];
  const linhas = RANKING.linhas
    .filter(l => simplificar(l.jogador).includes(simplificar(RANKING.busca)))
    .sort((a, b) => (valor(a) > valor(b) ? 1 : valor(a) < valor(b) ? -1 : 0) * sinal || a.ordem - b.ordem);

  // 3. Desenha a tabela.
  preencher("ranking-corpo", linhas.length ? linhas.map(l => {
    const barra = criar("span", { classe: "barra", "aria-hidden": "true" });
    if (jogou(l)) for (const [classe, n] of [["v", l.vitorias], ["e", l.empates], ["d", l.derrotas]])
      if (n) barra.append(criar("i", { classe, style: `flex-grow:${n}` }));
    const placar = () => [criar("span", { classe: "v", texto: l.vitorias + "V" }), " ", criar("span", { classe: "e", texto: l.empates + "E" }), " ", criar("span", { classe: "d", texto: l.derrotas + "D" })];
    return criar("tr", { classe: jogou(l) && l.posicao <= 3 ? "lugar-" + l.posicao : "", style: `view-transition-name:linha-${l.ordem}` },
      criar("td", { classe: "pos", texto: l.posicao ? l.posicao + "º" : "—" }),
      criar("td", { classe: "jogador" }, criar("div", {}, fotoMembro(acharMembro(l.jogador) || { nome: l.jogador }, "pequena"),
        criar("div", {}, criar("button", { type: "button", classe: "abrir-perfil", aoClicar: () => abrirDoRanking(l) }, l.jogador),
          criar("span", { classe: "so-celular" }, l.titulos ? l.titulos + " " : "", ...placar())))),
      criar("td", { classe: "so-computador", texto: l.titulos || "—" }),
      criar("td", { classe: "pontos", texto: numeroBr(l.pontos) }),
      criar("td", { classe: "so-computador", texto: jogou(l) ? numeroBr(l.aproveitamento) + "%" : "—" }),
      criar("td", { classe: "so-computador" }, criar("div", { classe: "placar" }, criar("span", {}, ...placar()), barra)),
      criar("td", { classe: "so-computador", texto: l.partidas }));
  }) : criar("tr", {}, criar("td", { colspan: "7", classe: "vazio", texto: RANKING.busca ? "Nenhum jogador com esse nome." : "O ranking ainda não tem dados." })));

  // 4. Mostra a setinha na coluna usada para ordenar.
  document.querySelectorAll("#aba-ranking th[data-campo]").forEach(th => {
    if (th.dataset.campo === campo) th.setAttribute("aria-sort", RANKING.crescente ? "ascending" : "descending");
    else th.removeAttribute("aria-sort");
  });

  // 5. Total de partidas no Início. Cada partida conta para dois
  //    jogadores; se a soma der ímpar, a planilha tem erro e o número
  //    não aparece até ser corrigido.
  const participacoes = RANKING.linhas.reduce((t, l) => t + l.partidas, 0);
  preencher("total-partidas", participacoes && participacoes % 2 === 0 ? `${participacoes / 2} partidas oficiais` : "");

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
  document.getElementById("ranking-atualizar").addEventListener("click", atualizarRanking);
  document.querySelectorAll("#aba-ranking th[data-campo] button").forEach(b => b.addEventListener("click", () => {
    const campo = b.parentElement.dataset.campo;
    const mesmaColuna = RANKING.ordenarPor === campo;
    RANKING.crescente = mesmaColuna ? !RANKING.crescente : ["ordem", "jogador"].includes(campo);
    RANKING.ordenarPor = campo;
    // As linhas deslizam até o novo lugar, onde o navegador permite.
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(mostrarRanking);
    else mostrarRanking();
  }));
  // Com o site aberto e visível, confere a planilha a cada 5 minutos.
  setInterval(() => { if (!document.hidden) atualizarRanking(); }, 5 * 60 * 1000);
}
