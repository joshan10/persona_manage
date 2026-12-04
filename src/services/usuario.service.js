'use strict';

const usuarioModel = require('../models/usuario.model');
const telefonoModel = require('../models/telefono.model');
const perfilSocialModel = require('../models/perfilSocial.model');
const Usuario = require('../domain/Usuario');
const Telefono = require('../domain/Telefono');
const PerfilSocial = require('../domain/PerfilSocial');
const AppError = require('../utils/AppError');
const { traducirError } = require('../utils/pgErrors');

function tiene(datos, campo) {
  return Object.prototype.hasOwnProperty.call(datos, campo);
}

async function listar() {
  const filas = await usuarioModel.listarActivos();
  return filas.map((fila) => Usuario.desdeFila(fila).aRespuesta());
}

async function obtener(id) {
  const fila = await usuarioModel.buscarActivoPorId(id);
  if (!fila) {
    throw AppError.notFound('Usuario no encontrado');
  }

  const [telefonos, perfiles] = await Promise.all([
    telefonoModel.listarPorUsuario(id),
    perfilSocialModel.listarPorUsuario(id),
  ]);

  return Usuario.desdeFila(fila).conRelaciones(
    telefonos.map((telefono) => Telefono.desdeFila(telefono)),
    perfiles.map((perfil) => PerfilSocial.desdeFila(perfil)),
  );
}

async function crear(datos) {
  const usuario = new Usuario(datos);

  let fila;
  try {
    fila = await usuarioModel.crear(usuario.aPersistencia());
  } catch (error) {
    throw traducirError(error, 'insercion');
  }

  return Usuario.desdeFila(fila).aRespuesta();
}

async function actualizar(id, datos) {
  const fila = await usuarioModel.buscarActivoPorId(id);
  if (!fila) {
    throw AppError.notFound('Usuario no encontrado');
  }

  const usuario = Usuario.desdeFila(fila);
  if (tiene(datos, 'nombre')) {
    usuario.nombre = datos.nombre;
  }
  if (tiene(datos, 'fechaNacimiento')) {
    usuario.fechaNacimiento = datos.fechaNacimiento;
  }
  if (tiene(datos, 'ciudad')) {
    usuario.ciudad = datos.ciudad;
  }
  if (tiene(datos, 'estado')) {
    usuario.estado = datos.estado;
  }

  let actualizada;
  try {
    actualizada = await usuarioModel.actualizar({ id, ...usuario.aPersistencia() });
  } catch (error) {
    throw traducirError(error, 'actualizacion');
  }

  if (!actualizada) {
    throw AppError.notFound('Usuario no encontrado');
  }

  return Usuario.desdeFila(actualizada).aRespuesta();
}

async function eliminar(id) {
  let fila;
  try {
    fila = await usuarioModel.eliminarLogico(id);
  } catch (error) {
    throw traducirError(error, 'borrado');
  }

  if (!fila) {
    throw AppError.notFound('Usuario no encontrado');
  }

  return { mensaje: 'Usuario eliminado (borrado logico)' };
}

// Endpoint agregado para el microservicio de reportes: una sola respuesta.
async function informe() {
  const filas = await usuarioModel.listarActivos();
  const [telefonos, perfiles] = await Promise.all([
    telefonoModel.listarTodosDeActivos(),
    perfilSocialModel.listarTodosDeActivos(),
  ]);

  const telefonosPorUsuario = new Map();
  for (const fila of telefonos) {
    const usuarioId = Number(fila.usuario_id);
    if (!telefonosPorUsuario.has(usuarioId)) {
      telefonosPorUsuario.set(usuarioId, []);
    }
    telefonosPorUsuario.get(usuarioId).push(Telefono.desdeFila(fila));
  }

  const perfilesPorUsuario = new Map();
  for (const fila of perfiles) {
    const usuarioId = Number(fila.usuario_id);
    if (!perfilesPorUsuario.has(usuarioId)) {
      perfilesPorUsuario.set(usuarioId, []);
    }
    perfilesPorUsuario.get(usuarioId).push(PerfilSocial.desdeFila(fila));
  }

  const personas = filas.map((fila) => {
    const usuario = Usuario.desdeFila(fila);
    return usuario.conRelaciones(
      telefonosPorUsuario.get(usuario.id) || [],
      perfilesPorUsuario.get(usuario.id) || [],
    );
  });

  return { total: personas.length, personas };
}

module.exports = {
  listar,
  obtener,
  crear,
  actualizar,
  eliminar,
  informe,
};
