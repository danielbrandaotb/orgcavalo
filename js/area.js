/* ============================================================
   js/area.js  —  ÁREA DO MEMBRO
   Atualizado em 30/12/2026 às 14:40
   O que aparece depois de entrar com o ID-OC, em quatro abas:
     Início     próximo jogo, campanha e metas
     Meu card   card digital
     Partidas   rever as próprias partidas e o placar contra cada rival
     Avisar     resultado, falta, dados e sugestão de partida
   Os avisos vão pelo mesmo formulário da inscrição. Nenhum deles muda
   o site sozinho: a organização confere antes.
   ============================================================ */

const AREA = { aba: "inicio", assunto: "resultado", vaga: null };
const ABAS_AREA = [["inicio", "Início"], ["card", "Meu card"], ["partidas", "Partidas"], ["avisar", "Avisar"]];

function areaDoMembro(j) {
  const lugar = criar("div", { classe: "conteudo-area" }), abas = criar("div", { classe: "abas-area", role: "group", "aria-label": "Partes da área do membro" });
  const mostrar = aba => {
    devolverTabuleiro(); AREA.aba = aba;
    abas.replaceChildren(...ABAS_AREA.map(([id, nome]) => criar("button", { type: "button", "aria-pressed": String(id === aba), aoClicar: () => mostrar(id) }, nome)));
    lugar.replaceChildren(...{ inicio: abaInicio, card: abaCard, partidas: abaPartidas, avisar: abaAvisar }[aba](j, mostrar).flat(3).filter(Boolean));
    j.scrollTop = 0;
  };
  mostrar(AREA.aba);
  return [criar("h2", { id: "area-titulo", texto: `Olá, ${EU.membro.nome.split(" ")[0]}` }), abas, lugar,
    criar("div", { classe: "acoes fim-area" }, criar("button", { type: "button", classe: "seguir", aoClicar: () => { j.close(); abrirPerfil(EU.membro); } }, "Meu perfil"), criar("button", { type: "button", classe: "seguir", aoClicar: () => { AREA.aba = "inicio"; sair(); } }, "Sair"))];
}
const euSou = nome => mesmaPessoa(nome, EU.membro.nome);
const meuLado = j => euSou(j.A.nome) ? "A" : euSou(j.B.nome) ? "B" : "";
const emAndamento = () => LISTA_TORNEIOS.filter(t => situacaoTorneio(t) === "aovivo" && (t.jogos || []).length);
// Jogos prontos para jogar, com os dois jogadores definidos e sem vencedor.
const meusJogosAbertos = () => emAndamento().flatMap(t => resolverTorneio(t).jogos.filter(j => j.pronto && !j.decidido && meuLado(j)).map(j => ({ t, j, lado: meuLado(j) })));
const contaPontos = n => `${numeroBr(n)} ${n === 1 ? "ponto" : "pontos"}`;

// ---------- 1. Início ----------
function abaInicio(j) {
  const nome = EU.membro.nome, linha = RANKING.linhas.find(l => euSou(l.jogador)), s = sequenciaDe(nome), x = estatisticas(LISTA_TORNEIOS).de(nome), n = x.v + x.e + x.d;
  const dado = (r, v) => criar("div", {}, criar("dt", { texto: r }), criar("dd", { texto: v }));
  return [criar("h3", { texto: "Próximo jogo" }), proximoJogo(j), criar("h3", { texto: "Minha campanha" }),
    n ? criar("dl", { classe: "dados-perfil" }, dado("No ranking", linha?.posicao && jogou(linha) ? linha.posicao + "º" : "—"), dado("Pontos", numeroBr(linha ? linha.pontos : 0)), dado("Aproveitamento", numeroBr((x.v + x.e / 2) / n * 100) + "%"), dado("Vitórias", x.v), dado("Empates", x.e), dado("Derrotas", x.d)) : criar("p", { classe: "apoio", texto: "Aparece depois da sua primeira partida." }),
    criar("h3", { texto: "Metas" }), criar("ul", { classe: "metas" }, metas(linha, s).map(texto => criar("li", { texto })))];
}
function proximoJogo(dialogo) {
  const abertos = meusJogosAbertos();
  if (abertos.length) return abertos.map(({ t, j, lado }) => {
    const outro = j[lado === "A" ? "B" : "A"].nome, m = acharMembro(outro) || { nome: outro }, brancas = j.brancasPorPartida.at(-1) === lado.toLowerCase();
    return criar("div", { classe: "proximo-jogo" }, fotoMembro(m, "grande"), criar("div", {}, criar("strong", { texto: `Contra ${outro}` }), criar("p", {}, corDaCasa(brancas), ` Você joga de ${brancas ? "brancas" : "pretas"}`), criar("p", { classe: "apoio", texto: `${nomeCurto(t)}, J${j.n}, ${j.fase}${j.partidas.length ? `, ${j.partidas.length + 1}ª partida` : ""}, ritmo ${t.ritmo}` }), m.usuario && linkExterno(`https://www.chess.com/member/${encodeURIComponent(m.usuario.toLowerCase())}`, "botao contorno menor", "Chamar no Chess.com")));
  });
  for (const t of emAndamento()) {
    if (!(t.jogadores || []).some(euSou)) continue;
    const jogos = resolverTorneio(t).jogos.filter(j => !j.decidido && meuLado(j));
    return criar("p", { classe: "apoio", texto: jogos.length ? `${nomeCurto(t)}: seu próximo jogo é o J${jogos[0].n}. Falta sair o adversário.` : `${nomeCurto(t)}: você não tem jogo marcado agora.` });
  }
  const t = torneiosProximos().find(x => situacaoTorneio(x) === "embreve");
  if (!t) return criar("p", { classe: "apoio", texto: "Nenhum torneio marcado. A próxima data sai primeiro no grupo." });
  return criar("div", {}, criar("strong", { texto: t.nome }), criar("p", { classe: "apoio", texto: `${textoQuando(t)}.${(t.jogadores || []).some(euSou) ? " Você está na lista de jogadores." : ""}` }), criar("div", { classe: "acoes" }, botaoPresenca(t), botaoAgenda(t)));
}
function metas(linha, s) {
  const l = [], ativos = RANKING.linhas.filter(jogou);
  if (linha && jogou(linha) && linha.posicao) {
    const acima = ativos.filter(x => x.posicao && x.posicao < linha.posicao).at(-1), abaixo = ativos.find(x => x.posicao > linha.posicao);
    if (acima) l.push(acima.pontos > linha.pontos ? `Ranking: ${acima.pontos - linha.pontos === 1 ? "falta" : "faltam"} ${contaPontos(acima.pontos - linha.pontos)} para alcançar ${acima.jogador}, ${acima.posicao}º.` : `Ranking: você tem os mesmos pontos de ${acima.jogador}, ${acima.posicao}º, que está à frente no desempate.`);
    else if (abaixo) l.push(`Ranking: você lidera, com ${contaPontos(linha.pontos - abaixo.pontos)} de vantagem sobre ${abaixo.jogador}.`);
  } else l.push("Ranking: jogue o primeiro torneio para entrar na tabela.");
  const faltam = Math.max(SEQUENCIA_MINIMA, s.maior + 1) - s.atual, vezes = `${faltam} ${faltam === 1 ? "vitória" : "vitórias"}`;
  l.push(s.maior < SEQUENCIA_MINIMA ? `Selo Sequência: ${faltam === 1 ? "falta" : "faltam"} ${vezes} seguida${faltam === 1 ? "" : "s"}. Sua sequência atual é de ${s.atual}.` : `Selo Sequência: seu recorde é ${s.maior}. ${faltam === 1 ? "Falta" : "Faltam"} ${vezes} para superar.`);
  const vivo = emAndamento().find(t => { const p = partidasDe(EU.membro.nome, t); return p.length && p.every(x => x.pontos > 0); });
  l.push(vivo ? `Selo Invicto: você ainda não perdeu na ${nomeCurto(vivo)}.` : "Selo Invicto: termine um torneio sem perder nenhuma partida.");
  return l;
}

// ---------- 2. Card digital ----------
function abaCard() {
  const m = EU.membro, o = { tema: document.documentElement.dataset.tema === "claro" ? "claro" : "escuro", completo: true }, lugar = criar("div", { classe: "card-digital" }), recado = criar("p", { classe: "apoio", role: "status" });
  let tela = null, vez = 0;
  const desenhar = async () => {
    const minha = ++vez, t = await desenharCard(m, { codigo: o.completo ? EU.codigo : "", tema: o.tema, rodape: rodapeDoClube() });
    if (minha !== vez) return;
    t.setAttribute("role", "img"); t.setAttribute("aria-label", `Card digital de ${m.nome}, ${o.completo ? "com o ID completo" : m.id_publico}`); tela = t; lugar.replaceChildren(t);
    recado.textContent = o.completo ? "Este card mostra o seu PIN. Guarde com você: quem tiver o código entra no seu lugar." : "Sem o PIN. Este pode ir para o grupo e para as redes.";
  };
  const escolha = (rotulo, itens, chave) => criar("div", { classe: "escolha", role: "group", "aria-label": rotulo }, itens.map(([v, texto]) => criar("button", { type: "button", "aria-pressed": String(o[chave] === v), aoClicar: e => { o[chave] = v; e.currentTarget.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === e.currentTarget))); desenhar(); } }, texto)));
  const arquivo = () => new Promise(ok => tela.toBlob(b => ok(new File([b], nomeDoCard(m, o.completo), { type: "image/png" })), "image/png"));
  const baixar = async () => { if (!tela) return; const f = await arquivo(), url = URL.createObjectURL(f), a = criar("a", { href: url, download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); };
  const pode = Boolean(navigator.canShare?.({ files: [new File(["x"], "x.png", { type: "image/png" })] }));
  desenhar();
  return [lugar, recado, criar("div", { classe: "opcoes-card" }, escolha("Tipo de card", [[true, "Completo"], [false, "Para divulgar"]], "completo"), escolha("Fundo", [["escuro", "Escuro"], ["claro", "Claro"]], "tema")),
    criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao", aoClicar: baixar }, "Baixar card"), pode && criar("button", { type: "button", classe: "botao contorno", aoClicar: async () => { try { await navigator.share({ files: [await arquivo()] }); } catch { /* a pessoa desistiu */ } } }, "Compartilhar")), blocoCertificados()];
}
// Um botão por torneio terminado que a pessoa jogou.
function blocoCertificados() {
  const l = doMaisNovo(LISTA_TORNEIOS).map(t => ({ t, c: certificadosDe(t).find(x => euSou(x.nome)) })).filter(x => x.c);
  return [criar("h3", { texto: "Certificados" }), l.length ? criar("ul", { classe: "lista-area" }, l.map(({ t, c }) => criar("li", {}, criar("span", { classe: "contra" }, criar("b", { texto: nomeCurto(t) }), criar("small", { texto: c.lugar ? ["Campeão", "Vice-campeão", "3º lugar"][c.lugar - 1] : "Participação" })), criar("button", { type: "button", classe: "seguir", aoClicar: async e => {
    const b = e.currentTarget; b.disabled = true;
    const tela = await desenharCertificado(t, c, { assinatura: (LISTA_MEMBROS.find(m => simplificar(m.cargo) === "founder") || {}).nome || "", rodape: rodapeDoClube() }), blob = await new Promise(ok => tela.toBlob(ok, "image/png")), url = URL.createObjectURL(blob), a = criar("a", { href: url, download: nomeDoCertificado(t, c.nome) });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); b.disabled = false;
  } }, "Baixar")))) : criar("p", { classe: "apoio", texto: "Aparece depois do seu primeiro torneio terminado." })];
}

// ---------- 3. Partidas e rivais ----------
// Da mais nova para a mais antiga. W.O. fica de fora, porque não houve partida.
function minhasPartidas() {
  return [...LISTA_TORNEIOS].sort((a, b) => (lerData(b.inicio) || 0) - (lerData(a.inicio) || 0)).flatMap(t => resolverTorneio(t).jogos.filter(j => j.pronto && meuLado(j)).flatMap(j => j.partidas.map((p, i) => {
    const lado = meuLado(j), brancas = j.brancasPorPartida[i] === lado.toLowerCase(), outro = j[lado === "A" ? "B" : "A"].nome;
    return { t, j, i, outro, brancas, pontos: p[lado === "A" ? 0 : 1], wo: ehWo(j.resultados[i]), pgn: (j.pgns || [])[i] || "" };
  })).filter(x => !x.wo).reverse());
}
const nomeDaPartida = x => `${nomeCurto(x.t)}, J${x.j.n}${x.j.partidas.length > 1 ? `, ${x.i + 1}ª partida` : ""}`;
function abaPartidas(j, mostrar) {
  const l = minhasPartidas(), rivais = [...estatisticas(LISTA_TORNEIOS).de(EU.membro.nome).contra].map(([nome, r]) => ({ nome, ...r, n: r.v + r.e + r.d })).sort((a, b) => b.n - a.n || b.v - a.v);
  if (!l.length && !rivais.length) return [criar("p", { classe: "vazio", texto: "Suas partidas aparecem aqui depois do primeiro torneio." })];
  const rever = x => { const p = { titulo: `${x.brancas ? EU.membro.nome : x.outro} × ${x.brancas ? x.outro : EU.membro.nome}`, brancas: x.brancas ? EU.membro.nome : x.outro, pretas: x.brancas ? x.outro : EU.membro.nome, local: nomeDaPartida(x), data: "", comentario: "", pgn: x.pgn, abrirNoLance: 0, link: (/\[Link "(https:[^"]+)"\]/.exec(x.pgn) || [])[1] || "" }; pegarTabuleiro(j.querySelector(".conteudo-area"), p, !x.brancas, () => mostrar("partidas")); };
  return [criar("h3", { texto: "Minhas partidas" }), criar("ul", { classe: "lista-area" }, l.map(x => criar("li", {}, criar("span", { classe: "resultado " + (x.pontos === 1 ? "v" : x.pontos ? "e" : "d"), texto: x.pontos === 1 ? "Venceu" : x.pontos ? "Empatou" : "Perdeu" }), criar("span", { classe: "contra" }, criar("b", { texto: x.outro }), criar("small", { texto: `${nomeDaPartida(x)}, de ${x.brancas ? "brancas" : "pretas"}` })), x.pgn ? criar("button", { type: "button", classe: "seguir", aoClicar: () => rever(x) }, "Rever") : criar("small", { classe: "apoio", texto: "sem lances" })))),
    criar("h3", { texto: "Meus rivais" }), criar("p", { classe: "apoio", texto: "Conta todos os torneios, com W.O." }), criar("ul", { classe: "lista-area" }, rivais.map(r => criar("li", {}, criar("span", { classe: "contra" }, criar("b", { texto: r.nome }), criar("small", { texto: r.v > r.d ? "Você está na frente" : r.v < r.d ? "Você está atrás" : "Tudo igual" })), criar("b", { classe: "placar-area" }, criar("span", { classe: "v", texto: r.v + "V " }), criar("span", { classe: "e", texto: r.e + "E " }), criar("span", { classe: "d", texto: r.d + "D" })),
      acharMembro(r.nome) && criar("button", { type: "button", classe: "seguir", aoClicar: () => { DUELO.a = EU.membro.nome; DUELO.b = r.nome; mostrarRivais(); j.close(); location.hash = "#ranking"; setTimeout(() => document.getElementById("rivais").scrollIntoView(), 60); } }, "Comparar"))))];
}
// O tabuleiro do Início muda para cá enquanto a pessoa revê a partida, e volta quando ela sai.
function pegarTabuleiro(lugar, partida, virado, voltar) {
  const s = document.getElementById("secao-partida"); AREA.vaga = document.createComment("partida"); AREA.escondida = s.hidden; s.before(AREA.vaga);
  lugar.replaceChildren(criar("button", { type: "button", classe: "seguir", aoClicar: voltar }, "Voltar para as partidas"), s); s.hidden = false;
  abrirPartida(partida); REVISAO.virado = virado; irPara(0);
}
function devolverTabuleiro() {
  if (!AREA.vaga) return;
  const s = document.getElementById("secao-partida"); AREA.vaga.replaceWith(s); s.hidden = AREA.escondida; AREA.vaga = null;
  if (LISTA_PARTIDAS.length) abrirPartida(0);
}

// ---------- 4. Avisar a organização ----------
const ASSUNTOS = [["resultado", "Informar resultado"], ["falta", "Não vou jogar"], ["dados", "Atualizar meus dados"], ["destaque", "Sugerir partida"]];
function abaAvisar(dialogo, mostrar) {
  if (!temFormulario()) return [criar("p", { classe: "vazio", texto: "Os avisos pelo site estão desligados. Fale com a organização no grupo." })];
  const escolher = ASSUNTOS.map(([id, nome]) => criar("button", { type: "button", "aria-pressed": String(id === AREA.assunto), aoClicar: () => { AREA.assunto = id; mostrar("avisar"); } }, nome));
  return [criar("div", { classe: "escolha", role: "group", "aria-label": "O que você quer avisar" }, escolher), { resultado: formResultado, falta: formFalta, dados: formDados, destaque: formDestaque }[AREA.assunto](mostrar)];
}
// Um formulário curto: mostra os campos, envia e troca tudo por uma confirmação.
function formAviso(texto, campos, rotulo, montar, pronto) {
  const recado = criar("p", { classe: "erro-campo", role: "alert" }), enviar = criar("button", { classe: "botao" }, rotulo), f = criar("form", { classe: "formulario" }, criar("p", { classe: "apoio", texto }), campos, recado, enviar);
  f.addEventListener("submit", async e => {
    e.preventDefault(); recado.textContent = ""; enviar.disabled = true;
    try {
      const { resumo, dados, depois } = await montar();
      await enviarFormulario(`${resumo} (${EU.membro.id_publico})`, { tipo: "aviso", assunto: AREA.assunto, id_publico: EU.membro.id_publico, nome: EU.membro.nome, usuario: EU.membro.usuario, ...dados });
      depois?.(); f.replaceWith(criar("div", { classe: "enviado", role: "status" }, criar("h3", { texto: "Aviso enviado" }), criar("p", { classe: "apoio", texto: pronto })));
    } catch (erro) { console.warn("Aviso:", erro.message); recado.textContent = erro.paraMostrar || FALHOU; enviar.disabled = false; }
  });
  return f;
}
const recusar = texto => { throw Object.assign(new Error(texto), { paraMostrar: texto }); };
const listaForm = (id, itens) => criar("select", { id, required: true }, itens.map(([v, r]) => criar("option", { value: v, texto: r })));

function formResultado() {
  const l = meusJogosAbertos(); if (!l.length) return criar("p", { classe: "vazio", texto: "Você não tem jogo aberto agora. Esta opção aparece durante o torneio." });
  const jogo = listaForm("av-jogo", l.map(({ t, j, lado }, i) => [i, `${nomeCurto(t)}, J${j.n}: contra ${j[lado === "A" ? "B" : "A"].nome}`])), como = listaForm("av-como", [["", "Escolha"], ["v", "Eu venci"], ["e", "Empatamos"], ["d", "Eu perdi"]]), link = criar("input", { type: "url", id: "av-link", placeholder: "https://www.chess.com/game/live/…", maxlength: 150 });
  return formAviso("Confira antes de enviar. O placar só aparece no site depois que a organização confirmar.", [campoForm("av-jogo", "Jogo", jogo), campoForm("av-como", "O que aconteceu", como), campoForm("av-link", "Link da partida (opcional)", link)], "Enviar resultado", () => {
    const { t, j, lado } = l[Number(jogo.value)], placar = como.value === "e" ? "1/2" : (como.value === "v") === (lado === "A") ? "1-0" : "0-1";
    if (link.value && !/^https:\/\/([\w-]+\.)?(chess\.com|lichess\.org)\//.test(link.value.trim())) recusar("O link precisa ser do Chess.com ou do Lichess.");
    return { resumo: `Resultado J${j.n}`, dados: { torneio: idTorneio(t), jogo: j.n, partida: j.partidas.length + 1, placar, link: link.value.trim() } };
  }, "A organização vai conferir e lançar o placar.");
}
function formFalta() {
  const l = LISTA_TORNEIOS.filter(t => ["embreve", "aovivo"].includes(situacaoTorneio(t))); if (!l.length) return criar("p", { classe: "vazio", texto: "Nenhum torneio marcado agora." });
  const qual = listaForm("av-torneio", l.map(t => [idTorneio(t), `${nomeCurto(t)}, ${textoQuando(t)}`])), motivo = criar("input", { type: "text", id: "av-motivo", maxlength: 120 });
  return formAviso("Avise assim que souber. Sem você na lista, ninguém fica esperando.", [campoForm("av-torneio", "Torneio", qual), campoForm("av-motivo", "Motivo (opcional)", motivo)], "Avisar que não vou", () => ({
    resumo: "Falta", dados: { torneio: qual.value, texto: motivo.value.trim() },
    depois: () => { const t = l.find(x => idTorneio(x) === qual.value); for (const m of ["inscricao", "checkin"]) try { localStorage.removeItem(marcaPresenca(t, m)); } catch { /* nada guardado */ } mostrarTorneios(); mostrarChaveamento(); }
  }), "Obrigado por avisar. Se mudar de ideia, fale no grupo.");
}
function formDados() {
  const nick = entradaForm("av-nick", { autocapitalize: "none", autocomplete: "off", spellcheck: "false", maxlength: 30, required: false }), foto = criar("input", { type: "checkbox", id: "av-foto" });
  return formAviso(`Hoje seu usuário é @${EU.membro.usuario}. Preencha só o que mudou.`, [campoForm("av-nick", "Novo usuário no Chess.com", nick), criar("label", { classe: "marcar-form", for: "av-foto" }, foto, criar("span", { texto: "Usar no site a foto que está hoje no meu Chess.com" }))], "Enviar pedido", async () => {
    const novo = nick.value.trim().replace(/^@/, ""); if (!novo && !foto.checked) recusar("Escreva o novo usuário ou marque a foto.");
    if (novo && simplificar(novo) === simplificar(EU.membro.usuario)) recusar("Esse já é o seu usuário.");
    const x = await dadosDoChesscom(novo || EU.membro.usuario); if (x.existe === false) recusar(`Não existe conta “${novo || EU.membro.usuario}” no Chess.com.`);
    if (foto.checked && x.existe && !x.avatar) recusar("Essa conta não tem foto no Chess.com.");
    return { resumo: "Dados", dados: { novo: novo ? x.usuario : "", foto: foto.checked } };
  }, "A organização vai conferir e atualizar o seu perfil.");
}
function formDestaque() {
  const l = minhasPartidas().filter(x => x.pgn); if (!l.length) return criar("p", { classe: "vazio", texto: "Nenhuma partida sua tem os lances salvos ainda." });
  const qual = listaForm("av-partida", l.map((x, i) => [i, `${nomeDaPartida(x)}: contra ${x.outro}`])), porque = criar("input", { type: "text", id: "av-porque", maxlength: 160 });
  return formAviso("A partida escolhida pode aparecer no Início do site.", [campoForm("av-partida", "Partida", qual), campoForm("av-porque", "Por que ela merece (opcional)", porque)], "Sugerir partida", () => { const x = l[Number(qual.value)]; return { resumo: "Sugestão de destaque", dados: { torneio: idTorneio(x.t), jogo: x.j.n, partida: x.i + 1, texto: porque.value.trim() } }; }, "A organização vai ver a sua sugestão.");
}

// Fechar a janela por qualquer caminho devolve o tabuleiro ao Início.
document.getElementById("area-membro").addEventListener("close", devolverTabuleiro);
