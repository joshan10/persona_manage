'use strict';

const moduloPostgres = require('postgres');
const postgres = moduloPostgres.default || moduloPostgres;
const env = require('./env');

let cliente = null;

// Singleton: un unico pool de conexiones por proceso.
function getDb() {
  if (!env.databaseUrl) {
    throw new Error('DATABASE_URL no esta configurada');
  }

  if (!cliente) {
    cliente = postgres(env.databaseUrl, {
      prepare: env.pgPrepare,
      max: 5,
      idle_timeout: 20,
      connect_timeout: 15,
      max_pipeline: 1,
      query_timeout: 20,
      onnotice: () => {},
    });
  }

  return cliente;
}

async function cerrarDb() {
  if (cliente) {
    await cliente.end({ timeout: 5 });
    cliente = null;
  }
}

module.exports = { getDb, cerrarDb };
