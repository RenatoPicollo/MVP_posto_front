# Front End

Este projeto faz parte do MVP desenvolvido para a disciplina **Desenvolvimento Full Stack Básico**

---
## Como executar

1 - Acesse o arquivo "index.html" no caminho "MVP/posto_front", após download dos repositórios e demais instruções presentes no arquivo README.md, contido na pasta "posto_api".

2 - Clique em **Iniciar simulador** no quadro do relógio ou clique em **Parar simulador** para pausar.

3 - Na coluna da esquerda, navegue entre os menus disponíveis:

3a - Supervisório: Uma tela de acompanhamento, com indicação animada dos níveis dos tanques, contendo diversas informações como consumo, esgotamento previsto, se tem volume a receber, etc. É possível verificar também se existem pedidos previstos nessa tela.

3b - Pedidos: Nessa tela, é possível realizar e verificar os cards dos pedidos realizados, separados por status de "Pendentes" ou "Concluídos".

3c - Fornecedores: Nessa tela, é possível realizar e verificar o cadastro de fornecedores.

4 - Ainda na coluna a esquerda, na parte inferior, é possível verificar o status da API, além de um link direcionando para a documentação (Swagger UI)

5 - Divirta-se.











# PostoControl — Front-end

SPA em HTML, CSS e JavaScript puro, com painel de supervisão dos tanques, fornecedores e pedidos. Projeto da disciplina Desenvolvimento Full Stack Básico.

## Como executar

1. Instale as dependências e inicie a API conforme o README de posto-api.
2. Abra o arquivo `index.html` diretamente no Chrome ou Edge. Não é necessário Live Server, Node.js, npm, framework, build, extensão ou outra dependência de front-end.
3. Clique em **Iniciar simulador** no quadro do relógio; clique em **Parar simulador** para pausar.
4. Cadastre fornecedores (uma oferta por CNPJ/combustível) e realize pedidos.

A API padrão é http://127.0.0.1:5000, configurada em `js/api.js`. Se parar o simulador, o front-end indica que ele está parado e preserva o último estado do estoque. Se a API ficar indisponível, o painel informa a interrupção e tenta se reconectar.

## Telas

- **Supervisório:** relógio acelerado e quatro gráficos verticais, com volumes, percentuais, cores de nível, taxa de consumo, projeção de esgotamento e volume a receber.
- **Fornecedores:** consulta por nome/CNPJ e combustível; formulário de cadastro e adição de outra oferta para mesmo CNPJ.
- **Pedidos:** formulário com seleção dependente de fornecedor e combustível, volume, preço, prazo, custo, capacidade disponível e previsão de entrega. Quadro de pendentes e concluídos, detalhes de cada pedido e progresso de entrega.

O script JavaScript consulta o estado da API uma vez por segundo, após cada resposta. O relógio, volumes e barras são atualizados sem recarregar a página. Os formulários não são recriados pelo polling.

## Comunicação

| Método e rota | Onde é chamada |
|---|---|
| POST /simulador | Botão de iniciar/parar no relógio |
| GET /estado | Polling contínuo no painel e demais telas |
| GET /fornecedores | Tela de fornecedores e formulário de compra |
| POST /fornecedores | Cadastro de oferta |
| GET /pedidos | Abertura do quadro e filtro |
| POST /pedidos | Realizar pedido |
| GET /pedidos/{numero} | Clique no card/lista de entregas |

## Arquivos

- `index.html`: estrutura SPA.
- `css/styles.css`: layout e navegação.
- `css/components.css`: cartões, tabelas, gráficos e formulários.
- `js/api.js`: chamadas HTTP.
- `js/components.js`: funções e formatação.
- `js/dashboard.js`: supervisório.
- `js/fornecedores.js`: cadastro e pesquisa.
- `js/pedidos.js`: compra e Kanban.
- `js/app.js`: navegação, polling e eventos.

## Publicação

Inicialize Git nesta pasta e publique em repositório público próprio, separado do back-end. Use somente dados fictícios e mantenha a API no computador local.
