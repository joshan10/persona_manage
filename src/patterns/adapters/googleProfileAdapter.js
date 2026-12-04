'use strict';

const AppError = require('../../utils/AppError');

function adaptarPerfilGoogle(perfil) {
  if (!perfil || typeof perfil !== 'object') {
    throw AppError.badRequest('Google no entrego los datos del perfil');
  }

  const sub = perfil.sub;
  const correo = typeof perfil.email === 'string' ? perfil.email.trim().toLowerCase() : '';

  if (!sub) {
    throw AppError.badRequest('Google no entrego el identificador de la cuenta');
  }
  if (!correo) {
    throw AppError.badRequest('Google no entrego un correo electronico. No es posible iniciar sesion.');
  }

  const nombre = (perfil.name || perfil.given_name || correo).trim().slice(0, 120);

  return {
    proveedor: 'google',
    proveedorSub: String(sub),
    correo,
    nombre,
  };
}

module.exports = adaptarPerfilGoogle;
