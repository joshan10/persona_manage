'use strict';

const service = require('../services/usuario.service');
const { idPositivo } = require('../utils/campos');
const {
  cadenaCrearUsuario,
  cadenaActualizarUsuario,
  asegurarAlMenosUnCampo,
} = require('../validators/campos.validators');

function cuerpo(req) {
  return req.body && typeof req.body === 'object' ? req.body : {};
}

async function listar(req, res) {
  res.json(await service.listar());
}

async function informe(req, res) {
  res.json(await service.informe());
}

async function obtener(req, res) {
  const id = idPositivo(req.params.id);
  res.json(await service.obtener(id));
}

async function crear(req, res) {
  const datos = cadenaCrearUsuario().validar({ ...cuerpo(req) });
  res.status(201).json(await service.crear(datos));
}

async function actualizar(req, res) {
  const id = idPositivo(req.params.id);
  const datos = cadenaActualizarUsuario().validar({ ...cuerpo(req) });
  asegurarAlMenosUnCampo(datos, ['nombre', 'fechaNacimiento', 'ciudad', 'estado']);
  res.json(await service.actualizar(id, datos));
}

async function eliminar(req, res) {
  const id = idPositivo(req.params.id);
  res.json(await service.eliminar(id));
}

module.exports = {
  listar,
  informe,
  obtener,
  crear,
  actualizar,
  eliminar,
};
