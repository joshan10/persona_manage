'use strict';

const campos = require('../utils/campos');

class Telefono {
  #id;
  #usuarioId;
  #numero;
  #tipo;
  #activo;
  #creadoEn;
  #actualizadoEn;

  constructor({
    id = null,
    usuarioId,
    numero,
    tipo,
    activo = true,
    creadoEn = null,
    actualizadoEn = null,
  } = {}) {
    this.id = id;
    this.usuarioId = usuarioId;
    this.numero = numero;
    this.tipo = tipo;
    this.activo = activo;
    this.#creadoEn = creadoEn;
    this.#actualizadoEn = actualizadoEn;
  }

  static desdeFila(fila) {
    if (!fila) {
      return null;
    }
    return new Telefono({
      id: fila.id,
      usuarioId: fila.usuario_id,
      numero: fila.numero,
      tipo: fila.tipo,
      activo: fila.activo,
      creadoEn: fila.creado_en ?? null,
      actualizadoEn: fila.actualizado_en ?? null,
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

  set usuarioId(valor) {
    this.#usuarioId = campos.idPositivo(valor, 'usuarioId');
  }

  get usuarioId() {
    return this.#usuarioId;
  }

  set numero(valor) {
    this.#numero = campos.numeroTelefono(valor);
  }

  get numero() {
    return this.#numero;
  }

  set tipo(valor) {
    this.#tipo = campos.tipoTelefono(valor);
  }

  get tipo() {
    return this.#tipo;
  }

  set activo(valor) {
    this.#activo = campos.booleano(valor, 'activo');
  }

  get activo() {
    return this.#activo;
  }

  get creadoEn() {
    return this.#creadoEn;
  }

  get actualizadoEn() {
    return this.#actualizadoEn;
  }

  aPersistencia() {
    return {
      usuarioId: this.#usuarioId,
      numero: this.#numero,
      tipo: this.#tipo,
      activo: this.#activo,
    };
  }

  aRespuesta() {
    return {
      id: this.#id,
      usuarioId: this.#usuarioId,
      numero: this.#numero,
      tipo: this.#tipo,
      activo: this.#activo,
      creadoEn: this.#creadoEn,
      actualizadoEn: this.#actualizadoEn,
    };
  }
}

module.exports = Telefono;
