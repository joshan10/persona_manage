'use strict';

const service = require('../services/perfilSocial.service');
const { idPositivo } = require('../utils/campos');
const {
  cadenaCrearPerfilSocial,
  cadenaActualizarPerfilSocial,
} = require('../validators/campos.validators');

function cuerpo(req) {
  return req.body && typeof req.body === 'object' ? req.body : {};
}

async function listar(req, res) {
  res.json(await service.listar());
}

async function listarPorUsuario(req, res) {
  const usuarioId = idPositivo(req.params.usuarioId, 'usuarioId');
  res.json(await service.listarPorUsuario(usuarioId));
}

async function obtener(req, res) {
  const redSocialId = idPositivo(req.params.redSocialId, 'redSocialId');
  const usuarioId = idPositivo(req.params.usuarioId, 'usuarioId');
  res.json(await service.obtener(redSocialId, usuarioId));
}

async function crear(req, res) {
  const datos = cadenaCrearPerfilSocial().validar({ ...cuerpo(req) });
  res.status(201).json(await service.crear(datos));
}

async function actualizar(req, res) {
  const redSocialId = idPositivo(req.params.redSocialId, 'redSocialId');
  const usuarioId = idPositivo(req.params.usuarioId, 'usuarioId');
  const datos = cadenaActualizarPerfilSocial().validar({ ...cuerpo(req) });
  res.json(await service.actualizar(redSocialId, usuarioId, datos));
}

async function eliminar(req, res) {
  const redSocialId = idPositivo(req.params.redSocialId, 'redSocialId');
  const usuarioId = idPositivo(req.params.usuarioId, 'usuarioId');
  res.json(await service.eliminar(redSocialId, usuarioId));
}

module.exports = {
  listar,
  listarPorUsuario,
  obtener,
  crear,
  actualizar,
  eliminar,
};
