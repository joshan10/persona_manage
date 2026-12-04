'use strict';

const { getDb } = require('../config/db');

async function guardarState({ estado, proveedor, expiraEn }) {
  const sql = getDb();
  await sql`
    INSERT INTO authentication.oauth_state (estado, proveedor, expira_en)
    VALUES (${estado}, ${proveedor}, ${expiraEn})
  `;
}

async function consumirState(estado, proveedor) {
  const sql = getDb();
  const filas = await sql`
    UPDATE authentication.oauth_state
    SET usado = TRUE
    WHERE estado = ${estado}
      AND proveedor = ${proveedor}
      AND usado = FALSE
      AND expira_en > NOW()
    RETURNING id
  `;
  return filas[0] || null;
}

async function crearCodigo({ cuentaId, codigoHash, expiraEn }) {
  const sql = getDb();
  const filas = await sql`
    INSERT INTO authentication.oauth_codigo (cuenta_id, codigo_hash, expira_en)
    VALUES (${cuentaId}, ${codigoHash}, ${expiraEn})
    RETURNING id
  `;
  return filas[0];
}

async function consumirCodigo(codigoHash) {
  const sql = getDb();
  const filas = await sql`
    UPDATE authentication.oauth_codigo
    SET usado = TRUE
    WHERE codigo_hash = ${codigoHash}
      AND usado = FALSE
      AND expira_en > NOW()
    RETURNING id, cuenta_id
  `;
  return filas[0] || null;
}

async function buscarIdentidad(proveedor, proveedorSub) {
  const sql = getDb();
  const filas = await sql`
    SELECT id, cuenta_id, proveedor, proveedor_sub, correo
    FROM authentication.identidad_oauth
    WHERE proveedor = ${proveedor} AND proveedor_sub = ${proveedorSub}
    LIMIT 1
  `;
  return filas[0] || null;
}

async function crearIdentidad({ cuentaId, proveedor, proveedorSub, correo }) {
  const sql = getDb();
  const filas = await sql`
    INSERT INTO authentication.identidad_oauth (cuenta_id, proveedor, proveedor_sub, correo)
    VALUES (${cuentaId}, ${proveedor}, ${proveedorSub}, ${correo})
    RETURNING id
  `;
  return filas[0];
}

module.exports = {
  guardarState,
  consumirState,
  crearCodigo,
  consumirCodigo,
  buscarIdentidad,
  crearIdentidad,
};
