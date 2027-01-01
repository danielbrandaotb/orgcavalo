/* ============================================================
   js/entrar.js  —  ENTRAR COM ID-OC
   Atualizado em 01/01/2027 às 14:17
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
  b.classList.toggle("dentro", Boolean(EU.membro)); aplicarTabuleiro();
  mostrarInscricao(); mostrarTorneios(); mostrarChaveamento(); mostrarMural();
  if (!TREINO.ex) mostrarTreino();
  document.documentElement.classList.toggle("membro-dentro", Boolean(EU.membro));
}

function abrirArea(depois) {
  const j = document.getElementById("area-membro"); devolverTabuleiro();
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

// "danielbrandaotb.github.io/orgcavalo   @organizacaocavalo"
const instagramDoClube = () => { const m = /instagram\.com\/([\w.]+)/.exec(CONFIG.links.instagram || ""); return m ? "@" + m[1] : ""; };
function rodapeDoClube() {
  const [dono, projeto] = CONFIG.repositorio.split("/");
  return [`${dono}.github.io/${projeto}`, instagramDoClube()].filter(Boolean).join("   ");
}
