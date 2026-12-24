/* ============================================================
   dados/ranking.js  —  TABELA DO RANKING, COM FÓRMULAS
   Última alteração: 24/12/2026 às 15:34
   ============================================================ */

const RANKING_TABELA = {
  atualizadoEm: "24/12/2026 às 15:33",
  formatos: ["", "", "", "", "", "", "", "", "", "%", ""],
  celulas: [
    ["Posição", "Jogador", "Títulos", "Pontos", "Vitórias", "Empates", "Derrotas", "Torneios", "Partidas", "Aproveitamento", "Critério"],
    ["=SE(I2=0;\"—\";ORDEM(K2;K$2:K$60)&\"º\")", "Daniel Brandão", "=TITULOS(B2)", "=E2+F2*0,5", "=VITORIAS(B2)", "=EMPATES(B2)", "=DERROTAS(B2)", "=TORNEIOS(B2)", "=E2+F2+G2", "=SE(I2=0;0;D2/I2)", "=SE(I2=0;-1;D2*1000000000+MEDALHAS(C2)*100-G2)"],
    ["=SE(I3=0;\"—\";ORDEM(K3;K$2:K$60)&\"º\")", "Tiago Mota", "=TITULOS(B3)", "=E3+F3*0,5", "=VITORIAS(B3)", "=EMPATES(B3)", "=DERROTAS(B3)", "=TORNEIOS(B3)", "=E3+F3+G3", "=SE(I3=0;0;D3/I3)", "=SE(I3=0;-1;D3*1000000000+MEDALHAS(C3)*100-G3)"],
    ["=SE(I4=0;\"—\";ORDEM(K4;K$2:K$60)&\"º\")", "Paulo Pinheiro", "=TITULOS(B4)", "=E4+F4*0,5", "=VITORIAS(B4)", "=EMPATES(B4)", "=DERROTAS(B4)", "=TORNEIOS(B4)", "=E4+F4+G4", "=SE(I4=0;0;D4/I4)", "=SE(I4=0;-1;D4*1000000000+MEDALHAS(C4)*100-G4)"],
    ["=SE(I5=0;\"—\";ORDEM(K5;K$2:K$60)&\"º\")", "Ivan Pires", "=TITULOS(B5)", "=E5+F5*0,5", "=VITORIAS(B5)", "=EMPATES(B5)", "=DERROTAS(B5)", "=TORNEIOS(B5)", "=E5+F5+G5", "=SE(I5=0;0;D5/I5)", "=SE(I5=0;-1;D5*1000000000+MEDALHAS(C5)*100-G5)"],
    ["=SE(I6=0;\"—\";ORDEM(K6;K$2:K$60)&\"º\")", "Lenilson Torres", "=TITULOS(B6)", "=E6+F6*0,5", "=VITORIAS(B6)", "=EMPATES(B6)", "=DERROTAS(B6)", "=TORNEIOS(B6)", "=E6+F6+G6", "=SE(I6=0;0;D6/I6)", "=SE(I6=0;-1;D6*1000000000+MEDALHAS(C6)*100-G6)"],
    ["=SE(I7=0;\"—\";ORDEM(K7;K$2:K$60)&\"º\")", "Caio Coutinho", "=TITULOS(B7)", "=E7+F7*0,5", "=VITORIAS(B7)", "=EMPATES(B7)", "=DERROTAS(B7)", "=TORNEIOS(B7)", "=E7+F7+G7", "=SE(I7=0;0;D7/I7)", "=SE(I7=0;-1;D7*1000000000+MEDALHAS(C7)*100-G7)"],
    ["=SE(I8=0;\"—\";ORDEM(K8;K$2:K$60)&\"º\")", "Chender Guimarães", "=TITULOS(B8)", "=E8+F8*0,5", "=VITORIAS(B8)", "=EMPATES(B8)", "=DERROTAS(B8)", "=TORNEIOS(B8)", "=E8+F8+G8", "=SE(I8=0;0;D8/I8)", "=SE(I8=0;-1;D8*1000000000+MEDALHAS(C8)*100-G8)"],
    ["=SE(I9=0;\"—\";ORDEM(K9;K$2:K$60)&\"º\")", "Alex Guarita", "=TITULOS(B9)", "=E9+F9*0,5", "=VITORIAS(B9)", "=EMPATES(B9)", "=DERROTAS(B9)", "=TORNEIOS(B9)", "=E9+F9+G9", "=SE(I9=0;0;D9/I9)", "=SE(I9=0;-1;D9*1000000000+MEDALHAS(C9)*100-G9)"]
  ]
};
