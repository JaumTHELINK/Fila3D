# Fila3D

API REST para apoiar a gestão de uma pequena operação de impressão 3D. O
projeto permite cadastrar clientes e materiais, controlar o estoque de
filamentos e contém regras de domínio para cálculo de preço e fluxo de status
de pedidos.

> **Estado atual:** os endpoints HTTP e a persistência estão implementados para
> Cliente e Material. Pedido possui entidade, estados e um caso de uso para
> aprovação e cálculo de preço, mas ainda não possui rotas nem persistência
> implementadas.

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

### Pedido: regras de domínio disponíveis

- Os estados são `ORCAMENTO`, `APROVADO`, `IMPRIMINDO`, `CONCLUIDO`,
  `ENTREGUE` e `CANCELADO`.
- Transições válidas: `ORCAMENTO` → `APROVADO` ou `CANCELADO`;
  `APROVADO` → `IMPRIMINDO` ou `CANCELADO`;
  `IMPRIMINDO` → `CONCLUIDO`; `CONCLUIDO` → `ENTREGUE`.
- `ENTREGUE` e `CANCELADO` são estados finais. A entidade indica que apenas
  pedidos em `ORCAMENTO` podem ser excluídos.
- Na aprovação, o service calcula o preço com base no peso, no tempo de
  impressão e no preço do material por grama:
  - Pessoa física: `pesoGramas × precoPorGrama + tempoHoras × 50`.
  - Empresa: aplica desconto de 15% sobre esse valor.
- **Limite atual:** não há endpoints nem repositório de Pedido. A aprovação
  ainda não abate o estoque do material.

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

O Swagger UI está disponível em `http://localhost:3000/api-docs`. Para
regenerar o arquivo `swagger.json` depois de alterar as anotações das rotas:

```bash
npm run swagger
```

## Testes e qualidade

Com o arquivo `.env` configurado:

```bash
npm test
npm test -- --coverage
npm run lint
npm run format:check
```

A meta de cobertura global do projeto é de pelo menos **40%**. Os testes usam
Jest; os testes de API usam Supertest. Os testes unitários dos services
substituem os repositórios por mocks para verificar regras e resultados sem
depender do banco de dados.

### TDD

O desenvolvimento orientado a testes (TDD) é aplicado escrevendo testes para
os comportamentos e regras antes ou junto da implementação, executando-os para
identificar falhas e refatorando com a suíte verde. Há testes para validação de
entidades e schemas, regras dos services, cálculo de preço, transições de estado,
repositórios, middleware e rotas.

## Arquitetura e estrutura de pastas

O backend segue uma organização em camadas. Entidades de domínio não dependem
de Express ou Prisma; services recebem repositórios por injeção de dependência;
implementações Prisma ficam na infraestrutura; controllers, rotas e validação
tratam a camada HTTP.

```text
prisma/
  migrations/                 Migrations SQLite
  schema.prisma               Modelos persistidos (Cliente e Material)
src/
  application/useCases/       Regras de aplicação: Cliente, Material e Pedido
  domain/
    entities/                 Cliente, Material e Pedido e seus enums
    repositories/             Contratos dos repositórios
    services/                 Calculadora de preço
    states/                   Estados e transições de Pedido
    strategies/               Estratégias de preço por tipo de cliente
  infrastructure/
    database/                 Conexão SQLite/Prisma (Singleton)
    repositories/             Acesso Prisma para Cliente e Material
  interfaces/
    controllers/              Controllers HTTP de Cliente e Material
    middlewares/              Validação de requisições com Zod
    routes/                   Rotas HTTP de Cliente e Material
    validators/               Schemas de entrada
  middlewares/                Tratamento global de erros e 404
  routes/                     Registro central das rotas
  utils/                      Erros de aplicação
  app.js                      Configuração Express e Swagger UI
  container.js                Instancia e conecta dependências
  server.js                   Inicialização do servidor e conexão ao banco
  swagger.js                  Geração do swagger.json
tests/                        Testes Jest e Supertest
docs/                          Justificativa de Singleton e GRASP
```

## Padrões GoF e princípios GRASP

### Padrões GoF

- **Singleton — `DatabaseConnection`:** centraliza a criação do `PrismaClient`
  e garante uma instância compartilhada pela aplicação, evitando clientes e
  pools duplicados.
- **Strategy — cálculo de preço:** `PedidoService` escolhe uma estratégia
  conforme o tipo de cliente. `PrecoPessoaFisicaStrategy` e
  `PrecoEmpresaStrategy` encapsulam fórmulas diferentes, permitindo variar o
  cálculo sem colocar as fórmulas na entidade Pedido.
- **State — fluxo de Pedido:** cada estado define as transições permitidas.
  `Pedido` delega as ações ao estado atual, evitando concentrar condicionais de
  status na entidade.

### GRASP

- **Controller:** controllers de Cliente e Material recebem requisições HTTP,
  delegam aos services e traduzem resultados em respostas; regras de negócio
  ficam nos services e no domínio.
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

