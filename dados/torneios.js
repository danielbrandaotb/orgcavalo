/* ============================================================
   dados/torneios.js  —  TORNEIOS, DATAS E PÓDIOS
   Última alteração: 26/12/2026 às 16:58
   ============================================================ */

const TORNEIOS = [
  {
    nome: "2ª Edição Torneio OC Rapid/10+5 - Double Elimination",
    id: "2a-edicao",
    formato: "OCDE",
    ritmo: "10+5",
    inicio: "26/12/2026 15:00",
    fim: "26/12/2026 16:57",
    descricao: "Dupla eliminação com 7 jogadores. Quem empata joga a revanche.",
    link: "",
    arte: "2a-edicao-torneio-oc-rapid-10-5-double-elimination.webp",
    podio: ["Chender Guimarães", "Daniel Brandão", "Caio Coutinho"],
    melhorPartida: "",
    rodadas: 0,
    avancam: 4,
    idaEVolta: false,
    encerrado: false,
    jogadores: [
      "Chender Guimarães",
      "Daniel Brandão",
      "Ivan Pires",
      "Caio Coutinho",
      "Paulo Pinheiro",
      "Lenilson Torres",
      "Tiago Mota"
    ],
    ausentes: ["Ivan Pires", "Tiago Mota"],
    jogos: [
      { n: 1, fase: "Abertura I", a: "P4", b: "P5", brancas: "a", resultados: ["1-0"] },
      { n: 2, fase: "Abertura II", a: "P2", b: "P7", brancas: "a", resultados: ["1-0 WO"] },
      { n: 3, fase: "Abertura III", a: "P3", b: "P6", brancas: "a", resultados: ["0-1 WO"] },
      { n: 4, fase: "Semifinal I", a: "P1", b: "VJ1", brancas: "a", resultados: ["1/2", "0-1"] },
      { n: 5, fase: "Semifinal II", a: "VJ2", b: "VJ3", brancas: "", resultados: ["1-0"] },
      { n: 6, fase: "Repescagem", a: "DJ2", b: "DJ3", brancas: "", resultados: ["WO"] },
      { n: 7, fase: "Sobrevivência I", a: "DJ1", b: "VJ6", brancas: "", resultados: [] },
      { n: 8, fase: "Sobrevivência II", a: "DJ4", b: "DJ5", brancas: "", resultados: ["1-0"] },
      { n: 9, fase: "Sobrevivência III", a: "VJ7", b: "VJ8", brancas: "", resultados: ["0-1"] },
      { n: 10, fase: "Final Superior", a: "VJ4", b: "VJ5", brancas: "", resultados: ["0-1"] },
      { n: 11, fase: "Final Inferior / 3º lugar", a: "DJ10", b: "VJ9", brancas: "", resultados: ["0-1"] },
      { n: 12, fase: "Grande Final", a: "VJ10", b: "VJ11", brancas: "", resultados: ["0-1"] }
    ]
  },
  {
    nome: "1ª Edição Torneio OC Rapid/10+5 - Double Elimination",
    id: "1a-edicao",
    formato: "OCDE",
    ritmo: "10+5",
    inicio: "13/09/2026 15:00",
    fim: "13/09/2026 17:09",
    descricao: "",
    link: "",
    arte: "1a-edicao-double-elimination.webp",
    podio: ["Daniel Brandão", "Tiago Mota", "Paulo Pinheiro"],
    melhorPartida: "",
    rodadas: 0,
    avancam: 4,
    idaEVolta: false,
    encerrado: false,
    jogadores: ["Daniel Brandão", "Ivan Pires", "Tiago Mota", "Paulo Pinheiro", "Lenilson Torres"],
    ausentes: [],
    jogos: [
      { n: 1, fase: "Abertura I", a: "P2", b: "P5", brancas: "a", resultados: ["1-0"] },
      { n: 2, fase: "Abertura II", a: "P3", b: "P4", brancas: "a", resultados: ["1-0"] },
      { n: 3, fase: "Repescagem", a: "P1", b: "DJ1", brancas: "a", resultados: ["1-0"] },
      { n: 4, fase: "Sobrevivência", a: "DJ2", b: "DJ3", brancas: "a", resultados: ["1-0"] },
      { n: 5, fase: "Semifinal 1", a: "VJ1", b: "VJ2", brancas: "a", resultados: ["0-1"] },
      { n: 6, fase: "Semifinal 2", a: "VJ3", b: "VJ4", brancas: "a", resultados: ["1-0"] },
      { n: 7, fase: "Disputa pelo 3º lugar", a: "DJ5", b: "DJ6", brancas: "a", resultados: ["0-1"] },
      { n: 8, fase: "Final", a: "VJ6", b: "VJ5", brancas: "a", resultados: ["1/2", "1/2", "1-0"] }
    ]
  }
];
