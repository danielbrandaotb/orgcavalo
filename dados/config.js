/* ============================================================
   dados/config.js  —  AJUSTES GERAIS DO SITE
   ------------------------------------------------------------
   Última alteração: 22/12/2026 às 20:52
   QUANDO MEXER: mudou um link, a planilha ou a versão do site.
   COMO MEXER:   troque só o que está ENTRE AS ASPAS.
                 Não apague vírgulas nem aspas.
   ============================================================ */

const CONFIG = {

  // Aparece no rodapé. Mude os dois sempre que publicar algo grande.
  versao: "2.0",
  atualizadoEm: "22/12/2026",

  // Usuário e repositório no GitHub (os botões do painel usam isto).
  repositorio: "danielbrandaotb/orgcavalo",

  // Endereço CSV da planilha do ranking.
  // Na planilha: Arquivo > Compartilhar > Publicar na Web > CSV.
  planilhaCsv: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRqg1sjDxSQIlgs79Ee41O_mejwH_D7E_XG1CNBvHHxPm2n9jAXvaVRw0syeJKB7B1vjb0ILPg75rFB/pub?gid=9294416&single=true&output=csv",

  // Botões e plataformas do clube.
  links: {
    inscricao: "https://docs.google.com/forms/d/e/1FAIpQLSfs8mmQw71sEI_zB4R9QRJOI49qrrpepiSa3SmAZWoIm206Jw/viewform?usp=header",
    chesscom:  "https://www.chess.com/club/organizacao-cavalo",
    whatsapp:  "https://chat.whatsapp.com/IESfMXonDgUJOByGdr8qGh",
    discord:   "https://discord.com/invite/PKr8jJ3RdE"
  },

  // Torneio sem horário de fim: o site considera que ele dura estas horas.
  duracaoPadraoHoras: 3,

  // true  = busca rating (e foto, se faltar) no Chess.com ao abrir um perfil.
  // false = não consulta o Chess.com.
  usarChesscom: true
};
