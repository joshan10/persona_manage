'use strict';

const AppError = require('../utils/AppError');

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function esTexto(valor) {
  return typeof valor === 'string';
}

function normalizarCorreo(valor) {
  if (!esTexto(valor)) {
    throw AppError.badRequest('Datos invalidos', [
      { campo: 'correo', mensaje: 'El correo es obligatorio' },
    ]);
  }

  const correo = valor.trim().toLowerCase();
  if (!REGEX_CORREO.test(correo) || correo.length > 255) {
    throw AppError.badRequest('Datos invalidos', [
      { campo: 'correo', mensaje: 'El correo no tiene un formato valido' },
    ]);
  }

  return correo;
}

function validarPassword(valor) {
  if (!esTexto(valor) || valor.length < 8 || valor.length > 128) {
    throw AppError.badRequest('Datos invalidos', [
      { campo: 'password', mensaje: 'La contrasena debe tener entre 8 y 128 caracteres' },
    ]);
  }
  if (!/[A-Z]/.test(valor) || !/[a-z]/.test(valor) || !/[0-9]/.test(valor)) {
    throw AppError.badRequest('Datos invalidos', [
      { campo: 'password', mensaje: 'La contrasena debe incluir mayuscula, minuscula y numero' },
    ]);
  }
  return valor;
}

function validarPasswordLogin(valor) {
  if (!esTexto(valor) || valor.length === 0 || valor.length > 128) {
    throw AppError.badRequest('Datos invalidos', [
      { campo: 'password', mensaje: 'La contrasena es obligatoria' },
    ]);
  }
  return valor;
}

function validarNombre(valor) {
  if (!esTexto(valor)) {
    throw AppError.badRequest('Datos invalidos', [
      { campo: 'nombre', mensaje: 'El nombre es obligatorio' },
    ]);
  }
  const nombre = valor.trim();
  if (nombre.length < 1 || nombre.length > 120) {
    throw AppError.badRequest('Datos invalidos', [
      { campo: 'nombre', mensaje: 'El nombre debe tener entre 1 y 120 caracteres' },
    ]);
  }
  return nombre;
}

function validarCodigo(valor) {
  if (!esTexto(valor) || !/^\d{6}$/.test(valor.trim())) {
    throw AppError.badRequest('Datos invalidos', [
      { campo: 'codigo', mensaje: 'El codigo debe tener 6 digitos' },
    ]);
  }
  return valor.trim();
}

function validarToken(valor, campo = 'token') {
  if (!esTexto(valor) || !/^[a-f0-9]{64}$/i.test(valor.trim())) {
    throw AppError.badRequest('Datos invalidos', [
      { campo, mensaje: 'El codigo o token es invalido' },
    ]);
  }
  return valor.trim();
}

module.exports = {
  normalizarCorreo,
  validarPassword,
  validarPasswordLogin,
  validarNombre,
  validarCodigo,
  validarToken,
};
