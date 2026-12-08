/**
 * Floritec — servidor do catálogo (Google Apps Script).
 * Dados vêm de uma Planilha Google.
 *
 * O site público fica no GitHub Pages (index.html na raiz do repositório)
 * e busca os dados aqui. Endereços desta implantação:
 *   - URL com ?p=dados ...... dados do catálogo em JSON (usado pelo site)
 *   - URL com ?p=controle ... página de controle com senha (arquivo "admin")
 *   - URL sem nada .......... leva o visitante para o site (URL_SITE)
 *
 * Colunas sugeridas na aba "Dados" (linha 1 = títulos):
 *   Marca | Tipo | Modelo | Qualidade | Detalhes | Preço | Ativo | Código
 * A coluna "Código" (SKU do Bling, por exemplo) só aparece na página de controle;
 * ela serve para uma futura automação casar cada linha com o produto do Bling.
 *
 * Configurações que NÃO ficam no código (o repositório pode ser público).
 * Cadastre em Configurações do projeto (engrenagem) > Propriedades do script:
 *   ADMIN_SENHA ... senha da página de controle
 *   ID_PLANILHA ... trecho entre /d/ e /edit na URL da planilha
 */

const CONFIG = {
  ID_PLANILHA: '',                           // deixe vazio: o ID fica em Propriedades do script (ID_PLANILHA)
  URL_SITE: 'https://catalogo.floritecpecas.com.br/', // endereço do site público
  ABA: 'Dados',                              // nome da aba com os dados
  TITULO: 'Floritec — Consulta de Peças',

  // Colunas da tabela, na ordem. SÓ estas saem para o público.
  // Colunas vazias em todas as linhas (ex.: Preço) ficam escondidas na página pública.
  COLUNAS_PUBLICAS: ['Tipo', 'Marca', 'Modelo', 'Qualidade', 'Detalhes', 'Preço'],
  COLUNA_PILULAS: 'Marca',                   // vira os botões arredondados (Todas, Apple, Asus...)
  COLUNAS_FILTRO: ['Tipo', 'Qualidade'],     // viram menus de seleção ao lado
  ROTULOS_FILTRO: {                          // texto dos menus (opcional)
    'Marca': { rotulo: 'Marca', todos: 'Todas' },
    'Tipo': { rotulo: 'Tipo de peça', todos: 'Todos os tipos' },
    'Qualidade': { rotulo: 'Qualidade', todos: 'Todas' }
  },
  COLUNA_CHAVE: 'Modelo',                    // nome do item (usada na ordenação A–Z e na conferência de edição)
  COLUNA_DETALHE: 'Detalhes',                // aparece em letra menor, embaixo do modelo (ex.: C/A, 120HZ)
  COLUNA_PRECO: 'Preço',
  COLUNA_ATIVO: 'Ativo',                     // linhas com "não" ficam ocultas ('' para desativar)
  // Página de controle: colunas exibidas (na ordem) e quais podem ser alteradas
  COLUNAS_ADMIN: ['Tipo', 'Marca', 'Modelo', 'Qualidade', 'Detalhes', 'Preço', 'Código', 'Ativo'],
  COLUNAS_EDITAVEIS: ['Marca', 'Tipo', 'Modelo', 'Qualidade', 'Detalhes', 'Preço', 'Código', 'Ativo'],
  CACHE_SEGUNDOS: 600,                       // 10 minutos (o texto "a cada X minutos" da página acompanha este valor)

  // --- Lista de orçamento (mensagem do WhatsApp) ---
  COLUNAS_NOME: ['Marca', 'Tipo', 'Modelo', 'Qualidade', 'Detalhes'], // nome da peça na mensagem (ex.: "Samsung Tela A54 ZL C/A")
  LIMITE_LISTA: 25,                          // máximo de itens diferentes em uma lista (mantém a mensagem curta)

  // --- Visual e contato ---
  LOGO_URL: 'https://catalogo.floritecpecas.com.br/icones/logo.png', // usado na página de controle (o site usa os arquivos da pasta icones/)
  ICONE_WHATSAPP_URL: '',                    // opcional: link de uma imagem do ícone do WhatsApp (Drive). Vazio = ícone genérico de conversa
  COR_PRIMARIA: '#2bb7ba',                   // botões de filtro e destaques
  COR_TITULO: '#56d3d1',                     // cor da segunda linha do título principal
  COR_ESCURA: '#17292a',                     // fundo do bloco principal (texto branco por cima)
  WHATSAPP: '5548996156102',                 // só números: 55 + DDD + número
  WHATSAPP_MENSAGEM: 'Oi, vim pelo catálogo da Floritec e quero um orçamento.',
  TEXTO_BOTAO: 'Falar com a Floritec',

  HERO_BADGE: 'Catálogo atualizado',
  HERO_TITULO_1: 'A qualidade do serviço',   // primeira linha (branca)
  HERO_TITULO_2: 'começa pela peça!',        // segunda linha (cor de destaque)
  HERO_TEXTO: 'Pesquise por modelo, marca ou tipo de peça.\nEncontre o valor e solicite seu orçamento direto com a equipe Floritec.', // \n = quebra de linha
  TEMA_NATAL: true,                          // decoração de Natal no bloco principal (troque para false para tirar)

  ESTATISTICAS: [
    { valor: '90', titulo: 'Dias de garantia', texto: 'Conforme os termos do catálogo' },
    { valor: '3', titulo: 'Formas de entrega', texto: 'Motoboy, Sedex ou retirada' },
    { valor: '2', titulo: 'Unidades na região', texto: 'São José e Florianópolis' }
  ],

  // --- Horário de funcionamento (indicador "Aberto agora" no topo e linha no contato) ---
  // dias: 0 = domingo, 1 = segunda ... 6 = sábado. Horários de Brasília.
  HORARIOS: [
    { dias: [1, 2, 3, 4, 5], abre: '09:00', fecha: '18:00' },
    { dias: [6],             abre: '09:00', fecha: '13:00' }
  ],
  HORARIO_TEXTO: 'Seg. a sex. das 9h às 18h · Sáb. das 9h às 13h',
  HORARIO_AVISO: 'Feriados: sujeito a confirmação.',
  UNIDADES: [
    { nome: 'Matriz', local: 'Campinas, São José', endereco: 'Rua Elizeu Di Bernardi, 720 — 1º Andar, Sala 05' },
    { nome: 'Filial', local: 'Centro, Florianópolis', endereco: 'Rua Felipe Schmidt, 303 — 3º Andar, Sala 306' }
  ],
  EMAIL: 'floritecpecas@gmail.com',
  INSTAGRAM: 'floritecpecas',                 // só o nome de usuário, sem @
  SUBTITULO_RODAPE: 'Distribuidora de peças para celulares',
  AVISO_RODAPE: 'Preços e disponibilidade sujeitos a confirmação.',
  VERSAO_RODAPE: 'v.12/26',                  // este texto no rodapé é o acesso discreto à página de controle

  // --- Blocos de informação (podem ser editados ou removidos) ---
  // Para destacar um trecho em negrito, coloque entre asteriscos: 'A garantia é de *90 dias*.'
  // (vale também para HERO_TEXTO e AVISO_RODAPE)
  INFORMACOES: [
    {
      titulo: 'Formas de entrega',
      linhas: [
        'Entregas por motoboy próprio, Sedex ou retirada em uma de nossas unidades.'
      ]
    },
    {
      titulo: 'Formas de pagamento',
      linhas: [
        'Dinheiro, PIX e cartão de débito e crédito.'
      ]
    },
    {
      titulo: 'Termo de garantia',
      linhas: [
        'A garantia de peças e acessórios é de *90 dias*, conforme a legislação vigente.',
        'Não cobrimos peças com *danos* ou *avarias*, como: arranhões no display, vidro trincado ou quebrado, flex danificado, aro marcado ou arranhado, LCD manchado (vazamento de cristal líquido), peças com cola e peças sem o selo de garantia da empresa.',
        '*Displays sem aro:* a troca só é realizada se atender aos critérios acima.',
        'Use sempre película de proteção em displays. *Não aceitamos peças arranhadas.*'
      ]
    },
    {
      titulo: 'Trocas fora da garantia',
      linhas: [
        'O prazo para troca ou devolução de peças fora da garantia é de 3 dias úteis.',
        'O valor das peças devolvidas gera crédito para compras futuras ou troca por outros produtos.',
        'Os produtos devem estar com selos, película e embalagem intactos.'
      ]
    }
  ]
};

function doGet(e) {
  const pagina = e && e.parameter ? e.parameter.p : '';
  if (pagina === 'dados') {
    let corpo;
    try { corpo = getDados(); } catch (err) { corpo = { erro: 'Não foi possível carregar os dados.' }; }
    return ContentService.createTextOutput(JSON.stringify(corpo)).setMimeType(ContentService.MimeType.JSON);
  }
  if (pagina === 'controle') {
    return HtmlService.createHtmlOutputFromFile('admin')
      .setTitle('Controle — ' + CONFIG.TITULO)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
  // Endereço antigo: manda o visitante para o site novo
  const url = JSON.stringify(CONFIG.URL_SITE).replace(/</g, '\\u003c');
  return HtmlService.createHtmlOutput(
    '<base target="_top"><p style="font:16px sans-serif;text-align:center;margin-top:40px">' +
    'O catálogo mudou de endereço. <a id="ir">Abrir o catálogo</a></p>' +
    '<script>var u=' + url + ';document.getElementById("ir").href=u;try{window.top.location.replace(u)}catch(e){}</script>'
  ).setTitle(CONFIG.TITULO).addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* =====================  PÚBLICO  ===================== */

/** Chamada pela página. Usa cache para suportar muitos acessos simultâneos. */
function getDados() {
  const dados = lerCache_() || montarDados_();
  dados.urlAdmin = urlAdmin_(); // fora do cache: sempre o endereço atual da implantação
  return dados;
}

/** Lê a planilha, monta os dados públicos e guarda no cache. */
function montarDados_() {
  const aba = abrirAba_();
  const valores = aba.getDataRange().getDisplayValues(); // texto como aparece na planilha
  const cabecalho = valores[0].map(c => String(c).trim());
  const idxAtivo = CONFIG.COLUNA_ATIVO ? cabecalho.indexOf(CONFIG.COLUNA_ATIVO) : -1;

  const brutas = valores
    .slice(1)
    .filter(l => l.some(c => c !== ''))
    .filter(l => idxAtivo === -1 || String(l[idxAtivo]).trim().toLowerCase() !== 'não');

  // Só mostra colunas que existem e têm pelo menos um valor preenchido
  const colunas = CONFIG.COLUNAS_PUBLICAS.filter(c => {
    const i = cabecalho.indexOf(c);
    return i !== -1 && brutas.some(l => String(l[i]).trim() !== '');
  });
  const idx = colunas.map(c => cabecalho.indexOf(c));

  const minutos = Math.max(1, Math.round(CONFIG.CACHE_SEGUNDOS / 60));

  const payload = Object.assign(camposDados_(colunas), {
    linhas: brutas.map(l => idx.map(i => l[i])),
    titulo: CONFIG.TITULO,
    colunasNome: CONFIG.COLUNAS_NOME,
    limiteLista: CONFIG.LIMITE_LISTA,
    textoAtualizacao: 'Atualizado automaticamente a cada ' + minutos + (minutos === 1 ? ' minuto' : ' minutos'),
    logo: CONFIG.LOGO_URL,
    iconeWhatsapp: CONFIG.ICONE_WHATSAPP_URL,
    corPrimaria: CONFIG.COR_PRIMARIA,
    corTitulo: CONFIG.COR_TITULO,
    corEscura: CONFIG.COR_ESCURA,
    whatsapp: CONFIG.WHATSAPP,
    mensagem: CONFIG.WHATSAPP_MENSAGEM,
    textoBotao: CONFIG.TEXTO_BOTAO,
    heroBadge: CONFIG.HERO_BADGE,
    heroTitulo1: CONFIG.HERO_TITULO_1,
    heroTitulo2: CONFIG.HERO_TITULO_2,
    heroTexto: CONFIG.HERO_TEXTO,
    natal: CONFIG.TEMA_NATAL,
    estatisticas: CONFIG.ESTATISTICAS,
    horarios: CONFIG.HORARIOS,
    horarioTexto: CONFIG.HORARIO_TEXTO,
    horarioAviso: CONFIG.HORARIO_AVISO,
    unidades: CONFIG.UNIDADES,
    email: CONFIG.EMAIL,
    instagram: CONFIG.INSTAGRAM,
    subtituloRodape: CONFIG.SUBTITULO_RODAPE,
    avisoRodape: CONFIG.AVISO_RODAPE,
    versao: CONFIG.VERSAO_RODAPE,
    informacoes: CONFIG.INFORMACOES
  });

  gravarCache_(payload);
  return payload;
}

function camposDados_(colunas) {
  return {
    colunas: colunas,
    pilulas: colunas.indexOf(CONFIG.COLUNA_PILULAS),
    filtros: CONFIG.COLUNAS_FILTRO
      .filter(c => c !== CONFIG.COLUNA_PILULAS)
      .map(c => colunas.indexOf(c))
      .filter(i => i !== -1),
    rotulos: CONFIG.ROTULOS_FILTRO,
    colunaPreco: CONFIG.COLUNA_PRECO,
    colunaChave: CONFIG.COLUNA_CHAVE,
    colunaAtivo: CONFIG.COLUNA_ATIVO,
    colunaDetalhe: CONFIG.COLUNA_DETALHE || ''
  };
}

/* =====================  PÁGINA DE CONTROLE (?p=controle)  ===================== */

/** Endereço da página de controle (mesma implantação, com ?p=controle). */
function urlAdmin_() {
  const base = ScriptApp.getService().getUrl();
  return base ? base + '?p=controle' : '';
}

/** Dados de identidade para a tela de login da página de controle (não contém nada sensível). */
function getInfoAdmin() {
  return {
    titulo: CONFIG.TITULO,
    logo: CONFIG.LOGO_URL,
    corPrimaria: CONFIG.COR_PRIMARIA,
    urlSite: CONFIG.URL_SITE || ScriptApp.getService().getUrl() || ''
  };
}

/** Confere a senha (guardada em Propriedades do script) e devolve um token válido por 2 horas. */
function loginAdmin(senha) {
  const real = PropertiesService.getScriptProperties().getProperty('ADMIN_SENHA');
  if (!real) throw new Error('Senha de administrador não configurada.');

  const cache = CacheService.getScriptCache();
  const tentativas = Number(cache.get('adm_tent')) || 0;
  if (tentativas >= 5) throw new Error('Muitas tentativas. Aguarde 15 minutos.');

  if (hash_(String(senha)) !== hash_(real)) {
    cache.put('adm_tent', String(tentativas + 1), 900);
    throw new Error('Senha incorreta.');
  }
  cache.remove('adm_tent');
  const token = Utilities.getUuid() + Utilities.getUuid();
  cache.put('adm_' + token, '1', 7200);
  return token;
}

function sairAdmin(token) {
  CacheService.getScriptCache().remove('adm_' + token);
  return true;
}

/** Lista todas as linhas (inclusive as inativas) com o número da linha na planilha. Sem cache. */
function adminListar(token) {
  validar_(token);
  const aba = abrirAba_();
  const valores = aba.getDataRange().getDisplayValues();
  const cabecalho = valores[0].map(c => String(c).trim());

  const colunas = CONFIG.COLUNAS_ADMIN.filter(c => cabecalho.indexOf(c) !== -1);
  const idx = colunas.map(c => cabecalho.indexOf(c));

  const linhas = [], linhaIds = [];
  for (let r = 1; r < valores.length; r++) {
    if (!valores[r].some(c => c !== '')) continue;
    linhas.push(idx.map(i => valores[r][i]));
    linhaIds.push(r + 1); // número da linha na planilha (a linha 1 é o cabeçalho)
  }

  return Object.assign(camposDados_(colunas), {
    linhas: linhas,
    linhaIds: linhaIds,
    editaveis: CONFIG.COLUNAS_EDITAVEIS
  });
}

/** Altera uma célula de uma linha (apenas colunas listadas em COLUNAS_EDITAVEIS). */
function salvarCampo(token, linha, chaveEsperada, coluna, valor) {
  validar_(token);
  if (CONFIG.COLUNAS_EDITAVEIS.indexOf(coluna) === -1) throw new Error('Esta coluna não pode ser editada.');

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const aba = abrirAba_();
    const cabecalho = cabecalhoDe_(aba);
    const iCol = cabecalho.indexOf(coluna) + 1;
    const iChave = cabecalho.indexOf(CONFIG.COLUNA_CHAVE) + 1;
    if (!iCol || !iChave) throw new Error('Coluna não encontrada na planilha.');

    linha = Number(linha);
    if (!(linha >= 2 && linha <= aba.getLastRow())) throw new Error('Linha inválida.');

    // Confere se a linha ainda é a mesma (a planilha pode ter sido reordenada)
    const chaveAtual = String(aba.getRange(linha, iChave).getDisplayValue()).trim();
    if (chaveAtual !== String(chaveEsperada).trim()) {
      throw new Error('A planilha mudou. Saia e entre no modo edição de novo.');
    }

    const celula = aba.getRange(linha, iCol);
    let novo;
    if (coluna === CONFIG.COLUNA_PRECO) {
      novo = valorPreco_(valor, celula.getValue());
    } else if (coluna === CONFIG.COLUNA_ATIVO) {
      novo = String(valor).trim().toLowerCase() === 'não' ? 'não' : 'sim';
    } else {
      novo = limparTexto_(valor);
      if (coluna === CONFIG.COLUNA_CHAVE && !novo) throw new Error('O modelo não pode ficar vazio.');
    }
    celula.setValue(novo);
    SpreadsheetApp.flush();
    limparCache();
    return { valor: celula.getDisplayValue() };
  } finally {
    lock.releaseLock();
  }
}

/** Adiciona uma linha nova no fim da planilha. */
function adicionarItem(token, item) {
  validar_(token);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const aba = abrirAba_();
    const cabecalho = cabecalhoDe_(aba);
    if (!limparTexto_(item[CONFIG.COLUNA_CHAVE])) throw new Error('Informe o nome do modelo.');

    const ultima = aba.getLastRow();
    const linha = cabecalho.map((nome, i) => {
      if (nome === CONFIG.COLUNA_ATIVO) return 'sim';
      if (nome === CONFIG.COLUNA_PRECO) {
        const digitado = String(item[nome] || '').trim();
        if (!digitado) return '';
        const atual = ultima >= 2 ? aba.getRange(ultima, i + 1).getValue() : '';
        return valorPreco_(digitado, atual);
      }
      if (CONFIG.COLUNAS_ADMIN.indexOf(nome) !== -1) return limparTexto_(item[nome]);
      return '';
    });
    aba.appendRow(linha);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  limparCache();
  return true;
}

/* =====================  APOIO  ===================== */

function abrirAba_() {
  const id = PropertiesService.getScriptProperties().getProperty('ID_PLANILHA') || CONFIG.ID_PLANILHA;
  if (!id) throw new Error('ID da planilha não configurado (Propriedades do script > ID_PLANILHA).');
  const aba = SpreadsheetApp.openById(id).getSheetByName(CONFIG.ABA);
  if (!aba) throw new Error('Aba "' + CONFIG.ABA + '" não encontrada.');
  return aba;
}

function cabecalhoDe_(aba) {
  return aba.getRange(1, 1, 1, aba.getLastColumn()).getDisplayValues()[0].map(c => String(c).trim());
}

function validar_(token) {
  if (!token || CacheService.getScriptCache().get('adm_' + token) !== '1') {
    throw new Error('Sessão expirada. Entre novamente.');
  }
}

function hash_(texto) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, texto));
}

function limparTexto_(v) {
  const s = String(v == null ? '' : v).trim().slice(0, 200);
  if (/^[=+@]/.test(s)) throw new Error('Texto inválido (não pode começar com = + ou @).');
  return s;
}

function numeroDoTexto_(texto) {
  let s = String(texto).replace(/R\$/gi, '').replace(/\s/g, '');
  if (!s) return null;
  if (s.indexOf(',') !== -1) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^\d+(\.\d+)?$/.test(s) ? parseFloat(s) : null;
}

/** Mantém o mesmo estilo da célula: número se ela já guarda número; texto "R$ 0,00" se guarda texto. */
function valorPreco_(digitado, atual) {
  const n = numeroDoTexto_(digitado);
  if (n === null) throw new Error('Valor inválido. Use um formato como 60,00.');
  if (typeof atual === 'number') return n;
  return 'R$ ' + n.toFixed(2).replace('.', ',');
}

/* ---------- Cache em partes (cada item do cache aceita no máximo ~100 KB) ---------- */

const TAMANHO_PARTE = 80000;

function gravarCache_(obj) {
  const texto = JSON.stringify(obj);
  const partes = {};
  let n = 0;
  for (let i = 0; i < texto.length; i += TAMANHO_PARTE) {
    partes['dados_' + n] = texto.substring(i, i + TAMANHO_PARTE);
    n++;
  }
  partes['dados_n'] = String(n);
  try {
    CacheService.getScriptCache().putAll(partes, CONFIG.CACHE_SEGUNDOS);
  } catch (e) {
    // Se o cache falhar, a página continua funcionando, só mais lenta.
  }
}

function lerCache_() {
  const cache = CacheService.getScriptCache();
  const n = Number(cache.get('dados_n'));
  if (!n) return null;
  const chaves = [];
  for (let i = 0; i < n; i++) chaves.push('dados_' + i);
  const partes = cache.getAll(chaves);
  let texto = '';
  for (let i = 0; i < n; i++) {
    const p = partes['dados_' + i];
    if (p === undefined || p === null) return null;
    texto += p;
  }
  try { return JSON.parse(texto); } catch (e) { return null; }
}

/** Rode manualmente no editor para forçar a atualização imediata. */
function limparCache() {
  const cache = CacheService.getScriptCache();
  const n = Number(cache.get('dados_n')) || 0;
  const chaves = ['dados_n'];
  for (let i = 0; i < Math.max(n, 20); i++) chaves.push('dados_' + i);
  cache.removeAll(chaves);
}
