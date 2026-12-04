'use strict';

const campos = require('../utils/campos');

class PerfilSocial {
  #redSocialId;
  #usuarioId;
  #urlPerfil;
  #redSocial;
  #creadoEn;
  #actualizadoEn;

  constructor({
    redSocialId,
    usuarioId,
    urlPerfil,
    redSocial = null,
    creadoEn = null,
    actualizadoEn = null,
  } = {}) {
    this.redSocialId = redSocialId;
    this.usuarioId = usuarioId;
    this.urlPerfil = urlPerfil;
    this.#redSocial = redSocial;
    this.#creadoEn = creadoEn;
    this.#actualizadoEn = actualizadoEn;
  }

  static desdeFila(fila) {
    if (!fila) {
      return null;
    }
    return new PerfilSocial({
      redSocialId: fila.red_social_id,
      usuarioId: fila.usuario_id,
      urlPerfil: fila.url_perfil,
      redSocial: fila.red_social_nombre ?? null,
      creadoEn: fila.creado_en ?? null,
      actualizadoEn: fila.actualizado_en ?? null,
    });
  }

  set redSocialId(valor) {
    this.#redSocialId = campos.idPositivo(valor, 'redSocialId');
  }

  get redSocialId() {
    return this.#redSocialId;
  }

  set usuarioId(valor) {
    this.#usuarioId = campos.idPositivo(valor, 'usuarioId');
  }

  get usuarioId() {
    return this.#usuarioId;
  }

  set urlPerfil(valor) {
    this.#urlPerfil = campos.urlPerfil(valor);
  }

  get urlPerfil() {
    return this.#urlPerfil;
  }

  get redSocial() {
    return this.#redSocial;
  }

  get creadoEn() {
    return this.#creadoEn;
  }

  get actualizadoEn() {
    return this.#actualizadoEn;
  }

  aPersistencia() {
    return {
      redSocialId: this.#redSocialId,
      usuarioId: this.#usuarioId,
      urlPerfil: this.#urlPerfil,
    };
  }

  aRespuesta() {
    return {
      redSocialId: this.#redSocialId,
      usuarioId: this.#usuarioId,
      redSocial: this.#redSocial,
      urlPerfil: this.#urlPerfil,
      creadoEn: this.#creadoEn,
      actualizadoEn: this.#actualizadoEn,
    };
  }
}

module.exports = PerfilSocial;
