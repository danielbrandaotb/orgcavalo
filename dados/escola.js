/* ============================================================
   dados/escola.js  —  EXERCÍCIOS DAS PARTIDAS DO CLUBE
   Última alteração: 30/12/2026 às 14:46
   ============================================================ */

// semana: desafio mostrado no Início. exercicios: posição, solução e de quem foi o erro.
// ocultos: tirados à mão. lidos: partidas em que o painel já procurou.
const ESCOLA = {
  atualizadoEm: "30/12/2026 às 14:23",
  semana: {"id":"p1c8e6ab","texto":""},
  exercicios: [
    {"id":"2a-edicao-j11-1-30","fen":"r3k2r/pp1qnppp/4pn2/P2pP3/1P6/2P1B3/5PPP/RN1Q1RK1 b kq - 0 1","lances":["f6g8"],"tema":"tatica","nivel":2,"quem":"Caio Coutinho","jogado":"Ne4","origem":"2ª Edição, J11: Chender Guimarães × Caio Coutinho, lance 15"},
    {"id":"2a-edicao-j11-1-31","fen":"r3k2r/pp1qnppp/4p3/P2pP3/1P2n3/2P1B3/5PPP/RN1Q1RK1 w kq - 0 1","lances":["f2f3"],"tema":"tatica","nivel":2,"quem":"Chender Guimarães","jogado":"Bd4","origem":"2ª Edição, J11: Chender Guimarães × Caio Coutinho, lance 16"},
    {"id":"2a-edicao-j11-1-33","fen":"r4rk1/pp1qnppp/4p3/P2pP3/1P1Bn3/2P5/5PPP/RN1Q1RK1 w - - 0 1","lances":["f2f3","e4g5","h2h4","g5h3","g2h3"],"tema":"tatica","nivel":3,"quem":"Chender Guimarães","jogado":"Nd2","origem":"2ª Edição, J11: Chender Guimarães × Caio Coutinho, lance 17"},
    {"id":"2a-edicao-j11-1-56","fen":"r5k1/7p/1p3p2/3p4/1P6/2P2P2/6PP/4R1K1 b - - 0 1","lances":["g8f7"],"tema":"final","nivel":1,"quem":"Caio Coutinho","jogado":"f5","origem":"2ª Edição, J11: Chender Guimarães × Caio Coutinho, lance 28"},
    {"id":"2a-edicao-j11-1-73","fen":"8/5k2/1R6/3p1K2/1P6/5P2/7r/8 w - - 0 1","lances":["b6b7"],"tema":"final","nivel":1,"quem":"Chender Guimarães","jogado":"Ke5","origem":"2ª Edição, J11: Chender Guimarães × Caio Coutinho, lance 37"},
    {"id":"2a-edicao-j11-1-74","fen":"8/5k2/1R6/3pK3/1P6/5P2/7r/8 b - - 0 1","lances":["h2h5"],"tema":"final","nivel":1,"quem":"Caio Coutinho","jogado":"Rh3","origem":"2ª Edição, J11: Chender Guimarães × Caio Coutinho, lance 37"},
    {"id":"2a-edicao-j10-1-13","fen":"r1bqk2r/ppp2ppp/2n5/2bpp3/2B1N3/5N2/PPPP1PPP/R1BQ1RK1 w kq d6 0 1","lances":["e4c5"],"tambem":"f3e5","tema":"peca","nivel":1,"quem":"Caio Coutinho","jogado":"Bxd5","origem":"2ª Edição, J10: Caio Coutinho × Daniel Brandão, lance 7"},
    {"id":"2a-edicao-j10-1-38","fen":"3r2k1/ppp2pp1/7p/4p3/3nP3/2B3P1/PPP2P1P/4R1K1 b - - 0 1","lances":["d4f3","g1f1","f3e1"],"tema":"garfo","nivel":2,"quem":"Daniel Brandão","jogado":"Nxc2","origem":"2ª Edição, J10: Caio Coutinho × Daniel Brandão, lance 19"},
    {"id":"2a-edicao-j10-1-39","fen":"3r2k1/ppp2pp1/7p/4p3/4P3/2B3P1/PPn2P1P/4R1K1 w - - 0 1","lances":["e1c1"],"tema":"final","nivel":1,"quem":"Caio Coutinho","jogado":"Re2","origem":"2ª Edição, J10: Caio Coutinho × Daniel Brandão, lance 20"},
    {"id":"2a-edicao-j9-1-23","fen":"r2q1rk1/1pp4p/p1nppbp1/1N2p3/4P3/3P1N2/PPP1QPPP/R4RK1 w - - 0 1","lances":["b5a3"],"tambem":"b5c3","tema":"tatica","nivel":2,"quem":"Paulo Pinheiro","jogado":"Nxc7","origem":"2ª Edição, J9: Paulo Pinheiro × Chender Guimarães, lance 12"},
    {"id":"2a-edicao-j9-1-33","fen":"r4r2/2q3kp/pp1ppbp1/4p3/2P1P3/3PQN2/n4PPP/1R3RK1 w - - 0 1","lances":["e3d2"],"tema":"tatica","nivel":2,"quem":"Paulo Pinheiro","jogado":"Rxb6","origem":"2ª Edição, J9: Paulo Pinheiro × Chender Guimarães, lance 17"},
    {"id":"2a-edicao-j4-2-25","fen":"rn3rk1/p3p1bp/2p1pnp1/1p2N3/8/5q2/PPPP1PPP/RNB1R1K1 w - - 0 1","lances":["e5f3"],"tema":"peca","nivel":1,"quem":"Caio Coutinho","jogado":"gxf3","origem":"2ª Edição, J4: Caio Coutinho × Chender Guimarães, lance 13"},
    {"id":"2a-edicao-j4-1-47","fen":"4r1k1/5ppp/1qn1p3/p7/P2P1P2/5N1P/5PP1/3QR1K1 w - - 0 1","lances":["d4d5"],"tambem":"f4f5","tema":"tatica","nivel":2,"quem":"Chender Guimarães","jogado":"g4","origem":"2ª Edição, J4: Chender Guimarães × Caio Coutinho, lance 24"},
    {"id":"2a-edicao-j4-1-58","fen":"3r4/4kp2/1qn1p1pp/p5P1/P2PRP1P/5NK1/5P2/3Q4 b - - 0 1","lances":["h6h5"],"tambem":"h6g5","tema":"tatica","nivel":2,"quem":"Caio Coutinho","jogado":"f5","origem":"2ª Edição, J4: Chender Guimarães × Caio Coutinho, lance 29"}
  ],
  ocultos: [],
  lidos: ["2a-edicao-j1-1","2a-edicao-j4-1","2a-edicao-j4-2","2a-edicao-j5-1","2a-edicao-j8-1","2a-edicao-j9-1","2a-edicao-j10-1","2a-edicao-j11-1","2a-edicao-j12-1"]
};
