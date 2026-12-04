'use strict';

const redSocialModel = require('../models/redSocial.model');
const RedSocial = require('../domain/RedSocial');
const AppError = require('../utils/AppError');
const { traducirError } = require('../utils/pgErrors');

async function listar() {
  const filas = await redSocialModel.listar();
  return filas.map((fila) => RedSocial.desdeFila(fila).aRespuesta());
}

async function obtener(id) {
  const fila = await redSocialModel.buscarPorId(id);
  if (!fila) {
    throw AppError.notFound('Red social no encontrada');
  }
  return RedSocial.desdeFila(fila).aRespuesta();
}

async function crear(datos) {
  const existente = await redSocialModel.buscarPorNombre(datos.nombre);
  if (existente) {
    throw AppError.conflict('La red social ya existe');
  }

  const redSocial = new RedSocial(datos);

  let fila;
  try {
    fila = await redSocialModel.crear(redSocial.aPersistencia());
  } catch (error) {
    throw traducirError(error, 'insercion');
  }

  return RedSocial.desdeFila(fila).aRespuesta();
}

async function actualizar(id, datos) {
  const fila = await redSocialModel.buscarPorId(id);
  if (!fila) {
    throw AppError.notFound('Red social no encontrada');
  }

  const redSocial = RedSocial.desdeFila(fila);
  redSocial.nombre = datos.nombre;

  const existente = await redSocialModel.buscarPorNombre(redSocial.nombre);
  if (existente && Number(existente.id) !== Number(id)) {
    throw AppError.conflict('La red social ya existe');
  }

  let actualizada;
  try {
    actualizada = await redSocialModel.actualizar({ id, ...redSocial.aPersistencia() });
  } catch (error) {
    throw traducirError(error, 'actualizacion');
  }

  if (!actualizada) {
    throw AppError.notFound('Red social no encontrada');
  }

  return RedSocial.desdeFila(actualizada).aRespuesta();
}

async function eliminar(id) {
  const fila = await redSocialModel.buscarPorId(id);
  if (!fila) {
    throw AppError.notFound('Red social no encontrada');
  }

  try {
    await redSocialModel.eliminar(id);
  } catch (error) {
    if (error && error.code === '23503') {
      throw AppError.conflict('No se puede eliminar la red social porque tiene perfiles asociados');
    }
    throw traducirError(error, 'borrado');
  }

  return { mensaje: 'Red social eliminada' };
}

module.exports = {
  listar,
  obtener,
  crear,
  actualizar,
  eliminar,
};
