/* ============================================================
   js/pix.js  —  CÓDIGO PIX E QR CODE
   Atualizado em 01/01/2027 às 14:17
   Monta o "copia e cola" do Pix (padrão BR Code, do Banco Central) e
   desenha o QR Code dele, sem usar nenhum outro site. O dinheiro vai
   direto para a conta da chave: nada passa por aqui.
   ============================================================ */

// ---------- 1. Copia e cola ----------
// Só chave aleatória: ela fica pública no site. CPF, telefone e e-mail não servem.
const chavePixServe = c => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(c || "").trim());
const semAcento = (t, n) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 ]/g, " ").replace(/\s+/g, " ").trim().slice(0, n).trim();
// Conferência no fim do código (CRC-16), exigida pelo padrão.
function crcPix(t) {
  let c = 0xffff; for (const l of t) { c ^= l.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? (c << 1 ^ 0x1021) & 0xffff : c << 1 & 0xffff; }
  return c.toString(16).toUpperCase().padStart(4, "0");
}
function codigoPix({ chave, valor, recebedor, cidade = "Parnaiba", codigo = "" }) {
  const campo = (id, v) => id + String(v.length).padStart(2, "0") + v;
  const t = campo("00", "01") + campo("26", campo("00", "br.gov.bcb.pix") + campo("01", chave.trim().toLowerCase())) + campo("52", "0000") + campo("53", "986") + campo("54", Number(valor).toFixed(2)) + campo("58", "BR")
    + campo("59", semAcento(recebedor, 25) || "Organizacao Cavalo") + campo("60", semAcento(cidade, 15) || "Parnaiba") + campo("62", campo("05", codigo.replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***")) + "6304";
  return t + crcPix(t);
}
const emReais = n => Number(n || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/\u00a0/g, " ");

// ---------- 2. QR Code ----------
// Correção média (15%), modo de bytes, versões 1 a 15. Sobra para qualquer Pix.
const QR_POR_BLOCO = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24], QR_BLOCOS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10];
const qrTotal = v => { let n = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36; } return Math.floor(n / 8); };
const qrCabe = v => qrTotal(v) - QR_POR_BLOCO[v] * QR_BLOCOS[v];
// Conta no corpo finito usado pelo Reed-Solomon.
function qrVezes(a, b) { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >>> 7) * 0x11d; z ^= (b >>> i & 1) * a; } return z; }
function qrDivisor(grau) {
  const r = Array(grau).fill(0); r[grau - 1] = 1; let raiz = 1;
  for (let i = 0; i < grau; i++) { for (let j = 0; j < grau; j++) { r[j] = qrVezes(r[j], raiz); if (j + 1 < grau) r[j] ^= r[j + 1]; } raiz = qrVezes(raiz, 2); }
  return r;
}
function qrResto(dados, div) { const r = div.map(() => 0); for (const b of dados) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= qrVezes(c, f); }); } return r; }
// Devolve uma grade: true é quadrado preto.
function gradeQr(texto) {
  const bytes = [...new TextEncoder().encode(texto)]; let v = 1; const conta = () => v < 10 ? 8 : 16; while (v < 16 && 4 + conta() + bytes.length * 8 > qrCabe(v) * 8) v++; if (v > 15) throw new Error("texto longo demais para o QR Code");
  // 1. Dados em bits, com enchimento até a capacidade
  const bits = [], por = (n, q) => { for (let i = q - 1; i >= 0; i--) bits.push(n >>> i & 1); }; por(4, 4); por(bytes.length, conta()); bytes.forEach(b => por(b, 8));
  const cabe = qrCabe(v) * 8; por(0, Math.min(4, cabe - bits.length)); por(0, (8 - bits.length % 8) % 8); for (let e = 0xec; bits.length < cabe; e ^= 0xec ^ 0x11) por(e, 8);
  const dados = []; for (let i = 0; i < bits.length; i += 8) dados.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  // 2. Divide em blocos, cria a correção e intercala
  const nb = QR_BLOCOS[v], ec = QR_POR_BLOCO[v], total = qrTotal(v), curtos = nb - total % nb, tam = Math.floor(total / nb), div = qrDivisor(ec), blocos = []; let k = 0;
  for (let i = 0; i < nb; i++) { const d = dados.slice(k, k += tam - ec + (i < curtos ? 0 : 1)), r = qrResto(d, div); if (i < curtos) d.push(null); blocos.push([...d, ...r]); }
  const fila = []; for (let i = 0; i < blocos[0].length; i++) blocos.forEach(b => { if (b[i] !== null) fila.push(b[i]); });
  // 3. Desenhos fixos
  const n = v * 4 + 17, g = Array.from({ length: n }, () => Array(n).fill(false)), fixo = Array.from({ length: n }, () => Array(n).fill(false)), pinta = (x, y, c) => { g[y][x] = Boolean(c); fixo[y][x] = true; };
  for (let i = 0; i < n; i++) { pinta(6, i, i % 2 === 0); pinta(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < n && y >= 0 && y < n) pinta(x, y, d !== 2 && d !== 4); }
  const alvos = v === 1 ? [] : (() => { const q = Math.floor(v / 7) + 2, passo = Math.ceil((v * 4 + 4) / (q * 2 - 2)) * 2, l = [6]; for (let p = n - 7; l.length < q; p -= passo) l.splice(1, 0, p); return l; })();
  alvos.forEach((x, i) => alvos.forEach((y, j) => { if (i === 0 && j === 0 || i === 0 && j === alvos.length - 1 || i === alvos.length - 1 && j === 0) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) pinta(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  const formato = mascara => {
    let r = mascara; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 0x537; const b = (mascara << 10 | r) ^ 0x5412, bit = i => b >>> i & 1;   // correção média = 00
    for (let i = 0; i <= 5; i++) pinta(8, i, bit(i)); pinta(8, 7, bit(6)); pinta(8, 8, bit(7)); pinta(7, 8, bit(8)); for (let i = 9; i < 15; i++) pinta(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) pinta(n - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) pinta(8, n - 15 + i, bit(i)); pinta(8, n - 8, true);
  };
  formato(0);
  if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 0x1f25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const x = n - 11 + i % 3, y = Math.floor(i / 3), c = b >>> i & 1; pinta(x, y, c); pinta(y, x, c); } }
  // 4. Dados em ziguezague, de baixo para cima
  let i = 0; for (let d = n - 1; d >= 1; d -= 2) { if (d === 6) d = 5; for (let w = 0; w < n; w++) for (let j = 0; j < 2; j++) { const x = d - j, y = (d + 1 & 2) === 0 ? n - 1 - w : w; if (!fixo[y][x] && i < fila.length * 8) { g[y][x] = Boolean(fila[i >>> 3] >>> 7 - (i & 7) & 1); i++; } } }
  // 5. A máscara que deixa o desenho mais fácil de ler
  const M = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const aplicar = m => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fixo[y][x] && M[m](x, y) === 0) g[y][x] = !g[y][x]; };
  const pena = () => {
    let p = 0, pretos = 0; const linhas = [...g, ...g.map((_, x) => g.map(l => l[x]))];
    linhas.forEach(l => { let s = 1; for (let x = 1; x <= n; x++) { if (x < n && l[x] === l[x - 1]) s++; else { if (s >= 5) p += s - 2; s = 1; } } const t = l.map(Number).join(""); for (let x = 0; x + 11 <= n; x++) { const q = t.slice(x, x + 11); if (q === "10111010000" || q === "00001011101") p += 40; } });
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { pretos += g[y][x]; if (x && y && g[y][x] === g[y][x - 1] && g[y][x] === g[y - 1][x] && g[y][x] === g[y - 1][x - 1]) p += 3; }
    return p + Math.floor(Math.abs(pretos * 20 / (n * n) - 10)) * 10;
  };
  let melhor = 0, menor = Infinity; for (let m = 0; m < 8; m++) { aplicar(m); formato(m); const p = pena(); if (p < menor) { menor = p; melhor = m; } aplicar(m); } aplicar(melhor); formato(melhor); return g;
}
// Um desenho com a margem branca que o leitor precisa.
function desenharQr(texto, lado = 560) {
  const g = gradeQr(texto), q = Math.floor(lado / (g.length + 8)), t = q * (g.length + 8), tela = criar("canvas", { width: t, height: t, role: "img", "aria-label": "QR Code do Pix" }), c = tela.getContext("2d");
  c.fillStyle = "#fff"; c.fillRect(0, 0, t, t); c.fillStyle = "#000"; g.forEach((l, y) => l.forEach((p, x) => { if (p) c.fillRect((x + 4) * q, (y + 4) * q, q, q); })); return tela;
}
