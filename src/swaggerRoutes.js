// Entrada usada apenas pelo gerador da documentacao (npm run swagger).
// Nunca e executada pela aplicacao. Para documentar outra entidade,
// monte as rotas dela aqui.
const express = require('express');

const app = express();

app.use(express.json());

const clienteRoutes = require('./interfaces/routes/clienteRoutes');

app.use('/clientes', clienteRoutes);

const materialRoutes = require('./interfaces/routes/materialRoutes');

app.use('/materiais', materialRoutes);

const pedidoRoutes = require('./interfaces/routes/pedidoRoutes');

app.use('/pedidos', pedidoRoutes);

module.exports = app;
