'use strict';

const service = require('../services/telefono.service');
const { idPositivo } = require('../utils/campos');
const {
  cadenaCrearTelefono,
  cadenaActualizarTelefono,
  asegurarAlMenosUnCampo,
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
  const id = idPositivo(req.params.id);
  res.json(await service.obtener(id));
}

async function crear(req, res) {
  const datos = cadenaCrearTelefono().validar({ ...cuerpo(req) });
  res.status(201).json(await service.crear(datos));
}

async function actualizar(req, res) {
  const id = idPositivo(req.params.id);
  const datos = cadenaActualizarTelefono().validar({ ...cuerpo(req) });
  asegurarAlMenosUnCampo(datos, ['numero', 'tipo', 'activo']);
  res.json(await service.actualizar(id, datos));
}

async function eliminar(req, res) {
  const id = idPositivo(req.params.id);
  res.json(await service.eliminar(id));
}

module.exports = {
  listar,
  listarPorUsuario,
  obtener,
  crear,
  actualizar,
  eliminar,
};
