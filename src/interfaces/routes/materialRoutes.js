const { Router } = require('express');
const { materialController } = require('../../container');
const validate = require('../middlewares/validate');
const {
  criarMaterialSchema,
  atualizarMaterialSchema,
  movimentarEstoqueSchema,
  idParamSchema,
} = require('../validators/materialSchemas');

const router = Router();

router.post(
  '/',
  validate(criarMaterialSchema, 'body'),
  /*
    #swagger.tags = ['Materiais']
    #swagger.summary = 'Cadastrar material'
    #swagger.description = 'Cria um novo material de impressão 3D. Tipos aceitos: PLA, PETG, ABS e TPU. O preço por grama deve ser maior que zero e o estoque não pode ser negativo.'
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/CriarMaterial' },
          example: { nome: 'PLA Branco', tipo: 'PLA', precoPorGrama: 0.15, estoqueGramas: 1000 }
        }
      }
    }
    #swagger.responses[201] = {
      description: 'Material criado com sucesso.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Material' },
          example: { id: 1, nome: 'PLA Branco', tipo: 'PLA', precoPorGrama: 0.15, estoqueGramas: 1000 }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'Dados inválidos (nome, tipo, preço por grama ou estoque).',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErroValidacao' },
          example: {
            erro: 'Erro de validação dos dados de entrada.',
            problemas: [{ campo: 'tipo', mensagem: 'O tipo deve ser PLA, PETG, ABS ou TPU.' }]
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
  materialController.criar,
);

router.get(
  '/',
  /*
    #swagger.tags = ['Materiais']
    #swagger.summary = 'Listar materiais'
    #swagger.description = 'Retorna todos os materiais cadastrados.'
    #swagger.responses[200] = {
      description: 'Lista de materiais (vazia se não houver nenhum).',
      content: {
        'application/json': {
          schema: { type: 'array', items: { $ref: '#/components/schemas/Material' } },
          example: [
            { id: 1, nome: 'PLA Branco', tipo: 'PLA', precoPorGrama: 0.15, estoqueGramas: 1000 },
            { id: 2, nome: 'PETG Azul', tipo: 'PETG', precoPorGrama: 0.2, estoqueGramas: 500 }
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
  materialController.listar,
);

router.get(
  '/:id',
  validate(idParamSchema, 'params'),
  /*
    #swagger.tags = ['Materiais']
    #swagger.summary = 'Buscar material por ID'
    #swagger.description = 'Retorna um material pelo seu identificador.'
    #swagger.parameters['id'] = {
      in: 'path',
      name: 'id',
      required: true,
      description: 'ID do material (inteiro positivo).',
      '@schema': { type: 'integer', minimum: 1, example: 1 }
    }
    #swagger.responses[200] = {
      description: 'Material encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Material' },
          example: { id: 1, nome: 'PLA Branco', tipo: 'PLA', precoPorGrama: 0.15, estoqueGramas: 1000 }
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
      description: 'Material não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Material não encontrado.' }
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
  materialController.buscarPorId,
);

router.put(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(atualizarMaterialSchema, 'body'),
  /*
    #swagger.tags = ['Materiais']
    #swagger.summary = 'Atualizar material'
    #swagger.description = 'Atualiza parcialmente nome, tipo ou preço por grama. Informe ao menos um campo. O estoque NÃO pode ser alterado aqui: use as operações de abater ou repor estoque.'
    #swagger.parameters['id'] = {
      in: 'path',
      name: 'id',
      required: true,
      description: 'ID do material (inteiro positivo).',
      '@schema': { type: 'integer', minimum: 1, example: 1 }
    }
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/AtualizarMaterial' },
          example: { nome: 'PLA Preto', precoPorGrama: 0.18 }
        }
      }
    }
    #swagger.responses[200] = {
      description: 'Material atualizado com sucesso.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Material' },
          example: { id: 1, nome: 'PLA Preto', tipo: 'PLA', precoPorGrama: 0.18, estoqueGramas: 1000 }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'ID ou dados inválidos, body vazio ou tentativa de alterar o estoque por este endpoint.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErroValidacao' },
          example: {
            erro: 'Erro de validação dos dados de entrada.',
            problemas: [{ campo: 'estoqueGramas', mensagem: 'O estoque deve ser alterado pelas operações de abater ou repor.' }]
          }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Material não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Material não encontrado.' }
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
  materialController.atualizar,
);

router.post(
  '/:id/estoque/abater',
  validate(idParamSchema, 'params'),
  validate(movimentarEstoqueSchema, 'body'),
  /*
    #swagger.tags = ['Materiais']
    #swagger.summary = 'Abater estoque do material'
    #swagger.description = 'Retira gramas do estoque do material. Regra de negócio: a quantidade não pode ser maior que o estoque disponível.'
    #swagger.parameters['id'] = {
      in: 'path',
      name: 'id',
      required: true,
      description: 'ID do material (inteiro positivo).',
      '@schema': { type: 'integer', minimum: 1, example: 1 }
    }
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/MovimentarEstoque' },
          example: { gramas: 250 }
        }
      }
    }
    #swagger.responses[200] = {
      description: 'Estoque abatido com sucesso. Retorna o material com o estoque atualizado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Material' },
          example: { id: 1, nome: 'PLA Branco', tipo: 'PLA', precoPorGrama: 0.15, estoqueGramas: 750 }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'ID ou quantidade inválidos (gramas deve ser maior que zero) ou estoque insuficiente.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Estoque insuficiente para essa quantidade.' }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Material não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Material não encontrado.' }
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
  materialController.abaterEstoque,
);

router.post(
  '/:id/estoque/repor',
  validate(idParamSchema, 'params'),
  validate(movimentarEstoqueSchema, 'body'),
  /*
    #swagger.tags = ['Materiais']
    #swagger.summary = 'Repor estoque do material'
    #swagger.description = 'Soma gramas ao estoque do material.'
    #swagger.parameters['id'] = {
      in: 'path',
      name: 'id',
      required: true,
      description: 'ID do material (inteiro positivo).',
      '@schema': { type: 'integer', minimum: 1, example: 1 }
    }
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/MovimentarEstoque' },
          example: { gramas: 500 }
        }
      }
    }
    #swagger.responses[200] = {
      description: 'Estoque reposto com sucesso. Retorna o material com o estoque atualizado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Material' },
          example: { id: 1, nome: 'PLA Branco', tipo: 'PLA', precoPorGrama: 0.15, estoqueGramas: 1500 }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'ID ou quantidade inválidos (gramas deve ser maior que zero).',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErroValidacao' },
          example: {
            erro: 'Erro de validação dos dados de entrada.',
            problemas: [{ campo: 'gramas', mensagem: 'A quantidade em gramas deve ser maior que zero.' }]
          }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Material não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Material não encontrado.' }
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
  materialController.reporEstoque,
);

router.delete(
  '/:id',
  validate(idParamSchema, 'params'),
  /*
    #swagger.tags = ['Materiais']
    #swagger.summary = 'Remover material'
    #swagger.description = 'Remove um material pelo seu identificador.'
    #swagger.parameters['id'] = {
      in: 'path',
      name: 'id',
      required: true,
      description: 'ID do material (inteiro positivo).',
      '@schema': { type: 'integer', minimum: 1, example: 1 }
    }
    #swagger.responses[200] = {
      description: 'Material removido com sucesso.',
      content: {
        'application/json': {
          schema: { type: 'object', properties: { mensagem: { type: 'string' } } },
          example: { mensagem: 'Material removido com sucesso.' }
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
      description: 'Material não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Material não encontrado.' }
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
  materialController.deletar,
);

module.exports = router;
