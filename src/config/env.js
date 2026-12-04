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
  gestionReintentos: Number(opcional('GESTION_RETRIES', '2')) || 2,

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
  if (!env.gestionBaseUrl || env.gestionBaseUrl === 'http://localhost:3000') {
    faltantes.push('GESTION_BASE_URL (direccion publica de srv-gestion)');
  }

  if (faltantes.length > 0) {
    throw new Error(`Faltan variables de entorno en produccion: ${faltantes.join(', ')}`);
  }
}

validar();

module.exports = env;
