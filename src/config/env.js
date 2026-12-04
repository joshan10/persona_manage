'use strict';

const dotenv = require('dotenv');

dotenv.config();

function opcional(nombre, porDefecto = '') {
  const valor = process.env[nombre];
  return valor === undefined || valor === '' ? porDefecto : valor;
}

const env = Object.freeze({
  nodeEnv: opcional('NODE_ENV', 'development'),
  port: Number(opcional('PORT', '3001')),
  logLevel: opcional('LOG_LEVEL', 'info'),

  jwtSecret: opcional('JWT_SECRET', 'secreto-de-desarrollo'),
  jwtExpiresIn: opcional('JWT_EXPIRES_IN', '1h'),

  databaseUrl: opcional('DATABASE_URL', ''),
  pgSchema: opcional('PG_SCHEMA', 'authentication'),
  pgPrepare: opcional('PG_PREPARE', 'true') !== 'false',

  corsOrigin: opcional('CORS_ORIGIN', '*'),
  appRedirectUrl: opcional('APP_REDIRECT_URL', 'http://localhost:3001/api/auth/oauth/resultado'),

  google: Object.freeze({
    clientId: opcional('GOOGLE_CLIENT_ID'),
    clientSecret: opcional('GOOGLE_CLIENT_SECRET'),
    callbackUrl: opcional('GOOGLE_CALLBACK_URL', 'http://localhost:3001/api/auth/google/callback'),
  }),

  facebook: Object.freeze({
    appId: opcional('FACEBOOK_APP_ID'),
    appSecret: opcional('FACEBOOK_APP_SECRET'),
    callbackUrl: opcional('FACEBOOK_CALLBACK_URL', 'http://localhost:3001/api/auth/facebook/callback'),
  }),

  emailjs: Object.freeze({
    serviceId: opcional('EMAILJS_SERVICE_ID'),
    templateId: opcional('EMAILJS_TEMPLATE_ID'),
    publicKey: opcional('EMAILJS_PUBLIC_KEY'),
    privateKey: opcional('EMAILJS_PRIVATE_KEY'),
  }),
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
