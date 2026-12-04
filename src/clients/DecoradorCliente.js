'use strict';

// Decorator base: misma interfaz que el cliente que envuelve.
class DecoradorCliente {
  constructor(cliente) {
    this.cliente = cliente;
  }

  async obtenerInforme(authorization, opciones) {
    return this.cliente.obtenerInforme(authorization, opciones);
  }
}

module.exports = DecoradorCliente;
