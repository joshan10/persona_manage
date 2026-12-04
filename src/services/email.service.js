'use strict';

const emailjs = require('@emailjs/nodejs');
const env = require('../config/env');

async function enviarVerificacion({ correo, nombre, codigo, enlace }) {
  if (!env.emailjs.serviceId || !env.emailjs.templateId || !env.emailjs.publicKey) {
    throw new Error('EmailJS no esta configurado (EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY)');
  }

  const opciones = { publicKey: env.emailjs.publicKey };
  if (env.emailjs.privateKey) {
    opciones.privateKey = env.emailjs.privateKey;
  }

  return emailjs.send(
    env.emailjs.serviceId,
    env.emailjs.templateId,
    {
      to_email: correo,
      to_name: nombre,
      nombre,
      codigo,
      enlace,
    },
    opciones,
  );
}

module.exports = { enviarVerificacion };
