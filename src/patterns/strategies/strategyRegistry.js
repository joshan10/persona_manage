'use strict';

const CorreoStrategy = require('./CorreoStrategy');
const GoogleStrategy = require('./GoogleStrategy');
const AppError = require('../../utils/AppError');

const estrategias = new Map([
  ['correo', new CorreoStrategy()],
  ['google', new GoogleStrategy()],
]);

function obtener(nombre) {
  const estrategia = estrategias.get(nombre);
  if (!estrategia) {
    throw AppError.badRequest(`Metodo de ingreso no soportado: ${nombre}`);
  }
  return estrategia;
}

module.exports = { obtener };
