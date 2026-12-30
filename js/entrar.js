/* ============================================================
   js/entrar.js  —  ENTRAR COM ID-OC E ÁREA DO MEMBRO
   Atualizado em 30/12/2026 às 12:30
   O ID completo (OC-001-8419) é a chave de acesso. Ele fica guardado
   só neste aparelho e é conferido de novo a cada visita: se o PIN
   mudar, a pessoa sai sozinha.
   Isto é uma comodidade, não uma proteção forte: nada secreto pode
   depender dela.
   ============================================================ */

const EU = { membro: null, codigo: "" };
const GUARDADO = "orgcavalo-id";

// Confere o ID. Devolve { membro, codigo } ou { erro }.
async function conferirId(texto) {
  const lido = lerIdOc(texto);
  if (!lido) return { erro: "O ID completo tem este formato: OC-001-8419." };
  const m = acharPeloId(lido.id);
  if (m && !m.pin_hash) return { erro: "O seu ID ainda está sendo liberado. Fale com a organização." };
  if (!m || await hashDoCodigo(lido.codigo) !== m.pin_hash) return { erro: "ID não encontrado. Confira os números ou peça o seu à organização." };
  if (!estaAtivo(m)) return { erro: "Este cadastro está inativo. Fale com a organização." };
  return { membro: m, codigo: lido.codigo };
}
async function lembrarDeMim() {
  let texto = ""; try { texto = localStorage.getItem(GUARDADO) || ""; } catch { /* sem armazenamento */ }
  if (texto) { const r = await conferirId(texto).catch(() => ({})); if (r.membro) Object.assign(EU, r); else sair(false); }
  depoisDeEntrar();
}
function sair(redesenhar = true) {
  EU.membro = null; EU.codigo = "";
  try { localStorage.removeItem(GUARDADO); } catch { /* nada guardado */ }
  if (redesenhar) { document.getElementById("area-membro").close(); depoisDeEntrar(); }
}
// Tudo que muda quando alguém entra ou sai.
function depoisDeEntrar() {
  const b = document.getElementById("botao-entrar");
  b.replaceChildren(...(EU.membro ? [fotoMembro(EU.membro, "minima"), criar("span", { texto: EU.membro.nome.split(" ")[0] })] : [criar("span", {}, "Entrar", criar("span", { classe: "so-largo", texto: " com ID-OC" }))]));
  b.setAttribute("aria-label", EU.membro ? `Área de ${EU.membro.nome}` : "Entrar com ID-OC");
  b.classList.toggle("dentro", Boolean(EU.membro));
  mostrarInscricao(); mostrarTorneios(); mostrarChaveamento();
}

function abrirArea(depois) {
  const j = document.getElementById("area-membro");
  j.replaceChildren(criar("button", { type: "button", classe: "fechar", "aria-label": "Fechar", aoClicar: () => j.close() }, "×"), ...(EU.membro ? areaDoMembro(j) : telaDeEntrar(j, depois)).filter(Boolean));
  if (!j.open) j.showModal();
}

function telaDeEntrar(j, depois) {
  const id = criar("input", { type: "text", id: "id-oc", name: "id-oc", autocomplete: "off", autocapitalize: "characters", spellcheck: "false", placeholder: "OC-000-0000", maxlength: 20, "aria-describedby": "id-oc-erro" }), erro = criar("p", { id: "id-oc-erro", classe: "erro-campo", role: "alert" });
  const f = criar("form", { classe: "formulario" }, criar("label", { for: "id-oc", texto: "ID-OC completo" }), id, erro, criar("button", { classe: "botao" }, "Entrar"));
  f.addEventListener("submit", async e => {
    e.preventDefault(); erro.textContent = "";
    const r = await conferirId(id.value).catch(() => ({ erro: "Este navegador não conseguiu conferir o ID. Tente em outro." }));
    if (r.erro) { erro.textContent = r.erro; id.focus(); return; }
    Object.assign(EU, r); try { localStorage.setItem(GUARDADO, r.codigo); } catch { /* vale só até fechar a página */ }
    depoisDeEntrar();
    if (typeof depois === "function") { j.close(); depois(); } else abrirArea();
  });
  return [criar("h2", { id: "area-titulo", texto: "Entrar com ID-OC" }), criar("p", { classe: "apoio", texto: "É o código que a organização mandou para você. Não precisa de senha." }), f,
    criar("p", { classe: "apoio" }, "Ainda não é membro? ", criar("a", { classe: "seguir", href: "#inscricao", aoClicar: () => j.close() }, "Peça a sua entrada"))];
}

// ---------- Área do membro: card digital ----------
function areaDoMembro(j) {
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
  return [criar("h2", { id: "area-titulo", texto: `Olá, ${m.nome.split(" ")[0]}` }), lugar, recado,
    criar("div", { classe: "opcoes-card" }, escolha("Tipo de card", [[true, "Completo"], [false, "Para divulgar"]], "completo"), escolha("Fundo", [["escuro", "Escuro"], ["claro", "Claro"]], "tema")),
    criar("div", { classe: "acoes" }, criar("button", { type: "button", classe: "botao", aoClicar: baixar }, "Baixar card"), pode && criar("button", { type: "button", classe: "botao contorno", aoClicar: async () => { try { await navigator.share({ files: [await arquivo()] }); } catch { /* a pessoa desistiu */ } } }, "Compartilhar"),
      criar("button", { type: "button", classe: "botao contorno", aoClicar: () => { j.close(); abrirPerfil(m); } }, "Meu perfil"), criar("button", { type: "button", classe: "seguir", aoClicar: () => sair() }, "Sair"))];
}
// "danielbrandaotb.github.io/orgcavalo   @organizacaocavalo"
const instagramDoClube = () => { const m = /instagram\.com\/([\w.]+)/.exec(CONFIG.links.instagram || ""); return m ? "@" + m[1] : ""; };
function rodapeDoClube() {
  const [dono, projeto] = CONFIG.repositorio.split("/");
  return [`${dono}.github.io/${projeto}`, instagramDoClube()].filter(Boolean).join("   ");
}
