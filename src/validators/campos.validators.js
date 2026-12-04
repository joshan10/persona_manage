'use strict';

const CadenaValidacion = require('./CadenaValidacion');
const campos = require('../utils/campos');
const AppError = require('../utils/AppError');

class ValidadorCampo extends CadenaValidacion {
  #campo;
  #normalizar;
  #obligatorio;

  constructor(campo, normalizar, obligatorio = true) {
    super();
    this.#campo = campo;
    this.#normalizar = normalizar;
    this.#obligatorio = obligatorio;
  }

  comprobar(datos) {
    const tieneCampo = Object.prototype.hasOwnProperty.call(datos, this.#campo);

    if (!tieneCampo) {
      if (this.#obligatorio) {
        datos[this.#campo] = this.#normalizar(undefined);
      }
      return;
    }

    datos[this.#campo] = this.#normalizar(datos[this.#campo]);
  }
}

function encadenar(...validadores) {
  for (let i = 0; i < validadores.length - 1; i += 1) {
    validadores[i].setSiguiente(validadores[i + 1]);
  }
  return validadores[0];
}

function requerido(campo, normalizar) {
  return new ValidadorCampo(campo, normalizar, true);
}

function opcional(campo, normalizar) {
  return new ValidadorCampo(campo, normalizar, false);
}

function asegurarAlMenosUnCampo(datos, permitidos) {
  const presentes = permitidos.filter((campo) =>
    Object.prototype.hasOwnProperty.call(datos, campo),
  );

  if (presentes.length === 0) {
    throw AppError.badRequest('Datos invalidos', [
      { campo: permitidos[0], mensaje: 'Envie al menos un campo para actualizar' },
    ]);
  }

  return datos;
}

function cadenaCrearUsuario() {
  return encadenar(
    requerido('nombre', campos.nombrePersona),
    requerido('fechaNacimiento', campos.fechaNacimiento),
    requerido('ciudad', campos.ciudad),
    opcional('estado', campos.estado),
  );
}

function cadenaActualizarUsuario() {
  return encadenar(
    opcional('nombre', campos.nombrePersona),
    opcional('fechaNacimiento', campos.fechaNacimiento),
    opcional('ciudad', campos.ciudad),
    opcional('estado', campos.estado),
  );
}

function cadenaCrearTelefono() {
  return encadenar(
    requerido('usuarioId', (valor) => campos.idPositivo(valor, 'usuarioId')),
    requerido('numero', campos.numeroTelefono),
    requerido('tipo', campos.tipoTelefono),
    opcional('activo', (valor) => campos.booleano(valor, 'activo')),
  );
}

function cadenaActualizarTelefono() {
  return encadenar(
    opcional('numero', campos.numeroTelefono),
    opcional('tipo', campos.tipoTelefono),
    opcional('activo', (valor) => campos.booleano(valor, 'activo')),
  );
}

function cadenaCrearRedSocial() {
  return encadenar(requerido('nombre', campos.nombreRedSocial));
}

function cadenaActualizarRedSocial() {
  return encadenar(requerido('nombre', campos.nombreRedSocial));
}

function cadenaCrearPerfilSocial() {
  return encadenar(
    requerido('redSocialId', (valor) => campos.idPositivo(valor, 'redSocialId')),
    requerido('usuarioId', (valor) => campos.idPositivo(valor, 'usuarioId')),
    requerido('urlPerfil', campos.urlPerfil),
  );
}

function cadenaActualizarPerfilSocial() {
  return encadenar(requerido('urlPerfil', campos.urlPerfil));
}

module.exports = {
  ValidadorCampo,
  asegurarAlMenosUnCampo,
  cadenaCrearUsuario,
  cadenaActualizarUsuario,
  cadenaCrearTelefono,
  cadenaActualizarTelefono,
  cadenaCrearRedSocial,
  cadenaActualizarRedSocial,
  cadenaCrearPerfilSocial,
  cadenaActualizarPerfilSocial,
};
