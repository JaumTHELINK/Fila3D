# Fila3D

API REST para apoiar a gestão de uma pequena operação de impressão 3D. O
projeto permite cadastrar clientes e materiais, controlar o estoque de
filamentos e gerenciar pedidos com cálculo de preço e fluxo de status.

## Integrantes

- Igor Holanda Costa
- João Victor do Nascimento

## Tecnologias

- Node.js e Express
- JavaScript (CommonJS)
- Prisma ORM com SQLite e adapter `better-sqlite3`
- Zod para validação de entrada
- Jest e Supertest para testes
- Swagger UI para documentação HTTP
- ESLint e Prettier

## Regras de negócio implementadas

### Cliente

- O nome é obrigatório e deve ter pelo menos dois caracteres.
- O e-mail deve ser válido, é normalizado para minúsculas e não pode se repetir.
- O tipo deve ser `PESSOA_FISICA` ou `EMPRESA`.
- A atualização é parcial e exige ao menos um campo válido.
- Não é possível atualizar ou remover um cliente inexistente.

### Material

- O tipo deve ser `PLA`, `PETG`, `ABS` ou `TPU`.
- O nome deve ter pelo menos dois caracteres e o preço por grama deve ser
  maior que zero.
- O estoque inicial não pode ser negativo.
- O estoque só pode ser alterado pelas operações específicas de reposição e
  abatimento; o `PUT /materiais/:id` não aceita `estoqueGramas`.
- A quantidade movimentada deve ser maior que zero. O abatimento é recusado
  quando não há saldo suficiente e a operação no banco verifica o saldo
  disponível ao efetuar o débito.

### Pedido

- Todo pedido nasce com status `ORCAMENTO` e exige um Cliente e um Material
  cadastrados (retorna `404` se algum deles não existir).
- Na criação, o service calcula o `valorTotal` conforme o tipo do cliente,
  usando o peso (`pesoGramas`), o tempo de impressão (`tempoHoras`) e o preço
  por grama do material:
  - **Pessoa física (`PESSOA_FISICA`):** `pesoGramas × precoPorGrama + tempoHoras × 50`.
  - **Empresa (`EMPRESA`):** desconto de 15% sobre o valor base
    (`((pesoGramas × precoPorGrama) + (tempoHoras × 50)) × 0.85`).
- Os estados possíveis são `ORCAMENTO`, `APROVADO`, `IMPRIMINDO`, `CONCLUIDO`,
  `ENTREGUE` e `CANCELADO`.
- Transições válidas: `ORCAMENTO` → `APROVADO` ou `CANCELADO`;
  `APROVADO` → `IMPRIMINDO` ou `CANCELADO`;
  `IMPRIMINDO` → `CONCLUIDO`; `CONCLUIDO` → `ENTREGUE`. Qualquer outra
  transição retorna erro `400`.
- `ENTREGUE` e `CANCELADO` são estados finais e não aceitam novas transições.
- **Controle de estoque na aprovação:** aprovar um pedido verifica se o
  material tem estoque suficiente para `pesoGramas`; se não houver, retorna
  erro `400` sem alterar o estoque nem o pedido. Se houver, abate o estoque do
  material e muda o status para `APROVADO`.
- **Devolução de estoque no cancelamento:** cancelar um pedido que estava
  `APROVADO` devolve `pesoGramas` ao estoque do material. Cancelar um pedido
  em `ORCAMENTO` não movimenta estoque.
- **Exclusão:** apenas pedidos em `ORCAMENTO` podem ser excluídos; fora desse
  status, retorna erro `400`.

## Executar localmente

Requisitos: Node.js e npm.

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Crie o arquivo `.env` a partir do exemplo. No PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   A configuração padrão usa SQLite local:

   ```env
   PORT=3000
   DATABASE_URL="file:./dev.db"
   ```

3. Gere o Prisma Client e aplique as migrations:

   ```bash
   npm run db:generate
   npm run db:migrate
   ```

4. Inicie o servidor:

   ```bash
   npm run dev
   ```

   Para iniciar sem Nodemon, use `npm start`. A API estará disponível em
   `http://localhost:3000`.

## Endpoints disponíveis

As rotas abaixo também são acessíveis com o prefixo `/api` (por exemplo,
`/api/clientes`).

| Método   | Endpoint                        | Descrição                                   |
| -------- | ------------------------------- | ------------------------------------------- |
| `GET`    | `/health`                       | Verifica se a aplicação está respondendo    |
| `POST`   | `/clientes`                     | Cadastra um cliente                         |
| `GET`    | `/clientes`                     | Lista clientes                              |
| `GET`    | `/clientes/:id`                 | Busca cliente por ID                        |
| `PUT`    | `/clientes/:id`                 | Atualiza parcialmente um cliente            |
| `DELETE` | `/clientes/:id`                 | Remove um cliente                           |
| `POST`   | `/materiais`                    | Cadastra um material                        |
| `GET`    | `/materiais`                    | Lista materiais                             |
| `GET`    | `/materiais/:id`                | Busca material por ID                       |
| `PUT`    | `/materiais/:id`                | Atualiza nome, tipo ou preço                |
| `DELETE` | `/materiais/:id`                | Remove um material                          |
| `POST`   | `/materiais/:id/estoque/abater` | Abate gramas do estoque (`{"gramas": 250}`) |
| `POST`   | `/materiais/:id/estoque/repor`  | Repõe gramas no estoque (`{"gramas": 250}`) |
| `POST`   | `/pedidos`                      | Cria pedido em `ORCAMENTO` com preço calculado |
| `GET`    | `/pedidos`                      | Lista pedidos                               |
| `GET`    | `/pedidos/:id`                  | Busca pedido por ID                         |
| `PATCH`  | `/pedidos/:id/aprovar`          | Aprova pedido e abate estoque do material   |
| `PATCH`  | `/pedidos/:id/iniciar-impressao`| Move pedido de `APROVADO` para `IMPRIMINDO` |
| `PATCH`  | `/pedidos/:id/concluir`         | Move pedido de `IMPRIMINDO` para `CONCLUIDO`|
| `PATCH`  | `/pedidos/:id/entregar`         | Move pedido de `CONCLUIDO` para `ENTREGUE`  |
| `PATCH`  | `/pedidos/:id/cancelar`         | Cancela pedido (devolve estoque se aprovado)|
| `DELETE` | `/pedidos/:id`                  | Remove pedido (apenas em `ORCAMENTO`)       |

O Swagger UI está disponível em `http://localhost:3000/api-docs`. Para
regenerar o arquivo `swagger.json` depois de alterar as anotações das rotas:

```bash
npm run swagger
```

## Testes e qualidade

Com o arquivo `.env` configurado:

```bash
npm test
npm run test:coverage
npm run lint
npm run format:check
```

A meta de cobertura global do projeto é de pelo menos **40%**. Os testes usam
Jest; os testes de API usam Supertest. Os testes unitários dos services
substituem os repositórios por mocks para verificar regras e resultados sem
depender do banco de dados.

### TDD

A funcionalidade de **cálculo de preço da `CalculadoraDePreco` com as
estratégias `PrecoPessoaFisicaStrategy` e `PrecoEmpresaStrategy`** foi
desenvolvida seguindo o ciclo TDD, com testes em
[`tests/CalculadoraDePreco.test.js`](tests/CalculadoraDePreco.test.js):

1. **RED:** escrita dos testes unitários antes da implementação, incluindo o
   cenário de desconto de 15% para cliente `EMPRESA` (`pesoGramas=100`,
   `tempoHoras=2`, `precoPorGrama=0.15` → `97.75` contra `115` de
   `PESSOA_FISICA`) e a exigência de strategy no construtor, executando o Jest
   para confirmar as falhas.
2. **GREEN:** implementação mínima da lógica de cálculo para fazer toda a
   suíte de [`tests/CalculadoraDePreco.test.js`](tests/CalculadoraDePreco.test.js)
   passar.
3. **REFACTOR:** extração das fórmulas para o padrão GoF **Strategy**
   (`src/domain/strategies/PrecoStrategy.js`, `PrecoPessoaFisicaStrategy.js` e
   `PrecoEmpresaStrategy.js`) com delegação pela `CalculadoraDePreco`
   (`src/domain/services/CalculadoraDePreco.js`), mantendo os testes verdes sem
   alterá-los.

Além disso, há testes unitários e de integração para validação de entidades e
schemas, regras dos services, fluxo de status do Pedido (`tests/Pedido.test.js`),
repositórios, middleware e rotas.

## Arquitetura e estrutura de pastas

O backend segue uma organização em camadas. Entidades de domínio não dependem
de Express ou Prisma; services recebem repositórios por injeção de dependência;
implementações Prisma ficam na infraestrutura; controllers, rotas e validação
tratam a camada HTTP.

```text
prisma/
  migrations/                 Migrations SQLite (init e add_pedido)
  schema.prisma               Modelos persistidos (Cliente, Material e Pedido)
src/
  application/useCases/       Regras de aplicação: Cliente, Material e Pedido
  database/                   Reexporta o PrismaClient do Singleton
  domain/
    entities/                 Cliente, Material, Pedido e seus enums
    repositories/             Contratos (ICliente, IMaterial, IPedido)
    services/                 CalculadoraDePreco
    states/                   Estados e transições de Pedido (State)
    strategies/               Estratégias de preço por tipo de cliente (Strategy)
  infrastructure/
    database/                 DatabaseConnection SQLite/Prisma (Singleton)
    repositories/             Acesso Prisma para Cliente, Material e Pedido
  interfaces/
    controllers/              Controllers HTTP de Cliente, Material e Pedido
    middlewares/              Validação de requisições com Zod
    routes/                   Rotas HTTP de Cliente, Material e Pedido
    validators/               Schemas Zod de Cliente, Material e Pedido
  middlewares/                Tratamento global de erros e 404
  routes/                     Registro central das rotas
  utils/                      Erros de aplicação
  app.js                      Configuração Express e Swagger UI
  container.js                Instancia e conecta dependências
  server.js                   Inicialização do servidor e conexão ao banco
  swagger.js                  Geração do swagger.json
  swaggerRoutes.js            Entrada de rotas para o swagger-autogen
tests/                        Testes Jest e Supertest
docs/                         Diagramas UML (docs/uml/), cobertura.txt e justificativa Singleton/GRASP
```

## Padrões GoF e princípios GRASP

### Padrões GoF

- **State — fluxo de status do Pedido** (`src/domain/entities/Pedido.js` e
  `src/domain/states/PedidoState.js`, `OrcamentoState.js`, `AprovadoState.js`,
  `ImprimindoState.js`, `ConcluidoState.js`, `EntregueState.js`,
  `CanceladoState.js`): cada estado define apenas as transições permitidas.
  `Pedido` delega as ações ao estado atual, eliminando condicionais de status.
- **Strategy — cálculo de preço por tipo de cliente**
  (`src/domain/services/CalculadoraDePreco.js`,
  `src/domain/strategies/PrecoStrategy.js`, `PrecoPessoaFisicaStrategy.js`,
  `PrecoEmpresaStrategy.js`): `PedidoService` seleciona a estratégia conforme
  o tipo do cliente, variando a fórmula sem alterar a entidade `Pedido`.
- **Singleton — `DatabaseConnection`**
  (`src/infrastructure/database/DatabaseConnection.js` e `src/database/index.js`):
  centraliza a criação do `PrismaClient` e garante uma única instância
  compartilhada pela aplicação, evitando clientes e pools duplicados.

### Repository e GRASP

- **Repository** (contratos em `src/domain/repositories/IClienteRepository.js`,
  `IMaterialRepository.js` e `IPedidoRepository.js`; implementações Prisma em
  `src/infrastructure/repositories/ClienteRepositoryPrisma.js`,
  `MaterialRepositoryPrisma.js` e `PedidoRepositoryPrisma.js`): isola a
  persistência e converte registros do banco em entidades de domínio.
- **Controller:** controllers de Cliente, Material e Pedido
  (`src/interfaces/controllers/`) recebem requisições HTTP, delegam aos
  services e traduzem resultados em respostas; regras de negócio ficam nos
  services e no domínio.
- **Information Expert:** `Material` conhece seu saldo e valida as operações
  de estoque; os estados de Pedido conhecem as transições permitidas; cada
  estratégia conhece sua fórmula de preço.
- **Low Coupling:** services recebem suas dependências por construtor e não
  acessam Prisma diretamente.
- **Pure Fabrication:** repositories e `DatabaseConnection` são componentes
  técnicos separados do domínio para concentrar persistência e conexão.
- **Protected Variations:** contratos de repositório isolam os services dos
  detalhes de persistência; o Singleton concentra a configuração do adapter.

Uma justificativa adicional para Singleton e Repository está em
[`docs/justificativa-singleton-grasp.md`](docs/justificativa-singleton-grasp.md).

