'use strict';

const { getDb } = require('../config/db');

async function listarTodos() {
  const sql = getDb();
  return sql`
    SELECT id, usuario_id, numero, tipo, activo, creado_en, actualizado_en
    FROM personal_management.telefono
    ORDER BY id
  `;
}

async function listarPorUsuario(usuarioId) {
  const sql = getDb();
  return sql`
    SELECT id, usuario_id, numero, tipo, activo, creado_en, actualizado_en
    FROM personal_management.telefono
    WHERE usuario_id = ${usuarioId}
    ORDER BY id
  `;
}

async function listarTodosDeActivos() {
  const sql = getDb();
  return sql`
    SELECT t.id, t.usuario_id, t.numero, t.tipo, t.activo, t.creado_en, t.actualizado_en
    FROM personal_management.telefono t
    JOIN personal_management.usuario u ON u.id = t.usuario_id
    WHERE u.estado = 1
    ORDER BY t.usuario_id, t.id
  `;
}

async function buscarPorId(id) {
  const sql = getDb();
  const filas = await sql`
    SELECT id, usuario_id, numero, tipo, activo, creado_en, actualizado_en
    FROM personal_management.telefono
    WHERE id = ${id}
    LIMIT 1
  `;
  return filas[0] || null;
}

async function crear({ usuarioId, numero, tipo, activo = true }) {
  const sql = getDb();
  const filas = await sql`
    INSERT INTO personal_management.telefono (usuario_id, numero, tipo, activo)
    VALUES (${usuarioId}, ${numero}, ${tipo}, ${activo})
    RETURNING id, usuario_id, numero, tipo, activo, creado_en, actualizado_en
  `;
  return filas[0];
}

async function actualizar({ id, numero, tipo, activo }) {
  const sql = getDb();
  const filas = await sql`
    UPDATE personal_management.telefono
    SET numero = ${numero},
        tipo = ${tipo},
        activo = ${activo},
        actualizado_en = NOW()
    WHERE id = ${id}
    RETURNING id, usuario_id, numero, tipo, activo, creado_en, actualizado_en
  `;
  return filas[0] || null;
}

async function eliminar(id) {
  const sql = getDb();
  const filas = await sql`
    DELETE FROM personal_management.telefono
    WHERE id = ${id}
    RETURNING id
  `;
  return filas[0] || null;
}

module.exports = {
  listarTodos,
  listarPorUsuario,
  listarTodosDeActivos,
  buscarPorId,
  crear,
  actualizar,
  eliminar,
};
