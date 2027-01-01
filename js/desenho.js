/* ============================================================
   js/desenho.js  —  FERRAMENTAS PARA DESENHAR IMAGENS
   Atualizado em 01/01/2027 às 14:17
   Fonte, avatar com aro, fundo de tabuleiro e código de barras.
   Usado pelo card digital.
   ============================================================ */

const TINTAS = {
  escuro: { fundo: "#000", casa: "#0f0f0f", degrau: ["#232323", "#1a1a1a"], linha: "#2e2e2e", texto: "#fff", apoio: "#bdbdbd", ouro: "#f2c230", noOuro: "#000" },
  claro: { fundo: "#fff", casa: "#f1f1ee", degrau: ["#e4e4e0", "#ecece9"], linha: "#d3d3cf", texto: "#000", apoio: "#454545", ouro: "#f2c230", noOuro: "#000" }
};

// Abre a primeira imagem que responder. Devolve null se nenhuma abrir.
async function lerFigura(...enderecos) {
  for (const e of enderecos.filter(Boolean)) try {
    const r = await fetch(e); if (!r.ok) continue;
    const blob = await r.blob();
    if (!/svg/.test(blob.type)) return await createImageBitmap(blob);
    const url = URL.createObjectURL(blob);
    return await new Promise((ok, nao) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nao; i.src = url; });
  } catch { /* tenta o próximo */ }
  return null;
}

function fonte(c, tamanho, peso = 400, larga = false) {
  c.font = `${peso} ${tamanho}px Archivo, system-ui, sans-serif`;
  if ("fontStretch" in c) { c.fontStretch = larga ? "expanded" : "normal"; c.font = c.font; }
}
// Diminui a letra até caber, e só então corta com reticências.
function escreverCabendo(c, texto, x, y, largura, tamanho, peso, larga, minimo = 0.62) {
  let t = tamanho; fonte(c, t, peso, larga);
  while (c.measureText(texto).width > largura && t > tamanho * minimo) fonte(c, --t, peso, larga);
  let s = texto; while (c.measureText(s).width > largura && s.length > 4) s = s.slice(0, -2).trimEnd() + "…";
  c.fillText(s, x, y); return t;
}
function mistura(cor, com, quanto) {
  const n = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), a = n(cor), b = n(com);
  return `rgb(${a.map((v, i) => Math.round(v * (1 - quanto) + b[i] * quanto)).join(",")})`;
}
// A foto redonda com o aro facetado do cargo.
function desenharAvatar(c, x, y, d, membro, nome, figura, tinta) {
  const cor = /^#[0-9a-f]{6}$/i.test(cargoDe(membro).cor) ? cargoDe(membro).cor : "#9a9a9a", r = d / 2, aro = d * 0.05, vao = d * 0.022, g = c.createConicGradient ? c.createConicGradient(-Math.PI / 2 + 25 * Math.PI / 180, x, y) : null;
  if (g) [[0, "#ffffff", .55], [.09, cor, 0], [.2, "#000000", .38], [.31, cor, 0], [.42, "#ffffff", .4], [.5, cor, 0], [.64, "#000000", .38], [.76, cor, 0], [.88, "#000000", .28], [1, "#ffffff", .55]].forEach(([p, com, q]) => g.addColorStop(p, q ? mistura(cor, com, q) : cor));
  c.save(); c.fillStyle = g || cor; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = tinta.fundo; c.beginPath(); c.arc(x, y, r - aro, 0, 7); c.fill();
  const m = r - aro - vao; c.beginPath(); c.arc(x, y, m, 0, 7); c.clip(); c.fillStyle = tinta.degrau[0]; c.fillRect(x - r, y - r, d, d);
  if (figura) { const e = Math.max(2 * m / figura.width, 2 * m / figura.height); c.imageSmoothingQuality = "high"; c.drawImage(figura, x - figura.width * e / 2, y - figura.height * e / 2, figura.width * e, figura.height * e); }
  else { const p = nome.split(/\s+/); c.fillStyle = tinta.apoio; c.textAlign = "center"; c.textBaseline = "middle"; fonte(c, d * .3, 700, true); c.fillText(((p[0]?.[0] || "") + (p.length > 1 ? p.at(-1)[0] : "")).toUpperCase(), x, y + d * .02); }
  c.restore();
}
function fundoTabuleiro(c, L, A, tinta, casa) {
  c.fillStyle = tinta.fundo; c.fillRect(0, 0, L, A); c.fillStyle = tinta.casa;
  for (let i = 0; i * casa < L; i++) for (let k = 0; k * casa < A; k++) if ((i + k) % 2) c.fillRect(i * casa, k * casa, casa, casa);
}

// ---------- Tabuleiro ----------
const figuraDaPeca = p => new Promise((ok, falhou) => {
  const s = desenharPeca(p), branca = ehBranca(p); s.setAttribute("xmlns", "http://www.w3.org/2000/svg"); s.setAttribute("width", 180); s.setAttribute("height", 180); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("stroke-linecap", "round");
  s.setAttribute("fill", branca ? "#fff" : "#111"); s.setAttribute("stroke", branca ? "#111" : "#f0f0f0"); s.setAttribute("stroke-width", branca ? 1.4 : 1.1); s.querySelectorAll(".traco").forEach(t => { t.setAttribute("fill", branca ? "#111" : "#f0f0f0"); t.setAttribute("stroke", "none"); });
  const i = new Image(); i.onload = () => ok(i); i.onerror = falhou; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s.outerHTML);
});
// Uma posição { casas, de, para } em um quadrado da imagem.
async function desenharPosicao(c, pos, x0, y0, lado, deBrancas = true) {
  const casa = lado / 8, nomes = [...new Set(pos.casas.filter(Boolean))], figuras = await Promise.all(nomes.map(figuraDaPeca));
  for (let n = 0; n < 64; n++) {
    const i = deBrancas ? n : 63 - n, x = x0 + n % 8 * casa, y = y0 + Math.floor(n / 8) * casa, cor = (Math.floor(i / 8) + i) % 2 ? "#55524a" : "#e6d9b0";
    c.fillStyle = i === pos.de || i === pos.para ? mistura("#f2c230", cor, .3) : cor; c.fillRect(x, y, casa, casa); if (pos.casas[i]) c.drawImage(figuras[nomes.indexOf(pos.casas[i])], x + casa * .04, y + casa * .04, casa * .92, casa * .92);
  }
}

// ---------- Código de barras Code 128 ----------
// Cada símbolo tem 11 módulos: barra, espaço, barra, espaço, barra, espaço.
const CODE128 = ("212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112").split(" ");
// Conjunto B: letras, números e traço. Devolve as larguras de barras e espaços, alternadas.
function larguras128(texto) {
  const v = [...texto].map(l => l.charCodeAt(0) - 32), soma = v.reduce((s, x, i) => s + x * (i + 1), 104) % 103;
  return [104, ...v, soma, 106].map(x => CODE128[x]).join("").split("").map(Number);
}
// Barras pretas em um retângulo branco, com a margem que o leitor precisa e o código escrito embaixo.
function desenharBarras(c, texto, x, y, L, A) {
  const l = larguras128(texto), modulos = l.reduce((s, n) => s + n, 0), m = Math.floor(L / (modulos + 20)), letra = Math.round(A * .2);
  c.fillStyle = "#fff"; c.fillRect(x, y, L, A); c.fillStyle = "#000";
  let px = x + Math.round((L - modulos * m) / 2); const topo = y + Math.round(A * .1), alto = Math.round(A * .6);
  l.forEach((n, i) => { if (i % 2 === 0) c.fillRect(px, topo, n * m, alto); px += n * m; });
  c.textAlign = "center"; c.textBaseline = "alphabetic"; fonte(c, letra, 700, true);
  if ("letterSpacing" in c) c.letterSpacing = "3px";
  c.fillText(texto, x + L / 2, y + A * .925);
  if ("letterSpacing" in c) c.letterSpacing = "0px";
}
