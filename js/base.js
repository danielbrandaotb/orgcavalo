/* ============================================================
   js/base.js  —  FERRAMENTAS USADAS POR TODOS OS OUTROS ARQUIVOS
   ------------------------------------------------------------
   Versão 2.0 — 22/12/2026 às 20:52
   O QUE FAZ: cria elementos, lê datas, monta fotos e descobre
              se um torneio já aconteceu.
   No dia a dia você NÃO precisa mexer aqui.
   ============================================================ */

// ---------- 1. Proteção contra erro nos arquivos de dados ----------
// Se um arquivo de dados tiver erro de digitação, a lista fica vazia
// e o resto do site continua funcionando.
const LISTA_TORNEIOS = typeof TORNEIOS !== "undefined" ? TORNEIOS : [];
const LISTA_MEMBROS  = typeof MEMBROS  !== "undefined" ? MEMBROS  : [];
const LISTA_FORMATOS = typeof FORMATOS !== "undefined" ? FORMATOS : [];
const LISTA_REGRAS   = typeof REGRAS   !== "undefined" ? REGRAS   : [];

// ---------- 2. Criar elementos da página ----------
// Exemplo: criar("p", { classe: "nota", texto: "Olá" })
// "texto" entra sempre como texto puro: nenhum código escondido na
// planilha consegue ser executado no site.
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
  if (agora < fimDoTorneio(t).getTime()) return "aovivo";
  return "finalizado";
}

// ---------- 6. Imagens ----------
// Aceita nome de arquivo ("tiago-mota.webp") ou link completo (https://...).
function caminhoImagem(pasta, valor) {
  if (!valor) return "";
  return /^https:\/\//i.test(valor) ? valor : `img/${pasta}/${encodeURIComponent(valor)}`;
}

// Foto redonda. Se a imagem não existir, mostra as iniciais do nome.
function fotoMembro(membro, classeExtra = "") {
  const nome = membro.nome || "";
  const iniciais = nome.split(/\s+/).filter(Boolean).map(p => p[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join("").toUpperCase();
  const caixa = criar("span", { classe: `foto cargo-${simplificar(membro.cargo) || "membro"} ${classeExtra}`, "aria-hidden": "true" },
    criar("span", { classe: "iniciais", texto: iniciais }));
  const endereco = caminhoImagem("membros", membro.foto);
  if (endereco) {
    const img = criar("img", { src: endereco, alt: "", loading: "lazy" });
    img.addEventListener("error", () => img.remove());
    caixa.append(img);
  }
  return caixa;
}

function acharMembro(nome) {
  return LISTA_MEMBROS.find(m => simplificar(m.nome) === simplificar(nome));
}
