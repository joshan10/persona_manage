'use strict';

class Cuenta {
  #id;
  #correo;
  #nombre;
  #verificada;
  #passwordHash;
  #creadoEn;

  constructor({ id = null, correo, nombre, verificada = false, passwordHash = null, creadoEn = null } = {}) {
    this.#id = id;
    this.#correo = correo;
    this.#nombre = nombre;
    this.#verificada = Boolean(verificada);
    this.#passwordHash = passwordHash;
    this.#creadoEn = creadoEn;
  }

  static desdeFila(fila) {
    if (!fila) {
      return null;
    }
    return new Cuenta({
      id: Number(fila.id),
      correo: fila.correo,
      nombre: fila.nombre,
      verificada: fila.verificada,
      passwordHash: fila.password_hash ?? null,
      creadoEn: fila.creado_en ?? null,
    });
  }

  get id() {
    return this.#id;
  }

  get correo() {
    return this.#correo;
  }

  get nombre() {
    return this.#nombre;
  }

  get verificada() {
    return this.#verificada;
  }

  get passwordHash() {
    return this.#passwordHash;
  }

  get creadoEn() {
    return this.#creadoEn;
  }

  tienePassword() {
    return Boolean(this.#passwordHash);
  }

  aRespuesta() {
    return {
      id: this.#id,
      correo: this.#correo,
      nombre: this.#nombre,
      verificada: this.#verificada,
    };
  }
}

module.exports = Cuenta;
