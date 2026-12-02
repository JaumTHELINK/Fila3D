require('dotenv').config();
const swaggerAutogen = require('swagger-autogen')({ openapi: '3.0.0' });
const path = require('path');

const porta = process.env.PORT || 3000;

const doc = {
  info: {
    title: 'API de Gestão de Pedidos de Impressão 3D',
    version: '1.0.0',
    description:
      'API RESTful para gerenciar clientes, materiais e pedidos de impressão 3D.',
  },
  servers: [
    {
      url: `http://localhost:${porta}`,
      description: 'Servidor local de desenvolvimento',
    },
  ],
  tags: [
    { name: 'Clientes', description: 'Cadastro e consulta de clientes' },
    { name: 'Materiais', description: 'Cadastro e consulta de materiais' },
    { name: 'Pedidos', description: 'Gestão dos pedidos de impressão 3D' },
  ],
  components: {
    schemas: {
      Cliente: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          nome: { type: 'string', example: 'Ana Souza' },
          email: { type: 'string', example: 'ana@email.com' },
          tipo: {
            type: 'string',
            enum: ['PESSOA_FISICA', 'EMPRESA'],
            example: 'PESSOA_FISICA',
          },
        },
      },
      CriarCliente: {
        type: 'object',
        required: ['nome', 'email', 'tipo'],
        properties: {
          nome: {
            type: 'string',
            minLength: 2,
            example: 'Ana Souza',
          },
          email: { type: 'string', format: 'email', example: 'ana@email.com' },
          tipo: {
            type: 'string',
            enum: ['PESSOA_FISICA', 'EMPRESA'],
            example: 'PESSOA_FISICA',
          },
        },
      },
      AtualizarCliente: {
        type: 'object',
        description:
          'Todos os campos são opcionais, mas ao menos um é exigido.',
        properties: {
          nome: { type: 'string', minLength: 2, example: 'Ana Souza Lima' },
          email: {
            type: 'string',
            format: 'email',
            example: 'ana.lima@email.com',
          },
          tipo: {
            type: 'string',
            enum: ['PESSOA_FISICA', 'EMPRESA'],
            example: 'EMPRESA',
          },
        },
      },
      Material: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          nome: { type: 'string', example: 'PLA Branco' },
          tipo: {
            type: 'string',
            enum: ['PLA', 'PETG', 'ABS', 'TPU'],
            example: 'PLA',
          },
          precoPorGrama: { type: 'number', example: 0.15 },
          estoqueGramas: { type: 'number', example: 1000 },
        },
      },
      CriarMaterial: {
        type: 'object',
        required: ['nome', 'tipo', 'precoPorGrama', 'estoqueGramas'],
        properties: {
          nome: { type: 'string', minLength: 2, example: 'PLA Branco' },
          tipo: {
            type: 'string',
            enum: ['PLA', 'PETG', 'ABS', 'TPU'],
            example: 'PLA',
          },
          precoPorGrama: {
            type: 'number',
            exclusiveMinimum: 0,
            example: 0.15,
          },
          estoqueGramas: { type: 'number', minimum: 0, example: 1000 },
        },
      },
      AtualizarMaterial: {
        type: 'object',
        description:
          'Todos os campos são opcionais, mas ao menos um é exigido. O estoque não pode ser enviado aqui: use as operações de abater ou repor.',
        properties: {
          nome: { type: 'string', minLength: 2, example: 'PLA Preto' },
          tipo: {
            type: 'string',
            enum: ['PLA', 'PETG', 'ABS', 'TPU'],
            example: 'PETG',
          },
          precoPorGrama: {
            type: 'number',
            exclusiveMinimum: 0,
            example: 0.18,
          },
        },
      },
      MovimentarEstoque: {
        type: 'object',
        required: ['gramas'],
        properties: {
          gramas: { type: 'number', exclusiveMinimum: 0, example: 250 },
        },
      },
      Pedido: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          clienteId: { type: 'integer', example: 1 },
          materialId: { type: 'integer', example: 1 },
          descricao: { type: 'string', example: 'Suporte de headset' },
          pesoGramas: { type: 'number', example: 100 },
          tempoHoras: { type: 'number', example: 2 },
          status: {
            type: 'string',
            enum: [
              'ORCAMENTO',
              'APROVADO',
              'IMPRIMINDO',
              'CONCLUIDO',
              'ENTREGUE',
              'CANCELADO',
            ],
            example: 'ORCAMENTO',
          },
          valorTotal: { type: 'number', example: 115 },
          criadoEm: {
            type: 'string',
            format: 'date-time',
            example: '2026-12-02T03:39:53.447Z',
          },
        },
      },
      CriarPedido: {
        type: 'object',
        required: [
          'clienteId',
          'materialId',
          'descricao',
          'pesoGramas',
          'tempoHoras',
        ],
        properties: {
          clienteId: { type: 'integer', minimum: 1, example: 1 },
          materialId: { type: 'integer', minimum: 1, example: 1 },
          descricao: {
            type: 'string',
            minLength: 1,
            example: 'Suporte de headset',
          },
          pesoGramas: { type: 'number', exclusiveMinimum: 0, example: 100 },
          tempoHoras: { type: 'number', exclusiveMinimum: 0, example: 2 },
        },
      },
      Erro: {
        type: 'object',
        properties: {
          erro: { type: 'string', example: 'Cliente não encontrado.' },
        },
      },
      ErroValidacao: {
        type: 'object',
        properties: {
          erro: {
            type: 'string',
            example: 'Erro de validação dos dados de entrada.',
          },
          problemas: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                campo: { type: 'string', example: 'email' },
                mensagem: {
                  type: 'string',
                  example: 'O e-mail informado é inválido.',
                },
              },
            },
          },
        },
      },
    },
  },
};

// swagger.json fica na raiz do projeto (o professor pede esse arquivo)
const arquivoSaida = path.join(__dirname, '..', 'swagger.json');
// Arquivo auxiliar que monta só as rotas documentadas (ver src/swaggerRoutes.js)
const arquivosDeRotas = [
  path.join(__dirname, 'swaggerRoutes.js').replace(/\\/g, '/'),
];

swaggerAutogen(arquivoSaida, arquivosDeRotas, doc);
