'use strict';

const { getDb } = require('../config/db');

const SELECCION = `
  SELECT p.red_social_id,
         p.usuario_id,
         p.url_perfil,
         p.creado_en,
         p.actualizado_en,
         r.nombre AS red_social_nombre
  FROM personal_management.perfil_social p
  JOIN personal_management.red_social r ON r.id = p.red_social_id
`;

async function listarTodos() {
  const sql = getDb();
  return sql.unsafe(`${SELECCION} ORDER BY p.usuario_id, r.nombre`);
}

async function listarPorUsuario(usuarioId) {
  const sql = getDb();
  return sql.unsafe(`${SELECCION} WHERE p.usuario_id = $1 ORDER BY r.nombre`, [usuarioId]);
}

async function listarTodosDeActivos() {
  const sql = getDb();
  return sql.unsafe(
    `${SELECCION}
     JOIN personal_management.usuario u ON u.id = p.usuario_id
     WHERE u.estado = 1
     ORDER BY p.usuario_id, r.nombre`,
  );
}

async function buscar(redSocialId, usuarioId) {
  const sql = getDb();
  const filas = await sql.unsafe(
    `${SELECCION} WHERE p.red_social_id = $1 AND p.usuario_id = $2 LIMIT 1`,
    [redSocialId, usuarioId],
  );
  return filas[0] || null;
}

async function crear({ redSocialId, usuarioId, urlPerfil }) {
  const sql = getDb();
  const filas = await sql`
    INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
    VALUES (${redSocialId}, ${usuarioId}, ${urlPerfil})
    RETURNING red_social_id, usuario_id, url_perfil, creado_en, actualizado_en
  `;
  return filas[0];
}

async function actualizar({ redSocialId, usuarioId, urlPerfil }) {
  const sql = getDb();
  const filas = await sql`
    UPDATE personal_management.perfil_social
    SET url_perfil = ${urlPerfil}, actualizado_en = NOW()
    WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId}
    RETURNING red_social_id, usuario_id, url_perfil, creado_en, actualizado_en
  `;
  return filas[0] || null;
}

async function eliminar(redSocialId, usuarioId) {
  const sql = getDb();
  const filas = await sql`
    DELETE FROM personal_management.perfil_social
    WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId}
    RETURNING red_social_id, usuario_id
  `;
  return filas[0] || null;
}

module.exports = {
  listarTodos,
  listarPorUsuario,
  listarTodosDeActivos,
  buscar,
  crear,
  actualizar,
  eliminar,
};
