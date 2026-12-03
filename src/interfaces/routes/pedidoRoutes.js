const { Router } = require('express');
const { pedidoController } = require('../../container');
const validate = require('../middlewares/validate');
const {
  criarPedidoSchema,
  idParamSchema,
} = require('../validators/pedidoSchemas');

const router = Router();

router.post(
  '/',
  validate(criarPedidoSchema, 'body'),
  /*
    #swagger.tags = ['Pedidos']
    #swagger.summary = 'Criar pedido'
    #swagger.description = 'Cria um novo pedido com status inicial ORCAMENTO. Verifica se Cliente e Material existem e calcula o valorTotal usando a estratégia de preço do tipo do cliente (PESSOA_FISICA ou EMPRESA com 15% de desconto).'
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/CriarPedido' },
          example: {
            clienteId: 1,
            materialId: 1,
            descricao: 'Suporte de headset',
            pesoGramas: 100,
            tempoHoras: 2
          }
        }
      }
    }
    #swagger.responses[201] = {
      description: 'Pedido criado com sucesso em ORCAMENTO.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Pedido' },
          example: {
            id: 1,
            clienteId: 1,
            materialId: 1,
            descricao: 'Suporte de headset',
            pesoGramas: 100,
            tempoHoras: 2,
            status: 'ORCAMENTO',
            valorTotal: 115,
            criadoEm: '2026-12-02T03:39:53.447Z'
          }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'Dados de entrada inválidos (clienteId, materialId, descricao, pesoGramas ou tempoHoras).',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErroValidacao' },
          example: {
            erro: 'Erro de validação dos dados de entrada.',
            problemas: [{ campo: 'pesoGramas', mensagem: 'O peso em gramas deve ser maior que zero.' }]
          }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Cliente ou Material informado não encontrado.',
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
  pedidoController.criar,
);

router.get(
  '/',
  /*
    #swagger.tags = ['Pedidos']
    #swagger.summary = 'Listar pedidos'
    #swagger.description = 'Retorna todos os pedidos cadastrados.'
    #swagger.responses[200] = {
      description: 'Lista de pedidos (vazia se não houver nenhum).',
      content: {
        'application/json': {
          schema: { type: 'array', items: { $ref: '#/components/schemas/Pedido' } },
          example: [
            {
              id: 1,
              clienteId: 1,
              materialId: 1,
              descricao: 'Suporte de headset',
              pesoGramas: 100,
              tempoHoras: 2,
              status: 'ORCAMENTO',
              valorTotal: 115,
              criadoEm: '2026-12-02T03:39:53.447Z'
            }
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
  pedidoController.listar,
);

router.get(
  '/:id',
  validate(idParamSchema, 'params'),
  /*
    #swagger.tags = ['Pedidos']
    #swagger.summary = 'Buscar pedido por ID'
    #swagger.description = 'Retorna um pedido pelo seu identificador.'
    #swagger.parameters['id'] = {
      in: 'path',
      name: 'id',
      required: true,
      description: 'ID do pedido (inteiro positivo).',
      '@schema': { type: 'integer', minimum: 1, example: 1 }
    }
    #swagger.responses[200] = {
      description: 'Pedido encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Pedido' },
          example: {
            id: 1,
            clienteId: 1,
            materialId: 1,
            descricao: 'Suporte de headset',
            pesoGramas: 100,
            tempoHoras: 2,
            status: 'ORCAMENTO',
            valorTotal: 115,
            criadoEm: '2026-12-02T03:39:53.447Z'
          }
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
      description: 'Pedido não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Pedido não encontrado.' }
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
  pedidoController.buscarPorId,
);

router.patch(
  '/:id/aprovar',
  validate(idParamSchema, 'params'),
  /*
    #swagger.tags = ['Pedidos']
    #swagger.summary = 'Aprovar pedido'
    #swagger.description = 'Altera o status de ORCAMENTO para APROVADO e abate o pesoGramas do estoque do material associado.'
    #swagger.parameters['id'] = {
      in: 'path',
      name: 'id',
      required: true,
      description: 'ID do pedido (inteiro positivo).',
      '@schema': { type: 'integer', minimum: 1, example: 1 }
    }
    #swagger.responses[200] = {
      description: 'Pedido aprovado com sucesso e estoque abatido.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Pedido' },
          example: {
            id: 1,
            clienteId: 1,
            materialId: 1,
            descricao: 'Suporte de headset',
            pesoGramas: 100,
            tempoHoras: 2,
            status: 'APROVADO',
            valorTotal: 115,
            criadoEm: '2026-12-02T03:39:53.447Z'
          }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'ID inválido, estoque insuficiente do material para o pesoGramas do pedido ou transição de status inválida (pedido não está em ORCAMENTO).',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Estoque insuficiente para essa quantidade.' }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Pedido ou material associado não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Pedido não encontrado.' }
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
  pedidoController.aprovar,
);

router.patch(
  '/:id/iniciar-impressao',
  validate(idParamSchema, 'params'),
  /*
    #swagger.tags = ['Pedidos']
    #swagger.summary = 'Iniciar impressão do pedido'
    #swagger.description = 'Altera o status de APROVADO para IMPRIMINDO.'
    #swagger.parameters['id'] = {
      in: 'path',
      name: 'id',
      required: true,
      description: 'ID do pedido (inteiro positivo).',
      '@schema': { type: 'integer', minimum: 1, example: 1 }
    }
    #swagger.responses[200] = {
      description: 'Impressão iniciada com sucesso.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Pedido' },
          example: {
            id: 1,
            clienteId: 1,
            materialId: 1,
            descricao: 'Suporte de headset',
            pesoGramas: 100,
            tempoHoras: 2,
            status: 'IMPRIMINDO',
            valorTotal: 115,
            criadoEm: '2026-12-02T03:39:53.447Z'
          }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'ID inválido ou transição de status inválida (permitido apenas a partir de APROVADO).',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Transição inválida: não é possível iniciar a impressão de um pedido com status ORCAMENTO' }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Pedido não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Pedido não encontrado.' }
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
  pedidoController.iniciarImpressao,
);

router.patch(
  '/:id/concluir',
  validate(idParamSchema, 'params'),
  /*
    #swagger.tags = ['Pedidos']
    #swagger.summary = 'Concluir impressão do pedido'
    #swagger.description = 'Altera o status de IMPRIMINDO para CONCLUIDO.'
    #swagger.parameters['id'] = {
      in: 'path',
      name: 'id',
      required: true,
      description: 'ID do pedido (inteiro positivo).',
      '@schema': { type: 'integer', minimum: 1, example: 1 }
    }
    #swagger.responses[200] = {
      description: 'Pedido concluído com sucesso.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Pedido' },
          example: {
            id: 1,
            clienteId: 1,
            materialId: 1,
            descricao: 'Suporte de headset',
            pesoGramas: 100,
            tempoHoras: 2,
            status: 'CONCLUIDO',
            valorTotal: 115,
            criadoEm: '2026-12-02T03:39:53.447Z'
          }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'ID inválido ou transição de status inválida (permitido apenas a partir de IMPRIMINDO).',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Transição inválida: não é possível concluir um pedido com status APROVADO' }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Pedido não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Pedido não encontrado.' }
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
  pedidoController.concluir,
);

router.patch(
  '/:id/entregar',
  validate(idParamSchema, 'params'),
  /*
    #swagger.tags = ['Pedidos']
    #swagger.summary = 'Entregar pedido'
    #swagger.description = 'Altera o status de CONCLUIDO para ENTREGUE (estado final).'
    #swagger.parameters['id'] = {
      in: 'path',
      name: 'id',
      required: true,
      description: 'ID do pedido (inteiro positivo).',
      '@schema': { type: 'integer', minimum: 1, example: 1 }
    }
    #swagger.responses[200] = {
      description: 'Pedido entregue com sucesso.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Pedido' },
          example: {
            id: 1,
            clienteId: 1,
            materialId: 1,
            descricao: 'Suporte de headset',
            pesoGramas: 100,
            tempoHoras: 2,
            status: 'ENTREGUE',
            valorTotal: 115,
            criadoEm: '2026-12-02T03:39:53.447Z'
          }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'ID inválido ou transição de status inválida (permitido apenas a partir de CONCLUIDO).',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Transição inválida: não é possível entregar um pedido com status IMPRIMINDO' }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Pedido não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Pedido não encontrado.' }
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
  pedidoController.entregar,
);

router.patch(
  '/:id/cancelar',
  validate(idParamSchema, 'params'),
  /*
    #swagger.tags = ['Pedidos']
    #swagger.summary = 'Cancelar pedido'
    #swagger.description = 'Cancela o pedido (permitido em ORCAMENTO ou APROVADO), levando para CANCELADO (estado final). Se o pedido estava APROVADO, devolve o pesoGramas ao estoque do material.'
    #swagger.parameters['id'] = {
      in: 'path',
      name: 'id',
      required: true,
      description: 'ID do pedido (inteiro positivo).',
      '@schema': { type: 'integer', minimum: 1, example: 1 }
    }
    #swagger.responses[200] = {
      description: 'Pedido cancelado com sucesso.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Pedido' },
          example: {
            id: 1,
            clienteId: 1,
            materialId: 1,
            descricao: 'Suporte de headset',
            pesoGramas: 100,
            tempoHoras: 2,
            status: 'CANCELADO',
            valorTotal: 115,
            criadoEm: '2026-12-02T03:39:53.447Z'
          }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'ID inválido ou transição de status inválida (não é possível cancelar pedidos em IMPRIMINDO, CONCLUIDO, ENTREGUE ou CANCELADO).',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Transição inválida: não é possível cancelar um pedido com status ENTREGUE' }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Pedido não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Pedido não encontrado.' }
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
  pedidoController.cancelar,
);

router.delete(
  '/:id',
  validate(idParamSchema, 'params'),
  /*
    #swagger.tags = ['Pedidos']
    #swagger.summary = 'Remover pedido'
    #swagger.description = 'Exclui um pedido. Regra de negócio: apenas pedidos com status ORCAMENTO podem ser excluídos.'
    #swagger.parameters['id'] = {
      in: 'path',
      name: 'id',
      required: true,
      description: 'ID do pedido (inteiro positivo).',
      '@schema': { type: 'integer', minimum: 1, example: 1 }
    }
    #swagger.responses[200] = {
      description: 'Pedido removido com sucesso.',
      content: {
        'application/json': {
          schema: { type: 'object', properties: { mensagem: { type: 'string' } } },
          example: { mensagem: 'Pedido removido com sucesso.' }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'ID inválido ou tentativa de excluir pedido fora do status ORCAMENTO.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Apenas pedidos com status ORCAMENTO podem ser excluídos.' }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Pedido não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Erro' },
          example: { erro: 'Pedido não encontrado.' }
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
  pedidoController.excluir,
);

module.exports = router;
