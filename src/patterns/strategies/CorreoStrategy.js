'use strict';

const AuthStrategy = require('./AuthStrategy');
const cuentaModel = require('../../models/cuenta.model');
const Cuenta = require('../../domain/Cuenta');
const AppError = require('../../utils/AppError');
const { verificarPassword } = require('../../utils/hashing');

class CorreoStrategy extends AuthStrategy {
  get nombre() {
    return 'correo';
  }

  async autenticar({ correo, password }) {
    const fila = await cuentaModel.buscarPorCorreo(correo);
    if (!fila) {
      throw AppError.unauthorized('Credenciales invalidas');
    }

    const cuenta = Cuenta.desdeFila(fila);
    if (!cuenta.tienePassword() || !verificarPassword(password, cuenta.passwordHash)) {
      throw AppError.unauthorized('Credenciales invalidas');
    }

    if (!cuenta.verificada) {
      throw AppError.forbidden('La cuenta no esta verificada. Revisa tu correo.');
    }

    return cuenta;
  }
}

module.exports = CorreoStrategy;
