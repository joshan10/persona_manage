'use strict';

const crypto = require('node:crypto');

function generarCodigo() {
  return String(crypto.randomInt(100000, 1000000));
}

function generarToken() {
  return crypto.randomBytes(32).toString('hex');
}

function hashSha256(valor) {
  return crypto.createHash('sha256').update(String(valor)).digest('hex');
}

module.exports = { generarCodigo, generarToken, hashSha256 };
