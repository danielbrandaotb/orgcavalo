/* ============================================================
   js/aberturas.js  —  NOME DA ABERTURA E LANCES DE LIVRO
   Atualizado em 01/01/2027 às 14:17
   A lista (dados/aberturas.js) só é baixada quando alguém vê ou joga uma
   partida. Sem ela, tudo funciona igual, só não aparece o nome.
   ============================================================ */

const ABERTURAS = { mapa: null, nomes: [], pedindo: null };
// Uma posição vira um número, para achar rápido. A mesma conta de quem gerou a lista.
function chavePosicao(casas, brancasJogam) {
  let h = 2166136261;
  for (const c of casas.map(x => x || ".").join("") + (brancasJogam ? "w" : "b")) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}
function carregarAberturas() {
  return ABERTURAS.pedindo ||= new Promise(ok => {
    const s = criar("script", { src: "dados/aberturas.js" }); s.addEventListener("error", () => { ABERTURAS.pedindo = null; ok(false); });
    s.addEventListener("load", () => {
      try {
        const { total, nomes, posicoes } = LISTA_ABERTURAS, b = new DataView(Uint8Array.from(atob(posicoes), c => c.charCodeAt(0)).buffer); ABERTURAS.nomes = nomes.split("|");
        ABERTURAS.mapa = new Map(Array.from({ length: total }, (_, i) => [b.getUint32(i * 4, true), b.getUint16(total * 4 + i * 2, true)])); window.dispatchEvent(new Event("aberturas")); ok(true);
      } catch (e) { console.warn("Aberturas:", e.message); ok(false); }
    });
    document.head.append(s);
  });
}
// posicoes: a partida toda. Nas dos torneios, quem joga sai da ordem dos lances.
const vezDasBrancas = (p, i) => p.brancas ?? i % 2 === 0;
const ehDeLivro = (posicoes, k) => Boolean(k && ABERTURAS.mapa?.has(chavePosicao(posicoes[k].casas, vezDasBrancas(posicoes[k], k))));
// O nome da última posição conhecida até o lance k.
function nomeDaAbertura(posicoes, k = posicoes.length - 1) {
  if (!ABERTURAS.mapa) return ""; for (let i = Math.min(k, 40); i > 0; i--) { const n = ABERTURAS.mapa.get(chavePosicao(posicoes[i].casas, vezDasBrancas(posicoes[i], i))); if (n) return ABERTURAS.nomes[n]; } return "";
}
const linhaDaAbertura = nome => nome && criar("p", { classe: "nome-abertura" }, desenharSelo("livro"), nome);
