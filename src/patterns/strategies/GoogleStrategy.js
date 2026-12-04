'use strict';

const AuthStrategy = require('./AuthStrategy');
const cuentaModel = require('../../models/cuenta.model');
const oauthModel = require('../../models/oauth.model');
const Cuenta = require('../../domain/Cuenta');
const adaptarPerfilGoogle = require('../adapters/googleProfileAdapter');

class GoogleStrategy extends AuthStrategy {
  get nombre() {
    return 'google';
  }

  async autenticar({ perfilCrudo }) {
    const perfil = adaptarPerfilGoogle(perfilCrudo);

    const identidad = await oauthModel.buscarIdentidad(perfil.proveedor, perfil.proveedorSub);
    if (identidad) {
      const fila = await cuentaModel.buscarPorId(identidad.cuenta_id);
      return Cuenta.desdeFila(fila);
    }

    const existente = await cuentaModel.buscarPorCorreo(perfil.correo);
    if (existente) {
      const cuenta = Cuenta.desdeFila(existente);
      await oauthModel.crearIdentidad({
        cuentaId: cuenta.id,
        proveedor: perfil.proveedor,
        proveedorSub: perfil.proveedorSub,
        correo: perfil.correo,
      });

      if (!cuenta.verificada) {
        await cuentaModel.anularPassword(cuenta.id);
        await cuentaModel.marcarVerificada(cuenta.id);
        return new Cuenta({
          id: cuenta.id,
          correo: cuenta.correo,
          nombre: cuenta.nombre,
          verificada: true,
          passwordHash: null,
          creadoEn: cuenta.creadoEn,
        });
      }

      return cuenta;
    }

    const creada = await cuentaModel.crear({
      correo: perfil.correo,
      nombre: perfil.nombre,
      passwordHash: null,
      verificada: true,
    });
    await oauthModel.crearIdentidad({
      cuentaId: creada.id,
      proveedor: perfil.proveedor,
      proveedorSub: perfil.proveedorSub,
      correo: perfil.correo,
    });
    return Cuenta.desdeFila(creada);
  }
}

module.exports = GoogleStrategy;
