'use strict';

const dotenv = require('dotenv');

dotenv.config();

function opcional(nombre, porDefecto = '') {
  const valor = process.env[nombre];
  return valor === undefined || valor === '' ? porDefecto : valor;
}

const env = Object.freeze({
  nodeEnv: opcional('NODE_ENV', 'development'),
  port: Number(opcional('PORT', '3002')),
  logLevel: opcional('LOG_LEVEL', 'info'),

  jwtSecret: opcional('JWT_SECRET', 'secreto-de-desarrollo'),

  gestionBaseUrl: opcional('GESTION_BASE_URL', 'http://localhost:3000').replace(/\/+$/, ''),
  gestionTimeoutMs: Number(opcional('GESTION_TIMEOUT_MS', '45000')),

  corsOrigin: opcional('CORS_ORIGIN', '*'),
});

module.exports = env;
