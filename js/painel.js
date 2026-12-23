/* ============================================================
   js/painel.js  —  FAZ O PAINEL DE EDIÇÃO FUNCIONAR
   ------------------------------------------------------------
   Versão 2.0 — 22/12/2026 às 20:52
   O QUE FAZ: transforma formulários no texto pronto dos arquivos
              dados/torneios.js e dados/membros.js, prepara
              imagens e confere se está tudo certo.
   ============================================================ */

// Cópias para editar sem estragar o original.
const EDICAO = { tela: "torneios", item: 0, torneios: structuredClone(LISTA_TORNEIOS), membros: structuredClone(LISTA_MEMBROS) };
const agoraTexto = () => escreverData(new Date()).replace(" ", " às ");
const porId = id => document.getElementById(id);

// ---------- 1. O que cada ficha pergunta ----------
const FICHAS = {
  torneios: {
    arquivo: "dados/torneios.js", pasta: "torneios", campoImagem: "arte", novo: "Novo torneio",
    resumo: t => `${NOMES_SITUACAO[situacaoTorneio(t)]} · ${t.inicio || "sem data"}`,
    campos: [
      { chave: "nome", rotulo: "Nome do torneio", inteiro: true },
      { chave: "formato", rotulo: "Formato", opcoes: () => LISTA_FORMATOS.map(f => [f.sigla, `${f.sigla} — ${f.nome}`]) },
      { chave: "ritmo", rotulo: "Ritmo", ajuda: "Exemplo: 10+5" },
      { chave: "inicio", rotulo: "Início", tipo: "datetime-local" },
      { chave: "fim", rotulo: "Fim (opcional)", tipo: "datetime-local", ajuda: "Vazio: o site conta 3 horas." },
      { chave: "descricao", rotulo: "Descrição curta", inteiro: true },
      { chave: "link", rotulo: "Link do Copa Fácil", inteiro: true, ajuda: "Começa com https://" },
      { chave: "podio.0", rotulo: "🥇 Campeão", lista: true, ajuda: "Preencha só quando terminar." },
      { chave: "podio.1", rotulo: "🥈 Vice", lista: true },
      { chave: "podio.2", rotulo: "🥉 Terceiro", lista: true }
    ]
  },
  membros: {
    arquivo: "dados/membros.js", pasta: "membros", campoImagem: "foto", novo: "Novo membro",
    resumo: m => `${m.cargo || "Membro"} · desde ${m.desde || "?"}`,
    campos: [
      { chave: "nome", rotulo: "Nome", ajuda: "Igual ao da planilha do ranking." },
      { chave: "usuario", rotulo: "Usuário no Chess.com", ajuda: "Sem o @" },
      { chave: "cargo", rotulo: "Cargo", opcoes: () => [["", "Membro"], ["Admin", "Admin"], ["Super Admin", "Super Admin"], ["Founder", "Founder"]] },
      { chave: "desde", rotulo: "Entrou em", tipo: "date" },
      { chave: "pioneiro", rotulo: "Pioneiro (♞)", tipo: "checkbox" }
    ]
  }
};
const NOMES_SITUACAO = { embreve: "Em breve", aovivo: "Ao vivo", finalizado: "Finalizado", semdata: "Sem data" };

// ---------- 2. Conversão de datas: tela <-> arquivo ----------
const paraTela = (texto, comHora) => {
  const p = /^(\d{2})\/(\d{2})\/(\d{4})(?: (\d{2}:\d{2}))?/.exec(texto || "");
  return p ? `${p[3]}-${p[2]}-${p[1]}${comHora ? "T" + (p[4] || "00:00") : ""}` : "";
};
const paraArquivo = valor => {
  const p = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}:\d{2}))?/.exec(valor || "");
  return p ? `${p[3]}/${p[2]}/${p[1]}${p[4] ? " " + p[4] : ""}` : "";
};

// ---------- 3. Montagem dos arquivos ----------
const cabecalho = (arquivo, titulo, linhas) => `/* ============================================================
   ${arquivo}  —  ${titulo}
   ------------------------------------------------------------
   Última alteração: ${agoraTexto()}
${linhas.map(l => "   " + l).join("\n")}
   ============================================================ */
`;
const escreverItens = (lista, campos) => lista.map(item => "  {\n" + campos.map(c => {
  const valor = c === "podio" ? "[" + [0, 1, 2].map(i => JSON.stringify((item.podio || [])[i] || "")).join(", ") + "]" : JSON.stringify(item[c] ?? "");
  return `    ${(c + ":").padEnd(11)}${valor}`;
}).join(",\n") + "\n  }").join(",\n\n");

function gerarArquivo(tela) {
  if (tela === "torneios") return cabecalho("dados/torneios.js", "LISTA DE TORNEIOS", [
    "PARA UM TORNEIO NOVO: copie um bloco { ... }, cole no topo",
    "e troque os textos. Separe os blocos com vírgula.",
    "DATAS: \"DD/MM/AAAA HH:MM\", horário de Parnaíba.",
    "ARTE: nome do arquivo em img/torneios/ ou link https://",
    "PÓDIO: deixe [\"\", \"\", \"\"] até o torneio terminar. As medalhas",
    "dos membros aparecem sozinhas a partir daqui."
  ]) + "\nconst TORNEIOS = [\n" + escreverItens(EDICAO.torneios, ["nome", "formato", "ritmo", "inicio", "fim", "descricao", "link", "arte", "podio"]) + "\n];\n";
  return cabecalho("dados/membros.js", "LISTA DE MEMBROS", [
    "PARA UM MEMBRO NOVO: copie um bloco { ... } e troque os textos.",
    "NOME: igual ao da planilha, para ligar com o ranking.",
    "CARGO: \"Founder\", \"Super Admin\", \"Admin\" ou \"\" (membro).",
    "FOTO: nome do arquivo em img/membros/ ou link https://",
    "Sem foto, o site usa a do Chess.com no perfil ou as iniciais."
  ]) + "\nconst MEMBROS = [\n" + escreverItens(EDICAO.membros, ["nome", "usuario", "cargo", "desde", "pioneiro", "foto"]) + "\n];\n";
}

// ---------- 4. Verificação antes de publicar ----------
function acharProblemas(tela) {
  const p = [], link = v => !v || /^https:\/\//.test(v);
  EDICAO[tela].forEach(x => {
    const quem = x.nome || "Item sem nome";
    if (!x.nome) p.push(["erro", "Há um item sem nome."]);
    if (tela === "torneios") {
      if (!lerData(x.inicio)) p.push(["erro", `${quem}: preencha a data de início.`]);
      if (x.fim && lerData(x.fim) <= lerData(x.inicio)) p.push(["erro", `${quem}: o fim precisa ser depois do início.`]);
      if (!link(x.link)) p.push(["erro", `${quem}: o link precisa começar com https://`]);
      if (situacaoTorneio(x) === "finalizado" && !(x.podio || [])[0]) p.push(["aviso", `${quem}: já terminou e está sem campeão.`]);
      (x.podio || []).filter(Boolean).forEach(n => {
        if (!EDICAO.membros.some(m => simplificar(m.nome) === simplificar(n))) p.push(["aviso", `${quem}: "${n}" está no pódio, mas não está nos membros.`]);
      });
    } else {
      if (!x.usuario) p.push(["aviso", `${quem}: sem usuário do Chess.com.`]);
      if (EDICAO.membros.filter(m => simplificar(m.nome) === simplificar(x.nome)).length > 1) p.push(["erro", `${quem}: nome repetido na lista.`]);
    }
  });
  return p;
}
const linhaProblema = ([nivel, texto]) => criar("li", { classe: nivel, texto });

function atualizarSaida() {
  const ficha = FICHAS[EDICAO.tela], problemas = acharProblemas(EDICAO.tela);
  porId("saida").value = gerarArquivo(EDICAO.tela);
  porId("problemas").replaceChildren(...problemas.map(linhaProblema));
  porId("copiar").disabled = porId("baixar").disabled = problemas.some(p => p[0] === "erro");
  porId("abrir-github").href = `https://github.com/${CONFIG.repositorio}/edit/main/${ficha.arquivo}`;
  porId("mensagem").textContent = `Atualiza ${EDICAO.tela} - ${escreverData(new Date())}`;
}

// ---------- 5. Lista e ficha ----------
function mostrarLista() {
  const ficha = FICHAS[EDICAO.tela];
  porId("novo").textContent = ficha.novo;
  porId("itens").replaceChildren(...EDICAO[EDICAO.tela].map((x, i) => criar("li", {},
    criar("button", { type: "button", "aria-pressed": String(i === EDICAO.item), aoClicar: () => { EDICAO.item = i; mostrarEdicao(); } },
      x.nome || "(sem nome)", criar("span", { texto: ficha.resumo(x) })))));
}

function lerCampo(item, chave) { const [c, i] = chave.split("."); return i ? (item[c] || [])[i] || "" : item[c]; }
function gravarCampo(item, chave, valor) {
  const [c, i] = chave.split(".");
  if (i) { item[c] = [0, 1, 2].map(n => (item[c] || [])[n] || ""); item[c][i] = valor; } else item[c] = valor;
}

function mostrarFicha() {
  const ficha = FICHAS[EDICAO.tela], item = EDICAO[EDICAO.tela][EDICAO.item];
  porId("ficha-titulo").textContent = item ? item.nome || "Item novo" : "Nada cadastrado ainda";
  if (!item) { porId("ficha").replaceChildren(); return; }
  const campos = ficha.campos.map(c => {
    const id = "campo-" + c.chave.replace(".", "-"), data = c.tipo === "date" || c.tipo === "datetime-local";
    const atual = lerCampo(item, c.chave);
    const entrada = c.opcoes
      ? criar("select", { id }, c.opcoes().map(([v, t]) => criar("option", { value: v, selected: v === atual, texto: t })))
      : criar("input", { id, type: c.tipo || "text", list: c.lista && "nomes-membros", checked: c.tipo === "checkbox" && atual === true });
    if (!c.opcoes && c.tipo !== "checkbox") entrada.value = data ? paraTela(atual, c.tipo !== "date") : atual || "";
    entrada.addEventListener("input", () => {
      gravarCampo(item, c.chave, c.tipo === "checkbox" ? entrada.checked : data ? paraArquivo(entrada.value) : entrada.value.trim());
      EDICAO.mudou = true;
      porId("ficha-titulo").textContent = item.nome || "Item novo";
      mostrarLista(); atualizarSaida();
    });
    return criar("div", { classe: "campo" + (c.inteiro ? " inteiro" : "") }, criar("label", { for: id, texto: c.rotulo }), entrada, c.ajuda && criar("small", { texto: c.ajuda }));
  });
  porId("ficha").replaceChildren(...campos, campoImagem(ficha, item),
    criar("datalist", { id: "nomes-membros" }, EDICAO.membros.map(m => criar("option", { value: m.nome }))),
    criar("div", { classe: "campo inteiro" }, criar("button", { type: "button", classe: "texto-botao excluir", aoClicar: () => {
      if (!confirm(`Tirar "${item.nome}" da lista? O site só muda depois que você publicar.`)) return;
      EDICAO[EDICAO.tela].splice(EDICAO.item, 1); EDICAO.item = 0; EDICAO.mudou = true; mostrarEdicao();
    } }, "Tirar da lista")));
}

// ---------- 6. Imagens: recorta, diminui e dá um nome correto ----------
async function prepararImagem(arquivo, nome, lado) {
  const foto = await createImageBitmap(arquivo);
  const menor = Math.min(foto.width, foto.height), tamanho = Math.min(lado, menor);
  const tela = criar("canvas", { width: tamanho, height: tamanho });
  tela.getContext("2d").drawImage(foto, (foto.width - menor) / 2, (foto.height - menor) / 2, menor, menor, 0, 0, tamanho, tamanho);
  const salvar = tipo => new Promise(ok => tela.toBlob(ok, tipo, 0.88));
  let pronta = await salvar("image/webp");
  if (pronta.type !== "image/webp") pronta = await salvar("image/jpeg");   // iPhone antigo não grava webp
  const base = (nome || "imagem").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[ªº]/g, "a").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  return { pronta, nome: base + (pronta.type === "image/webp" ? ".webp" : ".jpg") };
}

function campoImagem(ficha, item) {
  const previa = criar("div", { classe: "previa" });
  const texto = criar("input", { id: "campo-imagem", type: "text" });
  texto.value = item[ficha.campoImagem] || "";
  const mostrar = (endereco, ...extra) => previa.replaceChildren(...[endereco && criar("img", { src: endereco, alt: "Prévia da imagem" }), ...extra].filter(Boolean));
  const gravar = valor => { item[ficha.campoImagem] = valor; EDICAO.mudou = true; atualizarSaida(); };
  mostrar(caminhoImagem(ficha.pasta, texto.value));
  texto.addEventListener("input", () => { gravar(texto.value.trim()); mostrar(caminhoImagem(ficha.pasta, texto.value.trim())); });
  const escolher = criar("input", { id: "campo-arquivo", type: "file", accept: "image/*" });
  escolher.addEventListener("change", async () => {
    if (!escolher.files[0]) return;
    try {
      const { pronta, nome } = await prepararImagem(escolher.files[0], item.nome, ficha.pasta === "membros" ? 400 : 800);
      const url = URL.createObjectURL(pronta);
      texto.value = nome; gravar(nome);
      mostrar(url,
        criar("p", {}, `${nome} (${Math.ceil(pronta.size / 1024)} KB). Baixe a imagem e envie para a pasta img/${ficha.pasta}/ ANTES de publicar o arquivo.`),
        criar("div", { classe: "acoes" },
          criar("a", { classe: "botao", href: url, download: nome, texto: "1. Baixar imagem" }),
          criar("a", { classe: "botao contorno", target: "_blank", rel: "noopener noreferrer", href: `https://github.com/${CONFIG.repositorio}/upload/main/img/${ficha.pasta}`, texto: "2. Enviar ao GitHub" })));
    } catch { mostrar("", criar("p", { texto: "Não consegui abrir essa imagem. Tente uma JPG ou PNG." })); }
  });
  return criar("div", { classe: "campo inteiro" },
    criar("label", { for: "campo-arquivo", texto: ficha.pasta === "membros" ? "Trocar a foto" : "Trocar a arte" }), escolher, previa,
    criar("label", { for: "campo-imagem", texto: "Nome do arquivo ou link" }), texto,
    criar("small", { texto: "Preenchido sozinho quando você escolhe uma imagem. Links do Postimages também funcionam." }));
}

// ---------- 7. Botões ----------
function mostrarEdicao() { mostrarLista(); mostrarFicha(); atualizarSaida(); }

function criarNovo() {
  if (EDICAO.tela === "torneios") {
    // Aproveita o torneio mais recente e já soma 1 ao número da edição.
    const base = EDICAO.torneios[0] || { nome: "1ª Edição Torneio OC", formato: "OCK", ritmo: "10+5" };
    EDICAO.torneios.unshift({ nome: base.nome.replace(/^(\d+)/, n => Number(n) + (EDICAO.torneios.length ? 1 : 0)), formato: base.formato, ritmo: base.ritmo,
      inicio: "", fim: "", descricao: "", link: "", arte: "", podio: ["", "", ""] });
    EDICAO.item = 0;
  } else {
    EDICAO.membros.push({ nome: "", usuario: "", cargo: "", desde: escreverData(new Date()).split(" ")[0], pioneiro: false, foto: "" });
    EDICAO.item = EDICAO.membros.length - 1;
  }
  EDICAO.mudou = true;
  mostrarEdicao();
  porId("campo-nome").focus();
}

async function copiarTexto(texto, aviso, mensagem) {
  try { await navigator.clipboard.writeText(texto); porId(aviso).textContent = mensagem; }
  catch { porId(aviso).textContent = "O navegador bloqueou a cópia. Abra “Ver o arquivo gerado” e copie de lá."; }
}

function trocarTela(tela) {
  document.querySelectorAll(".escolhas button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tela === tela)));
  porId("tela-edicao").hidden = porId("tela-saida").hidden = tela === "conferencia";
  porId("tela-conferencia").hidden = tela !== "conferencia";
  if (tela === "conferencia") { conferirTudo(); return; }
  EDICAO.tela = tela; EDICAO.item = 0; porId("copiar-aviso").textContent = "";
  mostrarEdicao();
}

// ---------- 8. Conferência geral ----------
const imagemExiste = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(true); i.onerror = () => ok(false); i.src = src; });

function conferirRanking(linhas) {
  const p = [], soma = c => linhas.reduce((t, l) => t + l[c], 0), v = soma("vitorias"), e = soma("empates"), d = soma("derrotas");
  if (v !== d) p.push(["erro", `Planilha: há ${v} vitórias e ${d} derrotas no total. Deveriam ser iguais, porque cada vitória de um é a derrota de outro. Procure um resultado faltando ou uma folga (bye) contada como vitória.`]);
  if (e % 2) p.push(["erro", `Planilha: há ${e} empates no total. O número deveria ser par, porque cada empate conta para dois jogadores.`]);
  linhas.forEach(l => {
    if (l.partidas !== l.vitorias + l.empates + l.derrotas) p.push(["erro", `Planilha: em ${l.jogador}, partidas (${l.partidas}) não bate com vitórias + empates + derrotas.`]);
    if (l.pontos !== l.vitorias + l.empates / 2) p.push(["erro", `Planilha: em ${l.jogador}, os pontos deveriam ser ${l.vitorias + l.empates / 2}.`]);
    if (!acharMembro(l.jogador)) p.push(["aviso", `"${l.jogador}" está na planilha, mas não em Membros. Confira se o nome está igual.`]);
  });
  LISTA_MEMBROS.forEach(m => { if (!linhas.some(l => simplificar(l.jogador) === simplificar(m.nome))) p.push(["aviso", `"${m.nome}" está em Membros, mas não na planilha.`]); });
  return p;
}

async function conferirTudo() {
  const lugar = porId("resultado-conferencia");
  lugar.replaceChildren(criar("li", { texto: "Conferindo…" }));
  const r = await buscarRanking();
  const p = [];
  if (r.origem !== "planilha") p.push(["erro", `Planilha: ${r.erro}. Os números abaixo são da cópia de ${r.quando}.`]);
  p.push(...conferirRanking(r.linhas), ...acharProblemas("torneios"), ...acharProblemas("membros"));
  const imagens = [...LISTA_TORNEIOS.map(t => ["torneios", t.arte, t.nome]), ...LISTA_MEMBROS.map(m => ["membros", m.foto, m.nome])].filter(i => i[1]);
  for (const [pasta, arquivo, nome] of imagens) if (!await imagemExiste(caminhoImagem(pasta, arquivo))) p.push(["erro", `${nome}: a imagem "${arquivo}" não foi encontrada em img/${pasta}/.`]);
  if (!p.length) p.push(["ok", "Planilha, membros, torneios e imagens estão de acordo."]);
  lugar.replaceChildren(...p.map(linhaProblema));

  const botao = porId("copiar-reserva");
  botao.disabled = r.origem !== "planilha";
  porId("reserva-aviso").textContent = r.origem === "planilha" ? "" : "Só dá para gerar a reserva com a planilha no ar.";
  botao.onclick = () => copiarTexto(gerarReserva(r.csv), "reserva-aviso", "Copiado. Agora abra no GitHub, selecione tudo e cole.");
}

function gerarReserva(csv) {
  return cabecalho("dados/ranking-reserva.js", "CÓPIA DE RESERVA DO RANKING", [
    "O site só usa este arquivo se a planilha do Google não abrir.",
    "Não edite à mão: gere outro em painel.html > Conferência."
  ]) + `\nconst RANKING_RESERVA = {\n  geradoEm: ${JSON.stringify(escreverData(new Date()))},\n  csv: ${JSON.stringify(csv.replace(/\r/g, "").trim()).replace(/\\n/g, "\\n\" +\n    \"")}\n};\n`;
}

porId("novo").addEventListener("click", criarNovo);
porId("ficha").addEventListener("submit", e => e.preventDefault());
porId("copiar").addEventListener("click", () => { atualizarSaida(); EDICAO.mudou = false; copiarTexto(porId("saida").value, "copiar-aviso", "Copiado."); });
porId("baixar").addEventListener("click", () => {
  atualizarSaida(); EDICAO.mudou = false;
  const url = URL.createObjectURL(new Blob([porId("saida").value], { type: "text/plain" }));
  criar("a", { href: url, download: FICHAS[EDICAO.tela].arquivo.split("/")[1] }).click();
  porId("copiar-aviso").textContent = "Baixado. No GitHub, use Add file > Upload files dentro da pasta dados.";
});
porId("conferir").addEventListener("click", conferirTudo);
porId("github-reserva").href = `https://github.com/${CONFIG.repositorio}/edit/main/dados/ranking-reserva.js`;
document.querySelectorAll(".escolhas button").forEach(b => b.addEventListener("click", () => trocarTela(b.dataset.tela)));
window.addEventListener("beforeunload", e => { if (EDICAO.mudou) e.preventDefault(); });   // avisa se sair sem copiar

// ---------- 9. Dados mais recentes ----------
// O site publicado pode demorar uns minutos para mostrar uma mudança.
// Para você nunca editar uma versão velha, o painel lê os arquivos
// direto do repositório no GitHub antes de abrir.
async function carregarMaisRecente() {
  if (!location.hostname.endsWith("github.io")) return "Usando os arquivos desta pasta.";
  const ler = async (arquivo, lista) => {
    const r = await fetch(`https://api.github.com/repos/${CONFIG.repositorio}/contents/dados/${arquivo}`, { cache: "no-store", headers: { Accept: "application/vnd.github.raw+json" } });
    if (!r.ok) throw new Error("GitHub respondeu " + r.status);
    return new Function(await r.text() + `; return ${lista};`)();
  };
  try {
    [EDICAO.torneios, EDICAO.membros] = await Promise.all([ler("torneios.js", "TORNEIOS"), ler("membros.js", "MEMBROS")]);
    return `Dados lidos do GitHub em ${escreverData(new Date())}.`;
  } catch {
    return "Não consegui ler o GitHub. Se você publicou algo há menos de 10 minutos, espere e recarregue antes de editar.";
  }
}
carregarMaisRecente().then(aviso => { porId("origem-dados").textContent = aviso; trocarTela("torneios"); });
