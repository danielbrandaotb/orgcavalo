/* ============================================================
   js/inscricao.js  —  PEDIDO DE ENTRADA E CHECK-IN
   Atualizado em 30/12/2026 às 14:05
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

// ---------- 2. Inscrição e check-in em um torneio ----------
// Antes do dia a pessoa se inscreve. Uma hora antes do início abre o check-in.
function momentoDoTorneio(t) {
  const inicio = lerData(t.inicio), s = situacaoTorneio(t);
  if (!temFormulario() || !inicio || (t.jogos || []).some(j => (j.resultados || []).length && j.b !== "BYE")) return "";
  const falta = inicio.getTime() - Date.now();
  return s === "embreve" ? (falta <= 3600000 ? "checkin" : "inscricao") : s === "aovivo" && falta > -1800000 ? "checkin" : "";
}
const marcaPresenca = (t, momento) => `orgcavalo-${momento}-${idTorneio(t)}`;
const jaMandou = (t, momento) => { try { return localStorage.getItem(marcaPresenca(t, momento)) === "1"; } catch { return false; } };
function botaoPresenca(t) {
  const momento = momentoDoTorneio(t); if (!momento) return null;
  if (jaMandou(t, momento)) return criar("span", { classe: "presenca-feita", texto: momento === "checkin" ? "Check-in feito ✓" : "Inscrição enviada ✓" });
  return criar("button", { type: "button", classe: "botao destaque-botao", aoClicar: () => abrirPresenca(t, momento) }, momento === "checkin" ? "Fazer check-in" : "Quero jogar");
}
function abrirPresenca(t, momento) {
  devolverTabuleiro();
  const j = document.getElementById("area-membro"), eu = EU.membro, checkin = momento === "checkin";
  const nome = entradaForm("pre-nome", { autocomplete: "name", readonly: Boolean(eu) }), nick = entradaForm("pre-nick", { autocapitalize: "none", autocomplete: "off", readonly: Boolean(eu), maxlength: 30 }), id = eu && entradaForm("pre-id", { readonly: true });
  if (eu) { nome.value = eu.nome; nick.value = eu.usuario; id.value = eu.id_publico; }
  const recado = criar("p", { classe: "erro-campo", role: "alert" }), enviar = criar("button", { classe: "botao" }, checkin ? "Confirmar presença" : "Enviar inscrição");
  const f = criar("form", { classe: "formulario" }, campoForm("pre-nome", "Nome", nome), campoForm("pre-nick", "Usuário no Chess.com", nick), eu && campoForm("pre-id", "Matrícula", id), recado, enviar);
  f.addEventListener("submit", async e => {
    e.preventDefault(); recado.textContent = ""; enviar.disabled = true;
    try {
      await enviarFormulario(`${checkin ? "Check-in" : "Inscrição"} ${nomeCurto(t)}: ${nome.value.trim()}`, { tipo: "torneio", momento, torneio: idTorneio(t), nome: nome.value.trim(), usuario: nick.value.trim().replace(/^@/, ""), id_publico: eu?.id_publico || "" });
      try { localStorage.setItem(marcaPresenca(t, momento), "1"); } catch { /* o botão volta na próxima visita */ }
      mostrarTorneios(); mostrarChaveamento();
      j.replaceChildren(criar("h2", { id: "area-titulo", texto: checkin ? "Presença confirmada" : "Inscrição enviada" }), criar("p", { classe: "apoio", texto: checkin ? "Fique de olho no grupo: o chaveamento sai em instantes." : `${nomeCurto(t)}, ${textoQuando(t)}. Volte aqui uma hora antes para o check-in.` }), criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao", aoClicar: () => j.close() }, "Fechar")));
    } catch (erro) { console.warn("Formulário:", erro.message); recado.textContent = FALHOU; enviar.disabled = false; }
  });
  j.replaceChildren(criar("button", { type: "button", classe: "fechar", "aria-label": "Fechar", aoClicar: () => j.close() }, "×"),
    criar("h2", { id: "area-titulo", texto: checkin ? "Check-in" : "Quero jogar" }), criar("p", { classe: "apoio", texto: `${t.nome}, ${textoQuando(t)}.` }), ...(eu ? [] : [criar("p", {}, criar("button", { type: "button", classe: "seguir", aoClicar: () => abrirArea(() => abrirPresenca(t, momento)) }, "Entrar com ID-OC"), " preenche tudo para você.")]), f);
  if (!j.open) j.showModal();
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
