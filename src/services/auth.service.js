'use strict';

const cuentaModel = require('../models/cuenta.model');
const verificacionService = require('./verificacion.service');
const eventBus = require('../patterns/EventBus');
const strategyRegistry = require('../patterns/strategies/strategyRegistry');
const Cuenta = require('../domain/Cuenta');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const { hashPassword } = require('../utils/hashing');
const { firmarToken } = require('../utils/jwt');

async function registrar({ correo, nombre, password }) {
  const existente = await cuentaModel.buscarPorCorreo(correo);
  if (existente) {
    throw AppError.conflict('El correo ya esta registrado');
  }

  let fila;
  try {
    fila = await cuentaModel.crear({
      correo,
      nombre,
      passwordHash: hashPassword(password),
      verificada: false,
    });
  } catch (error) {
    if (error && error.code === '23505') {
      throw AppError.conflict('El correo ya esta registrado');
    }
    throw error;
  }

  const cuenta = Cuenta.desdeFila(fila);
  const { codigo, enlace } = await verificacionService.crearVerificaciones(cuenta);
  const { errores } = await eventBus.emit('cuentaRegistrada', { cuenta, codigo, enlace });
  const correoEnviado = errores.length === 0;

  if (!correoEnviado) {
    logger.error('No se pudo enviar el correo de verificacion', {
      correo: cuenta.correo,
      error: errores[0] && errores[0].message,
    });
  }

  return {
    cuenta: cuenta.aRespuesta(),
    correoEnviado,
    ...(correoEnviado
      ? {}
      : {
          aviso:
            'La cuenta se creo, pero no se pudo enviar el correo. Solicita el reenvio de la verificacion.',
        }),
  };
}

async function reenviar(correo) {
  const fila = await cuentaModel.buscarPorCorreo(correo);
  if (!fila) {
    throw AppError.notFound('No existe una cuenta con ese correo');
  }

  const cuenta = Cuenta.desdeFila(fila);
  if (cuenta.verificada) {
    throw AppError.badRequest('La cuenta ya esta verificada');
  }

  const { codigo, enlace } = await verificacionService.crearVerificaciones(cuenta);
  const { errores } = await eventBus.emit('cuentaRegistrada', { cuenta, codigo, enlace });

  if (errores.length > 0) {
    logger.error('No se pudo reenviar el correo de verificacion', {
      correo: cuenta.correo,
      error: errores[0] && errores[0].message,
    });
    throw AppError.badGateway('No se pudo enviar el correo de verificacion. Intenta de nuevo mas tarde.');
  }

  return { mensaje: 'Correo de verificacion reenviado' };
}

async function verificarCodigo(correo, codigo) {
  const fila = await cuentaModel.buscarPorCorreo(correo);
  if (!fila) {
    throw AppError.badRequest('Codigo invalido, expirado o ya utilizado');
  }

  const cuenta = Cuenta.desdeFila(fila);
  if (cuenta.verificada) {
    throw AppError.badRequest('La cuenta ya esta verificada');
  }

  await verificacionService.verificarPorCodigo(cuenta, codigo);
  return { mensaje: 'Correo verificado correctamente' };
}

async function verificarEnlace(token) {
  await verificacionService.verificarPorEnlace(token);
  return { mensaje: 'Correo verificado correctamente' };
}

async function login(correo, password) {
  const estrategia = strategyRegistry.obtener('correo');
  const cuenta = await estrategia.autenticar({ correo, password });

  return {
    token: firmarToken(cuenta),
    tipo: 'Bearer',
    cuenta: cuenta.aRespuesta(),
  };
}

async function perfil(cuentaId) {
  const fila = await cuentaModel.buscarPorId(cuentaId);
  if (!fila) {
    throw AppError.notFound('Cuenta no encontrada');
  }
  return Cuenta.desdeFila(fila).aRespuesta();
}

module.exports = {
  registrar,
  reenviar,
  verificarCodigo,
  verificarEnlace,
  login,
  perfil,
};
