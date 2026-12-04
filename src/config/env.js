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
  pgPrepare: opcional('PG_PREPARE', 'false') === 'true',

  corsOrigin: opcional('CORS_ORIGIN', '*'),
});

function validar() {
  if (env.nodeEnv !== 'production') {
    return;
  }

  const faltantes = [];
  if (!env.jwtSecret || env.jwtSecret === 'secreto-de-desarrollo') {
    faltantes.push('JWT_SECRET (propio y igual en los tres servicios)');
  }
  if (!env.databaseUrl) {
    faltantes.push('DATABASE_URL');
  }

  if (faltantes.length > 0) {
    throw new Error(`Faltan variables de entorno en produccion: ${faltantes.join(', ')}`);
  }
}

validar();

module.exports = env;
