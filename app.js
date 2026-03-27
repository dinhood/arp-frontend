const API_URL = "http://localhost:8000";

/* ====================================================== */
/* REFERÊNCIAS GERAIS DO DOM */
/* ====================================================== */
const mensagemEl = document.getElementById("mensagem");

const viewHomeEl = document.getElementById("view-home");
const viewModuloEl = document.getElementById("view-modulo");

const tituloModuloEl = document.getElementById("titulo-modulo");
const subtituloModuloEl = document.getElementById("subtitulo-modulo");
const btnAtalhoModuloEl = document.getElementById("btn-atalho-modulo");

const resumoTotalProdutosEl = document.getElementById("resumo-total-produtos");
const resumoTotalInsumosEl = document.getElementById("resumo-total-insumos");
const resumoItensCadastradosEl = document.getElementById("resumo-itens-cadastrados");
const resumoTotalVendasEl = document.getElementById("resumo-total-vendas");

const listaProdutosEl = document.getElementById("lista-produtos");
const listaVendasEl = document.getElementById("lista-vendas");
const listaInsumosEl = document.getElementById("lista-insumos");

const selectProdutoVendaEl = document.getElementById("produto-venda");
const selectInsumoProdutoEl = document.getElementById("insumo-produto");

const formProduto = document.getElementById("form-produto");
const formVenda = document.getElementById("form-venda");
const formInsumo = document.getElementById("form-insumo");

const produtoIdEl = document.getElementById("produto-id");
const nomeEl = document.getElementById("nome");
const codigoEl = document.getElementById("codigo");
const quantidadeEl = document.getElementById("quantidade");
const quantidadeVendaEl = document.getElementById("quantidade-venda");

const insumoIdEl = document.getElementById("insumo-id");
const descricaoInsumoEl = document.getElementById("descricao-insumo");
const fornecedorInsumoEl = document.getElementById("fornecedor-insumo");
const quantidadeInsumoEl = document.getElementById("quantidade-insumo");
const cepInsumoEl = document.getElementById("cep-insumo");
const ruaInsumoEl = document.getElementById("rua-insumo");
const bairroInsumoEl = document.getElementById("bairro-insumo");
const cidadeInsumoEl = document.getElementById("cidade-insumo");
const estadoInsumoEl = document.getElementById("estado-insumo");

const quantidadeInsumoProdutoEl = document.getElementById("quantidade-insumo-produto");
const listaInsumosProdutoEl = document.getElementById("lista-insumos-produto");

const btnCancelarEdicao = document.getElementById("btn-cancelar-edicao");
const btnCancelarEdicaoInsumo = document.getElementById("btn-cancelar-edicao-insumo");
const btnBuscarCep = document.getElementById("btn-buscar-cep");

const btnRecarregarProdutos = document.getElementById("btn-recarregar-produtos");
const btnRecarregarVendas = document.getElementById("btn-recarregar-vendas");
const btnRecarregarInsumos = document.getElementById("btn-recarregar-insumos");
const btnAdicionarInsumoProduto = document.getElementById("btn-adicionar-insumo-produto");

/* ====================================================== */
/* ESTADO DA APLICAÇÃO */
/* ====================================================== */
let insumosDisponiveis = [];
let insumosSelecionadosProduto = [];

let produtosCache = [];
let insumosCache = [];
let vendasCache = [];

let graficoProdutos = null;
let graficoInsumos = null;
let moduloAtual = null;

/* ====================================================== */
/* CONFIGURAÇÃO DOS MÓDULOS */
/* ====================================================== */
const configuracaoModulos = {
  produtos: {
    titulo: "Módulo de Produtos",
    subtitulo: "Acompanhe o estoque de produtos e faça o cadastro de novos itens.",
    abas: ["estoque", "produto"],
    atalhoLabel: "Novo Produto",
    atalhoAba: "produto",
    abaInicial: "estoque",
  },
  insumos: {
    titulo: "Módulo de Insumos",
    subtitulo: "Gerencie insumos, fornecedores e estoque disponível.",
    abas: ["estoque-insumos", "insumos"],
    atalhoLabel: "Novo Insumo",
    atalhoAba: "insumos",
    abaInicial: "estoque-insumos",
  },
  vendas: {
    titulo: "Módulo de Vendas",
    subtitulo: "Registre vendas e acompanhe o histórico de saídas do estoque.",
    abas: ["venda", "historico"],
    atalhoLabel: "Nova Venda",
    atalhoAba: "venda",
    abaInicial: "venda",
  },
};

/* ====================================================== */
/* FUNÇÕES AUXILIARES */
/* ====================================================== */
function extrairMensagemErro(data) {
  if (!data) return "Erro desconhecido";
  if (typeof data.detail === "string") return data.detail;
  if (Array.isArray(data.detail)) return data.detail.map((item) => item.msg).join(" | ");
  if (typeof data.detail === "object") return JSON.stringify(data.detail);
  return "Erro ao processar a requisição";
}

function mostrarMensagem(texto, tipo = "sucesso") {
  mensagemEl.textContent = texto;
  mensagemEl.className = `mensagem ${tipo}`;
  mensagemEl.classList.remove("hidden");

  setTimeout(() => {
    mensagemEl.classList.add("hidden");
  }, 3500);
}

function limparFormularioProduto() {
  produtoIdEl.value = "";
  nomeEl.value = "";
  codigoEl.value = "";
  quantidadeEl.value = "";
  selectInsumoProdutoEl.value = "";
  quantidadeInsumoProdutoEl.value = "";
  insumosSelecionadosProduto = [];
  renderizarInsumosSelecionadosProduto();
}

function limparFormularioInsumo() {
  insumoIdEl.value = "";
  descricaoInsumoEl.value = "";
  fornecedorInsumoEl.value = "";
  quantidadeInsumoEl.value = "";
  cepInsumoEl.value = "";
  ruaInsumoEl.value = "";
  bairroInsumoEl.value = "";
  cidadeInsumoEl.value = "";
  estadoInsumoEl.value = "";
}

function ativarAba(nomeAba) {
  document.querySelectorAll(".tab-button").forEach((botao) => {
    botao.classList.toggle("active", botao.dataset.tab === nomeAba);
  });

  document.querySelectorAll(".tab-content").forEach((conteudo) => {
    conteudo.classList.toggle("active", conteudo.id === `tab-${nomeAba}`);
  });
}

function mostrarView(nomeView) {
  viewHomeEl.classList.toggle("active", nomeView === "home");
  viewModuloEl.classList.toggle("active", nomeView === "modulo");
}

function atualizarURLModulo(modulo) {
  const url = new URL(window.location.href);

  if (!modulo) {
    url.searchParams.delete("modulo");
  } else {
    url.searchParams.set("modulo", modulo);
  }

  window.history.replaceState({}, "", url);
}

function configurarTabsDoModulo(modulo) {
  const config = configuracaoModulos[modulo];
  if (!config) return;

  document.querySelectorAll(".tab-button").forEach((botao) => {
    const deveMostrar = config.abas.includes(botao.dataset.tab);
    botao.classList.toggle("hidden-tab", !deveMostrar);
  });

  tituloModuloEl.textContent = config.titulo;
  subtituloModuloEl.textContent = config.subtitulo;
  btnAtalhoModuloEl.textContent = config.atalhoLabel;
  btnAtalhoModuloEl.dataset.aba = config.atalhoAba;
}

function abrirModulo(modulo, abaInicial = null) {
  const config = configuracaoModulos[modulo];
  if (!config) return;

  moduloAtual = modulo;
  mostrarView("modulo");
  configurarTabsDoModulo(modulo);

  const abaFinal = abaInicial && config.abas.includes(abaInicial)
    ? abaInicial
    : config.abaInicial;

  ativarAba(abaFinal);
  atualizarURLModulo(modulo);
}

function voltarHome() {
  moduloAtual = null;
  mostrarView("home");
  atualizarURLModulo(null);
}

function acaoRapidaModulo() {
  if (!moduloAtual) return;
  const config = configuracaoModulos[moduloAtual];
  ativarAba(config.atalhoAba);
}

function inicializarRotaInicial() {
  const params = new URLSearchParams(window.location.search);
  const modulo = params.get("modulo");

  if (modulo && configuracaoModulos[modulo]) {
    abrirModulo(modulo);
  } else {
    voltarHome();
  }
}

/* ====================================================== */
/* DASHBOARD E GRÁFICOS */
/* ====================================================== */
function atualizarResumoDashboard() {
  const totalProdutos = produtosCache.reduce((acc, item) => acc + Number(item.quantidade || 0), 0);
  const totalInsumos = insumosCache.reduce((acc, item) => acc + Number(item.quantidade || 0), 0);
  const totalItensCadastrados = produtosCache.length + insumosCache.length;
  const totalVendas = vendasCache.length;

  if (resumoTotalProdutosEl) resumoTotalProdutosEl.textContent = totalProdutos;
  if (resumoTotalInsumosEl) resumoTotalInsumosEl.textContent = totalInsumos;
  if (resumoItensCadastradosEl) resumoItensCadastradosEl.textContent = totalItensCadastrados;
  if (resumoTotalVendasEl) resumoTotalVendasEl.textContent = totalVendas;
}

function criarOuAtualizarGrafico(canvasId, instanciaAtual, labels, dados, titulo) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || typeof Chart === "undefined") return instanciaAtual;

  if (instanciaAtual) {
    instanciaAtual.destroy();
  }

  return new Chart(canvas, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: titulo,
          data: dados,
          borderWidth: 1,
          borderRadius: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: {
        legend: {
          display: true,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0,
          },
        },
      },
    },
  });
}

function atualizarGraficos() {
  const produtosOrdenados = [...produtosCache]
    .filter((item) => Number(item.quantidade) > 0)
    .sort((a, b) => Number(b.quantidade) - Number(a.quantidade))
    .slice(0, 8);

  const insumosOrdenados = [...insumosCache]
    .filter((item) => Number(item.quantidade) > 0)
    .sort((a, b) => Number(b.quantidade) - Number(a.quantidade))
    .slice(0, 8);

  const labelsProdutos = produtosOrdenados.length
    ? produtosOrdenados.map((item) => item.nome)
    : ["Sem dados"];

  const dadosProdutos = produtosOrdenados.length
    ? produtosOrdenados.map((item) => Number(item.quantidade))
    : [0];

  const labelsInsumos = insumosOrdenados.length
    ? insumosOrdenados.map((item) => item.descricao)
    : ["Sem dados"];

  const dadosInsumos = insumosOrdenados.length
    ? insumosOrdenados.map((item) => Number(item.quantidade))
    : [0];

  graficoProdutos = criarOuAtualizarGrafico(
    "grafico-produtos",
    graficoProdutos,
    labelsProdutos,
    dadosProdutos,
    "Produtos em estoque"
  );

  graficoInsumos = criarOuAtualizarGrafico(
    "grafico-insumos",
    graficoInsumos,
    labelsInsumos,
    dadosInsumos,
    "Insumos em estoque"
  );
}

function atualizarDashboard() {
  atualizarResumoDashboard();
  atualizarGraficos();
}

/* ====================================================== */
/* EVENTO DAS ABAS */
/* ====================================================== */
document.querySelectorAll(".tab-button").forEach((botao) => {
  botao.addEventListener("click", () => {
    ativarAba(botao.dataset.tab);
  });
});

/* ====================================================== */
/* PRODUTOS */
/* ====================================================== */
async function carregarProdutos() {
  try {
    const response = await fetch(`${API_URL}/produtos`);
    const produtos = await response.json();

    if (!response.ok) throw new Error(extrairMensagemErro(produtos));

    produtosCache = produtos;
    renderizarProdutos(produtos);
    preencherSelectProdutosVenda(produtos);
    atualizarDashboard();
  } catch (error) {
    mostrarMensagem(error.message, "erro");
  }
}

function renderizarProdutos(produtos) {
  const produtosComEstoque = produtos.filter((produto) => Number(produto.quantidade) > 0);

  if (!produtosComEstoque.length) {
    listaProdutosEl.innerHTML = "<p>Nenhum produto disponível em estoque.</p>";
    return;
  }

  listaProdutosEl.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Nome</th>
          <th>Código</th>
          <th>Quantidade</th>
          <th>Criado em</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
        ${produtosComEstoque.map((produto) => `
          <tr>
            <td>${produto.id}</td>
            <td>${produto.nome}</td>
            <td>${produto.codigo}</td>
            <td>${produto.quantidade}</td>
            <td>${produto.criado_em}</td>
            <td>
              <button class="warning" onclick="editarProduto(${produto.id})">Editar</button>
              <button class="danger" onclick="excluirProduto(${produto.id})">Excluir</button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function preencherSelectProdutosVenda(produtos) {
  const produtosComEstoque = produtos.filter((produto) => Number(produto.quantidade) > 0);

  if (!produtosComEstoque.length) {
    selectProdutoVendaEl.innerHTML = `<option value="">Nenhum produto disponível</option>`;
    return;
  }

  selectProdutoVendaEl.innerHTML = `
    <option value="">Selecione um produto</option>
    ${produtosComEstoque.map((produto) => `
      <option value="${produto.id}">
        ${produto.nome} | Estoque: ${produto.quantidade}
      </option>
    `).join("")}
  `;
}

/* ====================================================== */
/* VENDAS */
/* ====================================================== */
async function carregarVendas() {
  try {
    const response = await fetch(`${API_URL}/vendas`);
    const vendas = await response.json();

    if (!response.ok) throw new Error(extrairMensagemErro(vendas));

    vendasCache = vendas;
    renderizarVendas(vendas);
    atualizarDashboard();
  } catch (error) {
    mostrarMensagem(error.message, "erro");
  }
}

function renderizarVendas(vendas) {
  if (!vendas.length) {
    listaVendasEl.innerHTML = "<p>Nenhuma venda registrada.</p>";
    return;
  }

  listaVendasEl.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Produto</th>
          <th>Quantidade</th>
          <th>Data</th>
        </tr>
      </thead>
      <tbody>
        ${vendas.map((venda) => `
          <tr>
            <td>${venda.id}</td>
            <td>${venda.produto_nome}</td>
            <td>${venda.quantidade}</td>
            <td>${venda.data_venda}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

/* ====================================================== */
/* INSUMOS */
/* ====================================================== */
async function carregarInsumos() {
  try {
    const response = await fetch(`${API_URL}/insumos`);
    const insumos = await response.json();

    if (!response.ok) throw new Error(extrairMensagemErro(insumos));

    insumosDisponiveis = insumos;
    insumosCache = insumos;
    renderizarInsumos(insumos);
    preencherSelectInsumosProduto(insumos);
    atualizarDashboard();
  } catch (error) {
    mostrarMensagem(error.message, "erro");
  }
}

function renderizarInsumos(insumos) {
  const insumosComEstoque = insumos.filter((insumo) => Number(insumo.quantidade) > 0);

  if (!insumosComEstoque.length) {
    listaInsumosEl.innerHTML = "<p>Nenhum insumo disponível em estoque.</p>";
    return;
  }

  listaInsumosEl.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Descrição</th>
          <th>Fornecedor</th>
          <th>Quantidade</th>
          <th>CEP</th>
          <th>Cidade</th>
          <th>Estado</th>
          <th>Criado em</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
        ${insumosComEstoque.map((insumo) => `
          <tr>
            <td>${insumo.id}</td>
            <td>${insumo.descricao}</td>
            <td>${insumo.fornecedor}</td>
            <td>${insumo.quantidade}</td>
            <td>${insumo.cep || ""}</td>
            <td>${insumo.cidade || ""}</td>
            <td>${insumo.estado || ""}</td>
            <td>${insumo.criado_em}</td>
            <td>
              <button class="warning" onclick="editarInsumo(${insumo.id})">Editar</button>
              <button class="danger" onclick="excluirInsumo(${insumo.id})">Excluir</button>
              <button onclick="calcularDistanciaInsumo(${insumo.id})">Distância</button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function preencherSelectInsumosProduto(insumos) {
  const insumosComEstoque = insumos.filter((insumo) => Number(insumo.quantidade) > 0);

  if (!insumosComEstoque.length) {
    selectInsumoProdutoEl.innerHTML = `<option value="">Nenhum insumo disponível</option>`;
    return;
  }

  selectInsumoProdutoEl.innerHTML = `
    <option value="">Selecione um insumo</option>
    ${insumosComEstoque.map((insumo) => `
      <option value="${insumo.id}">
        ${insumo.descricao} | ${insumo.fornecedor} | Estoque: ${insumo.quantidade}
      </option>
    `).join("")}
  `;
}

async function calcularDistanciaInsumo(id) {
  try {
    const response = await fetch(`${API_URL}/insumos/${id}/distancia`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Erro ao calcular distância");
    }

    mostrarMensagem(
      `Fornecedor: ${data.fornecedor} | ${data.cidade}-${data.estado} | Distância estimada: ${data.distancia_km} km | Faixa: ${data.faixa}`,
      "sucesso"
    );
  } catch (error) {
    mostrarMensagem(error.message || "Erro ao calcular distância", "erro");
  }
}

/* ====================================================== */
/* INSUMOS USADOS NO PRODUTO */
/* ====================================================== */
function renderizarInsumosSelecionadosProduto() {
  if (!insumosSelecionadosProduto.length) {
    listaInsumosProdutoEl.innerHTML = "<p>Nenhum insumo adicionado ao produto.</p>";
    return;
  }

  listaInsumosProdutoEl.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>ID do Insumo</th>
          <th>Descrição</th>
          <th>Fornecedor</th>
          <th>Quantidade usada</th>
          <th>Ação</th>
        </tr>
      </thead>
      <tbody>
        ${insumosSelecionadosProduto.map((item, index) => `
          <tr>
            <td>${item.insumo_id}</td>
            <td>${item.descricao}</td>
            <td>${item.fornecedor}</td>
            <td>${item.quantidade}</td>
            <td>
              <button class="danger" onclick="removerInsumoDoProduto(${index})">Remover</button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

btnAdicionarInsumoProduto.addEventListener("click", () => {
  const insumoId = Number(selectInsumoProdutoEl.value);
  const quantidade = Number(quantidadeInsumoProdutoEl.value);

  if (!insumoId) {
    mostrarMensagem("Selecione um insumo", "erro");
    return;
  }

  if (!quantidade || quantidade <= 0) {
    mostrarMensagem("Informe uma quantidade válida de insumo", "erro");
    return;
  }

  const insumo = insumosDisponiveis.find((item) => item.id === insumoId);

  if (!insumo) {
    mostrarMensagem("Insumo não encontrado", "erro");
    return;
  }

  if (quantidade > Number(insumo.quantidade)) {
    mostrarMensagem("Quantidade maior que o estoque do insumo", "erro");
    return;
  }

  const existente = insumosSelecionadosProduto.find((item) => item.insumo_id === insumoId);

  if (existente) {
    if (existente.quantidade + quantidade > Number(insumo.quantidade)) {
      mostrarMensagem("Quantidade total usada ultrapassa o estoque do insumo", "erro");
      return;
    }
    existente.quantidade += quantidade;
  } else {
    insumosSelecionadosProduto.push({
      insumo_id: insumo.id,
      descricao: insumo.descricao,
      fornecedor: insumo.fornecedor,
      quantidade: quantidade,
    });
  }

  quantidadeInsumoProdutoEl.value = "";
  selectInsumoProdutoEl.value = "";
  renderizarInsumosSelecionadosProduto();
});

/* ====================================================== */
/* AÇÕES GLOBAIS DE TABELA */
/* ====================================================== */
window.removerInsumoDoProduto = function(index) {
  insumosSelecionadosProduto.splice(index, 1);
  renderizarInsumosSelecionadosProduto();
};

window.editarProduto = async function(id) {
  try {
    const response = await fetch(`${API_URL}/produtos/${id}`);
    const produto = await response.json();

    if (!response.ok) throw new Error(extrairMensagemErro(produto));

    produtoIdEl.value = produto.id;
    nomeEl.value = produto.nome;
    codigoEl.value = produto.codigo;
    quantidadeEl.value = produto.quantidade;

    insumosSelecionadosProduto = [];
    renderizarInsumosSelecionadosProduto();

    abrirModulo("produtos", "produto");
  } catch (error) {
    mostrarMensagem(error.message, "erro");
  }
};

window.excluirProduto = async function(id) {
  const confirmar = confirm("Tem certeza que deseja excluir este produto?");
  if (!confirmar) return;

  try {
    const response = await fetch(`${API_URL}/produtos/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) throw new Error(extrairMensagemErro(data));

    mostrarMensagem(data.mensagem || "Produto excluído com sucesso");
    await carregarProdutos();
  } catch (error) {
    mostrarMensagem(error.message, "erro");
  }
};

window.editarInsumo = async function(id) {
  try {
    const response = await fetch(`${API_URL}/insumos/${id}`);
    const insumo = await response.json();

    if (!response.ok) throw new Error(extrairMensagemErro(insumo));

    insumoIdEl.value = insumo.id;
    descricaoInsumoEl.value = insumo.descricao;
    fornecedorInsumoEl.value = insumo.fornecedor;
    quantidadeInsumoEl.value = insumo.quantidade;
    cepInsumoEl.value = insumo.cep || "";
    ruaInsumoEl.value = insumo.rua || "";
    bairroInsumoEl.value = insumo.bairro || "";
    cidadeInsumoEl.value = insumo.cidade || "";
    estadoInsumoEl.value = insumo.estado || "";

    abrirModulo("insumos", "insumos");
  } catch (error) {
    mostrarMensagem(error.message, "erro");
  }
};

window.excluirInsumo = async function(id) {
  const confirmar = confirm("Tem certeza que deseja excluir este insumo?");
  if (!confirmar) return;

  try {
    const response = await fetch(`${API_URL}/insumos/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) throw new Error(extrairMensagemErro(data));

    mostrarMensagem(data.mensagem || "Insumo excluído com sucesso");
    await carregarInsumos();
  } catch (error) {
    mostrarMensagem(error.message, "erro");
  }
};

window.calcularDistanciaInsumo = calcularDistanciaInsumo;
window.abrirModulo = abrirModulo;
window.voltarHome = voltarHome;
window.acaoRapidaModulo = acaoRapidaModulo;

/* ====================================================== */
/* CEP */
/* ====================================================== */
btnBuscarCep.addEventListener("click", async () => {
  const cep = cepInsumoEl.value.trim();

  if (!cep) {
    mostrarMensagem("Informe um CEP", "erro");
    return;
  }

  try {
    const response = await fetch(`${API_URL}/cep/${cep}`);
    const data = await response.json();

    if (!response.ok) throw new Error(extrairMensagemErro(data));

    cepInsumoEl.value = data.cep || "";
    ruaInsumoEl.value = data.rua || "";
    bairroInsumoEl.value = data.bairro || "";
    cidadeInsumoEl.value = data.cidade || "";
    estadoInsumoEl.value = data.estado || "";

    mostrarMensagem("CEP consultado com sucesso");
  } catch (error) {
    mostrarMensagem(error.message, "erro");
  }
});

/* ====================================================== */
/* SUBMIT PRODUTO */
/* ====================================================== */
formProduto.addEventListener("submit", async (event) => {
  event.preventDefault();

  const id = produtoIdEl.value.trim();

  const produtoBody = {
    nome: nomeEl.value.trim(),
    codigo: codigoEl.value.trim(),
    quantidade: Number(quantidadeEl.value),
    insumos_usados: insumosSelecionadosProduto.map((item) => ({
      insumo_id: Number(item.insumo_id),
      quantidade: Number(item.quantidade),
    })),
  };

  const url = id ? `${API_URL}/produtos/${id}` : `${API_URL}/produtos`;
  const method = id ? "PUT" : "POST";

  const bodyFinal = id
    ? {
        nome: produtoBody.nome,
        codigo: produtoBody.codigo,
        quantidade: produtoBody.quantidade,
      }
    : produtoBody;

  try {
    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(bodyFinal),
    });

    const data = await response.json();

    if (!response.ok) throw new Error(extrairMensagemErro(data));

    mostrarMensagem(id ? "Produto atualizado com sucesso" : "Produto salvo com sucesso");
    limparFormularioProduto();
    await carregarProdutos();
    await carregarInsumos();
    abrirModulo("produtos", "estoque");
  } catch (error) {
    mostrarMensagem(error.message, "erro");
  }
});

/* ====================================================== */
/* SUBMIT VENDA */
/* ====================================================== */
formVenda.addEventListener("submit", async (event) => {
  event.preventDefault();

  const venda = {
    produto_id: Number(selectProdutoVendaEl.value),
    quantidade: Number(quantidadeVendaEl.value),
  };

  try {
    const response = await fetch(`${API_URL}/vendas`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(venda),
    });

    const data = await response.json();

    if (!response.ok) throw new Error(extrairMensagemErro(data));

    mostrarMensagem("Venda registrada com sucesso");
    formVenda.reset();
    await carregarProdutos();
    await carregarVendas();
    abrirModulo("vendas", "historico");
  } catch (error) {
    mostrarMensagem(error.message, "erro");
  }
});

/* ====================================================== */
/* SUBMIT INSUMO */
/* ====================================================== */
formInsumo.addEventListener("submit", async (event) => {
  event.preventDefault();

  const insumo = {
    descricao: descricaoInsumoEl.value.trim(),
    fornecedor: fornecedorInsumoEl.value.trim(),
    quantidade: Number(quantidadeInsumoEl.value),
    cep: cepInsumoEl.value.trim(),
    rua: ruaInsumoEl.value.trim(),
    bairro: bairroInsumoEl.value.trim(),
    cidade: cidadeInsumoEl.value.trim(),
    estado: estadoInsumoEl.value.trim(),
  };

  const id = insumoIdEl.value.trim();
  const url = id ? `${API_URL}/insumos/${id}` : `${API_URL}/insumos`;
  const method = id ? "PUT" : "POST";

  try {
    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(insumo),
    });

    let data = null;
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      data = await response.json();
    } else {
      const texto = await response.text();
      data = { detail: texto || "Resposta inválida da API" };
    }

    if (!response.ok) throw new Error(extrairMensagemErro(data));

    mostrarMensagem(id ? "Insumo atualizado com sucesso" : "Insumo salvo com sucesso");
    limparFormularioInsumo();
    await carregarInsumos();
    abrirModulo("insumos", "estoque-insumos");
  } catch (error) {
    if (error instanceof TypeError && error.message.includes("Failed to fetch")) {
      mostrarMensagem(
        "Não foi possível conectar com a API. Verifique se o back-end está rodando.",
        "erro"
      );
      return;
    }

    mostrarMensagem(error.message || "Erro ao salvar insumo", "erro");
  }
});

/* ====================================================== */
/* BOTÕES AUXILIARES */
/* ====================================================== */
btnCancelarEdicao.addEventListener("click", () => {
  limparFormularioProduto();
});

btnCancelarEdicaoInsumo.addEventListener("click", () => {
  limparFormularioInsumo();
});

btnRecarregarProdutos.addEventListener("click", carregarProdutos);
btnRecarregarVendas.addEventListener("click", carregarVendas);
btnRecarregarInsumos.addEventListener("click", carregarInsumos);

/* ====================================================== */
/* INICIALIZAÇÃO */
/* ====================================================== */
async function inicializarSistema() {
  renderizarInsumosSelecionadosProduto();
  inicializarRotaInicial();

  await Promise.all([
    carregarProdutos(),
    carregarVendas(),
    carregarInsumos(),
  ]);
}

inicializarSistema();