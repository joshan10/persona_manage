'use strict';

const crypto = require('node:crypto');

const LONGITUD_SAL = 16;
const LONGITUD_CLAVE = 64;

function hashPassword(password) {
  const sal = crypto.randomBytes(LONGITUD_SAL);
  const clave = crypto.scryptSync(password, sal, LONGITUD_CLAVE);
  return `scrypt$${sal.toString('hex')}$${clave.toString('hex')}`;
}

function verificarPassword(password, almacenado) {
  if (!almacenado || typeof almacenado !== 'string') {
    return false;
  }

  const partes = almacenado.split('$');
  if (partes.length !== 3 || partes[0] !== 'scrypt') {
    return false;
  }

  const sal = Buffer.from(partes[1], 'hex');
  const esperado = Buffer.from(partes[2], 'hex');
  if (sal.length === 0 || esperado.length === 0) {
    return false;
  }

  const calculado = crypto.scryptSync(password, sal, esperado.length);
  return crypto.timingSafeEqual(esperado, calculado);
}

module.exports = { hashPassword, verificarPassword };
