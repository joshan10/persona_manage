'use strict';

const env = require('../config/env');
const verificacionModel = require('../models/verificacion.model');
const cuentaModel = require('../models/cuenta.model');
const AppError = require('../utils/AppError');
const { generarCodigo, generarToken, hashSha256 } = require('../utils/codes');

const MINUTOS_CODIGO = 15;
const HORAS_ENLACE = 24;
const MAX_INTENTOS_CODIGO = 5;

function minutosDesdeAhora(minutos) {
  return new Date(Date.now() + minutos * 60 * 1000);
}

function horasDesdeAhora(horas) {
  return new Date(Date.now() + horas * 60 * 60 * 1000);
}

async function crearVerificaciones(cuenta) {
  await verificacionModel.invalidarPendientes(cuenta.id);

  const codigo = generarCodigo();
  const token = generarToken();

  await verificacionModel.crear({
    cuentaId: cuenta.id,
    tipo: 'codigo',
    codigoHash: hashSha256(codigo),
    expiraEn: minutosDesdeAhora(MINUTOS_CODIGO),
    maxIntentos: MAX_INTENTOS_CODIGO,
  });

  await verificacionModel.crear({
    cuentaId: cuenta.id,
    tipo: 'enlace',
    codigoHash: hashSha256(token),
    expiraEn: horasDesdeAhora(HORAS_ENLACE),
    maxIntentos: MAX_INTENTOS_CODIGO,
  });

  const enlace = `${env.publicBaseUrl}/api/auth/verificar?token=${token}`;

  return { codigo, token, enlace };
}

async function verificarPorCodigo(cuenta, codigo) {
  const registro = await verificacionModel.buscarActiva(cuenta.id, 'codigo');
  if (!registro) {
    throw AppError.badRequest('Codigo invalido, expirado o ya utilizado');
  }

  if (registro.intentos >= registro.max_intentos) {
    await verificacionModel.marcarUsado(registro.id);
    throw AppError.badRequest('Se supero el numero de intentos. Solicita un nuevo codigo.');
  }

  if (hashSha256(codigo) !== registro.codigo_hash) {
    const actualizado = await verificacionModel.incrementarIntentos(registro.id);
    if (actualizado && actualizado.intentos >= actualizado.max_intentos) {
      await verificacionModel.marcarUsado(registro.id);
      throw AppError.badRequest('Se supero el numero de intentos. Solicita un nuevo codigo.');
    }
    throw AppError.badRequest('Codigo invalido');
  }

  await verificacionModel.marcarUsado(registro.id);
  await verificacionModel.invalidarPendientes(cuenta.id);
  await cuentaModel.marcarVerificada(cuenta.id);
}

async function verificarPorEnlace(token) {
  const registro = await verificacionModel.buscarPorHash('enlace', hashSha256(token));
  if (!registro) {
    throw AppError.badRequest('Enlace invalido, expirado o ya utilizado');
  }

  await verificacionModel.marcarUsado(registro.id);
  await verificacionModel.invalidarPendientes(registro.cuenta_id);
  await cuentaModel.marcarVerificada(registro.cuenta_id);
}

module.exports = {
  crearVerificaciones,
  verificarPorCodigo,
  verificarPorEnlace,
};
