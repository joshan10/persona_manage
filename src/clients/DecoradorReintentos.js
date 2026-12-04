'use strict';

const DecoradorCliente = require('./DecoradorCliente');

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

// Decorator concreto: reintenta solo fallos transitorios (red, timeout, 5xx).
class DecoradorReintentos extends DecoradorCliente {
  #intentos;

  constructor(cliente, intentos = 2) {
    super(cliente);
    this.#intentos = Number.isInteger(intentos) && intentos > 0 ? intentos : 2;
  }

  async obtenerInforme(authorization, opciones = {}) {
    let ultimoError;

    for (let intento = 1; intento <= this.#intentos; intento += 1) {
      try {
        return await this.cliente.obtenerInforme(authorization, opciones);
      } catch (error) {
        ultimoError = error;

        if (!error || !error.reintentable || intento === this.#intentos) {
          throw error;
        }

        await esperar(600 * intento);
      }
    }

    throw ultimoError;
  }
}

module.exports = DecoradorReintentos;
