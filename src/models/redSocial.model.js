'use strict';

const { getDb } = require('../config/db');

async function listar() {
  const sql = getDb();
  return sql`
    SELECT id, nombre, creado_en
    FROM personal_management.red_social
    ORDER BY nombre
  `;
}

async function buscarPorId(id) {
  const sql = getDb();
  const filas = await sql`
    SELECT id, nombre, creado_en
    FROM personal_management.red_social
    WHERE id = ${id}
    LIMIT 1
  `;
  return filas[0] || null;
}

async function buscarPorNombre(nombre) {
  const sql = getDb();
  const filas = await sql`
    SELECT id, nombre, creado_en
    FROM personal_management.red_social
    WHERE LOWER(nombre) = LOWER(${nombre})
    LIMIT 1
  `;
  return filas[0] || null;
}

async function crear({ nombre }) {
  const sql = getDb();
  const filas = await sql`
    INSERT INTO personal_management.red_social (nombre)
    VALUES (${nombre})
    RETURNING id, nombre, creado_en
  `;
  return filas[0];
}

async function actualizar({ id, nombre }) {
  const sql = getDb();
  const filas = await sql`
    UPDATE personal_management.red_social
    SET nombre = ${nombre}
    WHERE id = ${id}
    RETURNING id, nombre, creado_en
  `;
  return filas[0] || null;
}

async function eliminar(id) {
  const sql = getDb();
  const filas = await sql`
    DELETE FROM personal_management.red_social
    WHERE id = ${id}
    RETURNING id
  `;
  return filas[0] || null;
}

module.exports = {
  listar,
  buscarPorId,
  buscarPorNombre,
  crear,
  actualizar,
  eliminar,
};
