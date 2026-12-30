/* ============================================================
   js/conquistas.js  —  INSÍGNIAS E SELOS
   Atualizado em 30/12/2026 às 12:30
   Pódio e Melhor Partida vêm do torneio. Dois selos saem sozinhos
   dos resultados:
     Invicto     terminou o torneio sem perder, com 2 partidas ou mais
     Sequência   maior série de vitórias seguidas, a partir de 3
   W.O. não aumenta nem quebra a sequência, porque não houve partida.
   Mas quem faltou e perdeu por W.O. não termina invicto.
   ============================================================ */

const INSIGNIAS = [["campeao.webp", "Campeão"], ["vice.webp", "Vice-campeão"], ["terceiro.webp", "3º lugar"], ["melhor-partida.webp", "Melhor Partida"], ["invicto.webp", "Invicto"], ["sequencia.webp", "Sequência"]];
const SELO = { melhor: 3, invicto: 4, sequencia: 5 }, SEQUENCIA_MINIMA = 3;

// "2ª Edição Torneio OC Rapid..." vira "2ª Edição".
const nomeCurto = t => (/^\d+ª edição/i.exec(t.nome) || [t.nome])[0];
const mesmaPessoa = (a, b) => Boolean(a) && simplificar(a) === simplificar(b);
const doMaisNovo = lista => lista.filter(t => situacaoTorneio(t) === "finalizado").sort((a, b) => (lerData(b.inicio) || 0) - (lerData(a.inicio) || 0));

// Partidas de uma pessoa em um torneio, na ordem: 1 vitória, 0.5 empate, 0 derrota.
function partidasDe(nome, t) {
  return resolverTorneio(t).jogos.filter(j => j.pronto).flatMap(j => {
    const lado = mesmaPessoa(j.A.nome, nome) ? 0 : mesmaPessoa(j.B.nome, nome) ? 1 : -1;
    return lado < 0 ? [] : j.partidas.map((p, i) => ({ pontos: p[lado], wo: ehWo(j.resultados[i]), t }));
  });
}
function terminouInvicto(nome, t) {
  const l = partidasDe(nome, t);
  return resolverTorneio(t).completo && l.filter(x => !x.wo).length >= 2 && l.every(x => x.pontos > 0);
}
// Maior sequência de vitórias em todos os torneios, e a que está valendo agora.
function sequenciaDe(nome, torneios = LISTA_TORNEIOS) {
  let atual = 0, maior = 0, t = null;
  [...torneios].sort((a, b) => (lerData(a.inicio) || 0) - (lerData(b.inicio) || 0)).flatMap(x => partidasDe(nome, x)).forEach(p => {
    if (p.wo) return;
    atual = p.pontos === 1 ? atual + 1 : 0;
    if (atual > maior) { maior = atual; t = p.t; }
  });
  return { maior, atual, t };
}

// Tudo que a pessoa ganhou, do torneio mais novo ao mais antigo. A sequência vem no fim.
function conquistasDe(nome, torneios = LISTA_TORNEIOS) {
  const lista = doMaisNovo(torneios).flatMap(t => {
    const melhor = melhorPartidaDe(t);
    return [...(t.podio || []).map((p, i) => mesmaPessoa(p, nome) ? { i, t } : null),
      melhor && melhor.premiados.some(p => mesmaPessoa(p, nome)) ? { i: SELO.melhor, t } : null,
      terminouInvicto(nome, t) ? { i: SELO.invicto, t } : null].filter(Boolean);
  });
  const s = sequenciaDe(nome, torneios);
  if (s.maior >= SEQUENCIA_MINIMA) lista.push({ i: SELO.sequencia, t: s.t, quantas: s.maior, agora: s.atual === s.maior });
  return lista;
}
// O que cada insígnia diz, em duas linhas: título e detalhe.
const textoDaConquista = x => x.i === SELO.sequencia ? [`${x.quantas} seguidas`, "Vitórias"] : [INSIGNIAS[x.i][1], nomeCurto(x.t)];

function insignia(i, classe = "") {
  const img = criar("img", { classe: "insignia " + classe, src: caminhoImagem("insignias", INSIGNIAS[i][0]), alt: "", width: 400, height: 400, loading: "lazy" });
  img.addEventListener("error", () => img.remove());   // sem a imagem, fica só o texto
  return img;
}
