'use strict';

const { Router } = require('express');
const { getDb } = require('../config/db');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const authRoutes = require('./auth.routes');

const router = Router();

router.get('/', (req, res) => {
  res.json({
    servicio: 'srv-autenticacion',
    estado: 'activo',
    mensaje: 'Microservicio de autenticacion en funcionamiento',
  });
});

router.get('/health', async (req, res, next) => {
  try {
    const sql = getDb();
    await sql`SELECT 1 AS ok`;
    res.json({ servicio: 'srv-autenticacion', baseDeDatos: 'ok' });
  } catch (error) {
    logger.error('Fallo la conexion a la base de datos', {
      mensaje: error && error.message,
      codigo: error && error.code,
    });
    next(AppError.serviceUnavailable('Base de datos no disponible'));
  }
});

router.use('/api/auth', authRoutes);

module.exports = router;
