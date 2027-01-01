/* ============================================================
   js/resultado.js  —  COMPARTILHAR O RESULTADO
   Atualizado em 01/01/2027 às 14:17
   Desenha uma imagem com a posição final da partida contra o Cavalo. No
   celular abre o compartilhar do aparelho; no computador, baixa a imagem.
   ============================================================ */

const tituloDoResultado = p => `${p.fim.meu === 1 ? "Ganhei do" : p.fim.meu === 0.5 ? "Empatei com o" : "Joguei contra o"} Cavalo ${p.elo}`;
async function desenharResultado() {
  const L = 1080, A = 1350, tinta = TINTAS.escuro, { p } = JOGO, pos = JOGO.pos.at(-1), tela = criar("canvas", { width: L, height: A }), c = tela.getContext("2d"), lado = 800, x0 = (L - lado) / 2, y0 = 330;
  await Promise.all([document.fonts.load("800 60px Archivo"), document.fonts.load("500 30px Archivo")]).catch(() => {});
  const marca = await lerFigura("img/logo/cavalo.svg");
  c.imageSmoothingQuality = "high"; fundoTabuleiro(c, L, A, tinta, L / 8); if (marca) c.drawImage(marca, x0, 54, 76, 76);
  c.textBaseline = "alphabetic"; c.textAlign = "left"; c.fillStyle = tinta.texto; fonte(c, 34, 700, true); c.fillText("Organização Cavalo", x0 + 96, 104);
  c.fillStyle = p.fim.meu === 1 ? tinta.ouro : tinta.texto; escreverCabendo(c, tituloDoResultado(p), x0, 226, lado, 78, 800, true, .5);
  const lances = Math.ceil((p.lances.length + recuo()) / 2), modo = [p.modo === "treino" ? "Modo Treino" : "Pra valer", p.ritmo ? nomeRitmo(p.ritmo) : "", `${lances} ${lances === 1 ? "lance" : "lances"}`].filter(Boolean).join(", "); c.fillStyle = tinta.apoio; escreverCabendo(c, modo, x0, 284, lado, 34, 500);
  await desenharPosicao(c, pos, x0, y0, lado, p.brancas);
  const pe = y0 + lado + 66, eu = EU.membro?.nome || "Você"; c.fillStyle = tinta.texto; escreverCabendo(c, `${eu} contra Cavalo`, x0, pe, lado, 42, 700, true);
  const pre = p.lida && precisaoDe(chancesDoJogo(), selosDoJogo().map((s, i) => i < recuo() ? { id: "forcado", origem: "auto" } : s)), baixo = [pre && `Minha precisão: ${pre[p.brancas ? 0 : 1].toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`, "@organizacaocavalo"].filter(Boolean).join("   "); c.fillStyle = tinta.apoio; fonte(c, 32, 500); c.fillText(baixo, x0, pe + 56);
  return tela;
}
async function compartilharResultado() {
  const b = document.getElementById("compartilhar-jogo"), avisar = t => { const r = document.querySelector(".tela-jogo .recado-treino"); if (r) r.textContent = t; }; b.disabled = true;
  try {
    const tela = await desenharResultado(), blob = await new Promise(ok => tela.toBlob(ok, "image/png")), arquivo = new File([blob], `cavalo-${JOGO.p.elo}.png`, { type: "image/png" });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [arquivo] })) await navigator.share({ files: [arquivo], text: tituloDoResultado(JOGO.p) + " na Organização Cavalo." });
    else { const a = criar("a", { href: URL.createObjectURL(blob), download: arquivo.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); avisar("Imagem baixada. Agora é só mandar no grupo."); }
  } catch (e) { if (e.name !== "AbortError") { console.error(e); avisar("Não deu para criar a imagem. Tente de novo."); } }
  b.disabled = false;
}
