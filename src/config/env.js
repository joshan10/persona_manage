'use strict';

const dotenv = require('dotenv');

dotenv.config();

function opcional(nombre, porDefecto = '') {
  const valor = process.env[nombre];
  return valor === undefined || valor === '' ? porDefecto : valor;
}

const env = Object.freeze({
  nodeEnv: opcional('NODE_ENV', 'development'),
  port: Number(opcional('PORT', '3000')),
  logLevel: opcional('LOG_LEVEL', 'info'),

  jwtSecret: opcional('JWT_SECRET', 'secreto-de-desarrollo'),

  databaseUrl: opcional('DATABASE_URL', ''),
  pgSchema: opcional('PG_SCHEMA', 'personal_management'),
  pgPrepare: opcional('PG_PREPARE', 'true') !== 'false',

  corsOrigin: opcional('CORS_ORIGIN', '*'),
});

module.exports = env;
