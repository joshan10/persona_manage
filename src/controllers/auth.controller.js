'use strict';

const authService = require('../services/auth.service');
const oauthService = require('../services/oauth.service');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const { firmarToken } = require('../utils/jwt');
const {
  normalizarCorreo,
  validarPassword,
  validarPasswordLogin,
  validarNombre,
  validarCodigo,
  validarToken,
} = require('../validators/authValidators');

function cuerpo(req, campo) {
  return req.body ? req.body[campo] : undefined;
}

async function registro(req, res) {
  const correo = normalizarCorreo(cuerpo(req, 'correo'));
  const password = validarPassword(cuerpo(req, 'password'));
  const nombre = validarNombre(cuerpo(req, 'nombre'));

  const resultado = await authService.registrar({ correo, nombre, password });
  res.status(201).json(resultado);
}

async function verificarCodigo(req, res) {
  const correo = normalizarCorreo(cuerpo(req, 'correo'));
  const codigo = validarCodigo(cuerpo(req, 'codigo'));

  const resultado = await authService.verificarCodigo(correo, codigo);
  res.json(resultado);
}

async function verificarEnlace(req, res) {
  const token = validarToken(req.query ? req.query.token : undefined);
  const resultado = await authService.verificarEnlace(token);
  res.json(resultado);
}

async function reenviar(req, res) {
  const correo = normalizarCorreo(cuerpo(req, 'correo'));
  const resultado = await authService.reenviar(correo);
  res.json(resultado);
}

async function login(req, res) {
  const correo = normalizarCorreo(cuerpo(req, 'correo'));
  const password = validarPasswordLogin(cuerpo(req, 'password'));

  const resultado = await authService.login(correo, password);
  res.json(resultado);
}

async function perfil(req, res) {
  const resultado = await authService.perfil(req.usuario.id);
  res.json(resultado);
}

async function googleIniciar(req, res) {
  const url = await oauthService.iniciarGoogle();
  res.redirect(url);
}

function construirDestino(parametros) {
  const destino = new URL(env.appRedirectUrl);
  for (const [clave, valor] of Object.entries(parametros)) {
    destino.searchParams.set(clave, valor);
  }
  return destino.toString();
}

async function googleCallback(req, res) {
  const { code, state, error } = req.query;
  try {
    const { codigo } = await oauthService.manejarCallbackGoogle({ code, state, error });
    res.redirect(construirDestino({ codigo }));
  } catch (err) {
    const mensaje =
      err instanceof AppError ? err.message : 'No se pudo completar el inicio de sesion con Google';

    if (!(err instanceof AppError)) {
      logger.error('Error en callback de Google', { mensaje: err.message, stack: err.stack });
    }

    res.redirect(construirDestino({ error: mensaje }));
  }
}

async function oauthToken(req, res) {
  const codigo = validarToken(cuerpo(req, 'codigo'), 'codigo');
  const cuenta = await oauthService.canjearCodigo(codigo);

  res.json({
    token: firmarToken(cuenta),
    tipo: 'Bearer',
    cuenta: cuenta.aRespuesta(),
  });
}

function escaparHtml(valor) {
  const mapa = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(valor).replace(/[&<>"']/g, (caracter) => mapa[caracter]);
}

function renderResultado({ codigo, error }) {
  let contenido;
  if (error) {
    contenido = `
      <p class="etiqueta error">Error</p>
      <p>${escaparHtml(error)}</p>`;
  } else if (codigo) {
    contenido = `
      <p class="etiqueta">Codigo de un solo uso</p>
      <pre id="codigo">${escaparHtml(codigo)}</pre>
      <p>Canjealo con <code>POST /api/auth/oauth/token</code> enviando:</p>
      <pre>{ "codigo": "${escaparHtml(codigo)}" }</pre>`;
  } else {
    contenido = '<p>No se recibio ningun codigo.</p>';
  }

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Resultado OAuth - srv-autenticacion</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 40px auto; padding: 0 16px; color: #1f2937; }
    h1 { font-size: 1.4rem; }
    .etiqueta { font-weight: 600; color: #374151; }
    .etiqueta.error { color: #b91c1c; }
    pre, code { background: #f3f4f6; padding: 2px 6px; border-radius: 6px; }
    pre { padding: 12px; overflow-x: auto; }
  </style>
</head>
<body>
  <h1>Inicio de sesion con Google</h1>
  ${contenido}
</body>
</html>`;
}

async function oauthResultado(req, res) {
  const codigo = req.query && typeof req.query.codigo === 'string' ? req.query.codigo : '';
  const error = req.query && typeof req.query.error === 'string' ? req.query.error : '';

  res.type('text/html; charset=utf-8').send(renderResultado({ codigo, error }));
}

module.exports = {
  registro,
  verificarCodigo,
  verificarEnlace,
  reenviar,
  login,
  perfil,
  googleIniciar,
  googleCallback,
  oauthToken,
  oauthResultado,
};
