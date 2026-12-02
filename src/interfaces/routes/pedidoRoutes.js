const { Router } = require('express');
const { pedidoController } = require('../../container');
const validate = require('../middlewares/validate');
const {
  criarPedidoSchema,
  idParamSchema,
} = require('../validators/pedidoSchemas');

const router = Router();

router.post('/', validate(criarPedidoSchema, 'body'), pedidoController.criar);
router.get('/', pedidoController.listar);
router.get(
  '/:id',
  validate(idParamSchema, 'params'),
  pedidoController.buscarPorId,
);
router.patch(
  '/:id/aprovar',
  validate(idParamSchema, 'params'),
  pedidoController.aprovar,
);
router.patch(
  '/:id/iniciar-impressao',
  validate(idParamSchema, 'params'),
  pedidoController.iniciarImpressao,
);
router.patch(
  '/:id/concluir',
  validate(idParamSchema, 'params'),
  pedidoController.concluir,
);
router.patch(
  '/:id/entregar',
  validate(idParamSchema, 'params'),
  pedidoController.entregar,
);
router.patch(
  '/:id/cancelar',
  validate(idParamSchema, 'params'),
  pedidoController.cancelar,
);
router.delete(
  '/:id',
  validate(idParamSchema, 'params'),
  pedidoController.excluir,
);

module.exports = router;
