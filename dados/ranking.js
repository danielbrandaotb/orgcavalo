/* ============================================================
   dados/ranking.js  —  TABELA DO RANKING
   Última alteração: 24/12/2026 às 22:10
   ============================================================ */

// celulas: o que o site mostra. envios: resultados de cada torneio. jogadores: ajustes feitos à mão.
const RANKING_TABELA = {
  atualizadoEm: "24/12/2026 às 22:10",
  formatos: ["", "", "", "", "", "", "", "", "", "%"],
  celulas: [
    ["Posição", "Jogador", "Títulos", "Pontos", "Vitórias", "Empates", "Derrotas", "Torneios", "Partidas", "Aproveitamento"],
    ["1º", "Daniel Brandão", "🥇", 4, 3, 2, 0, 1, 5, 0.8],
    ["2º", "Tiago Mota", "🥈", 3, 2, 2, 1, 1, 5, 0.6],
    ["3º", "Paulo Pinheiro", "🥉", 2, 2, 0, 2, 1, 4, 0.5],
    ["4º", "Ivan Pires", "", 1, 1, 0, 2, 1, 3, 0.3333],
    ["5º", "Lenilson Torres", "", 0, 0, 0, 3, 1, 3, 0],
    ["—", "Caio Coutinho", "", 0, 0, 0, 0, 0, 0, 0],
    ["—", "Chender Guimarães", "", 0, 0, 0, 0, 0, 0, 0],
    ["—", "Alex Guarita", "", 0, 0, 0, 0, 0, 0, 0]
  ],
  jogadores: [
    {"nome":"Daniel Brandão","v":0,"e":0,"d":0},
    {"nome":"Tiago Mota","v":0,"e":0,"d":0},
    {"nome":"Paulo Pinheiro","v":0,"e":0,"d":0},
    {"nome":"Ivan Pires","v":0,"e":0,"d":0},
    {"nome":"Lenilson Torres","v":0,"e":0,"d":0},
    {"nome":"Caio Coutinho","v":0,"e":0,"d":0},
    {"nome":"Chender Guimarães","v":0,"e":0,"d":0},
    {"nome":"Alex Guarita","v":0,"e":0,"d":0}
  ],
  envios: {
    "1a-edicao": {"em":"24/12/2026 às 22:10","torneio":"1ª Edição Torneio OC Rapid/10+5 - Double Elimination","podio":["Daniel Brandão","Tiago Mota","Paulo Pinheiro"],"jogadores":[{"nome":"Daniel Brandão","v":3,"e":2,"d":0},{"nome":"Ivan Pires","v":1,"e":0,"d":2},{"nome":"Tiago Mota","v":2,"e":2,"d":1},{"nome":"Paulo Pinheiro","v":2,"e":0,"d":2},{"nome":"Lenilson Torres","v":0,"e":0,"d":3}]}
  }
};
