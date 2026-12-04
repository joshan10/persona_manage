'use strict';

const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const rutas = require('./routes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
require('./events/registrarListeners');

const app = express();

app.disable('x-powered-by');
app.use(cors({ origin: env.corsOrigin === '*' ? '*' : env.corsOrigin.split(',') }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

app.use(rutas);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
