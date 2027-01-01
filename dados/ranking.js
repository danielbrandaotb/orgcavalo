/* ============================================================
   dados/ranking.js  —  TABELA DO RANKING
   Última alteração: 01/01/2027 às 20:37
   ============================================================ */

// celulas: o que o site mostra. envios: resultados de cada torneio. jogadores: ajustes feitos à mão.
// temporada: a atual. calendario: datas previstas. temporadas: as encerradas, com tabela final e prêmios.
const RANKING_TABELA = {
  atualizadoEm: "01/01/2027 às 20:36",
  temporada: "26-27",
  formatos: ["", "", "", "", "", "", "", "", "", "%"],
  celulas: [
    ["Posição", "Jogador", "Títulos", "Pontos", "Vitórias", "Empates", "Derrotas", "Torneios", "Partidas", "Aproveitamento"],
    ["1º", "Daniel Brandão", "🥇🥈", 7, 6, 2, 1, 2, 9, 0.7778],
    ["2º", "Chender Guimarães", "🥇", 4.5, 4, 1, 1, 1, 6, 0.75],
    ["3º", "Tiago Mota", "🥈", 3, 2, 2, 3, 2, 7, 0.4286],
    ["4º", "Caio Coutinho", "🥉", 2.5, 2, 1, 2, 1, 5, 0.5],
    ["5º", "Paulo Pinheiro", "🥉", 2, 2, 0, 4, 2, 6, 0.3333],
    ["6º", "Ivan Pires", "", 1, 1, 0, 4, 2, 5, 0.2],
    ["7º", "Lenilson Torres", "", 1, 1, 0, 5, 2, 6, 0.1667],
    ["—", "Alex Guarita", "", 0, 0, 0, 0, 0, 0, 0],
    ["—", "João Felipe Rossi", "", 0, 0, 0, 0, 0, 0, 0],
    ["—", "Arthur Brito", "", 0, 0, 0, 0, 0, 0, 0],
    ["—", "Heitor Saraiva", "", 0, 0, 0, 0, 0, 0, 0]
  ],
  jogadores: [
    {"nome":"Daniel Brandão","v":0,"e":0,"d":0},
    {"nome":"Tiago Mota","v":0,"e":0,"d":0},
    {"nome":"Paulo Pinheiro","v":0,"e":0,"d":0},
    {"nome":"Ivan Pires","v":0,"e":0,"d":0},
    {"nome":"Lenilson Torres","v":0,"e":0,"d":0},
    {"nome":"Caio Coutinho","v":0,"e":0,"d":0},
    {"nome":"Chender Guimarães","v":0,"e":0,"d":0},
    {"nome":"Alex Guarita","v":0,"e":0,"d":0},
    {"nome":"João Felipe Rossi","v":0,"e":0,"d":0},
    {"nome":"Arthur Brito","v":0,"e":0,"d":0},
    {"nome":"Heitor Saraiva","v":0,"e":0,"d":0}
  ],
  envios: {
    "1a-edicao": {"em":"24/12/2026 às 22:10","torneio":"1ª Edição Torneio OC Rapid/10+5 - Double Elimination","podio":["Daniel Brandão","Tiago Mota","Paulo Pinheiro"],"jogadores":[{"nome":"Daniel Brandão","v":3,"e":2,"d":0},{"nome":"Ivan Pires","v":1,"e":0,"d":2},{"nome":"Tiago Mota","v":2,"e":2,"d":1},{"nome":"Paulo Pinheiro","v":2,"e":0,"d":2},{"nome":"Lenilson Torres","v":0,"e":0,"d":3}]},
    "2a-edicao": {"em":"26/12/2026 às 16:57","torneio":"2ª Edição Torneio OC Rapid/10+5 - Double Elimination","podio":["Chender Guimarães","Daniel Brandão","Caio Coutinho"],"jogadores":[{"nome":"Chender Guimarães","v":4,"e":1,"d":1},{"nome":"Daniel Brandão","v":3,"e":0,"d":1},{"nome":"Ivan Pires","v":0,"e":0,"d":2},{"nome":"Caio Coutinho","v":2,"e":1,"d":2},{"nome":"Paulo Pinheiro","v":0,"e":0,"d":2},{"nome":"Lenilson Torres","v":1,"e":0,"d":2},{"nome":"Tiago Mota","v":0,"e":0,"d":2}]}
  }
};
