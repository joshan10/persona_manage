'use strict';

const service = require('../services/redSocial.service');
const { idPositivo } = require('../utils/campos');
const {
  cadenaCrearRedSocial,
  cadenaActualizarRedSocial,
} = require('../validators/campos.validators');

function cuerpo(req) {
  return req.body && typeof req.body === 'object' ? req.body : {};
}

async function listar(req, res) {
  res.json(await service.listar());
}

async function obtener(req, res) {
  const id = idPositivo(req.params.id);
  res.json(await service.obtener(id));
}

async function crear(req, res) {
  const datos = cadenaCrearRedSocial().validar({ ...cuerpo(req) });
  res.status(201).json(await service.crear(datos));
}

async function actualizar(req, res) {
  const id = idPositivo(req.params.id);
  const datos = cadenaActualizarRedSocial().validar({ ...cuerpo(req) });
  res.json(await service.actualizar(id, datos));
}

async function eliminar(req, res) {
  const id = idPositivo(req.params.id);
  res.json(await service.eliminar(id));
}

module.exports = {
  listar,
  obtener,
  crear,
  actualizar,
  eliminar,
};
