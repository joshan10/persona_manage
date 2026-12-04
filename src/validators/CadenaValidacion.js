'use strict';

// Patron Chain of Responsibility: cada eslabon valida un campo y delega en el siguiente.
class CadenaValidacion {
  #siguiente = null;

  setSiguiente(validador) {
    this.#siguiente = validador;
    return validador;
  }

  validar(datos) {
    this.comprobar(datos);
    if (this.#siguiente) {
      return this.#siguiente.validar(datos);
    }
    return datos;
  }

  comprobar() {
    throw new Error('comprobar() no implementado');
  }
}

module.exports = CadenaValidacion;
