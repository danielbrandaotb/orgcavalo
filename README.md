# Organização Cavalo

Site oficial da **Organização Cavalo**, clube de xadrez online fundado em Parnaíba (PI) em 2026.

**Site no ar:** <https://danielbrandaotb.github.io/orgcavalo/>

## O que tem no site

- Próximo torneio com contagem regressiva e histórico de pódios
- Ranking lido ao vivo de uma planilha do Google
- Membros com perfil, medalhas e rating do Chess.com
- Formatos oficiais e regulamento

## Como atualizar

Abra o painel: <https://danielbrandaotb.github.io/orgcavalo/painel.html>

Ele monta o arquivo pronto para colar aqui no GitHub. O painel não publica nada sozinho.

| Quero mudar | Onde |
|---|---|
| Torneios e pódios | `dados/torneios.js` |
| Membros | `dados/membros.js` |
| Resultados do ranking | planilha do Google |
| Links, planilha e versão | `dados/config.js` |
| Formatos e regras | `dados/formatos.js` |
| Textos do Início | `index.html` (procure `PODE EDITAR`) |
| Cores | `css/estilo.css`, bloco 1 |

## Estrutura

```
index.html      estrutura do site
painel.html     painel de edição
dados/          o que muda no dia a dia
js/             funcionamento
css/            aparência e fontes
img/            logo, membros e torneios
```

Histórico de versões em [CHANGELOG.md](CHANGELOG.md).
