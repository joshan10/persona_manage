'use strict';

const { Router } = require('express');
const { getDb } = require('../config/db');
const AppError = require('../utils/AppError');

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
    next(AppError.serviceUnavailable('Base de datos no disponible'));
  }
});

module.exports = router;
