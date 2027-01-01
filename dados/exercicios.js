/* ============================================================
   dados/exercicios.js  —  EXERCÍCIOS PRONTOS
   Atualizado em 01/01/2027 às 11:08
   Um por linha: número | posição (FEN) | solução | tema | nível | rating aproximado.
   Feitos para o clube e conferidos com o Stockfish.
   ============================================================ */

const PRONTOS = `
p02ed16c|8/8/6P1/2K4k/8/7p/4n3/8 w - - 0 1|g6g7|final|1|540
p0e48c8d|8/6k1/8/8/1p4NK/8/8/8 b - - 0 1|b4b3|final|1|720
p10397cf|2B5/K7/8/8/1P6/1k6/8/8 w - - 0 1|b4b5|final|1|560
p10d7399|8/8/8/P3k3/8/7p/7K/8 w - - 0 1|a5a6|final|1|560
p25090da|8/1R6/4pK2/6p1/8/4p3/8/k7 b - - 0 1|e3e2|final|1|550
p25e622d|8/4p3/8/6K1/8/8/1P6/2k5 w - - 0 1|b2b4|final|1|530
p28b0fe0|8/8/3P4/5k2/8/6K1/8/7b w - - 0 1|d6d7|final|1|530
p2d1ccf4|8/8/8/NK3pP1/8/8/2p5/2k5 b - - 0 1|c1b2|final|1|930
p2d57017|8/1k2P3/8/P7/1K6/8/8/r7 b - - 0 1|a1e1|final|1|630
p381db9a|2k1r3/pp1b1p2/2p1p1p1/6Pp/2PP1P2/N2p3P/P3QK2/8 b - - 0 33|d3e2|final|1|460
p39a642a|8/4p3/8/6N1/K7/p3P3/8/3k4 b - - 0 1|a3a2|final|1|550
p3a87a85|8/p7/3Pnk2/1p3q2/3R4/4PQ2/3P4/7K w - - 6 46|f3f5|final|1|400
p3f27b08|3R2K1/8/2n5/6P1/8/7k/4p3/8 w - - 0 1|d8e8|final|1|580
p4763410|k7/8/8/2P4p/2P5/2K5/4P3/8 b - - 0 1|h5h4|final|1|550
p4887fc2|4k3/R7/2p1N2p/4Np2/8/8/2r2Kp1/8 w - - 10 55|f2g1|final|1|580
p5108322|4k3/8/1P6/1P6/6r1/1K6/3P4/8 w - - 0 1|b6b7|final|1|550
p5dc1308|b7/3k4/8/2B2K1P/8/8/8/8 w - - 0 1|h5h6|final|1|540
p67ad7e6|5k2/B7/8/4K3/8/7p/8/8 b - - 0 1|h3h2|final|1|530
p71196ff|8/8/8/8/2k5/6pp/8/3K1N2 b - - 0 1|g3g2|final|1|540
p7ab9469|8/8/2P5/8/1p6/p7/2P2K1k/8 w - - 0 1|c6c7|final|1|550
p7c43d40|8/nP6/8/K7/4p3/3k4/6P1/8 w - - 0 1|a5b6|final|1|640
p7d873b7|2K4b/8/4P3/1k6/8/8/8/8 w - - 0 1|e6e7|final|1|530
p92b5658|8/8/8/5K2/3kPp2/8/8/8 w - - 0 1|f5f4|final|1|400
p94fc36e|r7/2k5/8/8/1B4K1/8/8/8 b - - 0 1|a8a4|final|1|750
p9d86b2b|8/P7/2P5/6p1/K4P2/2k5/6b1/8 b - - 0 1|g2c6|final|1|400
pa1f3b5c|8/8/8/5P2/7k/7P/8/4K3 w - - 0 1|f5f6|final|1|630
pa698f16|8/7p/4P3/4K3/k3p3/4r3/8/8 w - - 0 1|e6e7|final|1|550
pabae121|8/1k2n1p1/p7/1P1P2q1/8/2Q3P1/4KP2/8 b - - 0 41|a6b5|final|1|730
pb2e8738|4k3/8/P1p5/8/8/2P5/K7/3n4 b - - 0 1|d1c3|final|1|400
pb5ea5e9|4K3/1k6/4p3/3P4/1p6/8/8/8 b - - 0 1|e6d5|final|1|400
pd9a4929|8/8/3P4/8/2K5/2p4k/8/8 b - - 0 1|c3c2|final|1|530
pe30023f|8/2K5/1P5k/8/6p1/8/2p5/4B3 w - - 0 1|e1d2|final|1|400
pe5f4e4e|8/3p3p/4P3/2k5/7K/8/8/8 b - - 0 1|d7e6|final|1|400
pe8bb243|8/8/5b2/8/7p/8/6k1/1K2B3 b - - 0 1|h4h3|final|1|540
pf59e009|8/8/8/5K2/8/1p6/3k3b/N7 b - - 0 1|b3b2|final|1|540
pf85aa4f|8/7k/8/8/8/p7/2P5/3K4 b - - 0 1|a3a2|final|1|530
p04c8dcb|3q1rk1/6bp/3p4/1r6/1Np1ppb1/4P1P1/2QPNP2/1R2K2R w K - 0 26|c2c4|garfo|1|610
p124f79f|8/1r1p4/8/p3k3/Q1K5/1p6/8/8 b - - 0 1|b7b4|garfo|1|420
p178c61f|rnb3k1/2pp1p2/6pp/2bP4/2rN2P1/P7/2B2QP1/R5KR b - - 0 25|c5d4|garfo|1|580
p497d058|7r/3knQ2/2p1p3/p2pP1B1/p2Pq3/n1P2N2/5P2/2R2K2 w - - 0 43|f7e7|garfo|1|540
p49d9f76|r3k2r/p3bppp/b3p3/1p6/3p3P/PP1PP1q1/3NK1P1/R1Q2B1R w kq - 0 16|c1c6|garfo|1|550
p6a5fe18|1rbqk1nr/2p4p/1p2p1pb/p2pP3/PP1N2P1/2PQ1N1P/5P2/R3K2R w KQk - 1 19|d4c6|garfo|1|810
p78f39b0|6K1/4P3/8/8/5k2/2q1N3/7P/8 w - - 0 1|e3d5|garfo|1|400
pa6d11a4|3rkb1r/pb1qppp1/1p6/1NpnQ1B1/2P4p/1PNP1P1P/P4P2/R3K2R b KQk - 3 16|f7f6|garfo|1|1170
pf84c330|r6r/pp1nk1p1/2p1ppB1/q2PP2p/1bP4P/1PB5/P1Q2PP1/R3K2R b KQ - 0 18|b4c3|garfo|1|680
pfe40d58|r1b1k2r/pp2ppbp/2n4n/3pq1p1/2P5/2N1BP2/PP1QP1PP/R1N1KB1R b KQkq - 1 10|d5d4|garfo|1|870
p1c517a6|r7/8/4R3/p7/5p2/2P4K/8/7k w - - 0 1|e6e1|mate|1|400
p1dc694a|1rb1k2r/1pb2p2/2p1p3/2PN3p/3P1qpP/PQ6/1P1NBPP1/R4RK1 b k - 0 20|f4h2|mate|1|650
p2dcda74|8/8/8/3R4/4P3/3p1K1k/8/2q5 w - - 0 1|d5h5|mate|1|400
p417c2d9|rn3rk1/1b3ppp/1p2q3/p3p3/1P1p1P2/3Q4/PBB1N1PP/R3K1R1 w Q - 2 17|d3h7|mate|1|640
p68bfab7|r3qrk1/1bp1bppp/1p6/p2p4/3Q4/PP2P3/1B3PPP/RN3RK1 w - - 3 17|d4g7|mate|1|550
p70a0603|4q3/1br2p1k/p6p/7N/pbpPpPQ1/8/1P1N2PP/R5K1 w - - 2 31|g4g7|mate|1|670
p72213fe|1Q3r1k/3q2pp/b7/8/p1PB1P2/P5P1/3P1P1P/RN2R1K1 w - - 1 23|b8f8|mate|1|490
p7803b5a|r2qR2r/3n2pk/2pb3p/p2p2PB/3P4/PR6/5PP1/2B3K1 w - - 2 33|g5g6|mate|1|580
p9f36ab8|r2r1Nk1/2p2ppp/bp2p3/p3n1Q1/P2PP3/1PB2P1q/4B1R1/R5K1 w - - 3 27|g5g7|mate|1|700
pac5b3e7|4n3/8/8/8/P1R5/5K2/p7/5k2 w - - 0 1|c4c1|mate|1|400
pb1cb197|5k1r/pp3pb1/2p5/q4p1p/2P5/5P1b/PP3nPP/RN1BR1K1 b - - 1 21|a5e1|mate|1|600
pc24b0ec|1nbq2rk/rp2p1bp/2pp2p1/2P2pNn/N2P1P2/1Q1BP2P/P5P1/1RBR2K1 w - - 1 18|g5f7|mate|1|680
pcc43c43|rnb1k2r/ppp2ppp/5q2/3p4/N1P1p3/P5b1/1PBP1Q2/R1B2KNR b kq - 3 13|f6f2|mate|1|620
pcca2e30|r1bqkb1r/pp3p1p/2N1p1p1/8/N7/2n1B3/PPP2PPP/R2QKB1R w KQkq - 1 14|d1d8|mate|1|680
pcf99694|rnb1k2B/pp1pp2p/1q3pp1/2pQ4/2P5/2NP1P2/PP2BP1P/R3K2R w KQq - 2 15|d5g8|mate|1|650
pdfcf3d4|8/5k2/8/8/8/6p1/r7/6NK b - - 0 1|a2h2|mate|1|400
pe7e663c|k3r3/1b6/4Nnp1/p2P4/Pq2n3/4BB2/pPQ2PPP/1N4K1 b - - 2 29|b4e1|mate|1|760
pe938cfe|1rbqkb1r/p1pp1ppp/2n5/1p2N2Q/B2nP3/2N5/PPPP1PPP/R1B1K2R w KQk - 2 8|h5f7|mate|1|710
pedb4f09|7R/8/6p1/4p3/8/5K2/4P3/5k2 w - - 0 1|h8h1|mate|1|400
pf81f974|8/4P3/8/1qk5/8/K3P3/R7/8 b - - 0 1|b5b4|mate|1|540
pfaeefbe|q3Q3/Pk2p3/8/K7/5p2/8/8/8 w - - 0 1|e8d7|mate|1|540
pfddfb3d|r2q1r1k/1pp3pp/pbn1b3/3p2N1/3P1pP1/P1NQ4/1P1BBP1P/R3K1R1 w Q - 0 16|d3h7|mate|1|690
p0077547|1r2R1k1/2pb1pp1/3p3p/8/r4N1P/1P3N2/1K4P1/7R b - - 2 30|d7e8|peca|1|400
p038d60b|4k2r/1q1b4/B2b2p1/5p2/3P3p/4PP1P/QP1B2P1/2r1K2R w Kk - 0 25|d2c1|peca|1|400
p0991f8d|5r2/1p5k/7p/2p1pB2/P1P1N3/4P1p1/1P6/4K3 b - - 0 37|f8f5|peca|1|400
p0ed0f73|2K5/8/8/4P3/2R1q2P/8/3k3P/8 w - - 0 1|c4e4|peca|1|400
p2376bb7|R1r2k2/8/8/8/8/6K1/8/8 w - - 0 1|a8c8|peca|1|400
p261377f|1B2k1r1/2p1b3/2Pp2np/5p2/p6p/P3P3/3NB1b1/1R2K2R b - - 3 32|g2h1|peca|1|410
p26c8e61|8/5Rp1/p2k4/K7/8/P7/1P6/5r2 b - - 0 1|f1f7|peca|1|400
p28311b4|r3k2r/pBp2n1p/4p1p1/8/1bb2p2/1N6/1PP2NPP/R1B3K1 w kq - 1 19|b7a8|peca|1|480
p31e02f9|2Q5/8/2q5/k7/3K4/8/8/8 w - - 0 1|c8c6|peca|1|410
p32b2099|8/2k5/5p2/8/2P4n/1K4P1/8/8 w - - 0 1|g3h4|peca|1|400
p34c5885|6k1/8/8/8/8/8/1K6/R2b4 w - - 0 1|a1d1|peca|1|400
p3d23879|8/8/5r2/2k5/5R2/4P3/8/5K2 w - - 0 1|f4f6|peca|1|400
p417816e|5R2/8/1p5k/5n2/8/8/8/5K2 w - - 0 1|f8f5|peca|1|400
p44e7b98|8/8/8/8/8/4K3/1k6/6Br b - - 0 1|h1g1|peca|1|400
p466e355|8/8/4K2p/8/1k6/8/1b3p2/2Q5 b - - 0 1|b2c1|peca|1|400
p46c1468|7k/8/8/6p1/8/r2RP3/8/1K6 w - - 0 1|d3a3|peca|1|400
p46fb712|8/3Rq2k/8/8/5K2/8/8/8 b - - 0 1|e7d7|peca|1|400
p4c17022|7K/8/6P1/q7/R6p/8/3k4/8 w - - 0 1|a4a5|peca|1|400
p515ba1d|4r3/3r1k2/6b1/pp3p1p/8/PP6/3Q2P1/2R4K b - - 0 44|d7d2|peca|1|400
p5ea9de2|8/8/4K3/8/8/5p2/P3Rr2/7k w - - 0 1|e2f2|peca|1|400
p6bdce26|8/k7/8/4q3/8/K7/1P6/4Q3 b - - 0 1|e5e1|peca|1|510
p7057cd7|r1bq1k1r/pp4p1/4p2p/3nbp1B/3B4/1P4P1/P1Q1PP1P/R2R2K1 w - - 0 20|d4e5|peca|1|560
p768fc73|r1bqk1r1/1p1p1p1p/2nb1np1/p1p5/P1NpP3/1BPQ1N2/1P3PPP/R4RK1 w q - 0 14|c4d6|peca|1|570
p7fb188d|4R1q1/6p1/3K4/8/3p4/8/3k2P1/8 w - - 0 1|e8g8|peca|1|400
p8845a17|r1bq1rk1/p7/1np1p1Pp/1p2b1p1/3PB3/4B3/PP3PPP/R2Q1RK1 w - - 0 16|d4e5|peca|1|480
p8c82abd|r6r/2pkn2p/1p2N1p1/pP1pP1b1/P5P1/2P4P/5P2/3RK2R w K - 0 26|e6g5|peca|1|510
pa17ae98|k7/8/8/8/4K3/1p6/2R5/8 b - - 0 1|b3c2|peca|1|400
pa2e066c|3r4/4nr2/1p2k1p1/pPp1P2p/P3pPP1/2P2R1P/5K2/3R4 w - - 0 34|d1d8|peca|1|470
pab79d69|8/1k6/3p3p/8/8/1K6/6q1/6R1 w - - 0 1|g1g2|peca|1|400
pb10064f|1r1qk2r/2pbn3/p1n2p1p/1p2p1p1/2PP2QP/3B1N2/P4PP1/1RB1R1K1 b k - 0 19|d7g4|peca|1|540
pc4502f4|8/4Q3/8/4r3/3k3K/8/8/8 b - - 0 1|e5e7|peca|1|400
pdaa4bd5|R3q3/8/1k6/6K1/8/8/8/8 w - - 0 1|a8e8|peca|1|400
pe837bf8|rnqQ2k1/4pp1p/5npb/pPp3NP/4bP2/N1P5/1P4P1/R3KB1R b KQ - 0 14|c8d8|peca|1|420
pefffe7a|1q3R2/8/8/8/8/8/2P2K2/2k5 w - - 0 1|f8b8|peca|1|400
pf533b46|8/8/8/1P6/k4q2/4Q3/1K6/8 b - - 0 1|f4e3|peca|1|480
pf6856b0|7K/1P5P/8/3k4/1r6/8/8/4B3 w - - 0 1|e1b4|peca|1|400
p04cdf22|K7/5Pp1/p2k4/8/8/8/7p/8 w - - 0 1|f7f8q|promocao|1|400
p08d162c|8/1P6/8/8/8/8/K2k4/4b3 w - - 0 1|b7b8q|promocao|1|400
p0c8acae|7K/P7/8/1k6/6P1/8/6Pp/8 b - - 0 1|h2h1q|promocao|1|400
p1790fad|4K3/1P4k1/8/8/4P3/8/6pP/8 w - - 0 1|b7b8q|promocao|1|400
p1837d62|8/8/8/5P2/6k1/1P6/2p4K/3R4 b - - 0 1|c2d1q|promocao|1|480
p1a36b45|8/2P1q3/8/7K/8/5P2/7P/2k5 w - - 0 1|c7c8q|promocao|1|480
p1e75c02|3k4/1P6/8/3rp3/4P3/3p3p/7P/K7 w - - 0 1|b7b8q|promocao|1|440
p242886c|8/4P1k1/8/8/7N/K7/pP6/8 b - - 0 1|a2a1q|promocao|1|400
p27df778|1B6/6k1/8/8/3K4/8/4p3/8 b - - 0 1|e2e1q|promocao|1|400
p32af3c0|8/4K1P1/3p4/8/1P5P/8/k7/q7 w - - 0 1|g7g8q|promocao|1|420
p34bc0fb|8/6P1/8/7k/K7/8/6p1/1b6 w - - 0 1|g7g8q|promocao|1|640
p5215466|8/7P/1Nr5/4K3/8/8/5k2/8 w - - 0 1|h7h8q|promocao|1|400
p537bc70|8/2b1P3/2k5/8/7K/8/8/8 w - - 0 1|e7e8q|promocao|1|400
p5674789|R7/2P5/p7/8/8/3P4/2k4q/K7 w - - 0 1|c7c8q|promocao|1|420
p57669a3|5k2/3K1P2/1P6/8/8/8/7p/8 b - - 0 1|h2h1q|promocao|1|400
p59e4b0f|8/8/7R/5K2/8/8/2P1pk2/8 b - - 0 1|e2e1q|promocao|1|400
p5b4dcec|8/4P3/4k3/8/7b/K1p5/3N4/8 w - - 0 1|e7e8q|promocao|1|580
p69f2098|8/8/8/8/4P2k/8/R1p2K2/8 b - - 0 1|c2c1q|promocao|1|400
p6ee3723|8/5P2/8/2k1b3/8/8/5K2/8 w - - 0 1|f7f8q|promocao|1|400
p748caa8|7Q/8/3k4/6K1/8/8/4r1p1/8 b - - 0 1|g2g1q|promocao|1|410
p758892b|1R6/8/3K4/8/8/8/3k1p2/8 b - - 0 1|f2f1q|promocao|1|400
p7bf65d3|1K6/6P1/8/4k3/8/5B2/1p6/8 b - - 0 1|b2b1q|promocao|1|400
p8251a57|5N2/8/8/8/8/1K6/1p2k3/8 b - - 0 1|b2b1q|promocao|1|400
pa207939|1k6/8/5P2/8/8/2K5/1p4N1/8 b - - 0 1|b2b1q|promocao|1|400
pb6cb2f6|8/2P5/5K2/5P2/8/8/k7/5q2 w - - 0 1|c7c8q|promocao|1|640
pc0c3a9c|3R4/8/8/8/5k2/7K/1P4p1/8 b - - 0 1|g2g1q|promocao|1|400
pc112452|6KQ/8/2p5/8/8/4p3/4p1k1/8 b - - 0 1|e2e1q|promocao|1|400
pc157a2b|k7/4P3/8/8/8/3K3P/8/2r5 w - - 0 1|e7e8q|promocao|1|400
pc20be8c|8/1R6/7P/k7/4K3/8/7p/8 b - - 0 1|h2h1q|promocao|1|400
pc84e52b|1R6/8/8/8/8/3k3P/1K5p/8 b - - 0 1|h2h1q|promocao|1|640
pcc37ac3|3r2N1/7P/8/2K3k1/8/4p2p/8/8 w - - 0 1|h7h8q|promocao|1|400
pcff9aa5|8/3P2r1/4K3/4p3/8/2k5/8/8 w - - 0 1|d7d8q|promocao|1|400
pd19b944|1K3N2/8/7P/8/8/5P2/1k3p2/8 b - - 0 1|f2f1q|promocao|1|400
pd7d37d2|2K5/1p3P2/6r1/8/8/5k2/8/8 w - - 0 1|f7f8q|promocao|1|410
pd99e14a|8/4p2P/1R6/6K1/k3p3/8/6p1/8 b - - 0 1|g2g1q|promocao|1|400
pe5f3778|1n6/2Q5/8/3p4/8/8/p7/1k5K b - - 0 1|a2a1q|promocao|1|400
p0533d9c|1r2k2r/pp3p2/2n1b1qp/3Pp1p1/Pb2P3/2QPBN1P/1p2BPP1/2R2RK1 w k - 2 19|c3b2|sacrificio|1|900
p118b2b9|5rk1/3p1nr1/p7/2p5/1p3p2/2PP2B1/PP5P/4NQK1 w - - 0 31|f1f4|sacrificio|1|590
p30fb789|rn1qk1nr/pbppb1pp/4p3/5p2/2p5/1P2P3/PB1P1PPP/RN1QKBNR w KQkq - 0 7|b2g7|sacrificio|1|740
p3374dd8|r1bqkb1r/1p3pp1/p4n2/P1P5/1n1N1B1p/2N5/1PP2PPP/R2QKB1R b KQkq - 0 12|d8d4|sacrificio|1|780
p3d63bd6|r1bqk2r/pp2bppp/2n5/1N1np3/8/1P2P3/P3BPPP/RNBQK2R w KQkq - 0 10|d1d5|sacrificio|1|1100
p5e393ef|1k1r1b1r/1pp2qp1/p1n4p/4pp1P/2n2P2/1NP5/PPKBQP2/3R1B1R w - - 1 21|e2c4|sacrificio|1|680
p62fea1a|rn1qkbnr/1b2pppp/p7/1P6/1Pp1P3/5N2/2pP1PPP/RNBQRBK1 w kq - 0 10|d1c2|sacrificio|1|740
p84d192a|r2q1r1k/1p2bNpp/2p1B3/p3p1B1/P7/2N3n1/1PP2PPP/n3R1K1 b - - 0 19|f8f7|sacrificio|1|610
p92364be|3k1r2/4R3/p6p/2p3p1/3p1PPn/6K1/P1P2N1P/2R5 b - - 0 30|f8f4|sacrificio|1|1500
p9333d30|r1b2rk1/5N2/1ppp2p1/p6p/P2PP3/3P4/6PP/1R3RK1 b - - 0 26|f8f7|sacrificio|1|580
p95b86ce|r4rk1/4pp2/2P2bp1/1B1Q3p/pq5P/2P5/PP3PP1/1K1R3R b - - 0 26|f6c3|sacrificio|1|770
pb34efa2|4n3/3kr3/6p1/p2p2N1/3R4/P6P/2R2KP1/1r6 w - - 9 44|d4d5|sacrificio|1|560
pc029e8c|1kr1qbr1/1pp2p1p/4p3/BQPp3P/3nn3/P2NPB2/1PR2PP1/4K2R w K - 0 22|a5c7|sacrificio|1|740
p00c59ed|r3r1k1/p1p2qp1/1p3ppN/8/2n1b3/2PQ3P/P1P2RP1/2BR2K1 b - - 17 26|g7h6|tatica|1|480
p16c1318|5r1k/2p3p1/1p1q1p2/1r3P2/P2BN1QP/P3P3/4K3/8 b - - 1 37|d6h2|tatica|1|550
p2697f39|3r4/1k1rqQ1p/pp3P2/2pP4/3p3P/P5P1/2n1K3/8 w - - 0 35|f6e7|tatica|1|460
p27e5171|r3kn1r/2q2pp1/2p1pn1p/pN1pN1P1/Pp1P1P1P/1P2Q2b/2P1P3/2KR1R2 b kq - 1 21|c6b5|tatica|1|610
p29657cb|2b1k2r/rpP2p1p/2p1R1p1/b7/2B5/6P1/3B1P1P/4R1K1 b k - 0 27|f7e6|tatica|1|480
p3286b3e|r2r2k1/8/1p3p1p/p2p2p1/4n3/PP2PN2/Q2q1PPP/b4RK1 w - - 0 28|f3d2|tatica|1|590
p450f4dc|3k1rr1/7Q/p2p4/8/p2B2P1/P5qP/8/R6K b - - 4 32|g3f3|tatica|1|1160
p4579981|r5k1/ppr1b1q1/2p4p/3p4/3B1P1P/1P3P2/P2Q1P2/R4K2 w - - 0 23|d4g7|tatica|1|490
p4bf1f43|r2qkb1r/pp1npp2/2p4p/6Nb/3P4/5N2/PPP2PPP/R1BQK2R b KQkq - 0 11|h6g5|tatica|1|560
p4c9bc0f|r1b1k2r/1ppp1pp1/p1n4p/2b1p3/4Pq1P/P2P1QP1/1PP2P2/RN2KBNR w KQkq - 3 9|g3f4|tatica|1|560
p4cd558c|3r1R2/1pk4p/pNp5/P3q1p1/3P3P/3K4/1P5R/8 w - - 0 42|b6a8|tatica|1|640
p6b38d8f|r3k2r/pp1qbppp/n2n2b1/2NP4/6P1/BP3p1B/P2P1P1P/R2QR1K1 b kq - 0 16|a6c5|tatica|1|540
p6c9806d|3rk3/Q1p2pb1/2p1b1p1/2Ppp3/1P1Pq2p/P2R1B1P/2K3P1/5R2 w - - 4 28|f3e4|tatica|1|540
p738ff1c|3r1rk1/1p1n2bp/3P2p1/p7/PQbpRP2/6P1/1P1B2B1/6K1 b - - 5 32|a5b4|tatica|1|490
p79ebf2c|r1bqkb1r/pppn1p1p/4pnp1/3P4/3P4/4P3/PP1B1PPP/RN1QKBNR w KQkq - 0 6|d5e6|tatica|1|530
p7aa62e3|7r/2p5/1p1k4/p6P/P2Pp3/1P2r1P1/RK2N2R/1b6 b - - 2 33|b1a2|tatica|1|550
p83ba6af|2rq1rk1/p3b1p1/4P3/2pn3N/3P3P/P1pb1N2/R1Q2PP1/2BR2K1 b - - 0 22|d3c2|tatica|1|570
p878fca4|r3r3/1bnp1pkp/1p3qp1/pNpP4/2P1NP2/P5PB/1b5P/R2Q1RK1 w - - 0 19|e4f6|tatica|1|590
p87de414|rn2kb1r/pp2ppp1/q1pp3p/5b2/3Pn2B/1P1Q1N1P/P1PNPPP1/R3KB1R w KQkq - 5 9|d2e4|tatica|1|630
p94602bd|8/p2kp2Q/4p3/2p5/1Ppr2r1/2N2b2/P1P2P2/3RK3 w - - 1 31|d1d4|tatica|1|490
p952d09b|3r4/1p4k1/p2bp3/2p5/1qP3p1/P3P3/5PPP/3RK2R w K - 0 23|a3b4|tatica|1|440
p9b4329b|r2q1rk1/1p3pbp/2npb1p1/p1pNp3/2P3n1/PP2P1PP/1BQP1PB1/1R2K1NR w K - 6 14|h3g4|tatica|1|660
p9c6aa1a|2k1r3/pp4p1/2nb1pr1/2P1q2p/3pP2P/P6R/1P1Q2P1/3RKBN1 w - - 2 21|c5d6|tatica|1|510
p9f8e02f|r3k1r1/5ppp/p6q/2ppn3/8/N3PbPP/PP2QPB1/R4K1R w q - 0 20|g2f3|tatica|1|570
pa1b0001|5rk1/r4p2/1p4p1/2pPq3/5Pn1/P7/2Q5/2KR3R w - - 0 33|f4e5|tatica|1|520
pa4f9df6|r6k/1p1r2pp/2p2n1P/p7/P5P1/1P6/3Q4/2K1R3 b - - 0 26|d7d2|tatica|1|490
pb5f0258|r3kb2/pp1qp3/2p2Bp1/2p4p/4P3/1PNP1b2/P1P2PPR/R2QK3 b Qq - 0 16|f3d1|tatica|1|610
pb85c72e|r1bqkb1r/4pppp/p1np1n2/1pp1P3/7P/2N3P1/PPPPQP2/R1B1KBNR w KQkq - 1 7|e5f6|tatica|1|630
pcedda1e|4k1r1/p1q2pb1/2p1bn1p/1p4B1/4p2P/1BP3R1/P4PPN/3Q1K2 w - - 0 26|g5f6|tatica|1|600
pd00cfc3|6r1/p2k2b1/1p1P4/2p3Qp/2N5/Pq4P1/1PR1rP1P/3K3R w - - 1 37|g5f5|tatica|1|730
pd0be37f|r1b4k/ppq1pp2/5R1p/5n2/P2Qp3/1PP4N/1B6/RN5K b - - 2 31|f5d4|tatica|1|580
pd0e0a96|rn5r/1p2BBpk/4qp1p/8/3P2b1/5N2/PbPK1PPP/3Q3R w - - 11 24|f7e6|tatica|1|600
pdcc7d69|rn2kb1r/2Qb4/q3pPpp/7P/3ppB2/2P5/PP2PP2/R3K1NR w KQk - 0 18|h5g6|tatica|1|700
ped4c68e|1r1R2k1/6p1/4b2p/8/1p3PP1/7P/r7/3R2K1 b - - 2 34|b8d8|tatica|1|410
pf551ff1|5rk1/1p3pp1/pPp2b1p/P1nPq3/3p4/2Q1P2P/R2P2P1/4NRK1 b - - 2 25|d4c3|tatica|1|630
pfd702a5|rnb1kbnr/p2p1pp1/2p1p2p/q6P/1p1PP3/2N2N2/PPPQ1PP1/R1B1KB1R b KQkq - 1 7|b4c3|tatica|1|600
p127a120|1b5R/8/8/8/8/8/6K1/1k6 w - - 0 1|h8b8 b1c2 g2g3 c2d3 g3f4|final|2|1980
p1462a33|8/8/8/8/7K/1k3N2/8/5r2 b - - 0 1|f1f3 h4g4 f3f8|final|2|1770
p1485b76|7r/7k/8/8/4K3/P7/8/4N3 b - - 0 1|h8e8 e4d3 e8e1|final|2|740
p1a034a8|8/1Q6/K2p4/2p5/3P2k1/8/8/6r1 b - - 0 1|g1a1 a6b5 a1b1 b5c6 b1b7|final|2|1790
p2701336|7R/8/8/7r/8/k7/8/4K3 b - - 0 1|h5h8 e1d1 h8h2|final|2|1680
p2c527c9|8/8/8/8/1k6/1p5r/8/1Q1K4 b - - 0 1|h3h1 d1e2 h1b1|final|2|740
p2d24062|2q5/8/8/5k2/8/8/8/6KQ w - - 0 1|h1h3 f5e4 h3c8|final|2|970
p3256138|8/8/8/8/7K/5k2/8/R2q4 w - - 0 1|a1d1 f3e2 d1d6|final|2|1770
p4213afa|5n1K/4P1p1/8/8/8/Pp6/8/1k6 b - - 0 1|f8g6 h8g8 g6e7|final|2|690
p4ba0e06|8/8/8/3k4/8/7K/8/rB6 b - - 0 1|a1b1 h3g4 d5e4|final|2|1770
p60f000d|4r3/3k4/1P4B1/8/8/8/P6K/8 b - - 0 1|e8h8 h2g2 h8g8 g2f3 g8g6|final|2|1120
p67545aa|8/5K2/8/8/7P/8/1k6/1r6 b - - 0 1|b1h1 h4h5 h1h5|final|2|890
p6b8191c|6r1/8/8/8/7k/8/8/1K4R1 b - - 0 1|g8g1 b1c2 g1g3|final|2|1770
p6df5977|2k5/8/8/8/6K1/8/2b5/6R1 w - - 0 1|g1c1 c8d7 c1c2|final|2|1150
p7403214|8/5q2/8/8/8/5k2/2K5/6R1 w - - 0 1|g1f1 f3e4 f1f7|final|2|730
p790ebff|8/r6p/2K5/5p2/k7/8/8/7R w - - 0 1|h1a1 a4b4 a1a7|final|2|750
p7ff95db|r7/2k5/8/8/8/8/8/2K2N2 b - - 0 1|a8a1 c1d2 a1f1|final|2|730
p84f389a|4Q3/8/4K3/8/3P4/5kp1/8/7r b - - 0 1|h1e1 e6d7 e1e8|final|2|720
p903db4c|8/8/8/6K1/8/8/1p3k1p/Qq6 w - - 0 1|a1b1 f2e3 g5f5 h2h1q b1h1|final|2|2120
p9f0e936|7R/8/8/8/3K4/6p1/6k1/2b5 b - - 0 1|c1b2 d4d3 b2h8|final|2|710
pa13cf32|8/2k3N1/P6K/8/8/8/8/8 w - - 0 1|g7e6 c7b6 e6c5|final|2|990
pa5f713c|7K/7R/8/8/8/8/8/k3n3 w - - 0 1|h7h1 a1b2 h1e1|final|2|1080
pa725d8e|8/8/6p1/8/k6b/4K3/8/2N5 b - - 0 1|h4g5 e3e4 g5c1|final|2|710
pb926d75|5K2/k7/8/8/8/4p3/1n4R1/8 w - - 0 1|g2b2 a7a6 f8e7|final|2|1780
pb95cef0|8/8/7k/8/7p/6Q1/8/2K5 b - - 0 1|h4g3 c1d2 g3g2|final|2|860
pc129071|4r3/7p/3PB3/2p1K3/P1r4p/4R3/3k1P2/8 w - - 0 47|d6d7 e8d8 e6c4|final|2|980
pcb18a10|6K1/8/8/4P2p/8/8/k7/8 w - - 0 1|e5e6 a2b3 e6e7|final|2|860
pd09c205|8/3K3k/8/8/8/6b1/8/1R6 w - - 0 1|b1h1 h7g7 h1g1 g7f6 g1g3|final|2|1170
pd32445d|8/8/8/8/7P/4K3/8/2n1k3 w - - 0 1|h4h5 c1b3 h5h6|final|2|860
pd4a3f68|8/4k3/1p6/3r4/8/8/7K/7Q b - - 0 1|d5h5 h2g1 h5h1|final|2|710
pdba4abc|8/8/3K4/P7/8/8/6P1/4bk2 w - - 0 1|a5a6 f1g2 a6a7|final|2|1060
pdd36952|8/1k4P1/3p4/8/1p6/5r2/8/7K b - - 0 1|f3g3 h1h2 g3g7|final|2|940
pdf2f476|2R5/8/8/p7/5k2/3K4/8/5r2 w - - 0 1|c8f8 f4e5 f8f1|final|2|740
pf12c1d7|7r/8/Q3K3/8/8/3pk3/8/8 b - - 0 1|h8h6 e6d7 h6a6|final|2|740
pf8ae467|8/8/8/4K3/8/8/8/3k1r1R w - - 0 1|h1f1 d1e2 f1f4|final|2|1770
pf9eca0d|4K3/8/8/8/8/B7/5kP1/8 w - - 0 1|g2g4 f2g3 g4g5|final|2|890
p067e7e0|q3k1nr/p1pb1ppp/1p1p4/1N6/2P1PP2/8/PP2B1PP/RN2K2R w KQk - 0 16|b5c7 e8d8 c7a8|garfo|2|880
p095034c|r1br2k1/1p2bpp1/2pq1n1p/p7/2p2N2/PP2PPN1/1B1RQ1PP/4K2R b - - 1 25|d6d2 e2d2 d8d2|garfo|2|920
p1969dc2|6k1/5p2/P2p1r2/1pbn4/p6Q/P1P4P/4K3/8 w - - 7 50|h4g5 g8f8 g5d5|garfo|2|920
p1d431e6|3r4/8/1B5K/8/8/8/8/7k b - - 0 1|d8d6 h6g5 d6b6|garfo|2|730
p1ee86d0|8/8/4b3/4N1kp/8/2R3P1/3K4/6r1 w - - 3 54|e5f3 g5g4 f3g1|garfo|2|790
p3ee63f8|1n1qkr2/Q2b2pp/pp2p3/4p1P1/1BP5/1P1p1P2/P3B2P/R3K2R b - - 0 21|b8c6 e2d3 c6a7|garfo|2|1120
p41eb56e|2r3k1/p1bb1p1p/3p1Q2/2PRn3/8/1P4P1/P4P1K/2R5 b - - 0 31|e5g4 h2g2 g4f6|garfo|2|860
p55390db|r5k1/1p2b3/4p1p1/1pn5/1P3B2/P3P2P/B4K2/2R5 b - - 0 33|c5d3 f2f3 d3c1|garfo|2|940
p5c342ad|8/8/7K/P1k5/1r6/8/8/7B b - - 0 1|b4h4 h6g5 h4h1|garfo|2|740
p6a64750|r3k2r/1p2p1bP/pNn1N3/1q6/7P/8/PP1B1PP1/3R2KR w k - 3 29|e6c7 e8f7 c7b5|garfo|2|880
p6ab8f7c|r3kbr1/3p4/p4n1p/2p1NppP/1pP5/PP2Pb2/5Pq1/RNBQK2R w KQq - 0 18|d1f3 g2f3 e5f3|garfo|2|950
p80897d5|2R1K3/8/1b2k3/8/8/8/8/8 w - - 0 1|c8c6 e6d5 c6b6|garfo|2|730
p82e7788|r7/p5kp/1p1q2p1/3nn3/Pb3B2/5N2/1PB2PPP/R4K1R w - - 3 23|f4e5 d6e5 f3e5|garfo|2|880
p877a72d|r1bqk2r/p3bp2/np2p1p1/1NppPnPp/P2P1P2/1PPB3P/3N2K1/R1BQ2R1 b kq - 9 21|f5e3 g2h1 e3d1|garfo|2|990
p8dc22d1|N7/8/2r4P/8/8/K7/8/3k4 b - - 0 1|c6a6 a3b4 a6a8|garfo|2|770
pd741723|7B/8/2r5/8/6k1/4P3/4P3/7K b - - 0 1|c6h6 h1g1 h6h8|garfo|2|720
pd88d043|r3kb1r/3p1p1p/p1n3pn/PNP5/1P3p2/2P1P3/4BKbP/R3B1R1 w kq - 1 22|b5c7 e8d8 c7a8|garfo|2|1000
pfb52746|2n3B1/8/8/8/3P4/7k/8/3K4 w - - 0 1|g8e6 h3g3 e6c8|garfo|2|680
p1151852|4k1r1/1pp1pp1p/p4n1B/1nP5/2K5/P2r1N2/5P2/6R1 b - - 4 32|d3c3 c4b4 f6d5 b4a5 c3a3|mate|2|1860
p1c8e6ab|5k1r/pp3pb1/2p5/q4p1p/2P1n3/5P1b/PP3BPP/RN1BR2K b - - 2 20|e4f2 h1g1 a5e1|mate|2|960
p3aaa6a5|3k3N/Kp4p1/8/2r5/8/8/8/8 b - - 0 1|d8c7 h8g6 c5a5|mate|2|1760
p4ae5606|8/1Q2q2k/6p1/4p2p/1p6/1P1P1P1r/4KQ2/R1B5 w - - 3 43|b7e7 h7h8 a1a8|mate|2|980
p7ab8af4|8/8/8/8/8/1Q6/2pk1K2/8 w - - 0 1|b3e3 d2d1 e3e1|mate|2|850
p7efc183|8/3r2B1/K6p/2k5/8/8/8/8 b - - 0 1|d7g7 a6a5 g7a7|mate|2|740
p811418b|7N/4r1p1/8/2P5/1P6/8/K2k4/8 b - - 0 1|d2c2 b4b5 e7a7|mate|2|1200
p8f41acd|r1b1k2r/pp2ppbp/8/1N6/6pP/5P2/PP2N1P1/3RKB1R w Kkq - 1 22|b5c7 e8f8 d1d8|mate|2|920
pb9e7591|4k3/2P5/5P2/1R1p2Pq/8/4K3/8/8 w - - 0 1|c7c8q e8f7 b5b7 f7g6 b7g7|mate|2|2040
pd47dfbd|1k5r/p1p5/1P5p/5np1/3rNB2/Q4P2/1KP4P/R4q2 w - - 1 37|a3a7 b8c8 a7c7|mate|2|1090
pdba9735|8/3b2p1/8/8/5kPK/8/8/N7 b - - 0 1|d7g4 a1c2 g7g5|mate|2|810
pea96d81|b6q/1k2n1br/2p4p/pN4p1/2B1Q3/P7/1PP2PPP/1K5R w - - 0 25|e4e7 b7a6 e7a7|mate|2|1030
pf1cc520|8/1Q6/8/7k/8/4K2P/8/8 w - - 0 1|b7g7 h5h4 g7g4|mate|2|1200
p11dae76|8/nP6/8/8/8/3k4/8/3K4 w - - 0 1|b7b8q d3e4 b8a7|promocao|2|1740
p21e9181|8/8/7R/5k2/8/2P1K3/2p5/8 b - - 0 1|c2c1q e3d3 c1h6|promocao|2|890
p223beb0|8/2P5/k3Kp2/b7/8/2p5/8/8 w - - 0 1|c7c8q a6b5 e6d5 b5a4 d5c4|promocao|2|1910
p3708444|8/7P/7b/p7/8/6K1/8/k7 w - - 0 1|h7h8q a1b1 h8h6|promocao|2|1660
p431f0fa|6R1/8/8/7k/8/2K5/2p5/8 b - - 0 1|c2c1q c3d4 c1f4|promocao|2|1420
p4b07cf5|8/5P2/6K1/8/8/8/5p2/B6k w - - 0 1|f7f8q h1g2 f8a8|promocao|2|970
p4cf58d4|8/k6P/7K/7P/P7/8/p7/8 b - - 0 1|a2a1q h7h8q a1h8|promocao|2|810
p5a32b18|8/6K1/p1P1p3/8/8/8/1k6/5b1N w - - 0 1|c6c7 f1g2 c7c8q|promocao|2|880
p5bf0d3f|8/kB5P/8/1K6/6P1/bp1P4/8/8 b - - 0 1|b3b2 b5a4 b2b1q|promocao|2|920
p5e7371e|4B3/8/6P1/8/3k4/2p2P2/8/5K2 b - - 0 1|c3c2 f1g2 c2c1q|promocao|2|880
p6f12ece|8/4R1P1/2r2k2/8/1p6/8/4p1K1/8 b - - 0 1|f6e7 g7g8q e2e1q|promocao|2|750
p78f7b3e|7r/2p4P/6P1/p2Pk3/P4p2/1P3P2/5PK1/2b5 w - - 0 40|g6g7 h8h7 g7g8q|promocao|2|930
p7c80d6e|r7/1K3P2/8/8/4p2k/8/8/N7 w - - 0 1|b7a8 e4e3 f7f8q|promocao|2|690
p931d570|8/3PN3/6K1/8/8/2kP4/5P2/7q w - - 0 1|d7d8q h1g2 g6f6 g2f2 e7f5|promocao|2|1090
paef70eb|8/1p1P4/8/6r1/8/8/7K/3k4 w - - 0 1|d7d8q d1e2 d8g5|promocao|2|1690
pc05aa71|8/p5P1/8/K7/8/3q4/8/1B5k w - - 0 1|b1d3 h1g2 g7g8q|promocao|2|770
pd794752|8/8/3K4/4P3/8/p7/8/6k1 b - - 0 1|a3a2 e5e6 a2a1q|promocao|2|860
pf88b030|8/8/3P4/7K/3p4/8/4k3/8 w - - 0 1|d6d7 d4d3 d7d8q|promocao|2|860
pf9912bd|8/8/8/2PK4/8/1k1Pp3/8/8 b - - 0 1|e3e2 c5c6 e2e1q|promocao|2|870
p382cc5f|r4rk1/pp3ppp/5b2/2qp4/3n4/PN1b1N1P/1P3PP1/R1BQ1KR1 w - - 0 16|d1d3 d4b3 d3b3|sacrificio|2|990
p60f7b24|r3r1k1/pp1q1p1p/6pb/2Pp4/8/1P1B1N2/PBQ2Pb1/R4K1R w - - 0 24|f1g2 d7g4 g2f1|sacrificio|2|1110
p8147fb6|3q1rk1/r2b1ppp/1pnbpn2/p3N3/2BP1B2/7P/PPN1QPP1/1R2R1K1 w - - 6 20|e5f7 f8f7 f4d6|sacrificio|2|1340
p82a84c3|r1bq1rk1/1p2bpp1/p2p1n1p/2pP4/P1B5/2Pp1N2/1P2QPPP/R1B1R1K1 w - - 0 14|e2e7 d8e7 e1e7|sacrificio|2|1090
pc20b18d|rb3r2/1p3k2/p7/n3pbQ1/1qPp3R/N5P1/PP3P1P/5RK1 w - - 2 31|g5f5 f7e8 f5c8|sacrificio|2|1160
p0252a3c|6k1/2P5/1p2p1bp/6p1/p1q5/7P/3B2B1/2R4K b - - 2 44|g6c2|tatica|2|810
p0a0e363|8/4k1R1/P4p2/4p3/1rp1q3/3bPQ1p/5K1P/8 b - - 1 42|e7e6|tatica|2|1010
p0a4552f|r3kbnr/ppp1p3/7p/B2N2p1/2B1P3/7P/PPn1bPP1/R3R1K1 b kq - 0 16|e2c4 d5c7 e8f7|tatica|2|1000
p0ed2bee|1r2k2Q/4q3/5p2/P3p3/1Pp1b3/4P2p/7P/3R1K2 b - - 3 35|e7f8|tatica|2|730
p1a80357|7r/3knQ2/2p1p3/p2pP1B1/p1nPq3/P1P2N1R/5P2/2R1K3 w - - 7 40|e1f1|tatica|2|770
p1f81885|1k5r/1pp5/p7/q3P1p1/4BB2/1P6/P6P/2R2RK1 w - - 0 30|f4g3|tatica|2|830
p1fce3ff|4r2k/6qb/7p/2p5/5R2/2B3P1/8/2KN4 b - - 1 42|e8e5|tatica|2|730
p286cc5e|rnbqk2r/ppp2ppp/4p2n/2P5/QP1b4/4P1P1/P3N2P/RNB1KB1R b KQkq - 1 10|c8d7|tatica|2|830
p29310f8|4k2r/p1p2pp1/3rp2p/1P6/3Nn3/1P2P1q1/3P2BK/1RBR1Q2 w k - 3 26|h2g1|tatica|2|780
p2d73353|r1b1k2r/1pp1qpp1/p2p1b1p/2nP1n1B/1P1N4/2N5/P1P2PPP/R1B1QRK1 w kq - 3 13|d4f5 c8f5 b4c5|tatica|2|980
p4267e5c|2r2r2/1p5p/p1p1k1p1/P1Q5/3PK2q/4N3/1P5P/5R1R w - - 2 35|e4d3|tatica|2|750
p462c0c8|r1b3r1/4kp1p/pp2pn2/4N3/P7/3P2p1/1PPKBP2/2R3R1 w - - 0 20|e2f3|tatica|2|1020
p4c784c4|4k2r/rp2bp2/pP1p2p1/7p/4n3/2P4P/5PP1/R1BR2K1 b k - 0 23|a7a8|tatica|2|830
p560f19b|rnb2knr/1pN1bpp1/p3p3/7p/4P2P/5N2/PPPRBPP1/R5K1 b - - 0 17|a8a7|tatica|2|840
p5f17450|r4k2/2q1np2/1np1p2P/p2pP3/p2P4/P1P2NR1/2RB1P2/4K3 w - - 0 32|h6h7|tatica|2|1190
p5f9dfde|r3kbn1/pp4p1/2n2qb1/2ppp2B/8/NNPP4/PP3P1r/R1BQK1R1 w Qq - 2 17|h5g6 f6g6 g1g6|tatica|2|890
p73a66e0|r1b2bkr/1q4p1/1p5p/p3p2B/1P2PP1P/P3R3/NQ6/2K3R1 w - - 0 33|b2b3 c8e6 b3e6|tatica|2|1140
p773348e|r1b1k2r/pp3ppp/5q2/3pp3/1b1N3P/3p4/PP3PP1/R1BQKBNR w KQkq - 0 11|c1d2|tatica|2|810
p80f4d14|4k1nr/pp6/7p/4B1p1/4b3/7P/PP3PP1/2R3K1 b - - 0 26|h8h7|tatica|2|770
p852975d|r2qkb2/1pp1n3/p4p2/3p1P1B/3P1R2/2P1B2P/P1P3P1/R5K1 b q - 1 21|e8d7|tatica|2|780
pa63b97f|7Q/k7/6b1/bpp5/q7/4PP2/1R4B1/1KN5 w - - 9 53|e3e4|tatica|2|720
pab0e183|r2qk1r1/pp3p2/2p3pp/2bN1b2/8/5BN1/PPPQ2PP/3R1RK1 w q - 1 20|g1h1|tatica|2|820
pb35f615|r3k2r/1p2p1bP/p1n2n2/q1P5/N2p4/5N2/PPP2PPP/R1BQK2R w KQkq - 2 13|c2c3|tatica|2|810
pb409cdc|r1b1k1nr/1ppn1ppp/p2P4/8/1P5P/N1q1B1P1/P3PP2/R2QKBNR w KQkq - 0 12|e3d2|tatica|2|820
pc846022|rnb1k1nr/1p2bpp1/p2qp3/7p/4P2P/2N2N2/PPPQBPP1/R2R2K1 w kq - 0 15|d2d6 e7d6 d1d6|tatica|2|900
pcb62167|3b2k1/r4pp1/3prn2/1p6/p3N2Q/P1PB1b2/1PK4P/6R1 b - - 2 38|f3e4 d3e4 e6e4|tatica|2|880
pcd6c7e1|rnq5/1p1k3r/pP1p1pP1/3P3p/2PBpP2/1PK1PbP1/R7/5B1R w - - 1 32|f1h3 d7e7 h3c8|tatica|2|940
pd472dbc|r1b1k2r/6bp/n1p1qnp1/p7/1p1BP3/P2Q1BP1/1PP1NP1P/1K1R3R w kq - 3 22|e2f4|tatica|2|900
pd4a4ff9|1r1k2n1/3q4/ppRp2p1/6p1/6r1/5Q2/P3RP1P/7K b - - 1 36|g4f4|tatica|2|800
pd85c67f|r3k2r/pp1b1pbp/n1p4n/4p1B1/4PNpP/8/PPP1BPP1/RN2K2R w KQkq - 0 15|f4h5|tatica|2|910
pe8bfde8|1r2kb1r/p2q1ppp/p1pP4/3NP1B1/8/5P1P/PPP2P2/R3K2R w KQk - 1 14|d5c7 d7c7 d6c7|tatica|2|840
pea35793|r5k1/p1p2pp1/1p6/5Q1p/P2P3P/2P3b1/1P4P1/4rR1K b - - 1 25|e1f1 f5f1 a8e8|tatica|2|980
pecc21c9|2b2k2/pr2pp2/n4qp1/2pPN2p/P1P5/4Q1P1/5PB1/3R2K1 w - - 2 28|d5d6|tatica|2|920
pf1e4042|7k/R7/pp3pp1/6Np/bP5P/P5N1/5PP1/3r2K1 w - - 3 30|g1h2|tatica|2|740
pf21e39d|3k2r1/1R3p2/B3p3/p7/P2b4/1P4B1/5KP1/8 w - - 0 40|f2f3|tatica|2|720
pf8dc6a9|r3k3/5p1r/pb2P2p/3P4/4B2Q/2p3PP/3RK3/1Nq5 w q - 0 31|d5d6|tatica|2|1220
p1c2bb9c|K4k2/7p/8/8/8/1P6/8/8 b - - 0 1|h7h5 b3b4 h5h4 b4b5 h4h3|final|3|1780
p2188dce|6n1/8/2k5/6p1/8/6K1/4R3/8 w - - 0 1|e2e8 g8f6 e8e6 c6d5 e6f6|final|3|1570
p2bf1474|8/r7/2r4k/Bp3p2/3Pp3/R1P1P1P1/2K2P2/8 b - - 7 45|c6a6 c2b3 a6a5 a3a5 a7a5|final|3|1530
p2e32d8c|4r3/8/8/8/8/4k3/7K/7R b - - 0 1|e3f2 h2h3 e8h8 h3g4 h8h1 g4f5 h1e1|final|3|1880
p31860d7|5k2/7K/8/6p1/P7/8/8/8 w - - 0 1|a4a5 f8e7 a5a6 g5g4 a6a7|final|3|1210
p6695b23|1K6/8/8/P7/5k2/8/8/7r b - - 0 1|h1a1 a5a6 a1a6 b8b7 a6d6|final|3|1910
p7ddf84a|8/6K1/3p4/8/8/5P2/8/5k2 w - - 0 1|f3f4 d6d5 f4f5 f1e1 f5f6 d5d4 f6f7|final|3|1710
p7e894d8|8/4K3/1p6/8/6k1/6P1/8/8 b - - 0 1|b6b5 e7d6 b5b4 d6c5 b4b3 c5b4 b3b2|final|3|1450
p8e06adf|8/2k5/8/8/r7/3p4/8/4KB2 b - - 0 1|a4a1 e1d2 a1f1 d2d3 c7d6 d3e4 f1f8|final|3|2120
p90cd5dd|8/4p3/8/8/6k1/2P5/1pK5/8 b - - 0 1|e7e5 c3c4 e5e4 c4c5 e4e3|final|3|1280
p94de13f|8/8/p7/8/7P/5K1k/8/8 w - - 0 1|h4h5 h3h4 h5h6 h4g5 h6h7 a6a5 f3e4|final|3|1860
p9bd20d2|8/8/8/K7/p7/8/P7/2k5 b - - 0 1|a4a3 a5a4 c1b2 a4b5 b2a2 b5a4 a2b2|final|3|1420
pd01a64d|8/8/3p4/8/P4K2/1k5N/8/8 w - - 0 1|a4a5 b3c4 a5a6 c4c5 a6a7|final|3|1220
pd76a457|1K6/5R2/q7/8/8/8/2P5/k7 w - - 0 1|f7a7 a6a7 b8a7 a1b2 c2c4|final|3|1350
p511313a|3k4/pp3p1r/5P2/7p/5q1P/4pP2/3rP3/R4K1R b - - 1 30|f4g3 h1h2 g3h2 f3f4 h2f2|mate|3|1450
p1dae427|n7/2P5/8/8/4k3/5p2/8/6K1 w - - 0 1|c7c8q a8b6 c8e6 e4d3 e6b6 d3c4 g1f2|promocao|3|2240
p75d610f|1n6/8/4P3/8/8/8/7k/K7 w - - 0 1|e6e7 b8a6 e7e8q a6b4 e8b8|promocao|3|1790
p7f6e33c|k7/8/6K1/5p2/4P3/8/8/8 b - - 0 1|f5e4 g6f5 e4e3 f5e4 e3e2 e4e3 e2e1q|promocao|3|1520
pa5b3510|8/8/8/7p/1P6/1K6/8/k7 b - - 0 1|h5h4 b3c3 h4h3 b4b5 h3h2 b5b6 h2h1q|promocao|3|1420
p2724a8e|1rr3k1/p2bqpp1/B4n1p/3pb3/3BP1P1/1QN2P1P/PPP5/2KR3R w - - 2 21|c3d5 f6d5 b3d5 e5f4 c1b1|sacrificio|3|1760
p5a5564d|r4rk1/2p5/2b3p1/2p1p2p/2N1P2Q/1PN4R/pKP4P/R5q1 b - - 0 33|g1a1 b2a1 f8f1 h4e1 f1e1|sacrificio|3|1570
p087b9b9|2r3k1/p4pp1/1q2pb1p/B7/3rBPn1/1P1QP3/P5PP/R2R2K1 b - - 0 23|d4d3 a5b6 d3d1 a1d1 a7b6 h2h3 g4e3|tatica|3|1530
p3035c48|rn3k1r/1p2n1p1/2q2pBp/4N3/1B1P2b1/8/PbP2PPP/3QK2R w K - 4 18|b4e7 f8e7 e5c6 b8c6 d1g4|tatica|3|1660
p866c380|1n6/1b1nk1pp/1P1Rp3/pB6/N7/PP3P1P/2r2Q1K/6R1 b - - 0 28|c2f2 g1g2 f2g2 h2g2 e7d6|tatica|3|1250
pfe7163c|2r4k/1R4p1/1p5p/p2p1p2/P2P1P1q/1P1R4/2Q2P2/6K1 b - - 4 37|c8c2 b7b8 h8h7 b8h8 h7h8|tatica|3|1520
`;
