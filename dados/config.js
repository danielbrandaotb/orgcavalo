/* ============================================================
   dados/config.js  —  AJUSTES GERAIS DO SITE
   Última alteração: 02/01/2027 às 07:53
   ============================================================ */

const CONFIG = {
  // Data mostrada no rodapé.
  atualizadoEm: "02/01/2027",

  // Usuário e nome do repositório no GitHub.
  repositorio: "danielbrandaotb/orgcavalo",

  // Botões do site. Vazio esconde o botão.
  links: {
    whatsapp: "https://chat.whatsapp.com/IESfMXonDgUJOByGdr8qGh",
    discord: "https://discord.com/invite/saJRNn6HRc",
    instagram: "https://www.instagram.com/organizacaocavalo",
    chesscom: "https://www.chess.com/club/organizacao-cavalo"
  },

  // Link público do formulário no Baserow. Só serve para enviar, não para ler.
  formulario: "https://baserow.io/form/M50LfyTzstnwSgkPQoeYmj2SfAgUciRRRpjYghGQJ7A",

  // Progresso da Escola: link do formulário de uma tabela só dela no Baserow.
  escolaFormulario: "https://baserow.io/form/W1jyaZYVTgNJAF43WAt_07e9YlxiYjjJt4fxsr_1iqg",

  // Progresso da Escola: link da lista pública da mesma tabela. O conteúdo sai do site trancado com o ID de cada membro.
  escolaLista: "https://baserow.io/public/grid/2TuLP__PiYoaf-N0jXYL_Sn4WEQZr8ruS5JKhogBO34",

  // O que aparece no card digital, além da identificação.
  card: {
    campanha: false,
    insignias: false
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
