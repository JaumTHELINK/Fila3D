const { Router } = require('express');
const clienteRoutes = require('../interfaces/routes/clienteRoutes');
const materialRoutes = require('../interfaces/routes/materialRoutes');
const pedidoRoutes = require('../interfaces/routes/pedidoRoutes');

const router = Router();

router.use('/clientes', clienteRoutes);
router.use('/materiais', materialRoutes);
router.use('/pedidos', pedidoRoutes);

module.exports = router;
