/* ==========================================================
   COZINHA RAMOS — SCRIPT DO CARDÁPIO
   ==========================================================
   Índice rápido do que tem aqui (pra achar rápido):
   - Configuração geral (WhatsApp)....................linha ~13
   - Taxas de entrega por bairro.......................linha ~19
   - Carrinho (quantidade, itens selecionados)
   - Formulário de entrega (CEP, ViaCEP, frete)
   - Montagem da mensagem/link do WhatsApp
   ========================================================== */

(function () {
  "use strict";

  // ------------------------------------------------------------
  // CONFIGURAÇÃO — o único lugar com dados "de negócio" no JS.
  // Troque o número e a mensagem de saudação aqui.
  // ------------------------------------------------------------
  const WHATSAPP_NUMBER = "5583991754346";
  const GREETING = "Olá! Vi o cardápio da Cozinha Ramos e quero fazer um pedido:";

  // ==============================================================
  // TAXAS DE ENTREGA POR BAIRRO
  // ==============================================================
  const TAXAS_DE_ENTREGA = {
    "bessa": 6.00,
    "tambau": 8.00,
    "cabo branco": 8.00,
    "manaira": 8.00,
    "tambia": 5.00,
    "centro": 7.00,
    "bancarios": 6.00,
    "jardim cidade universitaria": 0.00
  };

  const TAXA_DE_ENTREGA_PADRAO = 10.00;

  // Remove acentos e deixa em minúsculo.
  function normalizarNomeBairro(nome) {
    return nome
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase();
  }

  // Consulta a taxa de entrega de um bairro. Se o bairro não
  // estiver cadastrado em TAXAS_DE_ENTREGA, devolve a taxa padrão.
  function buscarTaxaDeEntrega(bairro) {
    if (!bairro) return TAXA_DE_ENTREGA_PADRAO;
    const chave = normalizarNomeBairro(bairro);
    return Object.prototype.hasOwnProperty.call(TAXAS_DE_ENTREGA, chave)
      ? TAXAS_DE_ENTREGA[chave]
      : TAXA_DE_ENTREGA_PADRAO;
  }

  // Formata o frete para exibição: "Grátis" quando o valor
  // cadastrado for 0, ou o valor em reais nos outros casos.
  function formatFrete(valor) {
    return valor === 0 ? "Grátis" : formatMoney(valor);
  }

  // ------------------------------------------------------------
  // Elementos fixos da página (buscados uma única vez)
  // ------------------------------------------------------------
  const orderBar = document.getElementById("order-bar");
  const orderCountEl = document.getElementById("order-count");
  const orderTotalEl = document.getElementById("order-total");
  const orderCtaEl = document.getElementById("order-cta");
  const footerWhatsappEl = document.getElementById("footer-whatsapp");

  // Elementos do formulário de entrega (dentro do <dialog>)
  const checkoutDialog = document.getElementById("checkout-dialog");
  const checkoutForm = document.getElementById("checkout-form");
  const checkoutSummaryEl = document.getElementById("checkout-summary");
  const checkoutCancelBtn = document.getElementById("checkout-cancel");
  const cepInput = document.getElementById("field-cep");
  const cepHint = document.getElementById("cep-hint");
  const logradouroInput = document.getElementById("field-logradouro");
  const observacoesInput = document.getElementById("field-observacoes");
  const observacoesCount = document.getElementById("obs-count");
  const deliveryFeeHint = document.getElementById("delivery-fee-hint");

  let bairroAtual = "";
  let taxaEntregaAtual = TAXA_DE_ENTREGA_PADRAO;

  function formatMoney(value) {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

// ========== Botões de adição de caracteres ============
  document.addEventListener("click", function (event) {
    const button = event.target.closest(".qty button");
    if (!button) return; 

    const qtyWrapper = button.closest(".qty");
    const qtySpan = qtyWrapper.querySelector("[data-qty]");
    let currentQty = parseInt(qtySpan.textContent, 10) || 0;

    if (button.dataset.action === "inc") {
      currentQty += 1;
    } else if (button.dataset.action === "dec") {
      currentQty = Math.max(0, currentQty - 1);
    }

    qtySpan.textContent = currentQty;
    updateOrderBar();
  });

  function getSelectedItems() {
    const items = [];
    document.querySelectorAll(".qty[data-id]").forEach(function (wrapper) {
      const qty = parseInt(wrapper.querySelector("[data-qty]").textContent, 10) || 0;
      if (qty > 0) {
        items.push({
          name: wrapper.dataset.name,
          price: parseFloat(wrapper.dataset.price),
          qty: qty
        });
      }
    });
    return items;
  }

  // ------------------------------------------------------------
  // Monta a mensagem do pedido (itens + entrega + dados do
  // cliente) e o link do WhatsApp. "customer" vem do formulário
  // de entrega. "frete" é a taxa de entrega já calculada pelo
  // bairro (ver buscarTaxaDeEntrega, lá em cima).
  // ------------------------------------------------------------
  function buildWhatsappLink(items, subtotal, frete, customer) {
    const itemLines = items.map(function (item) {
      return "• " + item.qty + "x " + item.name + " — " + formatMoney(item.price * item.qty);
    });

    const endereco =
      customer.logradouro + ", " + customer.numero +
      (customer.complemento ? " — " + customer.complemento : "") +
      (customer.bairro ? " — " + customer.bairro : "") +
      " — CEP " + customer.cep;

    const total = subtotal + frete;

    const blocos = [
      GREETING,
      "",
      "Cliente: " + customer.nome + " " + customer.sobrenome,
      "Endereço: " + endereco,
    ];

    if (customer.observacoes) {
      blocos.push("Observações: " + customer.observacoes);
    }

    blocos.push("", itemLines.join("\n"));
    blocos.push("", "Subtotal: " + formatMoney(subtotal));
    blocos.push("Frete: " + formatFrete(frete));
    blocos.push("Total: " + formatMoney(total));
    blocos.push("", "Obrigado pela preferência!");

    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(blocos.join("\n"));
  }

  // ------------------------------------------------------------
  // Formulário de entrega — abre antes de ir para o WhatsApp
  // ------------------------------------------------------------

  // Mostra um resumo curto do pedido no topo do formulário.
  // É só o subtotal dos itens — o frete aparece à parte, assim
  // que o CEP resolver o bairro (ver deliveryFeeHint).
  function renderCheckoutSummary(items, subtotal) {
    const resumo = items.map(function (item) { return item.qty + "x " + item.name; }).join(", ");
    checkoutSummaryEl.textContent = resumo + " — Subtotal: " + formatMoney(subtotal);
  }

  // Abre o formulário só se houver itens selecionados
  orderCtaEl.addEventListener("click", function () {
    const items = getSelectedItems();
    if (items.length === 0) return;

    const subtotal = items.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
    renderCheckoutSummary(items, subtotal);
    checkoutDialog.showModal();
  });

  checkoutCancelBtn.addEventListener("click", function () {
    checkoutDialog.close();
  });

  // Máscara simples do CEP (00000-000) + disparo da busca ao
  // completar os 8 dígitos
  cepInput.addEventListener("input", function () {
    const digits = cepInput.value.replace(/\D/g, "").slice(0, 8);
    cepInput.value = digits.length > 5 ? digits.slice(0, 5) + "-" + digits.slice(5) : digits;
    cepHint.textContent = "";

    if (digits.length === 8) {
      buscarEnderecoPorCep(digits);
    }
  });

  // Chama a API ViaCEP, preenche o logradouro automaticamente e
  // calcula a taxa de entrega do bairro retornado.
  function buscarEnderecoPorCep(cep) {
    cepHint.textContent = "Buscando endereço...";
    deliveryFeeHint.textContent = "";

    fetch("https://viacep.com.br/ws/" + cep + "/json/")
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (data.erro) {
          cepHint.textContent = "CEP não encontrado — preencha o logradouro manualmente.";
          bairroAtual = "";
          taxaEntregaAtual = TAXA_DE_ENTREGA_PADRAO;
          deliveryFeeHint.textContent = "Frete padrão: " + formatFrete(taxaEntregaAtual) + " (bairro não identificado)";
          return;
        }

        logradouroInput.value = data.logradouro || "";
        cepHint.textContent = [data.bairro, data.localidade && data.uf ? data.localidade + "/" + data.uf : ""]
          .filter(Boolean)
          .join(" — ");

        bairroAtual = data.bairro || "";
        taxaEntregaAtual = buscarTaxaDeEntrega(bairroAtual);
        deliveryFeeHint.textContent = bairroAtual
          ? "Frete para " + bairroAtual + ": " + formatFrete(taxaEntregaAtual)
          : "Frete padrão: " + formatFrete(taxaEntregaAtual) + " (bairro não identificado)";
      })
      .catch(function () {
        cepHint.textContent = "Não foi possível buscar o CEP agora — preencha manualmente.";
        bairroAtual = "";
        taxaEntregaAtual = TAXA_DE_ENTREGA_PADRAO;
        deliveryFeeHint.textContent = "Frete padrão: " + formatFrete(taxaEntregaAtual) + " (não foi possível confirmar o bairro)";
      });
  }

  // Contador de caracteres do campo de observações (limite já é
  // garantido pelo atributo maxlength="200" no HTML; isto é só
  // um retorno visual pro cliente saber quanto ainda pode digitar)
  observacoesInput.addEventListener("input", function () {
    observacoesCount.textContent = observacoesInput.value.length + "/200";
  });

  // Envio do formulário. Como o <form> usa method="dialog", o
  // navegador só dispara "submit" depois de validar sozinho todos
  // os campos "required" — se algo obrigatório estiver vazio, o
  // código abaixo nem chega a rodar.
  checkoutForm.addEventListener("submit", function () {
    const items = getSelectedItems();
    const subtotal = items.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);

    const customer = {
      nome: document.getElementById("field-nome").value.trim(),
      sobrenome: document.getElementById("field-sobrenome").value.trim(),
      cep: cepInput.value.trim(),
      logradouro: logradouroInput.value.trim(),
      bairro: bairroAtual,
      numero: document.getElementById("field-numero").value.trim(),
      complemento: document.getElementById("field-complemento").value.trim(),
      observacoes: observacoesInput.value.trim()
    };

    const url = buildWhatsappLink(items, subtotal, taxaEntregaAtual, customer);
    window.open(url, "_blank", "noopener");

    resetOrder();
    // o <dialog> fecha sozinho logo em seguida, por causa do
    // method="dialog" no <form>
  });

  // Zera as quantidades e o formulário depois de enviar o pedido
  function resetOrder() {
    document.querySelectorAll(".qty[data-id] [data-qty]").forEach(function (span) {
      span.textContent = "0";
    });
    checkoutForm.reset();
    observacoesCount.textContent = "0/200";
    cepHint.textContent = "";
    deliveryFeeHint.textContent = "";
    bairroAtual = "";
    taxaEntregaAtual = TAXA_DE_ENTREGA_PADRAO;
    updateOrderBar();
  }

  // ------------------------------------------------------------
  // Atualiza a barra flutuante (quantidade, total e link)
  // ------------------------------------------------------------
  function updateOrderBar() {
    const items = getSelectedItems();
    const totalItems = items.reduce(function (sum, item) { return sum + item.qty; }, 0);
    const totalValue = items.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);

    orderCountEl.textContent = totalItems === 1 ? "1 item" : totalItems + " itens";
    orderTotalEl.textContent = formatMoney(totalValue);
    orderBar.classList.toggle("visible", totalItems > 0);
    // O botão não é mais um link direto: ele abre o formulário de
    // entrega (listener logo abaixo, em orderCtaEl). O link do
    // WhatsApp só é montado depois que o cliente preenche os
    // dados obrigatórios.
  }

  // ------------------------------------------------------------
  // Link de contato do rodapé (sem pedido, só abre uma conversa)
  // ------------------------------------------------------------
  footerWhatsappEl.href = "https://wa.me/" + WHATSAPP_NUMBER;

  // Estado inicial: barra escondida, contadores zerados
  updateOrderBar();
})();
