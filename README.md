> **Situação atual:** `index.html` mostra a lista de preços do Documento Google publicado (somente leitura). O catálogo com busca, filtros e lista de orçamento continua no histórico do repositório (commit `307d1b7` e anteriores) e o servidor em `apps-script/`.

# Floritec — Catálogo de Peças

Catálogo público de peças para celular, em **https://catalogo.floritecpecas.com.br**. O site fica no **GitHub Pages** e os dados vêm de uma **Planilha Google**, lidos por um **Google Apps Script**.

```
Planilha Google ──► Apps Script (apps-script/) ──► ?p=dados (JSON) ──► Site (index.html, GitHub Pages)
                         └──► ?p=controle  página de controle com senha
```

## Arquivos

| Arquivo | Onde roda | O que é |
|---|---|---|
| `index.html` | GitHub Pages | Site público: busca, filtros, lista de orçamento pelo WhatsApp |
| `apps-script/Codigo.gs` | Apps Script | Configurações (`CONFIG`), leitura da planilha, cache, dados em JSON e página de controle |
| `apps-script/admin.html` | Apps Script | Página de controle com senha (edição da planilha) |

## Alterar o site (visual, textos fixos, busca)

Edite `index.html` e salve (commit) no GitHub. O site atualiza sozinho em cerca de 1 minuto.

## Alterar o Apps Script (CONFIG, textos do topo, contatos, página de controle)

1. Edite `apps-script/Codigo.gs` ou `apps-script/admin.html` aqui no GitHub.
2. Copie o conteúdo para o arquivo de mesmo nome no editor do Apps Script (`Código.gs` e `admin`).
3. Rode a função `limparCache` uma vez.
4. Implantar → Gerenciar implantações → lápis → Versão: **Nova versão** → Implantar (mantém a mesma URL).

## Configurações fora do código

O repositório pode ser público, então dados sensíveis ficam no Apps Script, em Configurações do projeto (engrenagem) → **Propriedades do script**:

| Propriedade | Valor |
|---|---|
| `ADMIN_SENHA` | senha da página de controle |
| `ID_PLANILHA` | trecho entre `/d/` e `/edit` na URL da planilha |

## Planilha

Aba `Dados`, linha 1 com os títulos:

```
Marca | Tipo | Modelo | Preço | Ativo | Código
```

- `Ativo` = "não" esconde a peça dos clientes
- `Código` é reservado para a futura integração com o Bling (não aparece para o público)

## Ajustes rápidos

- `API_DADOS` (no topo do script de `index.html`): URL da implantação do Apps Script + `?p=dados`
- `URL_SITE` (em `CONFIG`): endereço do site; o link antigo do Apps Script redireciona para ele
- Domínio: registro CNAME `catalogo` → `agatha-castro.github.io` na Hostinger (DNS de floritecpecas.com.br) e arquivo `CNAME` neste repositório
- `TEMA_NATAL`: `true`/`false` liga ou desliga a decoração de Natal
- `HERO_TITULO_1`, `HERO_TITULO_2`, `HERO_TEXTO`: textos do bloco principal (`\n` quebra a linha)
- `LOGO_URL`: `https://drive.google.com/thumbnail?id=ID&sz=w600` (arquivo compartilhado como "Qualquer pessoa com o link")
- `CACHE_SEGUNDOS`: tempo de atualização automática do catálogo

## Visibilidade

O site não aparece em buscadores (marcação `noindex` no `index.html`). Só acessa quem recebe o link. Não crie um `robots.txt` bloqueando o site: isso impediria o Google de ler a marcação `noindex`.

## Direitos

© Floritec. Todos os direitos reservados. Veja [LICENSE](LICENSE).
