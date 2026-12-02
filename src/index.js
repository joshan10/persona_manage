'use strict';

const app = require('./app');
const env = require('./config/env');
const logger = require('./utils/logger');

const servidor = app.listen(env.port, () => {
  logger.info('Servicio iniciado', {
    servicio: 'srv-autenticacion',
    puerto: env.port,
    entorno: env.nodeEnv,
  });
});

function apagar(senal) {
  logger.warn('Apagando servicio', { senal });
  servidor.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => apagar('SIGTERM'));
process.on('SIGINT', () => apagar('SIGINT'));

process.on('unhandledRejection', (motivo) => {
  logger.error('Promesa rechazada sin manejar', { motivo: String(motivo) });
});

process.on('uncaughtException', (error) => {
  logger.error('Excepcion no capturada', { mensaje: error.message, stack: error.stack });
  apagar('uncaughtException');
});

module.exports = servidor;
