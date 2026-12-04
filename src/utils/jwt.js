'use strict';

const jwt = require('jsonwebtoken');
const env = require('../config/env');

function firmarToken(cuenta) {
  return jwt.sign({ correo: cuenta.correo }, env.jwtSecret, {
    subject: String(cuenta.id),
    expiresIn: env.jwtExpiresIn,
    algorithm: 'HS256',
  });
}

module.exports = { firmarToken };
