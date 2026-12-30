/* ============================================================
   js/certificado.js  —  CERTIFICADO DE TORNEIO
   Atualizado em 30/12/2026 às 14:40
   Desenha o certificado de quem jogou um torneio terminado, com a
   colocação de quem ficou no pódio.
   ============================================================ */

// Quem jogou pelo menos uma partida, com o lugar no pódio: { nome, lugar }.
function certificadosDe(t) {
  const r = resolverTorneio(t); if (!r.completo) return [];
  return [...new Set((t.jogadores || []))].map(nome => ({ nome, lugar: (t.podio || []).findIndex(p => mesmaPessoa(p, nome)) + 1, jogou: partidasDe(nome, t).some(x => !x.wo) })).filter(x => x.jogou || x.lugar);
}
const nomeDoCertificado = (t, nome) => `certificado-${idTorneio(t)}-${simplificar(nome)}.png`;
async function desenharCertificado(t, { nome, lugar }, { tema = "claro", logo = "img/logo/cavalo.svg", enderecoInsignia = i => caminhoImagem("insignias", INSIGNIAS[i][0]), assinatura = "", rodape = "" } = {}) {
  const L = 1684, A = 1190, tinta = TINTAS[tema], tela = criar("canvas", { width: L, height: A }), c = tela.getContext("2d"), x = estatisticas([t]).de(nome), meio = L / 2;
  await Promise.all([document.fonts.load("800 60px Archivo"), document.fonts.load("500 30px Archivo")]).catch(() => {});
  const [marca, medalha] = await Promise.all([lerFigura(logo), lugar ? lerFigura(enderecoInsignia(lugar - 1)) : null]);
  c.imageSmoothingQuality = "high"; fundoTabuleiro(c, L, A, tinta, L / 14);
  c.fillStyle = tinta.fundo; c.fillRect(70, 70, L - 140, A - 140); c.strokeStyle = tinta.ouro; c.lineWidth = 10; c.strokeRect(70, 70, L - 140, A - 140); c.lineWidth = 2; c.strokeStyle = tinta.texto; c.strokeRect(90, 90, L - 180, A - 180);
  if (marca) { c.save(); if (tema === "claro") c.filter = "invert(1)"; c.drawImage(marca, meio - 60, 128, 120, 120); c.restore(); }
  c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = tinta.texto; fonte(c, 34, 700, true); c.fillText("Organização Cavalo", meio, 300);
  fonte(c, 84, 800, true); c.fillText("Certificado", meio, 406);
  c.fillStyle = tinta.apoio; fonte(c, 32, 500); c.fillText(lugar ? "conquistado por" : "de participação, para", meio, 474);
  c.fillStyle = tinta.texto; const topo = 580; escreverCabendo(c, nome, meio, topo, L - 340, 96, 800, true, .5); c.fillStyle = tinta.ouro; c.fillRect(meio - 180, topo + 34, 360, 8);
  const y = lugar ? 838 : 710, letras = L - 380; c.fillStyle = tinta.texto;
  if (medalha) c.drawImage(medalha, meio - 88, 646, 176, 176);
  if (lugar) { fonte(c, 50, 800, true); c.fillText(["Campeão", "Vice-campeão", "3º lugar"][lugar - 1], meio, y + 32); }
  const base = lugar ? y + 86 : y; c.fillStyle = tinta.texto; escreverCabendo(c, t.nome, meio, base, letras, 34, 700);
  const jogos = x.v + x.e + x.d, campanha = `${jogos} ${jogos === 1 ? "partida disputada" : "partidas disputadas"}` + (!lugar ? "" : `: ${x.v} ${x.v === 1 ? "vitória" : "vitórias"}, ${x.e} ${x.e === 1 ? "empate" : "empates"} e ${x.d} ${x.d === 1 ? "derrota" : "derrotas"}`);
  c.fillStyle = tinta.apoio; fonte(c, 28, 500); c.fillText(`${t.inicio.slice(0, 10)}. ${campanha}.`, meio, base + 44);
  const pe = A - 138; c.textAlign = "left"; c.fillStyle = tinta.apoio; fonte(c, 24, 500); c.fillText(rodape, 134, pe);
  if (assinatura) { c.fillStyle = tinta.texto; c.fillRect(L - 134 - 380, pe - 54, 380, 2); c.textAlign = "center"; fonte(c, 28, 700); c.fillText(assinatura, L - 134 - 190, pe - 18); c.fillStyle = tinta.apoio; fonte(c, 22, 500); c.fillText("Founder", L - 134 - 190, pe + 12); }
  return tela;
}
