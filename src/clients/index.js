'use strict';

const env = require('../config/env');
const ClienteGestionHttp = require('./ClienteGestionHttp');
const DecoradorTimeout = require('./DecoradorTimeout');
const DecoradorReintentos = require('./DecoradorReintentos');

// Composicion de decoradores: reintentos -> timeout -> cliente HTTP.
const cliente = new DecoradorReintentos(
  new DecoradorTimeout(new ClienteGestionHttp(), env.gestionTimeoutMs),
  env.gestionReintentos,
);

module.exports = cliente;
