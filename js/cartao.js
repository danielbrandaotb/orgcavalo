/* ============================================================
   js/cartao.js  —  CARD DIGITAL DO MEMBRO
   Atualizado em 30/12/2026 às 13:50
   Desenha a carteirinha: foto com o aro do cargo, matrícula,
   campanha, insígnias e o código de barras do ID-OC.
   Com "codigo" sai o card completo, com o PIN. Sem ele, sai a versão
   para divulgar, só com a matrícula.
   Campanha e insígnias são opcionais: CONFIG.card, em dados/config.js.
   Sem elas, o card não fica velho a cada torneio.
   ============================================================ */

const CARD = { largura: 1600, altura: 1010 };
const opcoesDoCard = () => ({ campanha: false, insignias: false, ...CONFIG.card });

async function desenharCard(membro, { codigo = "", tema = "escuro", torneios = LISTA_TORNEIOS, foto = caminhoImagem("membros", membro.foto), logo = "img/logo/cavalo.svg", enderecoInsignia = i => caminhoImagem("insignias", INSIGNIAS[i][0]), rodape = "", mostrar = opcoesDoCard() } = {}) {
  const { largura: L, altura: A } = CARD, tinta = TINTAS[tema] || TINTAS.escuro, m = 72;
  const tela = criar("canvas", { width: L, height: A }), c = tela.getContext("2d"), cargo = cargoDe(membro);
  // Insígnias iguais viram uma só, com a quantidade: Campeão ×2.
  const grupos = new Map(); if (mostrar.insignias) conquistasDe(membro.nome, torneios).forEach(x => grupos.set(x.i, { ...x, vezes: (grupos.get(x.i)?.vezes || 0) + 1 }));
  const premios = [...grupos.values()].sort((a, b) => a.i - b.i);
  await Promise.all([document.fonts.load("800 60px Archivo"), document.fonts.load("500 30px Archivo")]).catch(() => {});
  const [figura, marca, ...medalhas] = await Promise.all([lerFigura(foto), lerFigura(logo), ...premios.map(x => lerFigura(enderecoInsignia(x.i)))]);

  c.imageSmoothingQuality = "high"; fundoTabuleiro(c, L, A, tinta, L / 10);
  c.fillStyle = tinta.ouro; c.fillRect(0, 0, L, 14);

  // Topo: o clube e a matrícula
  if (marca) { c.save(); if (tema === "claro") c.filter = "invert(1)"; c.drawImage(marca, m, 62, 92, 92); c.restore(); }
  c.textBaseline = "alphabetic"; c.textAlign = "left"; c.fillStyle = tinta.texto; fonte(c, 40, 800, true); c.fillText("Organização Cavalo", m + 116, 104);
  c.fillStyle = tinta.apoio; fonte(c, 28, 500); c.fillText("Identificação oficial", m + 116, 144);
  fonte(c, 76, 800, true); const numero = membro.id_publico || "OC", larguraNumero = c.measureText(numero).width + 56;
  c.fillStyle = tinta.ouro; c.fillRect(L - m - larguraNumero, 58, larguraNumero, 100); c.fillStyle = tinta.noOuro; c.textAlign = "center"; c.fillText(numero, L - m - larguraNumero / 2, 135);

  // Quem é. Sem a campanha, o nome desce para o meio da foto.
  const desce = mostrar.campanha ? 0 : 46;
  const d = 330, xt = m + d + 56; desenharAvatar(c, m + d / 2, 222 + d / 2, d, membro, membro.nome, figura, tinta);
  c.textAlign = "left"; c.fillStyle = tinta.texto; escreverCabendo(c, membro.nome, xt, 306 + desce, L - m - xt, 84, 800, true, .5);
  c.fillStyle = tema === "claro" ? mistura(cargo.cor, "#000000", .35) : mistura(cargo.cor, "#ffffff", .15); fonte(c, 38, 700, true); c.fillText(cargo.nome, xt, 366 + desce);
  c.fillStyle = tinta.apoio; escreverCabendo(c, [membro.usuario && "@" + membro.usuario, membro.desde && "no clube desde " + membro.desde].filter(Boolean).join(", "), xt, 416 + desce, L - m - xt, 32, 500);

  // Campanha
  const x = estatisticas(torneios).de(membro.nome), jogos = x.v + x.e + x.d;
  const numeros = jogos && mostrar.campanha ? [[x.v, "vitórias"], [x.e, "empates"], [x.d, "derrotas"], [numeroCurto((x.v + x.e / 2) / jogos * 100) + "%", "aproveitamento"]] : [];
  let px = xt; numeros.forEach(([v, r]) => { c.fillStyle = tinta.texto; fonte(c, 58, 800, true); c.fillText(v, px, 498); const a = c.measureText(v).width; c.fillStyle = tinta.apoio; fonte(c, 26, 500); c.fillText(r, px, 536); px += Math.max(a, c.measureText(r).width) + 52; });
  if (!jogos && mostrar.campanha) { c.fillStyle = tinta.apoio; fonte(c, 32, 500); c.fillText("Pronto para o primeiro torneio.", xt, 498); }

  // Base: insígnias à esquerda e código de barras à direita. Sem insígnias, as barras ocupam a largura toda.
  const base = 612, texto = codigo || numero, larguraBarras = !mostrar.insignias ? L - 2 * m - 12 : codigo ? 880 : 620, altoBarras = 270, xb = L - m - larguraBarras - (mostrar.insignias ? 0 : 6);
  c.fillStyle = tinta.linha; c.fillRect(m, base - 24, L - 2 * m, 3);
  c.fillStyle = tinta.ouro; c.fillRect(xb - 6, base + 10, larguraBarras + 12, altoBarras + 12);
  desenharBarras(c, texto, xb, base + 16, larguraBarras, altoBarras);
  const espaco = xb - m - 48, porLinha = Math.min(3, Math.max(1, premios.length)), lado = Math.min(136, (espaco - (porLinha - 1) * 16) / porLinha, premios.length > 3 ? 128 : 136);
  premios.forEach((p, i) => {
    const xx = m + (i % porLinha) * (lado + 26), yy = base + 16 + Math.floor(i / porLinha) * (lado + 14);
    if (medalhas[i]) c.drawImage(medalhas[i], xx, yy, lado, lado);
    const extra = p.i === SELO.sequencia ? p.quantas : p.vezes > 1 ? "×" + p.vezes : "";
    if (extra) { c.fillStyle = tinta.ouro; c.beginPath(); c.arc(xx + lado - 14, yy + 18, 25, 0, 7); c.fill(); c.fillStyle = tinta.noOuro; c.textAlign = "center"; fonte(c, 26, 800); c.fillText(extra, xx + lado - 14, yy + 27); c.textAlign = "left"; }
  });
  if (!premios.length && mostrar.insignias) { c.textAlign = "left"; c.fillStyle = tinta.apoio; fonte(c, 28, 500); c.fillText("As insígnias aparecem aqui", m, base + 60); c.fillText("depois do primeiro torneio.", m, base + 98); }
  c.fillStyle = tinta.apoio; c.textAlign = "left"; escreverCabendo(c, rodape, m, A - 48, L - 2 * m, 26, 500);
  return tela;
}
const numeroCurto = n => n.toLocaleString("pt-BR", { maximumFractionDigits: 0 });
const nomeDoCard = (membro, completo) => `card-${(membro.id_publico || "oc").toLowerCase()}${completo ? "-completo" : ""}.png`;
