/* ============================================================
   js/site.js  —  LIGA O SITE (último arquivo a rodar)
   Atualizado em 30/12/2026 às 14:40
   Controla as abas, os links e o aviso, e chama os outros
   arquivos na ordem certa.
   ============================================================ */

const ABAS = {
  inicio:   "Organização Cavalo — Clube de Xadrez Online",
  membros:  "Membros — Organização Cavalo",
  ranking:  "Ranking — Organização Cavalo",
  torneios: "Torneios — Organização Cavalo",
  treinar:  "Treinar — Organização Cavalo",
  clube:    "Clube — Organização Cavalo",
  hall:     "Hall da Fama — Organização Cavalo"
};

// O endereço decide a aba: .../orgcavalo/#ranking abre o Ranking.
function abrirAba() {
  const pedida = location.hash.slice(1);
  const pagina = pedida.startsWith("torneio-");
  // #membro-OC-001 mora na aba Membros. #inscricao é um pedaço do Início.
  const aba = pagina ? "torneio" : /^membro-/i.test(pedida) ? "membros" : ABAS[pedida] ? pedida : "inicio";
  document.querySelectorAll(".aba").forEach(s => { s.hidden = s.id !== "aba-" + aba; });
  document.querySelectorAll("#menu a").forEach(a => {
    const minha = pagina || aba === "hall" ? "torneios" : aba, doClube = a.hash === "#clube" && ["membros", "ranking"].includes(aba);
    if (a.hash === "#" + minha || doClube) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  if (aba === "hall") mostrarHall();
  if (aba === "treinar") mostrarTreino();
  document.title = pagina ? mostrarChaveamento() : ABAS[aba];
  if (pedida === "inscricao") document.getElementById("inscricao").scrollIntoView(); else window.scrollTo(0, 0);
}

// Links de dados/config.js e partes ligadas ou desligadas do Início.
function aplicarAjustes() {
  document.querySelectorAll("[data-link]").forEach(a => {
    const url = CONFIG.links[a.dataset.link];
    if (/^https:\/\//.test(url || "")) a.href = url; else a.hidden = true;
  });
  document.querySelectorAll("[data-secao]").forEach(s => { if (CONFIG.secoes && CONFIG.secoes[s.dataset.secao] === false) s.hidden = true; });
  document.getElementById("rodape-data").textContent = "Atualizado em " + CONFIG.atualizadoEm;
}

// Recado no topo. Pode ter data para aparecer. Some depois da data ou quando o visitante fecha.
function mostrarAviso() {
  const { texto, link, desde, ate } = CONFIG.aviso || {}, caixa = document.getElementById("aviso");
  const comeco = lerData(desde), fim = lerData(ate);
  let fechado = "";
  try { fechado = localStorage.getItem("orgcavalo-aviso"); } catch { /* segue sem lembrar */ }
  if (!texto || fechado === texto || (comeco && Date.now() < comeco.getTime()) || (fim && Date.now() > fim.getTime() + (/\d:\d/.test(ate) ? 0 : 86400000))) return;
  caixa.replaceChildren(criar("p", {}, texto + " ", linkExterno(link, "", "Saiba mais") || ""),
    criar("button", { type: "button", "aria-label": "Fechar aviso", aoClicar: () => {
      caixa.hidden = true;
      try { localStorage.setItem("orgcavalo-aviso", texto); } catch { /* volta na próxima visita */ }
    } }, "×"));
  caixa.hidden = false;
}

// ---------- Ordem de execução ----------
window.addEventListener("hashchange", () => { document.getElementById("perfil").close(); abrirAba(); abrirMembroDoLink(); });
for (const id of ["perfil", "area-membro"]) document.getElementById(id).addEventListener("click", e => { if (e.target.id === id) e.target.close(); });
// Fechar um perfil aberto pelo link deixa o endereço na aba Membros.
document.getElementById("perfil").addEventListener("close", e => { if (!e.target.open && /^#membro-/i.test(location.hash)) history.replaceState(null, "", "#membros"); });
document.getElementById("botao-entrar").addEventListener("click", () => abrirArea());
document.getElementById("menu-eu").addEventListener("click", () => abrirArea());
document.getElementById("membros-busca").addEventListener("input", mostrarMembros);
// Clicar de novo em um link que já está no endereço também leva até lá.
document.querySelectorAll('a[href="#inscricao"]').forEach(a => a.addEventListener("click", () => { if (location.hash === "#inscricao") abrirAba(); }));
document.querySelector(".botao-tema").addEventListener("click", alternarTema);

abrirAba();                                          // 1. mostra a aba certa
aplicarTema(document.documentElement.dataset.tema);  // 2. tema, links e aviso
aplicarAjustes();
mostrarAviso();
mostrarTorneios();                                   // 3. torneios
mostrarMembros();                                    // 4. membros e medalhas
recomecarTabuleiro();                                // 5. desafio do cavalo
document.getElementById("tabuleiro-recomecar").addEventListener("click", recomecarTabuleiro);
prepararPartida();                                   // 6. partida em destaque
prepararDicas();                                     // 7. dicas das medalhas
prepararRanking();                                   // 8. busca e ordenação
atualizarRanking();                                  // 9. ranking
setInterval(atualizarRelogios, 1000);
if (location.hash === "#hall") mostrarHall();
abrirMembroDoLink();                                 // 10. perfil pedido no endereço
lembrarDeMim();                                      // 11. quem já entrou, formulário e check-in
mostrarMural(); mostrarInstalar(); mostrarConexao(); //     mural, desafio e aplicativo
prepararNovidades();                                 // 12. resultados novos, sem recarregar
