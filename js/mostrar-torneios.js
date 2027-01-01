/* ============================================================
   js/mostrar-torneios.js  —  DESENHA OS TORNEIOS
   Atualizado em 01/01/2027 às 15:20
   Lê dados/torneios.js e monta o destaque do Início, os próximos,
   os anteriores, os formatos e as regras.
   ============================================================ */

const MEDALHAS = ["🥇", "🥈", "🥉"];
const NOME_SITUACAO = { embreve: "Em breve", aovivo: "Ao vivo agora", finalizado: "Finalizado", semdata: "Em preparação" };

// Do mais próximo para o mais distante (próximos) e do mais novo para o mais velho (anteriores).
function torneiosProximos() {
  return LISTA_TORNEIOS.filter(t => situacaoTorneio(t) !== "finalizado")
    .sort((a, b) => (lerData(a.inicio) || Infinity) - (lerData(b.inicio) || Infinity));
}
function torneiosAnteriores() {
  return LISTA_TORNEIOS.filter(t => situacaoTorneio(t) === "finalizado")
    .sort((a, b) => lerData(b.inicio) - lerData(a.inicio));
}

// Torneio com jogadores escolhidos tem página própria no site.
const temPagina = t => (t.jogos || []).length > 0 || (t.jogadores || []).length > 1;

function arteTorneio(t) {
  const caixa = criar("div", { classe: "arte" }, criar("span", { classe: "arte-reserva", texto: "♞", "aria-hidden": "true" }));
  const endereco = caminhoImagem("torneios", t.arte);
  if (endereco) {
    const img = criar("img", { src: endereco, alt: "", loading: "lazy" });
    img.addEventListener("error", () => img.remove());
    caixa.append(img);
  }
  return caixa;
}

// Relógio: quatro casas (dias, horas, minutos, segundos).
function relogio(t) {
  return criar("div", { classe: "relogio", role: "timer", "aria-label": "Tempo até o torneio", "data-inicio": t.inicio },
    ["dias", "horas", "min", "seg"].map(u => criar("div", {}, criar("b", { "data-unidade": u, texto: "00" }), criar("span", { texto: u }))));
}

function cartaoTorneio(t, destaque) {
  const situacao = situacaoTorneio(t);
  const podio = (t.podio || []).filter(Boolean);
  return criar("article", { classe: destaque ? "torneio destaque" : "torneio" },
    arteTorneio(t),
    criar("div", { classe: "torneio-info" },
      criar("p", { classe: `situacao ${situacao}`, texto: `${NOME_SITUACAO[situacao]}, ${textoQuando(t)}` }),
      criar("h3", { texto: t.nome }),
      t.descricao && criar("p", { classe: "apoio", texto: t.descricao }),
      (t.jogos || []).length > 0 && resumoPartidas(resolverTorneio(t)) && criar("p", { classe: "apoio", texto: resumoPartidas(resolverTorneio(t)) + "." }),
      destaque && detalhesDoTorneio(t),
      podio.length > 0 && criar("ol", { classe: "lista-podio" }, t.podio.map((nome, i) => nome && criar("li", { texto: `${MEDALHAS[i]} ${nome}` }))),
      situacao === "finalizado" && podio.length === 0 && criar("p", { classe: "apoio", texto: "Resultado oficial em breve." }),
      criar("div", { classe: "acoes" }, botaoPresenca(t),
        temPagina(t) ? criar("a", { classe: "botao", href: "#torneio-" + idTorneio(t) }, { finalizado: "Ver resultados", aovivo: "Acompanhar partidas" }[situacao] || "Ver chaveamento")
          : linkExterno(t.link, "botao", situacao === "finalizado" ? "Ver resultados" : "Ver partidas"),
        situacao === "embreve" && botaoAgenda(t))),
    situacao === "embreve" && relogio(t));
}

function cartaoFormato(f) {
  return criar("article", { classe: "formato" },
    criar("span", { classe: "sigla", texto: f.sigla }),
    criar("h3", { texto: f.nome }),
    criar("p", { texto: f.descricao }),
    (f.estruturas || []).map(e => criar("details", {}, criar("summary", { texto: e.titulo }), criar("ul", {}, e.jogos.map(j => criar("li", { texto: j }))))),
    f.legenda && criar("p", { classe: "legenda", texto: f.legenda }));
}

function listaRegras() {
  return LISTA_REGRAS.map(r => criar("div", {}, criar("dt", { texto: r.titulo }), criar("dd", { texto: r.texto })));
}

// Desenha tudo que depende de torneios. Chamada ao abrir o site e
// de novo quando um torneio começa ou termina.
function mostrarTorneios() {
  const proximos = torneiosProximos(), anteriores = torneiosAnteriores();
  const vazio = texto => criar("p", { classe: "vazio", texto });

  preencher("inicio-torneio", proximos[0] ? cartaoTorneio(proximos[0], true)
    : vazio("Nenhum torneio marcado agora. A próxima data sai primeiro no grupo do WhatsApp."));
  preencher("lista-proximos", proximos.length ? proximos.map(t => cartaoTorneio(t, true)) : vazio("Nenhum torneio marcado no momento."));
  // Só aparece quando há datas previstas, além dos torneios já abertos.
  const datas = proximasDatas(LISTA_TORNEIOS), previstas = datas.some(x => x.previsto);
  preencher("calendario", previstas ? [criar("h2", { texto: "Calendário" }), criar("p", { classe: "apoio", texto: "Datas previstas podem mudar. A inscrição abre quando o torneio é confirmado." }),
    criar("ol", { classe: "calendario" }, datas.map(x => { const d = lerData(x.inicio), parte = o => d.toLocaleDateString("pt-BR", { timeZone: "America/Fortaleza", ...o }).replace(".", "");
      return criar("li", { classe: ehSuper(x) ? "super" : "" }, criar("time", { datetime: d.toISOString() }, criar("b", { texto: parte({ day: "2-digit" }) }), criar("span", { texto: parte({ month: "short" }) })),
        criar("div", {}, criar("strong", { texto: nomeCurto(x) }), criar("span", { classe: "apoio", texto: `${parte({ weekday: "long" })}, às ${x.inicio.slice(11)}` })),
        criar("span", { classe: x.previsto ? "apoio" : "situacao embreve", texto: x.previsto ? "Prevista" : "Confirmada" })); }))] : []);
  preencher("lista-anteriores", anteriores.length ? anteriores.map(t => cartaoTorneio(t, false)) : vazio("O histórico aparece aqui depois do primeiro torneio."));
  preencher("lista-formatos", LISTA_FORMATOS.map(cartaoFormato));
  preencher("regras-torneios", listaRegras());
  preencher("regras-ranking", listaRegras());

  const campeao = anteriores.find(t => t.podio && t.podio[0]);
  preencher("ultimo-campeao", campeao ? [
    fotoMembro(acharMembro(campeao.podio[0]) || { nome: campeao.podio[0] }, "enorme"),
    criar("div", {}, criar("strong", { texto: campeao.podio[0] }), criar("p", { classe: "apoio", texto: campeao.nome }))
  ] : vazio("Em disputa."));
  const realizados = anteriores.length;
  preencher("total-torneios", realizados === 1 ? "1 torneio realizado" : `${realizados} torneios realizados`);
  atualizarRelogios();
}

// Roda a cada segundo.
let situacoesAntes = "";
function atualizarRelogios() {
  const situacoes = LISTA_TORNEIOS.map(t => situacaoTorneio(t)).join();
  if (situacoesAntes && situacoes !== situacoesAntes) {
    situacoesAntes = situacoes;
    mostrarTorneios();   // um torneio mudou de fase: redesenha
    mostrarMembros();    // e as medalhas também podem mudar
    mostrarChaveamento();
    return;
  }
  situacoesAntes = situacoes;
  document.querySelectorAll(".relogio").forEach(r => {
    const s = Math.max(0, Math.floor((lerData(r.dataset.inicio) - Date.now()) / 1000));
    const partes = { dias: Math.floor(s / 86400), horas: Math.floor(s / 3600) % 24, min: Math.floor(s / 60) % 60, seg: s % 60 };
    r.querySelectorAll("b").forEach(b => { b.textContent = String(partes[b.dataset.unidade]).padStart(2, "0"); });
  });
}
