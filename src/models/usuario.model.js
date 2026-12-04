'use strict';

const { getDb } = require('../config/db');

// Patron Repository: todo el SQL de la entidad usuario vive aqui y usa parametros.
async function listarActivos() {
  const sql = getDb();
  return sql`
    SELECT id,
           nombre,
           to_char(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
           ciudad,
           estado,
           creado_en,
           actualizado_en
    FROM personal_management.usuario
    WHERE estado = 1
    ORDER BY id
  `;
}

async function buscarActivoPorId(id) {
  const sql = getDb();
  const filas = await sql`
    SELECT id,
           nombre,
           to_char(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
           ciudad,
           estado,
           creado_en,
           actualizado_en
    FROM personal_management.usuario
    WHERE id = ${id} AND estado = 1
    LIMIT 1
  `;
  return filas[0] || null;
}

async function crear({ nombre, fechaNacimiento, ciudad, estado = 1 }) {
  const sql = getDb();
  const filas = await sql`
    INSERT INTO personal_management.usuario (nombre, fecha_nacimiento, ciudad, estado)
    VALUES (${nombre}, ${fechaNacimiento}, ${ciudad}, ${estado})
    RETURNING id,
              nombre,
              to_char(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
              ciudad,
              estado,
              creado_en,
              actualizado_en
  `;
  return filas[0];
}

async function actualizar({ id, nombre, fechaNacimiento, ciudad, estado }) {
  const sql = getDb();
  const filas = await sql`
    UPDATE personal_management.usuario
    SET nombre = ${nombre},
        fecha_nacimiento = ${fechaNacimiento},
        ciudad = ${ciudad},
        estado = ${estado},
        actualizado_en = NOW()
    WHERE id = ${id} AND estado = 1
    RETURNING id,
              nombre,
              to_char(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento,
              ciudad,
              estado,
              creado_en,
              actualizado_en
  `;
  return filas[0] || null;
}

async function eliminarLogico(id) {
  const sql = getDb();
  const filas = await sql`
    UPDATE personal_management.usuario
    SET estado = 0, actualizado_en = NOW()
    WHERE id = ${id} AND estado = 1
    RETURNING id
  `;
  return filas[0] || null;
}

module.exports = {
  listarActivos,
  buscarActivoPorId,
  crear,
  actualizar,
  eliminarLogico,
};
