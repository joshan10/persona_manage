'use strict';

const { getDb } = require('../config/db');

const COLUMNAS = 'id, correo, nombre, password_hash, verificada, creado_en';

async function buscarPorCorreo(correo) {
  const sql = getDb();
  const filas = await sql`
    SELECT id, correo, nombre, password_hash, verificada, creado_en
    FROM authentication.cuenta
    WHERE correo = ${correo}
    LIMIT 1
  `;
  return filas[0] || null;
}

async function buscarPorId(id) {
  const sql = getDb();
  const filas = await sql`
    SELECT id, correo, nombre, password_hash, verificada, creado_en
    FROM authentication.cuenta
    WHERE id = ${id}
    LIMIT 1
  `;
  return filas[0] || null;
}

async function crear({ correo, nombre, passwordHash = null, verificada = false }) {
  const sql = getDb();
  const filas = await sql`
    INSERT INTO authentication.cuenta (correo, nombre, password_hash, verificada)
    VALUES (${correo}, ${nombre}, ${passwordHash}, ${verificada})
    RETURNING id, correo, nombre, password_hash, verificada, creado_en
  `;
  return filas[0];
}

async function marcarVerificada(id) {
  const sql = getDb();
  const filas = await sql`
    UPDATE authentication.cuenta
    SET verificada = TRUE, actualizado_en = NOW()
    WHERE id = ${id}
    RETURNING id
  `;
  return filas[0] || null;
}

async function anularPassword(id) {
  const sql = getDb();
  await sql`
    UPDATE authentication.cuenta
    SET password_hash = NULL, actualizado_en = NOW()
    WHERE id = ${id}
  `;
}

module.exports = {
  COLUMNAS,
  buscarPorCorreo,
  buscarPorId,
  crear,
  marcarVerificada,
  anularPassword,
};
