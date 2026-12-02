'use strict';

const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const esConocido = error instanceof AppError;
  const status = esConocido ? error.status : 500;
  const detalles = esConocido ? error.detalles : [];

  if (status >= 500) {
    logger.error('Error no controlado', {
      ruta: `${req.method} ${req.originalUrl}`,
      status,
      mensaje: error.message,
      stack: error.stack,
    });
  } else {
    logger.info('Error controlado', {
      ruta: `${req.method} ${req.originalUrl}`,
      status,
      mensaje: error.message,
    });
  }

  const mensaje = esConocido ? error.message : 'Error interno del servidor';

  return res.status(status).json({ error: mensaje, detalles });
}

module.exports = errorHandler;
