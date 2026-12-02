'use strict';

class AppError extends Error {
  #status;
  #detalles;

  constructor(mensaje, status = 500, detalles = []) {
    super(mensaje);
    this.name = 'AppError';
    this.#status = status;
    this.#detalles = Array.isArray(detalles) ? detalles : [detalles];
  }

  get status() {
    return this.#status;
  }

  get detalles() {
    return this.#detalles;
  }

  static badRequest(mensaje, detalles = []) {
    return new AppError(mensaje, 400, detalles);
  }

  static unauthorized(mensaje = 'No autorizado') {
    return new AppError(mensaje, 401);
  }

  static forbidden(mensaje = 'Acceso prohibido') {
    return new AppError(mensaje, 403);
  }

  static notFound(mensaje = 'Recurso no encontrado') {
    return new AppError(mensaje, 404);
  }

  static conflict(mensaje = 'Conflicto') {
    return new AppError(mensaje, 409);
  }

  static internal(mensaje = 'Error interno del servidor') {
    return new AppError(mensaje, 500);
  }

  static badGateway(mensaje = 'Servicio dependiente sin respuesta') {
    return new AppError(mensaje, 502);
  }

  static serviceUnavailable(mensaje = 'Servicio no disponible') {
    return new AppError(mensaje, 503);
  }
}

module.exports = AppError;
