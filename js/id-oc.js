/* ============================================================
   js/id-oc.js  —  IDENTIFICAÇÃO OFICIAL (ID-OC)
   Atualizado em 30/12/2026 às 12:30
   O ID completo tem duas partes: OC-001-8419
     OC-001   matrícula pública e vitalícia, pela ordem de entrada
     8419     PIN pessoal de 4 números, que nunca fica no site
   Em dados/membros.js existe só a matrícula e o pin_hash, que é o
   SHA-256 do ID completo. Digitar o ID certo gera o mesmo pin_hash.
   ============================================================ */

const matricula = n => "OC-" + String(n).padStart(3, "0");
const numeroDaMatricula = id => Number((/^OC-(\d{3,})$/.exec(id || "") || [])[1]) || 0;

// Aceita "oc 001 8419", "OC0018419" e parecidos. Devolve null se não for um ID.
function lerIdOc(texto) {
  const m = /^\s*oc[\s\-–—.]*(\d{3,}?)[\s\-–—.]*(\d{4})\s*$/i.exec(String(texto || ""));
  return m && { id: matricula(Number(m[1])), pin: m[2], codigo: `${matricula(Number(m[1]))}-${m[2]}` };
}

async function hashDoCodigo(codigo) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(codigo));
  return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join("");
}

const estaAtivo = m => (m.status || "ativo") === "ativo";
const acharPeloId = (id, lista = LISTA_MEMBROS) => lista.find(m => m.id_publico && numeroDaMatricula(m.id_publico) === numeroDaMatricula(String(id).toUpperCase()));

// Busca por nome, nick ou matrícula, sem ligar para acento nem traço.
function combinaBusca(membro, busca) {
  const b = simplificar(busca);
  return !b || [membro.nome, membro.usuario, membro.id_publico].some(x => simplificar(x).includes(b));
}
