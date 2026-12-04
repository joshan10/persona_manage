'use strict';

const perfilSocialModel = require('../models/perfilSocial.model');
const usuarioModel = require('../models/usuario.model');
const redSocialModel = require('../models/redSocial.model');
const PerfilSocial = require('../domain/PerfilSocial');
const AppError = require('../utils/AppError');
const { traducirError } = require('../utils/pgErrors');

async function listar() {
  const filas = await perfilSocialModel.listarTodos();
  return filas.map((fila) => PerfilSocial.desdeFila(fila).aRespuesta());
}

async function listarPorUsuario(usuarioId) {
  const usuario = await usuarioModel.buscarActivoPorId(usuarioId);
  if (!usuario) {
    throw AppError.notFound('Usuario no encontrado');
  }

  const filas = await perfilSocialModel.listarPorUsuario(usuarioId);
  return filas.map((fila) => PerfilSocial.desdeFila(fila).aRespuesta());
}

async function obtener(redSocialId, usuarioId) {
  const fila = await perfilSocialModel.buscar(redSocialId, usuarioId);
  if (!fila) {
    throw AppError.notFound('Perfil social no encontrado');
  }
  return PerfilSocial.desdeFila(fila).aRespuesta();
}

async function crear(datos) {
  const usuario = await usuarioModel.buscarActivoPorId(datos.usuarioId);
  if (!usuario) {
    throw AppError.badRequest('Datos invalidos', [
      { campo: 'usuarioId', mensaje: 'El usuario indicado no existe o esta inactivo' },
    ]);
  }

  const redSocial = await redSocialModel.buscarPorId(datos.redSocialId);
  if (!redSocial) {
    throw AppError.badRequest('Datos invalidos', [
      { campo: 'redSocialId', mensaje: 'La red social indicada no existe' },
    ]);
  }

  const existente = await perfilSocialModel.buscar(datos.redSocialId, datos.usuarioId);
  if (existente) {
    throw AppError.conflict('La persona ya tiene un perfil en esa red social');
  }

  const perfil = new PerfilSocial({ ...datos, redSocial: redSocial.nombre });

  let fila;
  try {
    fila = await perfilSocialModel.crear(perfil.aPersistencia());
  } catch (error) {
    if (error && error.code === '23505') {
      throw AppError.conflict('La persona ya tiene un perfil en esa red social');
    }
    throw traducirError(error, 'insercion');
  }

  return PerfilSocial.desdeFila({ ...fila, red_social_nombre: redSocial.nombre }).aRespuesta();
}

async function actualizar(redSocialId, usuarioId, datos) {
  const fila = await perfilSocialModel.buscar(redSocialId, usuarioId);
  if (!fila) {
    throw AppError.notFound('Perfil social no encontrado');
  }

  const perfil = PerfilSocial.desdeFila(fila);
  perfil.urlPerfil = datos.urlPerfil;

  let actualizado;
  try {
    actualizado = await perfilSocialModel.actualizar(perfil.aPersistencia());
  } catch (error) {
    throw traducirError(error, 'actualizacion');
  }

  if (!actualizado) {
    throw AppError.notFound('Perfil social no encontrado');
  }

  return PerfilSocial.desdeFila({
    ...actualizado,
    red_social_nombre: perfil.redSocial,
  }).aRespuesta();
}

async function eliminar(redSocialId, usuarioId) {
  let fila;
  try {
    fila = await perfilSocialModel.eliminar(redSocialId, usuarioId);
  } catch (error) {
    throw traducirError(error, 'borrado');
  }

  if (!fila) {
    throw AppError.notFound('Perfil social no encontrado');
  }

  return { mensaje: 'Perfil social eliminado' };
}

module.exports = {
  listar,
  listarPorUsuario,
  obtener,
  crear,
  actualizar,
  eliminar,
};
