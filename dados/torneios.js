/* ============================================================
   dados/torneios.js  —  LISTA DE TORNEIOS
   ------------------------------------------------------------
   Última alteração: 22/12/2026 às 20:48
   PARA UM TORNEIO NOVO: copie um bloco { ... }, cole no topo
   e troque os textos. Separe os blocos com vírgula.
   DATAS: "DD/MM/AAAA HH:MM", horário de Parnaíba.
   ARTE: nome do arquivo em img/torneios/ ou link https://
   PÓDIO: deixe ["", "", ""] até o torneio terminar. As medalhas
   dos membros aparecem sozinhas a partir daqui.
   ============================================================ */

const TORNEIOS = [
  {
    nome:      "2ª Edição Torneio OC Rapid/10+5 - Knockout",
    formato:   "OCK",
    ritmo:     "10+5",
    inicio:    "26/12/2026 15:00",
    fim:       "",
    descricao: "Eliminação direta, com chaveamento oficial no Copa Fácil.",
    link:      "https://copafacil.com/-p56iu",
    arte:      "2a-edicao-knockout.webp",
    podio:     ["", "", ""]
  },

  {
    nome:      "1ª Edição Torneio OC Rapid/10+5 - Double Elimination",
    formato:   "OCDE",
    ritmo:     "10+5",
    inicio:    "13/09/2026 15:00",
    fim:       "13/09/2026 17:09",
    descricao: "",
    link:      "https://copafacil.com/-a3e2p",
    arte:      "1a-edicao-double-elimination.webp",
    podio:     ["Daniel Brandão", "Tiago Mota", "Paulo Pinheiro"]
  }
];
