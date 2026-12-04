'use strict';

const campos = require('../utils/campos');
const { formatearFecha, calcularEdad } = require('../utils/edad');

class Usuario {
  #id;
  #nombre;
  #fechaNacimiento;
  #ciudad;
  #estado;
  #creadoEn;
  #actualizadoEn;

  constructor({
    id = null,
    nombre,
    fechaNacimiento,
    ciudad,
    estado = 1,
    creadoEn = null,
    actualizadoEn = null,
  } = {}) {
    this.id = id;
    this.nombre = nombre;
    this.fechaNacimiento = fechaNacimiento;
    this.ciudad = ciudad;
    this.estado = estado;
    this.#creadoEn = creadoEn;
    this.#actualizadoEn = actualizadoEn;
  }

  static desdeFila(fila) {
    if (!fila) {
      return null;
    }
    return new Usuario({
      id: fila.id,
      nombre: fila.nombre,
      fechaNacimiento: formatearFecha(fila.fecha_nacimiento),
      ciudad: fila.ciudad,
      estado: fila.estado,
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

  set nombre(valor) {
    this.#nombre = campos.nombrePersona(valor);
  }

  get nombre() {
    return this.#nombre;
  }

  set fechaNacimiento(valor) {
    this.#fechaNacimiento = campos.fechaNacimiento(valor);
  }

  get fechaNacimiento() {
    return this.#fechaNacimiento;
  }

  set ciudad(valor) {
    this.#ciudad = campos.ciudad(valor);
  }

  get ciudad() {
    return this.#ciudad;
  }

  set estado(valor) {
    this.#estado = campos.estado(valor);
  }

  get estado() {
    return this.#estado;
  }

  get creadoEn() {
    return this.#creadoEn;
  }

  get actualizadoEn() {
    return this.#actualizadoEn;
  }

  get edad() {
    return calcularEdad(this.#fechaNacimiento);
  }

  aPersistencia() {
    return {
      nombre: this.#nombre,
      fechaNacimiento: this.#fechaNacimiento,
      ciudad: this.#ciudad,
      estado: this.#estado,
    };
  }

  aRespuesta() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      fechaNacimiento: this.#fechaNacimiento,
      edad: this.edad,
      ciudad: this.#ciudad,
      estado: this.#estado,
      creadoEn: this.#creadoEn,
      actualizadoEn: this.#actualizadoEn,
    };
  }

  conRelaciones(telefonos, perfiles) {
    return {
      ...this.aRespuesta(),
      telefonos: telefonos.map((telefono) => telefono.aRespuesta()),
      perfiles: perfiles.map((perfil) => perfil.aRespuesta()),
    };
  }
}

module.exports = Usuario;
