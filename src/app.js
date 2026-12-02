require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('../swagger.json');

const routes = require('./routes');
const clienteRoutes = require('./interfaces/routes/clienteRoutes');
const materialRoutes = require('./interfaces/routes/materialRoutes');
const pedidoRoutes = require('./interfaces/routes/pedidoRoutes');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use('/clientes', clienteRoutes);
app.use('/materiais', materialRoutes);
app.use('/pedidos', pedidoRoutes);
app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
