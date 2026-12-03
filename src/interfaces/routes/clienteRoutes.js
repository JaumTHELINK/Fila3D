const { Router } = require('express');
const { clienteController } = require('../../container');
const validate = require('../middlewares/validate');
const {
  criarClienteSchema,
  atualizarClienteSchema,
  idParamSchema,
} = require('../validators/clienteSchemas');

const router = Router();

router.post(
  '/',
  validate(criarClienteSchema, 'body'),
  /*
    #swagger.tags = ['Clientes']
    #swagger.summary = 'Cadastrar cliente'
    #swagger.description = 'Cria um novo cliente. O e-mail deve ser único e é salvo em minúsculas.'
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/CriarCliente' },
          example: { nome: 'Ana Souza', email: 'ana@email.com', tipo: 'PESSOA_FISICA' }
        }
      }
    }
    #swagger.responses[201] = {
      description: 'Cliente criado com sucesso.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Cliente' },
          example: { id: 1, nome: 'Ana Souza', email: 'ana@email.com', tipo: 'PESSOA_FISICA' }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'Dados inválidos (nome, e-mail ou tipo) ou e-mail já cadastrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErroValidacao' },
          example: {
            erro: 'Erro de validação dos dados de entrada.',
            problemas: [{ campo: 'email', mensagem: 'O e-mail informado é inválido.' }]
          }
        }
      }
    }
    #swagger.responses[500] = {
      description: 'Erro interno do servidor.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Erro interno do servidor' }
        }
      }
    }
  */
  clienteController.criar,
);

router.get(
  '/',
  /*
    #swagger.tags = ['Clientes']
    #swagger.summary = 'Listar clientes'
    #swagger.description = 'Retorna todos os clientes cadastrados.'
    #swagger.responses[200] = {
      description: 'Lista de clientes (vazia se não houver nenhum).',
      content: {
        'application/json': {
          schema: { type: 'array', items: { $ref: '#/components/schemas/Cliente' } },
          example: [
            { id: 1, nome: 'Ana Souza', email: 'ana@email.com', tipo: 'PESSOA_FISICA' },
            { id: 2, nome: 'Oficina 3D Ltda', email: 'contato@oficina3d.com', tipo: 'EMPRESA' }
          ]
        }
      }
    }
    #swagger.responses[500] = {
      description: 'Erro interno do servidor.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Erro interno do servidor' }
        }
      }
    }
  */
  clienteController.listar,
);

router.get(
  '/:id',
  validate(idParamSchema, 'params'),
  /*
    #swagger.tags = ['Clientes']
    #swagger.summary = 'Buscar cliente por ID'
    #swagger.description = 'Retorna um cliente pelo seu identificador.'
    #swagger.parameters['id'] = {
      in: 'path',
      name: 'id',
      required: true,
      description: 'ID do cliente (inteiro positivo).',
      '@schema': { type: 'integer', minimum: 1, example: 1 }
    }
    #swagger.responses[200] = {
      description: 'Cliente encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Cliente' },
          example: { id: 1, nome: 'Ana Souza', email: 'ana@email.com', tipo: 'PESSOA_FISICA' }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'ID inválido (não numérico, decimal, zero ou negativo).',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErroValidacao' },
          example: {
            erro: 'Erro de validação dos dados de entrada.',
            problemas: [{ campo: 'id', mensagem: 'O ID deve ser um número positivo.' }]
          }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Cliente não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Cliente não encontrado.' }
        }
      }
    }
    #swagger.responses[500] = {
      description: 'Erro interno do servidor.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Erro interno do servidor' }
        }
      }
    }
  */
  clienteController.buscarPorId,
);

router.put(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(atualizarClienteSchema, 'body'),
  /*
    #swagger.tags = ['Clientes']
    #swagger.summary = 'Atualizar cliente'
    #swagger.description = 'Atualiza parcialmente um cliente. Informe ao menos um campo. O novo e-mail não pode pertencer a outro cliente.'
    #swagger.parameters['id'] = {
      in: 'path',
      name: 'id',
      required: true,
      description: 'ID do cliente (inteiro positivo).',
      '@schema': { type: 'integer', minimum: 1, example: 1 }
    }
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/AtualizarCliente' },
          example: { nome: 'Ana Souza Lima', tipo: 'EMPRESA' }
        }
      }
    }
    #swagger.responses[200] = {
      description: 'Cliente atualizado com sucesso.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Cliente' },
          example: { id: 1, nome: 'Ana Souza Lima', email: 'ana@email.com', tipo: 'EMPRESA' }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'ID ou dados inválidos, body vazio ou e-mail já cadastrado em outro cliente.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErroValidacao' },
          example: {
            erro: 'Erro de validação dos dados de entrada.',
            problemas: [{ campo: 'body', mensagem: 'Pelo menos um campo deve ser informado para atualização.' }]
          }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Cliente não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Cliente não encontrado.' }
        }
      }
    }
    #swagger.responses[500] = {
      description: 'Erro interno do servidor.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Erro interno do servidor' }
        }
      }
    }
  */
  clienteController.atualizar,
);

router.delete(
  '/:id',
  validate(idParamSchema, 'params'),
  /*
    #swagger.tags = ['Clientes']
    #swagger.summary = 'Remover cliente'
    #swagger.description = 'Remove um cliente pelo seu identificador.'
    #swagger.parameters['id'] = {
      in: 'path',
      name: 'id',
      required: true,
      description: 'ID do cliente (inteiro positivo).',
      '@schema': { type: 'integer', minimum: 1, example: 1 }
    }
    #swagger.responses[200] = {
      description: 'Cliente removido com sucesso.',
      content: {
        'application/json': {
          schema: { type: 'object', properties: { mensagem: { type: 'string' } } },
          example: { mensagem: 'Cliente removido com sucesso.' }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'ID inválido (não numérico, decimal, zero ou negativo).',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErroValidacao' },
          example: {
            erro: 'Erro de validação dos dados de entrada.',
            problemas: [{ campo: 'id', mensagem: 'O ID deve ser um número válido.' }]
          }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Cliente não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Cliente não encontrado.' }
        }
      }
    }
    #swagger.responses[500] = {
      description: 'Erro interno do servidor.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Erro interno do servidor' }
        }
      }
    }
  */
  clienteController.deletar,
);

module.exports = router;
