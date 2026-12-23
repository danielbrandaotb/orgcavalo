/* ============================================================
   dados/config.js  —  AJUSTES GERAIS DO SITE
   Última alteração: 23/12/2026 às 09:32
   ============================================================ */

const CONFIG = {
  // Data mostrada no rodapé.
  atualizadoEm: "23/12/2026",

  // Usuário e nome do repositório no GitHub.
  repositorio: "danielbrandaotb/orgcavalo",

  // Endereço da planilha do ranking, publicada em formato CSV.
  planilhaCsv: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRqg1sjDxSQIlgs79Ee41O_mejwH_D7E_XG1CNBvHHxPm2n9jAXvaVRw0syeJKB7B1vjb0ILPg75rFB/pub?gid=9294416&single=true&output=csv",

  // Botões do site. Vazio esconde o botão.
  links: {
    inscricao: "https://docs.google.com/forms/d/e/1FAIpQLSfs8mmQw71sEI_zB4R9QRJOI49qrrpepiSa3SmAZWoIm206Jw/viewform?usp=header",
    whatsapp: "https://chat.whatsapp.com/IESfMXonDgUJOByGdr8qGh",
    discord: "https://discord.com/invite/PKr8jJ3RdE",
    chesscom: "https://www.chess.com/club/organizacao-cavalo"
  },

  // Tema de quem abre o site pela primeira vez: "escuro" ou "claro".
  temaPadrao: "escuro",

  // Cor de destaque (botões, relógio e casas do tabuleiro).
  corDestaque: "#f2c230",

  // Hierarquia do clube. A cor pinta o aro da foto e o nome do cargo.
  cargos: [
    { nome: "Founder", pedra: "Rubi", cor: "#e0115f" },
    { nome: "Super Admin", pedra: "Diamante", cor: "#6fd6ff" },
    { nome: "Admin", pedra: "Ouro", cor: "#f5b301" },
    { nome: "Membro", pedra: "Prata", cor: "#9a9a9a" }
  ],

  // Recado no topo do site. Some sozinho depois da data.
  aviso: {
    texto: "",
    link: "",
    ate: ""
  },

  // Partes do Início que podem ser ligadas (true) ou desligadas (false).
  secoes: {
    desafio: true,
    numeros: true,
    partida: true,
    lideres: true
  },

  // Torneio sem horário de fim dura estas horas.
  duracaoPadraoHoras: 3,

  // Busca o rating no Chess.com ao abrir um perfil.
  usarChesscom: true
};
