/* ============================================================
   js/chaves.js  —  MOTOR DO CHAVEAMENTO
   Atualizado em 26/12/2026 às 14:57
   Monta os jogos de cada formato, faz o vencedor avançar, decide
   as cores, pede revanche no empate e calcula classificação e pódio.
   O site e o painel usam este mesmo arquivo.

   COMO LER UM JOGO em dados/torneios.js:
     a, b        P3 = 3º da lista de jogadores, VJ1 = vencedor do J1,
                 DJ1 = derrotado do J1, C1 = 1º da fase suíça,
                 BYE = folga. Também aceita um nome direto.
     brancas     "a", "b" ou "" (alternância automática)
     resultados  na ordem a × b: "1-0", "0-1" ou "1/2". Quando alguém
                 falta: "1-0 WO", "0-1 WO" ou "WO" (faltaram os dois)
     rodada      só em suíço, pontos corridos e arena: o empate vale
   ============================================================ */

const PONTOS_RODADA = ["OCRR", "OCS", "OCSK", "OCA"];
const ehWo = r => /WO$/.test(r || "");
const placarDe = r => /^1-0/.test(r) ? [1, 0] : /^0-1/.test(r) ? [0, 1] : r === "WO" ? [0, 0] : [0.5, 0.5];

// Endereço da página do torneio: .../#torneio-2a-edicao
function idTorneio(t) {
  if (t.id) return t.id;
  const edicao = /^(\d+)\s*ª/.exec(t.nome || "");
  return edicao ? edicao[1] + "a-edicao" : (t.nome || "torneio").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);
}

// ---------- 1. MONTAR OS JOGOS ----------
const novoJogo = (n, fase, a, b, mais = {}) => ({ n, fase, a, b, brancas: /^P\d+$/.test(a) && !mais.rodada ? "a" : "", resultados: b === "BYE" ? ["1-0"] : [], ...mais });

// Lê a estrutura escrita em Formatos e regras: "J1 (Abertura I): P4 × P5".
function estruturaDoFormato(formatos, sigla, quantos) {
  const e = (formatos.find(f => f.sigla === sigla)?.estruturas || []).find(x => new RegExp(`(^|\\D)${quantos} jogadores`).test(x.titulo));
  if (!e) return null;
  return e.jogos.map(linha => {
    const m = /^J(\d+)\s*\(([^)]*)\)\s*:\s*(\S+)\s*[×xX]\s*(\S+)/.exec(linha);
    if (!m) throw new Error(`não entendi a linha “${linha}” da estrutura`);
    return novoJogo(Number(m[1]), m[2], m[3], m[4]);
  });
}

// Eliminação direta para qualquer quantidade; sobra vira folga dos primeiros da lista.
function eliminatoria(quantos, inicio = 1, entrada = i => "P" + i) {
  let casas = [1, 2];
  while (casas.length < quantos) casas = casas.flatMap(c => [c, casas.length * 2 + 1 - c]);
  let vagas = casas.map(c => c <= quantos ? entrada(c) : null), n = inicio;
  const jogos = [], nomes = { 2: "Final", 4: "Semifinal", 8: "Quartas", 16: "Oitavas" };
  while (vagas.length > 1) {
    const proximas = [], total = vagas.length;
    if (total === 2 && quantos >= 4) jogos.push(novoJogo(n++, "3º lugar", "DJ" + (n - 3), "DJ" + (n - 2)));
    for (let i = 0; i < total; i += 2) {
      const [a, b] = [vagas[i], vagas[i + 1]];
      if (!a || !b) { proximas.push(a || b); continue; }
      jogos.push(novoJogo(n, total === 2 ? "Final" : `${nomes[total] || `Fase de ${total}`} ${i / 2 + 1}`, a, b));
      proximas.push("VJ" + n++);
    }
    vagas = proximas;
  }
  return jogos;
}

// Todos contra todos, pelo método do rodízio.
function pontosCorridos(quantos, idaEVolta) {
  let mesa = Array.from({ length: quantos }, (_, i) => "P" + (i + 1));
  if (quantos % 2) mesa.push(null);
  const jogos = [], rodadas = mesa.length - 1;
  for (let volta = 0; volta < (idaEVolta ? 2 : 1); volta++) {
    for (let r = 0; r < rodadas; r++) {
      for (let i = 0; i < mesa.length / 2; i++) {
        let [a, b] = [mesa[i], mesa[mesa.length - 1 - i]];
        if (!a || !b) continue;
        if ((i === 0 && r % 2 === 1) !== Boolean(volta)) [a, b] = [b, a];
        const rodada = volta * rodadas + r + 1;
        jogos.push(novoJogo(jogos.length + 1, "Rodada " + rodada, a, b, { rodada, brancas: idaEVolta ? "a" : "" }));
      }
      mesa = [mesa[0], mesa.at(-1), ...mesa.slice(1, -1)];
    }
  }
  return jogos;
}

const rodadasPadrao = quantos => Math.max(3, Math.ceil(Math.log2(quantos)));

function montarChaveamento(t, formatos) {
  const quantos = (t.jogadores || []).length;
  if (quantos < 2) throw new Error("escolha pelo menos 2 jogadores");
  if (t.formato === "OCA") return [];
  if (t.formato === "OCRR") return pontosCorridos(quantos, t.idaEVolta);
  if (t.formato === "OCS" || t.formato === "OCSK") {
    const avancam = t.avancam || 4;
    if (t.formato === "OCSK" && quantos <= avancam) throw new Error(`o Swiss-Knockout precisa de pelo menos ${avancam + 1} jogadores, porque ${avancam} avançam`);
    return emparceirarRodada({ ...t, jogos: [] }, 1);
  }
  const pronta = estruturaDoFormato(formatos, t.formato, quantos);
  if (pronta) return pronta;
  if (t.formato === "OCDE") {
    const ha = (formatos.find(f => f.sigla === "OCDE")?.estruturas || []).map(e => (/(\d+) jogadores/.exec(e.titulo) || [])[1]).filter(Boolean);
    throw new Error(`o Double Elimination do clube tem estrutura para ${ha.join(" ou ")} jogadores, e há ${quantos}. Para outra quantidade, crie a estrutura em Formatos e regras`);
  }
  return eliminatoria(quantos);
}

// ---------- 2. RESOLVER: quem joga, quem venceu, com que cor ----------
function resolverTorneio(t) {
  const jogadores = t.jogadores || [], feitos = new Map(), cores = new Map();
  const lista = [...(t.jogos || [])].sort((x, y) => x.n - y.n);
  const historico = nome => { if (!cores.has(nome)) cores.set(nome, []); return cores.get(nome); };
  const daFase = () => {
    const fase = [...feitos.values()].filter(j => j.rodada);
    return { pronta: fase.length > 0 && lista.filter(j => j.rodada).every(j => feitos.get(j.n)?.decidido), tabela: classificar(jogadores, fase, t.formato) };
  };
  const lado = ref => {
    const m = /^(P|VJ|DJ|C)(\d+)$/.exec(ref || ""), n = m && Number(m[2]);
    if (ref === "BYE") return { nome: "", texto: "Folga", folga: true };
    if (!m) return { nome: ref || "", texto: ref || "A definir" };
    if (m[1] === "P") return { nome: jogadores[n - 1] || "", texto: jogadores[n - 1] || `Jogador ${n}` };
    if (m[1] === "C") { const f = daFase(), q = f.pronta && f.tabela[n - 1]; return { nome: q ? q.nome : "", texto: q ? q.nome : `${n}º da fase suíça` }; }
    const j = feitos.get(n), nome = j && (m[1] === "VJ" ? j.vencedor : j.perdedor);
    // W.O. duplo: ninguém sai deste jogo, e quem viria enfrentar passa direto.
    if (j && j.decidido && !nome) return { nome: "", texto: "Ninguém", vazio: true };
    return { nome: nome || "", texto: nome || `${m[1] === "VJ" ? "Vencedor" : "Derrotado"} do J${n}` };
  };
  for (const j of lista) {
    const A = lado(j.a), B = lado(j.b);
    // Sem adversário, passa direto. Se faltam os dois lados, o jogo não acontece.
    const passou = (A.vazio && (B.vazio || B.nome)) || (B.vazio && A.nome) ? (A.vazio && B.vazio ? "ninguem" : A.vazio ? "b" : "a") : "";
    const folga = Boolean(A.folga || B.folga || passou), wo = ehWo((j.resultados || []).at(-1)), duplo = wo && j.resultados.at(-1) === "WO";
    const partidas = (j.resultados || []).map(placarDe), soma = i => partidas.reduce((s, p) => s + p[i], 0);
    const minimo = !j.rodada && t.idaEVolta ? 2 : 1, a = soma(0), b = soma(1);
    const decidido = Boolean(passou) || wo || partidas.length >= minimo && (Boolean(j.rodada) || a !== b);
    const revanche = !decidido && !j.rodada && partidas.length >= minimo && a === b;
    // Cor da 1ª partida: marcada à mão ou por alternância. Nas seguintes, inverte.
    let primeira = j.brancas;
    if (!primeira) {
      const [ha, hb] = [historico(A.nome || "?a" + j.n), historico(B.nome || "?b" + j.n)], saldo = h => h.reduce((s, c) => s + (c === "b" ? 1 : -1), 0);
      primeira = saldo(ha) !== saldo(hb) ? (saldo(ha) < saldo(hb) ? "a" : "b") : ha.at(-1) !== hb.at(-1) && ha.length && hb.length ? (ha.at(-1) === "p" ? "a" : "b") : "a";
    }
    const total = Math.max(partidas.length + (decidido ? 0 : 1), 1);
    const brancasPorPartida = Array.from({ length: total }, (_, i) => i % 2 ? (primeira === "a" ? "b" : "a") : primeira);
    if (!folga && !wo) brancasPorPartida.forEach(c => { if (A.nome) historico(A.nome).push(c === "a" ? "b" : "p"); if (B.nome) historico(B.nome).push(c === "b" ? "b" : "p"); });
    const venceu = passou ? (passou === "ninguem" ? "" : passou) : decidido && a !== b ? (a > b ? "a" : "b") : "";
    feitos.set(j.n, {
      ...j, A, B, folga, passou, wo: wo ? (duplo ? "duplo" : "simples") : "", partidas, pontosA: a, pontosB: b, decidido, revanche, brancasPorPartida, venceu,
      pronto: Boolean(A.nome && B.nome) && !folga,
      vencedor: venceu ? (venceu === "a" ? A.nome : B.nome) : "", perdedor: venceu ? (venceu === "a" ? B.nome : A.nome) : ""
    });
  }
  const jogos = [...feitos.values()], fase = daFase(), mata = jogos.filter(j => !j.rodada);
  const completo = t.formato === "OCA" ? Boolean(t.encerrado)
    : jogos.length > 0 && jogos.every(j => j.decidido)
      && (t.formato !== "OCS" || Math.max(...jogos.map(j => j.rodada)) >= (t.rodadas || rodadasPadrao(jogadores.length)))
      && (t.formato !== "OCSK" || mata.length > 0);
  return { jogos, completo, classificacao: fase.tabela, podio: completo ? podioDe(jogos, mata, fase.tabela) : null };
}

// Pódio: final, disputa do 3º lugar ou, sem mata-mata, a classificação.
function podioDe(jogos, mata, tabela) {
  if (!mata.length) return [0, 1, 2].map(i => tabela[i]?.nome || "");
  const final = mata.at(-1), terceiro = mata.find(j => /3º lugar/i.test(j.fase));
  // Se o vencedor desse jogo ainda vai à final, o 3º é quem perdeu.
  const segue = terceiro && mata.some(j => [j.a, j.b].includes("VJ" + terceiro.n));
  // Com 3 jogadores não há disputa de 3º: é quem perdeu a semifinal.
  const semi = mata.filter(j => !j.folga && [final.a, final.b].includes("VJ" + j.n));
  const finalistas = [final.vencedor, final.perdedor], livre = n => n && !finalistas.includes(n);
  // Veio quem jogou alguma partida ou ganhou por W.O.
  const veio = n => jogos.some(j => !j.folga && [j.A.nome, j.B.nome].includes(n) && (j.partidas.length > (j.wo ? 1 : 0) || j.vencedor === n));
  const nome = terceiro ? (segue ? terceiro.perdedor : terceiro.vencedor) : semi.length === 1 ? semi[0].perdedor : tabela.find(x => x.jogos && livre(x.nome))?.nome || "";
  // Se a vaga ficou sem dono ou com quem faltou, o 3º é o último que caiu antes.
  const outro = () => [...mata].reverse().find(j => livre(j.perdedor) && veio(j.perdedor))?.perdedor || "";
  return [...finalistas, jogos.some(j => j.wo) && !veio(nome) ? outro() : nome];
}

// Pontos, depois força dos adversários, vitórias e ordem da lista.
function classificar(jogadores, jogos, formato) {
  const tab = new Map(jogadores.map((nome, i) => [nome, { nome, ordem: i, pontos: 0, v: 0, e: 0, d: 0, jogos: 0, contra: [], desempate: 0, folgas: 0 }]));
  const pegar = nome => { if (!tab.has(nome)) tab.set(nome, { nome, ordem: tab.size, pontos: 0, v: 0, e: 0, d: 0, jogos: 0, contra: [], desempate: 0, folgas: 0 }); return tab.get(nome); };
  jogos.forEach(j => {
    if (j.folga) { const n = j.A.nome || j.B.nome; if (n) { pegar(n).pontos += 1; pegar(n).folgas += 1; } return; }
    if (!j.A.nome || !j.B.nome) return;
    j.partidas.forEach(([pa, pb]) => [[pegar(j.A.nome), pa, j.B.nome], [pegar(j.B.nome), pb, j.A.nome]].forEach(([x, p, outro]) => {
      x.pontos += p; x.jogos += 1; x[p === 1 ? "v" : p ? "e" : "d"] += 1; x.contra.push([outro, p]);
    }));
  });
  const linhas = [...tab.values()];
  linhas.forEach(x => { x.desempate = x.contra.reduce((s, [outro, p]) => s + tab.get(outro).pontos * (formato === "OCRR" ? p : 1), 0); });
  return linhas.sort((x, y) => y.pontos - x.pontos || y.desempate - x.desempate || y.v - x.v || x.ordem - y.ordem);
}

// ---------- 3. SISTEMA SUÍÇO ----------
// Junta quem tem pontuação parecida, sem repetir confronto.
function emparceirarRodada(t, rodada) {
  const r = resolverTorneio(t), anteriores = r.jogos.filter(j => j.rodada && j.rodada < rodada);
  const ref = nome => "P" + (t.jogadores.indexOf(nome) + 1), jaJogou = new Set(anteriores.flatMap(j => [`${j.A.nome}|${j.B.nome}`, `${j.B.nome}|${j.A.nome}`]));
  let fila = classificar(t.jogadores, anteriores, t.formato), n = Math.max(0, ...(t.jogos || []).map(j => j.n));
  const pares = [];
  let folga = null;
  if (fila.length % 2) { folga = [...fila].reverse().find(x => !x.folgas) || fila.at(-1); fila = fila.filter(x => x !== folga); }
  fila = fila.map(x => x.nome);
  if (rodada === 1) { const m = fila.length / 2; for (let i = 0; i < m; i++) pares.push([fila[i], fila[i + m]]); }
  else {
    const casar = (resto, repete) => {
      if (!resto.length) return [];
      const [a, ...outros] = resto;
      for (const b of outros) {
        if (!repete && jaJogou.has(`${a}|${b}`)) continue;
        const fim = casar(outros.filter(x => x !== b), repete);
        if (fim) return [[a, b], ...fim];
      }
      return null;
    };
    pares.push(...(casar(fila, false) || casar(fila, true)));
  }
  const jogos = pares.map(([a, b]) => novoJogo(++n, "Rodada " + rodada, ref(a), ref(b), { rodada }));
  if (folga) jogos.push(novoJogo(++n, "Rodada " + rodada, ref(folga.nome), "BYE", { rodada }));
  return jogos;
}

// Depois de cada resultado: cria a próxima rodada do suíço e o mata-mata do OCSK.
function avancarTorneio(t) {
  if (t.formato !== "OCS" && t.formato !== "OCSK") return;
  const limite = t.rodadas || rodadasPadrao(t.jogadores.length);
  const temResultado = l => l.some(j => j.b !== "BYE" && j.resultados.length), daRodada = r => t.jogos.filter(j => j.rodada === r);
  const pronta = r => { const l = daRodada(r); return l.length > 0 && l.every(j => j.resultados.length); };
  // Mata-mata ou última rodada sem resultado podem ser refeitos se algo mudou antes.
  const mata = t.jogos.filter(j => !j.rodada);
  if (mata.length && !temResultado(mata) && !mata.some(j => j.manual)) t.jogos = t.jogos.filter(j => j.rodada);
  let ultima = Math.max(0, ...t.jogos.map(j => j.rodada || 0));
  while (ultima > 1 && !t.jogos.some(j => !j.rodada) && !temResultado(daRodada(ultima)) && !daRodada(ultima).some(j => j.manual)) { t.jogos = t.jogos.filter(j => j.rodada !== ultima); ultima--; }
  if (ultima < limite && pronta(ultima)) t.jogos.push(...emparceirarRodada(t, ultima + 1));
  else if (t.formato === "OCSK" && ultima >= limite && pronta(ultima) && !t.jogos.some(j => !j.rodada))
    t.jogos.push(...eliminatoria(t.avancam || 4, Math.max(...t.jogos.map(j => j.n)) + 1, i => "C" + i));
}

// Do 4º lugar em diante, quando o torneio termina. No mata-mata, quem caiu
// na mesma altura divide a colocação. Nas rodadas, vale a classificação.
function demaisColocados(t, r, podio) {
  if (!r.completo) return [];
  const nomes = [], juntar = n => { if (n && !nomes.some(x => simplificar(x) === simplificar(n))) nomes.push(n); };
  (t.jogadores || []).forEach(juntar);
  r.jogos.forEach(j => { juntar(j.A.nome); juntar(j.B.nome); });
  const altura = new Map(), mata = r.jogos.filter(j => !j.rodada);
  mata.forEach(j => altura.set(j.n, 1 + Math.max(0, ...[j.a, j.b].map(x => altura.get(Number((/^[VD]J(\d+)$/.exec(x) || [])[1])) || 0))));
  const noPodio = (podio || []).filter(Boolean), lista = nomes.filter(n => !noPodio.some(p => simplificar(p) === simplificar(n))).map(nome => {
    const queda = mata.filter(j => j.perdedor === nome || (j.wo === "duplo" && [j.A.nome, j.B.nome].includes(nome))).at(-1), i = r.classificacao.findIndex(x => x.nome === nome);
    return { nome, nota: queda ? 1000 + altura.get(queda.n) : r.jogos.some(j => j.rodada) ? 999 - i : 0 };
  }).sort((a, b) => b.nota - a.nota);
  lista.forEach((x, i) => { x.lugar = i && lista[i - 1].nota === x.nota ? lista[i - 1].lugar : noPodio.length + 1 + i; });
  return lista;
}

// ---------- 4. ESTATÍSTICAS ----------
// O ranking só soma torneio terminado e com a permissão dada no painel.
const contaAgora = t => t.contaNoRanking !== false && Boolean(t.somadoEm) && resolverTorneio(t).completo;

// Jogos que tiveram empate, com a frase que aparece no site e no painel.
function empatesDe(r) {
  return r.jogos.filter(j => !j.folga && j.pronto && j.partidas.some(p => p[0] === 0.5)).map(j => {
    const quantos = j.partidas.filter(p => p[0] === 0.5).length, vezes = quantos === 1 ? "1 empate" : `${quantos} empates`;
    const frase = j.rodada ? "Empate, meio ponto para cada um."
      : j.revanche ? `${vezes}. Falta a revanche.`
      : `${vezes}, e ${j.vencedor} venceu ${quantos === 1 ? "a revanche" : "a última revanche"}.`;
    return { n: j.n, fase: j.fase, quantos, jogo: `${j.A.nome} × ${j.B.nome}`, frase, revanche: j.revanche };
  });
}
// "10 partidas, 1 W.O., 2 empates"
function resumoPartidas(r) {
  const n = r.jogos.filter(j => !j.folga).reduce((s, j) => s + j.partidas.length - (j.wo ? 1 : 0), 0), wo = r.jogos.filter(j => j.wo).length, e = empatesDe(r).reduce((s, x) => s + x.quantos, 0);
  return n || wo ? `${n} ${n === 1 ? "partida" : "partidas"}, ${wo ? `${wo} W.O., ` : ""}${e ? `${e} ${e === 1 ? "empate" : "empates"}` : "nenhum empate"}` : "";
}

// Soma vitórias, empates e derrotas de cada jogador. Folga não conta.
// No W.O., quem veio ganha a vitória e quem faltou leva a derrota.
function estatisticas(torneios, servem = () => true) {
  const m = new Map(), pegar = nome => { const k = simplificar(nome); if (!m.has(k)) m.set(k, { v: 0, e: 0, d: 0, torneios: 0, titulos: "", contra: new Map() }); return m.get(k); };
  let partidas = 0;
  torneios.filter(servem).forEach(t => {
    const jogaram = new Set();
    resolverTorneio(t).jogos.filter(j => j.pronto).forEach(j => j.partidas.forEach(([pa, pb]) => {
      partidas++;
      [[j.A.nome, pa, j.B.nome], [j.B.nome, pb, j.A.nome]].forEach(([nome, p, outro]) => {
        const x = pegar(nome), tipo = p === 1 ? "v" : p ? "e" : "d";
        x[tipo]++; jogaram.add(simplificar(nome));
        const c = x.contra.get(outro) || { v: 0, e: 0, d: 0 }; c[tipo]++; x.contra.set(outro, c);
      });
    }));
    jogaram.forEach(k => { m.get(k).torneios++; });
    (t.podio || []).forEach((nome, i) => { if (nome) pegar(nome).titulos += ["🥇", "🥈", "🥉"][i]; });
  });
  m.forEach(x => { x.titulos = ["🥇", "🥈", "🥉"].map(k => k.repeat(x.titulos.split(k).length - 1)).join(""); });
  return { de: nome => m.get(simplificar(nome)) || { v: 0, e: 0, d: 0, torneios: 0, titulos: "", contra: new Map() }, partidas };
}

// ---------- 5. ETAPAS, para desenhar em colunas ----------
function etapasDe(jogos) {
  const tipo = f => /abertura/i.test(f) ? "Abertura" : /sobreviv/i.test(f) ? "Sobrevivência" : /final (superior|inferior|lower|upper)|^final|grande final|3º lugar/i.test(f) ? "Finais" : /semi|repesc/i.test(f) ? "meio" : f.replace(/\s*\S+$/, "") || f;
  const grupos = [];
  // Em chaves grandes, um jogo que depende de outro da mesma coluna abre uma coluna nova.
  const depende = (j, g) => jogos.length > 12 && !j.rodada && g.tipo !== "Finais" && g.jogos.some(x => [j.a, j.b].some(ref => ref === "VJ" + x.n || ref === "DJ" + x.n));
  jogos.forEach(j => { const q = j.rodada ? j.fase : tipo(j.fase), g = grupos.at(-1); if (g && g.tipo === q && !depende(j, g)) g.jogos.push(j); else grupos.push({ tipo: q, jogos: [j] }); });
  const partes = {}, iguais = q => grupos.filter(g => g.tipo === q).length;
  return grupos.map(g => {
    if (g.tipo !== "meio" && iguais(g.tipo) > 1) { partes[g.tipo] = (partes[g.tipo] || 0) + 1; return { jogos: g.jogos, titulo: `${g.tipo}, ${partes[g.tipo]}ª parte` }; }
    const semi = g.jogos.some(j => /semi/i.test(j.fase)), rep = g.jogos.some(j => /repesc/i.test(j.fase));
    return { jogos: g.jogos, titulo: g.tipo === "meio" ? (semi && rep ? "Semifinais e repescagem" : semi ? "Semifinais" : "Repescagem") : g.tipo };
  });
}

// ---------- Melhor Partida ----------
// Prêmio de honra: não conta no ranking nem na colocação. O torneio guarda
// só o jogo e a partida; quem ganha sai do resultado (em empate, os dois).
function melhorPartidaDe(t, r = resolverTorneio(t)) {
  const m = t.melhorPartida, j = m && r.jogos.find(x => x.n === m.jogo), pontos = j && j.partidas[m.partida - 1];
  if (!pontos) return null;
  const [a, b] = pontos, brancasA = j.brancasPorPartida[m.partida - 1] === "a", pgns = t.jogos.find(x => x.n === j.n).pgns || [];
  return { jogo: j, premiados: a === b ? [j.A.nome, j.B.nome] : [a > b ? j.A.nome : j.B.nome], brancas: (brancasA ? j.A : j.B).nome, pretas: (brancasA ? j.B : j.A).nome, pgn: pgns[m.partida - 1] || "" };
}
