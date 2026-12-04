'use strict';

class EventBus {
  #suscriptores = new Map();

  on(evento, listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('El listener debe ser una funcion');
    }
    if (!this.#suscriptores.has(evento)) {
      this.#suscriptores.set(evento, []);
    }
    this.#suscriptores.get(evento).push(listener);
  }

  async emit(evento, payload) {
    const listeners = this.#suscriptores.get(evento) || [];
    const resultados = await Promise.allSettled(listeners.map((listener) => listener(payload)));
    const errores = resultados
      .filter((resultado) => resultado.status === 'rejected')
      .map((resultado) => resultado.reason);

    return { errores };
  }
}

module.exports = new EventBus();
