/* ============================================================
   dados/formatos.js  —  FORMATOS DE TORNEIO E REGRAS
   ------------------------------------------------------------
   Última alteração: 22/12/2026 às 20:52
   QUANDO MEXER: criou um formato novo ou mudou o regulamento.
   A "sigla" daqui é a mesma usada em dados/torneios.js.
   ============================================================ */

const FORMATOS = [
  {
    sigla: "OCDE",
    nome: "Double Elimination",
    descricao: "Formato próprio da O.C. voltado para número ímpar de participantes (5 ou 7 jogadores), dividido em Abertura, Repescagem, Sobrevivência, Semifinais, 3º lugar e Final.",
    estruturas: [
      {
        titulo: "Estrutura 5 jogadores (8 jogos)",
        jogos: [
          "J1 (Abertura I): P2 × P5",
          "J2 (Abertura II): P3 × P4",
          "J3 (Repescagem): DJ1 × DJ2",
          "J4 (Sobrevivência): P1 × VJ1",
          "J5 (Semifinal I): VJ2 × VJ4",
          "J6 (Semifinal II): VJ3 × DJ4",
          "J7 (3º lugar): DJ5 × DJ6",
          "J8 (Final): VJ5 × VJ6"
        ]
      },
      {
        titulo: "Estrutura 7 jogadores (12 jogos)",
        jogos: [
          "J1 (Abertura I): P4 × P5",
          "J2 (Abertura II): P2 × P7",
          "J3 (Abertura III): P3 × P6",
          "J4 (Semifinal I): P1 × VJ1",
          "J5 (Semifinal II): VJ2 × VJ3",
          "J6 (Repescagem): DJ2 × DJ3",
          "J7 (Sobrevivência I): DJ1 × VJ6",
          "J8 (Sobrevivência II): DJ4 × DJ5",
          "J9 (Final Superior): VJ4 × VJ5",
          "J10 (Sobrevivência III): VJ7 × VJ8",
          "J11 (Final Lower / 3º lugar): DJ9 × VJ10",
          "J12 (Grande Final): VJ9 × VJ11"
        ]
      }
    ],
    legenda: "VJ = Vencedor · DJ = Derrotado · P1 = Bye na abertura"
  },
  {
    sigla: "OCK",
    nome: "Knockout",
    descricao: "Eliminação direta com número par de participantes, estruturado em semifinais, disputa de 3º lugar e final (confrontos em ida e volta opcionais)."
  },
  {
    sigla: "OCS",
    nome: "Swiss",
    descricao: "Várias rodadas sem eliminação direta, emparceirando jogadores de pontuação semelhante sem repetir confrontos (com ou sem Bye). Classificação por pontos e desempates."
  },
  {
    sigla: "OCSK",
    nome: "Swiss-Knockout",
    descricao: "Duas fases: classificatória no sistema Swiss seguida de mata-mata (ex.: Top 4 avançam para semifinais 1º × 4º e 2º × 3º, 3º lugar e final, com ida e volta opcional)."
  },
  {
    sigla: "OCA",
    nome: "Arena",
    descricao: "Disputa contínua por tempo determinado, sem número fixo de rodadas. Vence quem acumular mais pontos ao fim do período conforme as regras e bônus definidos."
  },
  {
    sigla: "OCRR",
    nome: "Round Robin",
    descricao: "Sistema de pontos corridos em que todos os participantes se enfrentam entre si (turno único ou ida e volta). Vence quem somar mais pontos ao final de todas as rodadas."
  }
];

// Regras mostradas nas páginas Ranking e Torneios.
const REGRAS = [
  { titulo: "Pontuação",     texto: "Vitória = 1 pt · Empate = 0,5 pt · Derrota = 0 pt." },
  { titulo: "Classificação", texto: "1º Pontos → 2º Títulos (🥇 > 🥈 > 🥉) → 3º Menos derrotas." },
  { titulo: "Aproveitamento", texto: "Pontos conquistados ÷ jogos disputados." },
  { titulo: "Fair Play",     texto: "Proibido qualquer auxílio externo ou engine durante as partidas oficiais." }
];
