'use strict';

const env = require('../config/env');
const oauthModel = require('../models/oauth.model');
const cuentaModel = require('../models/cuenta.model');
const Cuenta = require('../domain/Cuenta');
const strategyRegistry = require('../patterns/strategies/strategyRegistry');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const { generarToken, hashSha256 } = require('../utils/codes');

const URL_AUTORIZACION = 'https://accounts.google.com/o/oauth2/v2/auth';
const URL_TOKEN = 'https://oauth2.googleapis.com/token';
const URL_USERINFO = 'https://openidconnect.googleapis.com/v1/userinfo';
const TIEMPO_ESPERA_MS = 15000;

async function iniciarGoogle() {
  if (!env.google.clientId || !env.google.clientSecret) {
    throw AppError.serviceUnavailable('El inicio de sesion con Google no esta configurado');
  }

  const estado = generarToken();
  await oauthModel.guardarState({
    estado,
    proveedor: 'google',
    expiraEn: new Date(Date.now() + 10 * 60 * 1000),
  });

  const url = new URL(URL_AUTORIZACION);
  url.searchParams.set('client_id', env.google.clientId);
  url.searchParams.set('redirect_uri', env.google.callbackUrl);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', estado);
  url.searchParams.set('access_type', 'online');
  url.searchParams.set('prompt', 'select_account');

  return url.toString();
}

async function obtenerPerfilGoogle(code) {
  const respuestaToken = await fetch(URL_TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.google.clientId,
      client_secret: env.google.clientSecret,
      redirect_uri: env.google.callbackUrl,
      grant_type: 'authorization_code',
    }),
    signal: AbortSignal.timeout(TIEMPO_ESPERA_MS),
  });

  if (!respuestaToken.ok) {
    const detalle = await respuestaToken.text();
    logger.error('Fallo el intercambio de token con Google', { detalle });
    throw AppError.badGateway('No se pudo obtener el token de Google');
  }

  const datosToken = await respuestaToken.json();
  if (!datosToken.access_token) {
    throw AppError.badGateway('Google no entrego el token de acceso');
  }

  const respuestaPerfil = await fetch(URL_USERINFO, {
    headers: { Authorization: `Bearer ${datosToken.access_token}` },
    signal: AbortSignal.timeout(TIEMPO_ESPERA_MS),
  });

  if (!respuestaPerfil.ok) {
    throw AppError.badGateway('No se pudo obtener el perfil de Google');
  }

  return respuestaPerfil.json();
}

async function manejarCallbackGoogle({ code, state, error }) {
  if (error) {
    throw AppError.badRequest('Inicio de sesion con Google cancelado');
  }
  if (!code || !state) {
    throw AppError.badRequest('Respuesta de Google incompleta');
  }

  const estadoValido = await oauthModel.consumirState(state, 'google');
  if (!estadoValido) {
    throw AppError.badRequest('Estado OAuth invalido o expirado');
  }

  const perfil = await obtenerPerfilGoogle(code);
  const estrategia = strategyRegistry.obtener('google');
  const cuenta = await estrategia.autenticar({ perfilCrudo: perfil });

  const codigo = generarToken();
  await oauthModel.crearCodigo({
    cuentaId: cuenta.id,
    codigoHash: hashSha256(codigo),
    expiraEn: new Date(Date.now() + 5 * 60 * 1000),
  });

  return { codigo, cuenta };
}

async function canjearCodigo(codigo) {
  const registro = await oauthModel.consumirCodigo(hashSha256(codigo));
  if (!registro) {
    throw AppError.unauthorized('Codigo invalido, expirado o ya utilizado');
  }

  const fila = await cuentaModel.buscarPorId(registro.cuenta_id);
  if (!fila) {
    throw AppError.unauthorized('Cuenta no encontrada');
  }

  return Cuenta.desdeFila(fila);
}

module.exports = {
  iniciarGoogle,
  manejarCallbackGoogle,
  canjearCodigo,
};
