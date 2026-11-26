**Este é um site real desenvolvido para o restaurante do meu sogro, ele estava com dificuldades de padronizar o atendimento (feito pelos seus filhos) e eu me ofereci para ajudar**

# Cozinha Ramos — *Naturalmente saborosa* 🍲

Aplicação web desenvolvida para apresentação institucional, divulgação do cardápio digital e montagem automatizada de pedidos via WhatsApp para a **Cozinha Ramos**, estabelecimento de comida caseira paraibana localizado em **João Pessoa, PB**.

* **Site publicado:** <https://cozinharamos.netlify.app>
* **Repositório GitHub:** <https://github.com/3lyge/Cozinha-Ramos>
* **Desenvolvedor:** Levi Almeida ([@3lyge](https://github.com/3lyge))

---

## Objetivo do Projeto

Oferecer aos clientes um canal digital leve, responsivo e sem barreiras (sem necessidade de cadastro ou login), onde seja possível visualizar os pratos disponíveis, selecionar quantidades, calcular automaticamente o valor do frete por bairro a partir do CEP e enviar o pedido estruturado diretamente para o WhatsApp do estabelecimento.

---

## Público-Alvo

Consumidores de João Pessoa e região interessados em refeições caseiras frescas, com foco prioritário em usuários de smartphones que buscam agilidade para consultar o cardápio e finalizar pedidos pelo celular.

---

## Funcionalidades Principais

* **Cardápio Interativo com Controle de Quantidade:**
  * Pratos principais com opções de tamanho (*Rubacão P/G*, *Feijoada P/G* e *Arrumadinho M/G*) e trilho horizontal de bebidas e sobremesa (*Refrigerante lata*, *Refrigerante 1L* e *Cocada cremosa*).
  * Botões acessíveis de incremento (`+`) e decremento (`–`) com atualização em tempo real na barra flutuante inferior (quantidade total de itens e subtotal).
* **Modal Nativo de Entrega (`<dialog>`):**
  * Formulário com validação nativa HTML5 (`required`, `maxlength`, `inputmode="numeric"`), campos de *Nome*, *Sobrenome*, *CEP*, *Logradouro*, *Número*, *Complemento* e *Observações* (com contador visual de `0/200` caracteres).
* **Preenchimento Automático de Endereço e Cálculo de Frete (ViaCEP):** (Essa funcionalidade já está funcionando, entretando os cálculos das taxas de frete precisam ser cadastrados e o proprietário ainda não me enviou os valores corretos, estou no aguardo do envio desses valores para alimentar corretamente o site)
  * Ao digitar os 8 dígitos do CEP, a aplicação consulta a API pública **ViaCEP**, preenche automaticamente o logradouro e identifica o bairro para calcular a taxa de entrega em João Pessoa (incluindo frete grátis para o *Jardim Cidade Universitária* e fallback para preenchimento manual em caso de erro ou indisponibilidade. PS: O teste grátis é de fato um testcase que eu fiz, na vivência de fato do restaurante não há esse cenário, mas optei por incrementar para possíveis futuras promoções).
* **Finalização Direta no WhatsApp:**
  * Geração automática de link `https://wa.me/...` contendo o resumo completo do pedido (cliente, endereço formatado, observações, itens, subtotal, frete e total), sem armazenamento de dados pessoais em servidor próprio(Visando a segurança do cliente).
* **Informações Institucionais e Contato Rápido:**
  * Seção *Sobre*, faixa de diferenciais, links diretos para WhatsApp, Instagram (`@cozinharamosjp`), localização e horário de funcionamento.

---

## 🗂️ Estrutura do Projeto

```text
Cozinha-Ramos/
├── index.html          # Estrutura semântica, cardápio, modal <dialog> de checkout e rodapé
├── css/
│   └── styles.css      # Tokens de design, identidade visual, responsividade e acessibilidade
├── script/
│   └── script.js       # Lógica do carrinho, máscara de CEP, consulta ViaCEP, cálculo de frete e link WhatsApp
└── assets/             # Identidade visual e fotos dos produtos
    ├── logo.png
    ├── rubacao.jpg
    ├── Feijoada.jpeg
    ├── Arrumadinho.jpeg
    ├── cocada.jpeg
    ├── lata.jpg
    └── 1l.jpeg
```

---

## 🚀 Como Visualizar o Projeto

### Online (Produção)
Acesse diretamente pelo navegador: **https://cozinharamos.netlify.app**

### Execução Local
1. Clone este repositório:
   ```bash
   git clone https://github.com/3lyge/Cozinha-Ramos.git
   ```
2. Acesse a pasta do projeto:
   ```bash
   cd Cozinha-Ramos
   ```
3. Abra o arquivo `index.html` diretamente no navegador (ou utilize uma extensão como o *Live Server* no VS Code). Não há necessidade de instalar dependências ou realizar etapas de *build*.

---

## ⚖️ Decisões Éticas, Privacidade e Boas Práticas Técnicas

* **Minimização e Privacidade de Dados (LGPD — Lei nº 13.709/2018):**
  * O site não possui banco de dados próprio nem armazena informações pessoais em servidor. Os dados digitados no formulário permanecem apenas na memória do navegador durante a sessão para compor a mensagem encaminhada diretamente pelo usuário ao WhatsApp do estabelecimento, sendo limpos logo após o envio (`resetOrder()`).
  * À API ViaCEP são enviados exclusivamente os 8 dígitos do CEP informado, sem transmissão de nome ou identificação do cliente.(A API foi descoberta em um curso de Python que eu faço, é gratuíta e dos correios)
* **Acessibilidade e Inclusão:**
  * Uso de elemento semântico nativo `<dialog>` com `showModal()` e suporte a fechamento via teclado, indicadores visíveis de foco (`:focus-visible`), atributos `aria-label` descritivos nos botões de quantidade (`+`/`–`), textos alternativos (`alt`) nas imagens dos pratos e respeito à preferência do sistema para redução de movimento (`@media (prefers-reduced-motion: reduce)`).
* **Sustentabilidade Digital:**
  * Desenvolvido integralmente em **HTML5, CSS3 e JavaScript puro (Vanilla JS)**, sem frameworks ou bibliotecas externas pesadas, garantindo carregamento rápido e baixo consumo de dados em conexões móveis. A requisição ao ViaCEP ocorre apenas sob demanda quando os 8 dígitos do CEP são preenchidos.
* **Transparência sobre Limitações:**
  * O projeto funciona como vitrine digital e gerador de pedidos assistido via WhatsApp, não realizando processamento de pagamento online nem controle automatizado de estoque.
* Se reparar bem, o sistema não permite alterar o bairro manualmente, pois essa requisição é feita por JSON e calculada automaticamente com base no retorno, não encontrei um jeito de impdedir que os usuário pudessem se beneficiar com um bairro colocado manualmente.
---

## 📄 Créditos e Recursos Externos

* **API de Consulta de Endereços:** ViaCEP (https://viacep.com.br/) — webservice gratuito utilizado sob demanda para consulta de logradouro e bairro via JSON, respeitando as diretrizes de uso da documentação oficial.
* **Tipografia:** Google Fonts (https://fonts.google.com/) — famílias **Fraunces** (títulos) e **Work Sans** (textos e interface), distribuídas sob a licença *SIL Open Font License (OFL)*.
* **Identidade Visual e Fotografias:**
  * Logotipo (`assets/logo.png`) e fotografias reais dos pratos artesanais (`assets/rubacao.jpg`, `assets/Feijoada.jpeg`, `assets/Arrumadinho.jpeg`, `assets/cocada.jpeg`): material próprio produzido para a marca **Cozinha Ramos**.
  * Imagens ilustrativas de refrigerantes (`assets/lata.jpg`, `assets/1l.jpeg`): imagens comerciais meramente ilustrativas das bebidas comercializadas.
* Sobre o uso de Inteligência artificial, neste projeto foram somente utilizadas para depuração de Bugs apresentados na lógica(Scrip.js), houveram outras tentativas de transformar as logos/assets em SVGs mas tive dificuldade em mexer e desisti da ideia, assumindo as imagens que a Cozinha Ramos me forneceu.