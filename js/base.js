/* ============================================================
   js/base.js  —  FERRAMENTAS USADAS PELOS OUTROS ARQUIVOS
   Atualizado em 30/12/2026 às 12:30
   Cria elementos, lê datas, monta as fotos com o aro do cargo e
   descobre se um torneio já aconteceu.
   ============================================================ */

// ---------- 1. Proteção contra erro nos arquivos de dados ----------
// Se um arquivo de dados tiver erro de digitação, a lista fica vazia
// e o resto do site continua funcionando.
const LISTA_TORNEIOS = typeof TORNEIOS !== "undefined" ? TORNEIOS : [];
const LISTA_MEMBROS  = typeof MEMBROS  !== "undefined" ? MEMBROS  : [];
const LISTA_FORMATOS = typeof FORMATOS !== "undefined" ? FORMATOS : [];
const LISTA_PARTIDAS = typeof PARTIDAS !== "undefined" ? PARTIDAS : [];
const LISTA_REGRAS   = typeof REGRAS   !== "undefined" ? REGRAS   : [];

// ---------- 2. Criar elementos da página ----------
// Exemplo: criar("p", { classe: "nota", texto: "Olá" })
// "texto" entra sempre como texto puro: nenhum código escondido em um
// arquivo de dados consegue ser executado no site.
function criar(tag, opcoes = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [chave, valor] of Object.entries(opcoes)) {
    if (valor === undefined || valor === null || valor === false) continue;
    if (chave === "classe") el.className = valor;
    else if (chave === "texto") el.textContent = valor;
    else if (chave === "aoClicar") el.addEventListener("click", valor);
    else el.setAttribute(chave, valor === true ? "" : valor);
  }
  el.append(...filhos.flat().filter(f => f !== null && f !== undefined && f !== false));
  return el;
}

// Troca todo o conteúdo de um lugar da página.
function preencher(id, ...filhos) {
  const lugar = document.getElementById(id);
  if (lugar) lugar.replaceChildren(...filhos.flat().filter(Boolean));
}

// Link para outro site. Só aceita endereços que começam com https://
function linkExterno(url, classe, ...conteudo) {
  const seguro = /^https:\/\//i.test(url || "") ? url : null;
  if (!seguro) return null;
  return criar("a", { href: seguro, class: classe, target: "_blank", rel: "noopener noreferrer" }, ...conteudo);
}

// ---------- 3. Textos ----------
// "Títulos (%)" vira "titulos": facilita comparar nomes e colunas.
function simplificar(texto) {
  return String(texto || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]/g, "");
}

// ---------- 4. Datas (sempre no horário de Parnaíba, UTC-3) ----------
// Lê "26/12/2026 15:00" ou "26/12/2026". Devolve null se estiver errada.
function lerData(texto) {
  const p = /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?$/.exec(String(texto || "").trim());
  if (!p) return null;
  const [, dia, mes, ano, hora = "00", minuto = "00"] = p;
  const data = new Date(`${ano}-${mes}-${dia}T${hora}:${minuto}:00-03:00`);
  if (isNaN(data)) return null;
  // Recusa datas que não existem, como 31/02.
  return escreverData(data).startsWith(`${dia}/${mes}/${ano}`) ? data : null;
}

// Faz o caminho inverso: de data para "26/12/2026 15:00".
function escreverData(data) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Fortaleza", day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(data).map(x => [x.type, x.value]));
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`;
}

// ---------- 5. Situação do torneio ----------
// O site descobre sozinho: "embreve" → "aovivo" → "finalizado".
function fimDoTorneio(t) {
  const inicio = lerData(t.inicio);
  const horas = typeof CONFIG !== "undefined" ? CONFIG.duracaoPadraoHoras : 3;
  return lerData(t.fim) || (inicio && new Date(inicio.getTime() + horas * 3600000));
}

function situacaoTorneio(t, agora = Date.now()) {
  const inicio = lerData(t.inicio);
  if (!inicio) return "semdata";
  if (agora < inicio.getTime()) return "embreve";
  // Com chaveamento, fica ao vivo até o último resultado (no máximo 24 horas).
  if ((t.jogos || []).length || t.formato === "OCA" && (t.jogadores || []).length) {
    if (resolverTorneio(t).completo) return "finalizado";
    if (!lerData(t.fim)) return agora < inicio.getTime() + 24 * 3600000 ? "aovivo" : "finalizado";
  }
  if (agora < fimDoTorneio(t).getTime()) return "aovivo";
  return "finalizado";
}

// ---------- 6. Imagens ----------
// Aceita nome de arquivo ("tiago-mota.webp") ou link completo (https://...).
function caminhoImagem(pasta, valor) {
  if (!valor) return "";
  return /^https:\/\//i.test(valor) ? valor : `img/${pasta}/${encodeURIComponent(valor)}`;
}

// Cargo do membro, com a pedra e a cor definidas em dados/config.js.
function cargoDe(membro) {
  const lista = (typeof CONFIG !== "undefined" && CONFIG.cargos) || [];
  const achar = nome => lista.find(c => simplificar(c.nome) === simplificar(nome));
  return achar(membro.cargo || "Membro") || achar("Membro") || { nome: "Membro", pedra: "", cor: "#9a9a9a" };
}

// Foto redonda com o aro do cargo. Sem imagem, mostra as iniciais.
function fotoMembro(membro, tamanho = "") {
  const partes = (membro.nome || "").split(/\s+/).filter(Boolean);
  const iniciais = (partes[0]?.[0] || "") + (partes.length > 1 ? partes.at(-1)[0] : "");
  const miolo = criar("span", { classe: "miolo" }, criar("span", { classe: "iniciais", texto: iniciais.toUpperCase() }));
  const endereco = caminhoImagem("membros", membro.foto);
  if (endereco) {
    const img = criar("img", { src: endereco, alt: "", loading: "lazy" });
    img.addEventListener("error", () => img.remove());
    miolo.append(img);
  }
  return criar("span", { classe: "foto " + tamanho, style: `--cor:${cargoDe(membro).cor}`, "aria-hidden": "true" }, miolo);
}

function acharMembro(nome) {
  return LISTA_MEMBROS.find(m => simplificar(m.nome) === simplificar(nome));
}

// ---------- 7. Chess.com ----------
// Dados públicos de uma conta, pela API oficial. existe: true, false ou
// null, quando o Chess.com não respondeu.
async function dadosDoChesscom(usuario) {
  const base = "https://api.chess.com/pub/player/" + encodeURIComponent(usuario.toLowerCase());
  try {
    const r = await fetch(base, { signal: AbortSignal.timeout(10000) });
    if (r.status === 404) return { existe: false, usuario, ratings: {} };
    if (!r.ok) throw new Error("erro " + r.status);
    const p = await r.json(), notas = await fetch(base + "/stats", { signal: AbortSignal.timeout(10000) }).then(x => x.ok ? x.json() : {}).catch(() => ({})), ratings = {};
    for (const [nome, chave] of [["Rapid", "chess_rapid"], ["Blitz", "chess_blitz"], ["Bullet", "chess_bullet"]]) if (notas[chave]?.last?.rating) ratings[nome] = notas[chave].last.rating;
    // O endereço do perfil traz o nome com maiúsculas e minúsculas certas.
    return { existe: true, usuario: /\/member\/([^/?]+)/.exec(p.url || "")?.[1] || p.username || usuario, avatar: /^https:\/\//.test(p.avatar || "") ? p.avatar : "", fechada: /^closed/.test(p.status || ""), ratings };
  } catch { return { existe: null, usuario, ratings: {} }; }
}

// ---------- 8. Dicas ----------
// Todo elemento com data-dica="texto" mostra uma explicação ao passar o
// mouse, ao tocar ou ao chegar nele pelo teclado.
function prepararDicas() {
  const balao = criar("div", { id: "dica", role: "tooltip", hidden: true });
  document.body.append(balao);
  const esconder = () => { balao.hidden = true; };
  const mostrar = alvo => {
    (alvo.closest("dialog") || document.body).append(balao);
    balao.textContent = alvo.dataset.dica;
    balao.hidden = false;
    const a = alvo.getBoundingClientRect(), b = balao.getBoundingClientRect();
    const esquerda = Math.min(Math.max(8, a.left + a.width / 2 - b.width / 2), document.documentElement.clientWidth - b.width - 8);
    balao.style.left = esquerda + "px";
    balao.style.top = (a.top - b.height - 8 > 0 ? a.top - b.height - 8 : a.bottom + 8) + "px";
  };
  const alvoDe = e => e.target.closest?.("[data-dica]");
  for (const evento of ["mouseover", "focusin", "click"]) document.addEventListener(evento, e => { const alvo = alvoDe(e); if (alvo) mostrar(alvo); else esconder(); });
  document.addEventListener("scroll", esconder, true);
  document.addEventListener("keydown", e => { if (e.key === "Escape") esconder(); });
}
