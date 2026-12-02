'use strict';

const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');

function verificarToken(req, res, next) {
  const cabecera = req.headers.authorization || '';
  const [esquema, token] = cabecera.split(' ');

  if (esquema !== 'Bearer' || !token) {
    return next(AppError.unauthorized('Token de sesion requerido'));
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    req.usuario = { id: payload.sub, correo: payload.correo };
    return next();
  } catch (error) {
    return next(AppError.unauthorized('Token invalido o expirado'));
  }
}

module.exports = { verificarToken };
