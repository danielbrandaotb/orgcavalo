/* ============================================================
   js/tabuleiro.js  —  DESAFIO DO CAVALO (página Início)
   ------------------------------------------------------------
   Versão 2.0 — 22/12/2026 às 20:52
   O QUE FAZ: um "passeio do cavalo" em 36 casas. O visitante
              tenta passar por todas sem repetir nenhuma.
   PARA MUDAR: troque LADO (5 ou 6 têm solução a partir do canto).
   ============================================================ */

const LADO = 6;
const TABULEIRO = { cavalo: 0, visitadas: [] };

// O cavalo anda em L: duas casas para um lado e uma para o outro.
function lancesPossiveis(casa) {
  const linha = Math.floor(casa / LADO), coluna = casa % LADO;
  return [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]
    .map(([l, c]) => [linha + l, coluna + c])
    .filter(([l, c]) => l >= 0 && l < LADO && c >= 0 && c < LADO)
    .map(([l, c]) => l * LADO + c)
    .filter(c => !TABULEIRO.visitadas.includes(c));
}

function recomecarTabuleiro() {
  TABULEIRO.cavalo = (LADO - 1) * LADO;   // canto de baixo, à esquerda
  TABULEIRO.visitadas = [TABULEIRO.cavalo];
  mostrarTabuleiro();
}

function moverCavalo(casa) {
  TABULEIRO.cavalo = casa;
  TABULEIRO.visitadas.push(casa);
  mostrarTabuleiro();
  // Mantém o foco no tabuleiro para quem joga pelo teclado.
  (document.querySelector("#tabuleiro .livre") || document.getElementById("tabuleiro-recomecar")).focus({ preventScroll: true });
}

function mostrarTabuleiro() {
  const livres = lancesPossiveis(TABULEIRO.cavalo), total = LADO * LADO, feitas = TABULEIRO.visitadas.length;
  const nomeCasa = i => "abcdefgh"[i % LADO] + (LADO - Math.floor(i / LADO));
  preencher("tabuleiro", Array.from({ length: total }, (_, i) => {
    const escura = (Math.floor(i / LADO) + i % LADO) % 2 === (LADO - 1) % 2 ? "escura" : "";
    const visitada = TABULEIRO.visitadas.includes(i) ? "visitada" : "";
    if (i === TABULEIRO.cavalo) return criar("span", { classe: `casa atual ${escura}` }, criar("img", { src: "img/logo/cavalo-branco.webp", alt: `Cavalo em ${nomeCasa(i)}` }));
    if (livres.includes(i)) return criar("button", { type: "button", classe: `casa livre ${escura}`, "aria-label": `Mover para ${nomeCasa(i)}`, aoClicar: () => moverCavalo(i) });
    return criar("span", { classe: `casa ${escura} ${visitada}` });
  }));
  document.getElementById("tabuleiro-aviso").textContent =
    feitas === total ? "Passeio completo! As 36 casas, sem repetir."
    : livres.length === 0 ? `Sem saída com ${feitas} de ${total} casas.`
    : feitas === 1 ? "Passe o cavalo pelas 36 casas sem repetir."
    : `${feitas} de ${total} casas`;
}
