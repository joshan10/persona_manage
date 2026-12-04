'use strict';

const telefonoModel = require('../models/telefono.model');
const usuarioModel = require('../models/usuario.model');
const Telefono = require('../domain/Telefono');
const AppError = require('../utils/AppError');
const { traducirError } = require('../utils/pgErrors');

function tiene(datos, campo) {
  return Object.prototype.hasOwnProperty.call(datos, campo);
}

async function listar() {
  const filas = await telefonoModel.listarTodos();
  return filas.map((fila) => Telefono.desdeFila(fila).aRespuesta());
}

async function listarPorUsuario(usuarioId) {
  const usuario = await usuarioModel.buscarActivoPorId(usuarioId);
  if (!usuario) {
    throw AppError.notFound('Usuario no encontrado');
  }

  const filas = await telefonoModel.listarPorUsuario(usuarioId);
  return filas.map((fila) => Telefono.desdeFila(fila).aRespuesta());
}

async function obtener(id) {
  const fila = await telefonoModel.buscarPorId(id);
  if (!fila) {
    throw AppError.notFound('Telefono no encontrado');
  }
  return Telefono.desdeFila(fila).aRespuesta();
}

async function crear(datos) {
  const usuario = await usuarioModel.buscarActivoPorId(datos.usuarioId);
  if (!usuario) {
    throw AppError.badRequest('Datos invalidos', [
      { campo: 'usuarioId', mensaje: 'El usuario indicado no existe o esta inactivo' },
    ]);
  }

  const telefono = new Telefono({ ...datos, activo: datos.activo ?? true });

  let fila;
  try {
    fila = await telefonoModel.crear(telefono.aPersistencia());
  } catch (error) {
    throw traducirError(error, 'insercion');
  }

  return Telefono.desdeFila(fila).aRespuesta();
}

async function actualizar(id, datos) {
  const fila = await telefonoModel.buscarPorId(id);
  if (!fila) {
    throw AppError.notFound('Telefono no encontrado');
  }

  const telefono = Telefono.desdeFila(fila);
  if (tiene(datos, 'numero')) {
    telefono.numero = datos.numero;
  }
  if (tiene(datos, 'tipo')) {
    telefono.tipo = datos.tipo;
  }
  if (tiene(datos, 'activo')) {
    telefono.activo = datos.activo;
  }

  let actualizado;
  try {
    actualizado = await telefonoModel.actualizar({ id, ...telefono.aPersistencia() });
  } catch (error) {
    throw traducirError(error, 'actualizacion');
  }

  if (!actualizado) {
    throw AppError.notFound('Telefono no encontrado');
  }

  return Telefono.desdeFila(actualizado).aRespuesta();
}

async function eliminar(id) {
  let fila;
  try {
    fila = await telefonoModel.eliminar(id);
  } catch (error) {
    throw traducirError(error, 'borrado');
  }

  if (!fila) {
    throw AppError.notFound('Telefono no encontrado');
  }

  return { mensaje: 'Telefono eliminado' };
}

module.exports = {
  listar,
  listarPorUsuario,
  obtener,
  crear,
  actualizar,
  eliminar,
};
