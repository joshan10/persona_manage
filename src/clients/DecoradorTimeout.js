'use strict';

const DecoradorCliente = require('./DecoradorCliente');

// Decorator concreto: fija el timeout de la llamada entre servicios.
class DecoradorTimeout extends DecoradorCliente {
  #timeoutMs;

  constructor(cliente, timeoutMs) {
    super(cliente);
    this.#timeoutMs = timeoutMs;
  }

  async obtenerInforme(authorization, opciones = {}) {
    return this.cliente.obtenerInforme(authorization, {
      ...opciones,
      timeoutMs: this.#timeoutMs,
    });
  }
}

module.exports = DecoradorTimeout;
