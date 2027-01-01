/* ============================================================
   js/inscricao.js  —  ENTRADA NO CLUBE E INSCRIÇÃO EM TORNEIOS
   Atualizado em 01/01/2027 às 15:20
   Os formulários são do próprio site. O que a pessoa escreve vai para
   uma tabela no Baserow, pelo endereço público que está em
   dados/config.js ("formulario"). Com esse endereço só dá para enviar:
   ninguém consegue ler as respostas pelo site.
   ============================================================ */

const FORMULARIO_API = "https://api.baserow.io/api/database/views/form/";
const temFormulario = () => /^https:\/\//.test(CONFIG.formulario || "");
const enderecoDoFormulario = url => FORMULARIO_API + encodeURIComponent((url || "").split(/[?#]/)[0].replace(/\/+$/, "").split("/").pop()) + "/submit/";

// Pergunta à tabela quais são os campos e preenche: o texto curto recebe um
// resumo e o texto longo recebe a resposta inteira.
async function enviarFormulario(resumo, dados) {
  const url = enderecoDoFormulario(CONFIG.formulario), limite = () => AbortSignal.timeout(15000);
  const r = await fetch(url, { signal: limite() }); if (!r.ok) throw new Error("formulário fora do ar");
  const campos = (await r.json()).fields.map(f => f.field), corpo = {}, longo = campos.find(f => f.type === "long_text"), curto = campos.find(f => f.type === "text");
  if (!longo) throw new Error("formulário sem o campo de texto longo");
  if (curto) corpo[`field_${curto.id}`] = resumo.slice(0, 200);
  campos.filter(f => f.type === "boolean").forEach(f => { corpo[`field_${f.id}`] = true; });
  corpo[`field_${longo.id}`] = JSON.stringify({ orgcavalo: 1, em: escreverData(new Date()), ...dados });
  const e = await fetch(url, { method: "POST", signal: limite(), headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  if (!e.ok) throw new Error("envio recusado");
}
const FALHOU = "Não consegui enviar agora. Confira a internet e tente de novo em instantes.";

// ---------- 1. Pedido de entrada no clube ----------
const campoForm = (id, rotulo, entrada, ajuda) => criar("div", { classe: "campo-form" }, criar("label", { for: id, texto: rotulo }), entrada, ajuda && criar("small", { id: id + "-ajuda", texto: ajuda }));
const entradaForm = (id, mais = {}) => criar("input", { type: "text", id, name: id, maxlength: 80, required: true, ...mais });
const NIVEIS = ["Estou começando agora", "Iniciante", "Intermediário", "Avançado"];

function mostrarInscricao() {
  const lugar = document.getElementById("formulario-entrada");
  if (EU.membro) { lugar.replaceChildren(criar("p", { classe: "vazio", texto: `Você já é membro, ${EU.membro.nome.split(" ")[0]}. Sua matrícula é ${EU.membro.id_publico}.` })); return; }
  if (!temFormulario()) { lugar.replaceChildren(criar("p", { classe: "vazio" }, "O formulário abre em breve. Por enquanto, peça a sua entrada pelo ", linkExterno(CONFIG.links.whatsapp, "seguir", "grupo do WhatsApp") || "grupo do clube", ".")); return; }
  if (lugar.querySelector("form")) return;

  const nome = entradaForm("ins-nome", { autocomplete: "name" }), nick = entradaForm("ins-nick", { autocapitalize: "none", autocomplete: "off", spellcheck: "false", maxlength: 30 }), zap = entradaForm("ins-zap", { type: "tel", autocomplete: "tel", maxlength: 25 }), discord = entradaForm("ins-discord", { required: false, autocomplete: "off", maxlength: 40 });
  const nivel = criar("select", { id: "ins-nivel", name: "ins-nivel", required: true }, criar("option", { value: "", texto: "Escolha" }), NIVEIS.map(n => criar("option", { texto: n }))), limpo = criar("input", { type: "checkbox", id: "ins-limpo", required: true });
  // Armadilha para robôs: gente de verdade não vê este campo.
  const armadilha = criar("input", { type: "text", name: "website", tabindex: "-1", autocomplete: "off" });
  const conta = criar("div", { classe: "conta-chesscom", "aria-live": "polite" }), recado = criar("p", { classe: "erro-campo", role: "alert" }), enviar = criar("button", { classe: "botao" }, "Enviar pedido");

  let achada = null, espera, vez = 0;
  const semArroba = v => v.trim().replace(/^.*chess\.com\/member\//i, "").replace(/^@/, "").replace(/[/?#].*$/, "");
  const procurar = async () => {
    const u = semArroba(nick.value), minha = ++vez; achada = null; nick.setCustomValidity("");
    if (u.length < 3) { conta.replaceChildren(); return; }
    conta.replaceChildren(criar("p", { classe: "apoio", texto: "Procurando no Chess.com…" }));
    const x = await dadosDoChesscom(u); if (minha !== vez) return;
    achada = { ...x, buscado: u };
    if (x.existe === false) { nick.setCustomValidity("Essa conta não existe no Chess.com."); conta.replaceChildren(criar("p", { classe: "erro-campo", texto: `Não existe conta “${u}” no Chess.com. Confira a grafia.` })); return; }
    if (x.fechada) { nick.setCustomValidity("Essa conta está fechada no Chess.com."); conta.replaceChildren(criar("p", { classe: "erro-campo", texto: `A conta “${x.usuario}” está fechada no Chess.com.` })); return; }
    if (x.existe === null) { conta.replaceChildren(criar("p", { classe: "apoio", texto: "O Chess.com não respondeu. Pode enviar assim mesmo: a organização confere." })); return; }
    const membro = LISTA_MEMBROS.find(m => simplificar(m.usuario) === simplificar(x.usuario));
    conta.replaceChildren(cartaoChesscom(x), membro ? criar("p", { classe: "erro-campo", texto: `Esta conta já é de ${membro.nome}. Se é você, use Entrar com ID-OC.` }) : "");
  };
  nick.addEventListener("input", () => { clearTimeout(espera); espera = setTimeout(procurar, 600); });

  const f = criar("form", { classe: "formulario duplo" },
    criar("p", { classe: "nota-aprovacao" }, criar("b", { texto: "A entrada depende da aprovação do Founder. " }), "Enviar este pedido não garante a vaga. A resposta chega pelo WhatsApp."),
    campoForm("ins-nome", "Nome e sobrenome", nome), campoForm("ins-nick", "Usuário no Chess.com", nick, "Sem o @. O site confere se a conta existe."), conta,
    campoForm("ins-zap", "WhatsApp com DDD", zap, "Só a organização vê. É por ele que chega o seu ID-OC."), campoForm("ins-discord", "Discord (opcional)", discord), campoForm("ins-nivel", "Seu nível no xadrez", nivel),
    criar("div", { classe: "armadilha", "aria-hidden": "true" }, criar("label", {}, "Não preencha", armadilha)),
    criar("label", { classe: "marcar-form", for: "ins-limpo" }, limpo, criar("span", { texto: "Vou jogar limpo, sem engine, robô ou ajuda de fora, e respeitar as regras do clube." })),
    criar("small", { classe: "privacidade", texto: "Seus dados servem só para analisar o pedido e falar com você. O telefone e o Discord nunca aparecem no site. O envio passa pelo Baserow, um serviço de tabelas." }),
    recado, criar("div", { classe: "acoes" }, enviar));
  f.addEventListener("submit", async e => {
    e.preventDefault(); recado.textContent = "";
    if (armadilha.value) return;
    if (zap.value.replace(/\D/g, "").length < 10) { recado.textContent = "Confira o WhatsApp: precisa do DDD e do número."; zap.focus(); return; }
    enviar.disabled = true; enviar.textContent = "Enviando…";
    clearTimeout(espera); if (achada?.buscado !== semArroba(nick.value)) await procurar();
    if (!f.reportValidity()) { enviar.disabled = false; enviar.textContent = "Enviar pedido"; return; }
    const usuario = achada?.usuario || semArroba(nick.value);
    try {
      await enviarFormulario(`Entrada: ${nome.value.trim()} (@${usuario})`, { tipo: "entrada", nome: nome.value.trim().replace(/\s+/g, " "), usuario, whatsapp: zap.value.trim(), discord: discord.value.trim(), nivel: nivel.value, ratings: achada?.ratings || {} });
      lugar.replaceChildren(criar("div", { classe: "enviado", role: "status", tabindex: "-1" }, criar("h3", { texto: "Pedido enviado" }), criar("p", { classe: "apoio", texto: `Obrigado, ${nome.value.trim().split(" ")[0]}. O Founder vai analisar, e a resposta chega no seu WhatsApp com o seu ID-OC.` }), linkExterno(CONFIG.links.whatsapp, "botao contorno", "Entrar no grupo")));
      lugar.firstChild.focus();
    } catch (erro) { console.warn("Formulário:", erro.message); recado.textContent = FALHOU; enviar.disabled = false; enviar.textContent = "Enviar pedido"; }
  });
  lugar.replaceChildren(f);
}
function cartaoChesscom(x) {
  const notas = Object.entries(x.ratings).map(([n, v]) => `${n} ${v}`).join(", ");
  const img = x.avatar ? criar("img", { src: x.avatar, alt: "", width: 56, height: 56 }) : criar("span", { classe: "sem-avatar", texto: "♟", "aria-hidden": "true" });
  img.addEventListener("error", () => img.remove());
  return criar("div", { classe: "conta" }, img, criar("div", {}, criar("b", { texto: x.usuario }), criar("span", { texto: notas || "Conta encontrada, ainda sem rating" })));
}

// ---------- 2. Inscrição em um torneio ----------
// Tudo isto é público e vem de dados/torneios.js. "confirmados" e "espera" têm só
// matrículas: o site nunca mostra quem está devendo.
const INSCRICAO_PADRAO = { modo: "online", local: "", convidados: false, vagas: 0, ate: "", ordem: "ranking", pago: false, valor: 0, valorConvidado: 0, pix: "", recebedor: "", cidade: "Parnaíba", devolucao: "", premios: [0, 0, 0], premioTexto: "", confirmados: [], espera: [], ocupadas: 0, em: 0 };
const inscricaoDe = t => ({ ...INSCRICAO_PADRAO, ...t.inscricao });
const aceitaConvidado = t => { const i = inscricaoDe(t); return i.modo === "presencial" && i.convidados; };
const valorDe = (t, convidado) => { const i = inscricaoDe(t); return !i.pago ? 0 : convidado && i.valorConvidado ? i.valorConvidado : i.valor; };
const prazoDe = t => lerData(inscricaoDe(t).ate) || lerData(t.inicio);
const lotado = t => { const i = inscricaoDe(t); return i.vagas > 0 && i.ocupadas >= i.vagas; };
// O código que vai dentro do Pix: T3OC007 é a matrícula OC-007 no 3º torneio.
const codigoDoPagamento = (t, quem) => `T${(/^(\d+)/.exec(t.nome) || [])[1] || ""}${semAcento(quem, 30).replace(/ /g, "").toUpperCase()}`.slice(0, 20);
const pixDoTorneio = (t, quem, convidado) => { const i = inscricaoDe(t); return codigoPix({ chave: i.pix, valor: valorDe(t, convidado), recebedor: i.recebedor, cidade: i.cidade, codigo: codigoDoPagamento(t, quem) }); };

function textoQuando(t) {
  if (!lerData(t.inicio)) return "data a definir";
  const [dia, hora] = t.inicio.split(" ");
  const fim = lerData(t.fim) ? " às " + t.fim.split(" ")[1] : "";
  return hora ? `${dia}, ${fim ? "das " : "às "}${hora}${fim}` : dia;
}

// Inscrição até o prazo. Uma hora antes do início, abre o check-in.
function momentoDoTorneio(t) {
  const inicio = lerData(t.inicio), s = situacaoTorneio(t);
  if (!temFormulario() || !inicio || (t.jogos || []).some(j => (j.resultados || []).length && j.b !== "BYE")) return "";
  const falta = inicio.getTime() - Date.now(), prazo = prazoDe(t).getTime();
  if (s === "embreve" && falta <= 3600000 || s === "aovivo" && falta > -1800000) return "checkin";
  return s !== "embreve" ? "" : Date.now() < prazo && !(t.jogos || []).length ? "inscricao" : "fechada";
}
// O que esta pessoa já fez, guardado só neste aparelho.
const marcaPresenca = (t, momento) => `orgcavalo-${momento}-${idTorneio(t)}`;
const lerMarca = (t, momento) => { try { return localStorage.getItem(marcaPresenca(t, momento)) || ""; } catch { return ""; } };
const porMarca = (t, momento, v) => { try { v ? localStorage.setItem(marcaPresenca(t, momento), v) : localStorage.removeItem(marcaPresenca(t, momento)); } catch { /* o botão volta na próxima visita */ } };
const jaMandou = (t, momento) => Boolean(lerMarca(t, momento));
const minhaFicha = t => { try { return JSON.parse(lerMarca(t, "ficha")) || {}; } catch { return {}; } };
// confirmado, espera, pagar, avisou, inscrito, convidado ou nada.
function minhaSituacao(t) {
  const i = inscricaoDe(t), id = EU.membro?.id_publico, mandou = jaMandou(t, "inscricao"), f = minhaFicha(t);
  if (!id) return mandou && f.convidado ? "convidado" : "";
  if (jaMandou(t, "saida")) return "";
  if (i.confirmados.includes(id) || (t.jogadores || []).some(n => mesmaPessoa(n, EU.membro.nome))) return "confirmado";
  if (i.espera.includes(id)) return "espera";
  if (!mandou || f.id && f.id !== id) return "";
  // Entrou com o torneio cheio: fica na espera até a organização publicar de novo.
  if (f.espera && !(i.em > f.em)) return "espera";
  return !i.pago ? "inscrito" : jaMandou(t, "pago") ? "avisou" : "pagar";
}
const SITUACAO_MINHA = { confirmado: "Presença confirmada ✓", espera: "Na lista de espera", pagar: "Falta o pagamento", avisou: "Pagamento em conferência", inscrito: "Inscrição enviada ✓", convidado: "Pedido enviado ✓" };

const redesenharTorneios = () => { mostrarTorneios(); mostrarChaveamento(); };
// Envia e troca o botão por "Enviando…". Se falhar, avisa ali mesmo.
function botaoEnviar(rotulo, fazer, classe = "botao destaque-botao") {
  return criar("button", { type: "button", classe, aoClicar: async e => { const b = e.currentTarget; b.disabled = true; b.textContent = "Enviando…"; try { await fazer(); if (b.isConnected) b.textContent = "Enviado ✓"; } catch (erro) { console.warn("Formulário:", erro.message); b.disabled = false; b.textContent = rotulo; janelaCurta("Não enviou", FALHOU); } } }, rotulo);
}
function botaoPresenca(t) {
  const momento = momentoDoTorneio(t), s = minhaSituacao(t), quadro = s && criar("span", { classe: "presenca-feita" + (["pagar", "espera"].includes(s) ? " pendente" : ""), texto: SITUACAO_MINHA[s] }); if (!momento) return null;
  const pix = ["pagar", "avisou"].includes(s) && criar("button", { type: "button", classe: s === "pagar" ? "botao destaque-botao" : "botao contorno", aoClicar: () => abrirPix(t) }, s === "pagar" ? "Pagar com Pix" : "Ver o Pix");
  // O Super OC é só para classificados: a lista vem do ranking, sem inscrição.
  if (ehSuper(t) && s !== "confirmado") return (t.jogadores || []).length ? null : criar("a", { classe: "botao contorno", href: "#ranking" }, "Ver a classificação");
  if (momento === "checkin") {
    if (jaMandou(t, "checkin")) return criar("span", { classe: "presenca-feita", texto: "Check-in feito ✓" });
    if (pix) return [quadro, pix];
    if (EU.membro || s === "convidado") return botaoEnviar("Fazer check-in", () => enviarPresenca(t, "checkin"));
    return criar("button", { type: "button", classe: "botao destaque-botao", aoClicar: () => abrirArea(redesenharTorneios) }, "Entrar e fazer check-in");
  }
  const sair = s && s !== "convidado" && !ehSuper(t) && criar("button", { type: "button", classe: "seguir", aoClicar: () => abrirCancelar(t) }, s === "espera" ? "Sair da espera" : "Cancelar inscrição");
  if (s) return [quadro, pix, sair];
  if (momento === "fechada") return criar("span", { classe: "presenca-feita pendente", texto: "Inscrições encerradas" });
  // Membro em torneio grátis: um toque e pronto.
  if (EU.membro && !inscricaoDe(t).pago) return botaoEnviar(lotado(t) ? "Entrar na lista de espera" : "Quero jogar", () => enviarPresenca(t, "inscricao"));
  return criar("button", { type: "button", classe: "botao destaque-botao", aoClicar: () => abrirInscricao(t) }, lotado(t) ? "Entrar na lista de espera" : "Quero jogar");
}
async function enviarPresenca(t, momento, mais = {}) {
  const f = minhaFicha(t), eu = EU.membro, quem = eu ? { nome: eu.nome, usuario: eu.usuario, id_publico: eu.id_publico } : { nome: mais.nome || f.nome, usuario: mais.usuario || f.usuario || "", id_publico: "" };
  const titulo = { inscricao: "Inscrição", checkin: "Check-in", pago: "Pix avisado", cancelar: "Cancelamento" }[momento];
  await enviarFormulario(`${titulo} ${nomeCurto(t)}: ${quem.nome}`, { tipo: "torneio", momento, torneio: idTorneio(t), ...quem, ...(mais.titular && { titular: mais.titular }), ...(mais.whatsapp && { whatsapp: mais.whatsapp }) });
  if (momento === "cancelar") { ["inscricao", "pago", "checkin", "ficha"].forEach(m => porMarca(t, m, "")); porMarca(t, "saida", "1"); }
  else { porMarca(t, momento, "1"); porMarca(t, "saida", ""); if (momento === "inscricao") { porMarca(t, "pago", ""); porMarca(t, "ficha", JSON.stringify({ id: quem.id_publico, nome: quem.nome, usuario: quem.usuario, convidado: !eu, titular: mais.titular || "", espera: lotado(t), em: Date.now() })); } }
  redesenharTorneios();
}

// ---------- Janelas da inscrição ----------
function janelaTorneio(titulo, ...partes) {
  const j = document.getElementById("area-membro"); devolverTabuleiro();
  j.replaceChildren(criar("button", { type: "button", classe: "fechar", "aria-label": "Fechar", aoClicar: () => j.close() }, "×"), criar("h2", { id: "area-titulo", texto: titulo }), ...partes.flat(3).filter(Boolean)); if (!j.open) j.showModal(); j.scrollTop = 0; return j;
}
const fecharJanela = () => document.getElementById("area-membro").close();
const janelaCurta = (titulo, texto) => janelaTorneio(titulo, criar("p", { classe: "apoio", texto }), criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao", aoClicar: fecharJanela }, "Fechar")));
const campoTitular = nome => { const e = entradaForm("ins-titular", { autocomplete: "off" }); e.value = nome; return [e, campoForm("ins-titular", "Nome do titular da conta que vai pagar", e, "Só o nome, nunca o número da conta. Usamos só para conferir o seu Pix, e só a organização vê.")]; };
const regraDevolucao = t => inscricaoDe(t).devolucao && criar("p", { classe: "nota-aprovacao" }, criar("b", { texto: "Devolução: " }), inscricaoDe(t).devolucao);

function abrirInscricao(t) {
  const eu = EU.membro, i = inscricaoDe(t), cheio = lotado(t), onde = `${t.nome}, ${textoQuando(t)}.`;
  if (!eu && !aceitaConvidado(t)) { janelaTorneio("Quero jogar", criar("p", { classe: "apoio", texto: onde }), criar("p", { texto: "Este torneio é para membros do clube. Entrar no clube é grátis." }), criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao", aoClicar: () => abrirArea(() => depoisDoId(t)) }, "Entrar com ID-OC"), criar("a", { classe: "botao contorno", href: "#inscricao", aoClicar: fecharJanela }, "Pedir entrada no clube"))); return; }
  const recado = criar("p", { classe: "erro-campo", role: "alert" }), enviar = criar("button", { classe: "botao" }, cheio ? "Entrar na lista de espera" : !eu ? "Pedir vaga" : "Continuar para o Pix"), [titular, campoT] = campoTitular(eu?.nome || "");
  const nome = entradaForm("ins-con-nome", { autocomplete: "name" }), zap = entradaForm("ins-con-zap", { type: "tel", autocomplete: "tel", maxlength: 25 });
  const f = criar("form", { classe: "formulario" }, !eu && [campoForm("ins-con-nome", "Nome e sobrenome", nome), campoForm("ins-con-zap", "WhatsApp com DDD", zap, "Só a organização vê. É por ele que chega a resposta.")], i.pago && eu && !cheio && campoT, recado, enviar);
  f.addEventListener("submit", async e => {
    e.preventDefault(); recado.textContent = ""; if (!eu && zap.value.replace(/\D/g, "").length < 10) { recado.textContent = "Confira o WhatsApp: precisa do DDD e do número."; zap.focus(); return; }
    const rotulo = enviar.textContent; enviar.disabled = true; enviar.textContent = "Enviando…";
    try {
      await enviarPresenca(t, "inscricao", eu ? { titular: i.pago && !cheio ? titular.value.trim() : "" } : { nome: nome.value.trim().replace(/\s+/g, " "), whatsapp: zap.value.trim() });
      if (!eu) janelaCurta("Pedido enviado", "A organização confirma a sua vaga pelo WhatsApp." + (i.pago ? " O Pix vai junto com a confirmação." : "")); else if (cheio) janelaCurta("Você está na espera", "Se abrir uma vaga, a organização chama você. Não pague nada agora."); else abrirPix(t);
    } catch (erro) { console.warn("Formulário:", erro.message); recado.textContent = FALHOU; enviar.disabled = false; enviar.textContent = rotulo; }
  });
  janelaTorneio(eu ? "Quero jogar" : "Jogar como convidado", criar("p", { classe: "apoio", texto: onde }), cheio && criar("p", { classe: "nota-aprovacao", texto: "As vagas acabaram. Você pode ficar na lista de espera, sem pagar nada." }),
    i.pago && !cheio && criar("p", { classe: "preco-torneio" }, criar("b", { texto: emReais(valorDe(t, !eu)) }), i.ate ? ` até ${i.ate}` : ""), i.pago && regraDevolucao(t),
    !eu && [criar("p", {}, "Já é membro? ", criar("button", { type: "button", classe: "seguir", aoClicar: () => abrirArea(() => depoisDoId(t)) }, "Entre com o ID-OC"), "."), criar("p", { classe: "apoio", texto: "Membros têm prioridade nas vagas. Convidado não entra no ranking do clube." })], f);
}
// Depois de entrar com o ID, volta para a inscrição, se ainda fizer sentido.
const depoisDoId = t => { if (EU.membro && momentoDoTorneio(t) === "inscricao" && !minhaSituacao(t) && inscricaoDe(t).pago) abrirInscricao(t); else redesenharTorneios(); };

function abrirPix(t) {
  const i = inscricaoDe(t), eu = EU.membro; if (!eu || !chavePixServe(i.pix)) { janelaCurta("Pix indisponível", "Fale com a organização no grupo."); return; }
  const texto = pixDoTorneio(t, eu.id_publico), caixa = criar("textarea", { id: "pix-texto", rows: 3, readonly: true, spellcheck: "false", "aria-label": "Pix copia e cola" }), recado = criar("p", { classe: "apoio", role: "status" }), avisou = minhaSituacao(t) === "avisou"; caixa.value = texto;
  const copiar = criar("button", { type: "button", classe: "botao contorno", aoClicar: async () => { caixa.select(); try { await navigator.clipboard.writeText(texto); } catch { document.execCommand("copy"); } recado.textContent = "Copiado. Cole no app do seu banco, em Pix copia e cola."; } }, "Copiar o código");
  janelaTorneio("Pagar com Pix", criar("p", { classe: "apoio", texto: `${nomeCurto(t)}, ${textoQuando(t)}.` }), criar("p", { classe: "preco-torneio" }, criar("b", { texto: emReais(valorDe(t)) }), i.ate ? ` até ${i.ate}` : ""),
    criar("div", { classe: "pix-pagar" }, criar("div", { classe: "pix-qr" }, desenharQr(texto)), criar("div", {}, criar("ol", { classe: "passos-pix" }, criar("li", { texto: "Abra o app do seu banco e escolha Pix." }), criar("li", { texto: "Leia o QR Code ou cole o código." }), criar("li", {}, "Confira se vai para ", criar("b", { texto: i.recebedor }), "."), criar("li", { texto: "Pague e toque em Já paguei." })), caixa, criar("div", { classe: "acoes" }, copiar))), recado,
    criar("p", { classe: "apoio", texto: `Seu código: ${codigoDoPagamento(t, eu.id_publico)}.${minhaFicha(t).titular ? ` Titular informado: ${minhaFicha(t).titular}.` : ""}` }), regraDevolucao(t),
    criar("div", { classe: "acoes" }, botaoEnviar(avisou ? "Avisar de novo" : "Já paguei", async () => { await enviarPresenca(t, "pago", { titular: minhaFicha(t).titular }); janelaCurta("Aviso enviado", "A organização confere no banco. A sua presença aparece como confirmada quando o site for atualizado."); }, "botao destaque-botao"), criar("button", { type: "button", classe: "seguir", aoClicar: fecharJanela }, "Pagar depois")));
}
function abrirCancelar(t) {
  const pagou = ["avisou", "confirmado"].includes(minhaSituacao(t)) && inscricaoDe(t).pago;
  janelaTorneio("Cancelar a inscrição?", criar("p", { texto: `${nomeCurto(t)}, ${textoQuando(t)}. A sua vaga vai para outra pessoa.` }), pagou && (regraDevolucao(t) || criar("p", { classe: "apoio", texto: "Sobre a devolução, fale com a organização." })),
    criar("div", { classe: "acoes" }, botaoEnviar("Cancelar inscrição", async () => { await enviarPresenca(t, "cancelar"); janelaCurta("Inscrição cancelada", "Obrigado por avisar. A organização já foi informada."); }, "botao"), criar("button", { type: "button", classe: "seguir", aoClicar: fecharJanela }, "Continuar inscrito")));
}

// Valor, prazo, vagas, local e prêmio, para o cartão e a página do torneio.
function detalhesDoTorneio(t) {
  if (!t.inscricao) return null; const i = inscricaoDe(t), acabou = situacaoTorneio(t) === "finalizado", l = [], premios = i.premios.map((v, k) => v > 0 && `${k + 1}º ${emReais(v)}`).filter(Boolean);
  if (i.modo === "presencial") l.push(["Local", i.local || "Presencial, endereço a definir"]);
  if (!acabou && ehSuper(t)) l.push(["Quem joga", `Classificados da temporada ${t.temporada || temporadaAtual()}`]); else if (!acabou) { l.push(["Inscrição", i.pago ? emReais(i.valor) + (aceitaConvidado(t) && i.valorConvidado && i.valorConvidado !== i.valor ? `, convidado ${emReais(i.valorConvidado)}` : "") : "Grátis"]); if (i.ate) l.push(["Prazo", i.ate.replace(" ", ", às ")]); if (i.vagas) l.push(["Vagas", `${Math.min(i.ocupadas, i.vagas)} de ${i.vagas} ocupadas${i.espera.length ? `, ${i.espera.length} na espera` : ""}`]); l.push(["Quem joga", aceitaConvidado(t) ? "Membros e convidados" : "Membros do clube"]); }
  if (!acabou) l.push(["Ranking", valeRanking(t) ? "Vale ponto" : "Não vale ponto"]);
  if (premios.length || i.premioTexto) l.push(["Prêmio", [...premios, i.premioTexto].filter(Boolean).join(", ")]); else if (i.pago && !acabou) l.push(["Prêmio", "Sem prêmio em dinheiro"]);
  return l.length ? criar("dl", { classe: "detalhes-torneio" }, l.map(([r, v]) => criar("div", {}, criar("dt", { texto: r }), criar("dd", { texto: v })))) : null;
}

// ---------- 3. Agenda ----------
// Arquivo .ics: abre na agenda do celular ou do computador, sem conta em lugar nenhum.
function baixarAgenda(t) {
  const data = d => d.toISOString().replace(/[-:]|\.\d{3}/g, ""), limpo = s => s.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n"), pagina = location.href.split("#")[0] + (temPagina(t) ? "#torneio-" + idTorneio(t) : "#torneios");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Organizacao Cavalo//Torneios//PT", "BEGIN:VEVENT", `UID:${idTorneio(t)}@orgcavalo`, `DTSTAMP:${data(new Date())}`, `DTSTART:${data(lerData(t.inicio))}`, `DTEND:${data(fimDoTorneio(t))}`, `SUMMARY:${limpo(t.nome)}`, `DESCRIPTION:${limpo("Torneio da Organização Cavalo. " + pagina)}`, "BEGIN:VALARM", "TRIGGER:-PT1H", "ACTION:DISPLAY", "DESCRIPTION:Hora do check-in", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" })), a = criar("a", { href: url, download: idTorneio(t) + ".ics" });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}
const botaoAgenda = t => criar("button", { type: "button", classe: "botao contorno", aoClicar: () => baixarAgenda(t) }, "Pôr na agenda");
