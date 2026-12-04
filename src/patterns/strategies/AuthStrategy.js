'use strict';

class AuthStrategy {
  get nombre() {
    throw new Error('La estrategia debe definir un nombre');
  }

  async autenticar() {
    throw new Error('La estrategia debe implementar autenticar()');
  }
}

module.exports = AuthStrategy;
