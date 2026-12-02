'use strict';

const NIVELES = Object.freeze({ error: 0, warn: 1, info: 2, debug: 3 });

class Logger {
  static #instancia = null;

  #nivel;

  constructor(nivel = 'info') {
    if (Logger.#instancia) {
      return Logger.#instancia;
    }
    this.#nivel = NIVELES[nivel] ?? NIVELES.info;
    Logger.#instancia = this;
  }

  #emitir(nivel, mensaje, meta) {
    if ((NIVELES[nivel] ?? NIVELES.info) > this.#nivel) {
      return;
    }

    const registro = {
      fecha: new Date().toISOString(),
      nivel,
      mensaje,
      ...(meta !== undefined ? { meta } : {}),
    };
    const linea = JSON.stringify(registro);

    if (nivel === 'error') {
      console.error(linea);
    } else if (nivel === 'warn') {
      console.warn(linea);
    } else {
      console.log(linea);
    }
  }

  error(mensaje, meta) {
    this.#emitir('error', mensaje, meta);
  }

  warn(mensaje, meta) {
    this.#emitir('warn', mensaje, meta);
  }

  info(mensaje, meta) {
    this.#emitir('info', mensaje, meta);
  }

  debug(mensaje, meta) {
    this.#emitir('debug', mensaje, meta);
  }
}

module.exports = new Logger(process.env.LOG_LEVEL || 'info');
