'use strict';

const campos = require('../utils/campos');

class RedSocial {
  #id;
  #nombre;
  #creadoEn;

  constructor({ id = null, nombre, creadoEn = null } = {}) {
    this.id = id;
    this.nombre = nombre;
    this.#creadoEn = creadoEn;
  }

  static desdeFila(fila) {
    if (!fila) {
      return null;
    }
    return new RedSocial({
      id: fila.id,
      nombre: fila.nombre,
      creadoEn: fila.creado_en ?? null,
    });
  }

  set id(valor) {
    if (valor === null || valor === undefined) {
      this.#id = null;
      return;
    }
    this.#id = campos.idPositivo(valor, 'id');
  }

  get id() {
    return this.#id;
  }

  set nombre(valor) {
    this.#nombre = campos.nombreRedSocial(valor);
  }

  get nombre() {
    return this.#nombre;
  }

  get creadoEn() {
    return this.#creadoEn;
  }

  aPersistencia() {
    return { nombre: this.#nombre };
  }

  aRespuesta() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      creadoEn: this.#creadoEn,
    };
  }
}

module.exports = RedSocial;
