'use strict';

const { getDb } = require('../config/db');

async function invalidarPendientes(cuentaId) {
  const sql = getDb();
  await sql`
    UPDATE authentication.verificacion
    SET usado = TRUE
    WHERE cuenta_id = ${cuentaId} AND usado = FALSE
  `;
}

async function crear({ cuentaId, tipo, codigoHash, expiraEn, maxIntentos = 5 }) {
  const sql = getDb();
  const filas = await sql`
    INSERT INTO authentication.verificacion (cuenta_id, tipo, codigo_hash, expira_en, max_intentos)
    VALUES (${cuentaId}, ${tipo}, ${codigoHash}, ${expiraEn}, ${maxIntentos})
    RETURNING id, cuenta_id, tipo, codigo_hash, intentos, max_intentos, usado, expira_en
  `;
  return filas[0];
}

async function buscarActiva(cuentaId, tipo) {
  const sql = getDb();
  const filas = await sql`
    SELECT id, cuenta_id, tipo, codigo_hash, intentos, max_intentos, usado, expira_en
    FROM authentication.verificacion
    WHERE cuenta_id = ${cuentaId}
      AND tipo = ${tipo}
      AND usado = FALSE
      AND expira_en > NOW()
    ORDER BY creado_en DESC
    LIMIT 1
  `;
  return filas[0] || null;
}

async function buscarPorHash(tipo, hash) {
  const sql = getDb();
  const filas = await sql`
    SELECT id, cuenta_id, tipo, codigo_hash, intentos, max_intentos, usado, expira_en
    FROM authentication.verificacion
    WHERE tipo = ${tipo}
      AND codigo_hash = ${hash}
      AND usado = FALSE
      AND expira_en > NOW()
    ORDER BY creado_en DESC
    LIMIT 1
  `;
  return filas[0] || null;
}

async function incrementarIntentos(id) {
  const sql = getDb();
  const filas = await sql`
    UPDATE authentication.verificacion
    SET intentos = intentos + 1
    WHERE id = ${id}
    RETURNING intentos, max_intentos
  `;
  return filas[0] || null;
}

async function marcarUsado(id) {
  const sql = getDb();
  await sql`UPDATE authentication.verificacion SET usado = TRUE WHERE id = ${id}`;
}

module.exports = {
  invalidarPendientes,
  crear,
  buscarActiva,
  buscarPorHash,
  incrementarIntentos,
  marcarUsado,
};
