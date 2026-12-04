'use strict';

const env = require('../config/env');
const AppError = require('../utils/AppError');

// Cliente HTTP base: consulta el endpoint agregado de gestion reenviando el JWT.
class ClienteGestionHttp {
  async obtenerInforme(authorization, opciones = {}) {
    const timeoutMs = opciones.timeoutMs || env.gestionTimeoutMs;

    let respuesta;
    try {
      respuesta = await fetch(`${env.gestionBaseUrl}/api/usuarios/informe`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: authorization,
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      const fallo = AppError.serviceUnavailable('El servicio de gestion no esta disponible');
      fallo.reintentable = true;
      throw fallo;
    }

    if (respuesta.status >= 500) {
      const fallo = AppError.serviceUnavailable('El servicio de gestion no esta disponible');
      fallo.reintentable = true;
      throw fallo;
    }

    if (!respuesta.ok) {
      const fallo = AppError.badGateway('El servicio de gestion respondio con error');
      fallo.reintentable = false;
      throw fallo;
    }

    try {
      return await respuesta.json();
    } catch (error) {
      const fallo = AppError.badGateway('Respuesta invalida del servicio de gestion');
      fallo.reintentable = false;
      throw fallo;
    }
  }
}

module.exports = ClienteGestionHttp;
