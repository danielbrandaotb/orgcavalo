/* ============================================================
   js/som.js  —  SOM DAS PEÇAS
   Atualizado em 02/01/2027 às 11:44
   Os sons são criados aqui, na hora: uma batida curta de madeira. Não há
   arquivo de áudio para baixar. Só tocam quando alguém mexe uma peça.
   ============================================================ */

const SOM = { c: null, ruido: null };

function ligarSom() {
  const Contexto = window.AudioContext || window.webkitAudioContext; if (!Contexto) return null;
  SOM.c ||= new Contexto(); if (SOM.c.state === "suspended") SOM.c.resume().catch(() => {}); return SOM.c;
}
function ruidoDe(c) {
  if (SOM.ruido?.sampleRate === c.sampleRate) return SOM.ruido;
  const b = c.createBuffer(1, c.sampleRate * 0.1, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return SOM.ruido = b;
}
// Uma batida de madeira: o estalo do toque e o corpo da peça, que some rápido.
//   tom: grave ou agudo.  forca: volume.  estalo: quanto aparece o toque.
function bater(c, quando, { tom = 210, forca = 0.5, estalo = 0.5, dura = 0.07 } = {}) {
  const corpo = c.createOscillator(), v = c.createGain(); corpo.type = "sine"; corpo.frequency.setValueAtTime(tom * 1.7, quando); corpo.frequency.exponentialRampToValueAtTime(tom, quando + 0.018);
  v.gain.setValueAtTime(0.0001, quando); v.gain.exponentialRampToValueAtTime(forca, quando + 0.002); v.gain.exponentialRampToValueAtTime(0.0001, quando + dura); corpo.connect(v).connect(c.destination); corpo.start(quando); corpo.stop(quando + dura + 0.01);
  const r = c.createBufferSource(), f = c.createBiquadFilter(), e = c.createGain(); r.buffer = ruidoDe(c); f.type = "bandpass"; f.frequency.value = tom * 8; f.Q.value = 0.9;
  e.gain.setValueAtTime(forca * estalo, quando); e.gain.exponentialRampToValueAtTime(0.0001, quando + 0.028); r.connect(f).connect(e).connect(c.destination); r.start(quando); r.stop(quando + 0.04);
}
// Um aviso curto, para xeque, promoção e fim.
function avisar(c, quando, nota, forca = 0.12, dura = 0.16) {
  const o = c.createOscillator(), v = c.createGain(); o.type = "triangle"; o.frequency.value = nota;
  v.gain.setValueAtTime(0.0001, quando); v.gain.exponentialRampToValueAtTime(forca, quando + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, quando + dura); o.connect(v).connect(c.destination); o.start(quando); o.stop(quando + dura + 0.02);
}
const SONS = {
  movimento: (c, t) => bater(c, t),
  captura: (c, t) => { bater(c, t, { tom: 260, forca: 0.6, estalo: 1.1, dura: 0.06 }); bater(c, t + 0.03, { tom: 180, forca: 0.35, estalo: 0.4 }); },
  roque: (c, t) => { bater(c, t); bater(c, t + 0.11, { tom: 190 }); },
  xeque: (c, t) => { bater(c, t, { tom: 240, forca: 0.55, estalo: 0.8 }); avisar(c, t + 0.03, 740); },
  promocao: (c, t) => { bater(c, t); avisar(c, t + 0.04, 523, 0.1); avisar(c, t + 0.12, 784, 0.1, 0.2); },
  pouco: (c, t) => [0, 0.16, 0.32].forEach(x => avisar(c, t + x, 880, 0.26, 0.1)),   // o relógio ficou vermelho
  fim: (c, t) => { bater(c, t, { forca: 0.55 }); [392, 494, 587].forEach(n => avisar(c, t + 0.08, n, 0.07, 0.42)); }
};
// Que som combina com o lance escrito: Nxf3+, O-O, e8=Q...
const somDoLance = san => /#/.test(san) ? "fim" : /\+/.test(san) ? "xeque" : /=/.test(san) ? "promocao" : /^O-O/.test(san) ? "roque" : /x/.test(san) ? "captura" : "movimento";
function tocarSom(nome) { if (!MESA.som || !SONS[nome]) return; try { const c = ligarSom(); if (c) SONS[nome](c, c.currentTime + 0.01); } catch { /* aparelho sem som */ } }
const tocarLance = san => { if (san) tocarSom(somDoLance(san)); };
// O navegador só libera o som depois do primeiro toque na página.
if (typeof document !== "undefined") document.addEventListener("pointerdown", () => { if (MESA.som && document.querySelector(".mesa")) ligarSom(); }, { passive: true });
