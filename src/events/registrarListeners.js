'use strict';

const eventBus = require('../patterns/EventBus');
const emailService = require('../services/email.service');
const logger = require('../utils/logger');

eventBus.on('cuentaRegistrada', async ({ cuenta, codigo, enlace }) => {
  await emailService.enviarVerificacion({
    correo: cuenta.correo,
    nombre: cuenta.nombre,
    codigo,
    enlace,
  });

  logger.info('Correo de verificacion enviado', { correo: cuenta.correo });
});
