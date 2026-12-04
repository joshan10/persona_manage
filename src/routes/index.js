'use strict';

const { Router } = require('express');
const reportesRoutes = require('./reportes.routes');

const router = Router();

router.get('/', (req, res) => {
  res.json({
    servicio: 'srv-reportes',
    estado: 'activo',
    mensaje: 'Microservicio de reportes en funcionamiento',
  });
});

router.get('/health', (req, res) => {
  res.json({ servicio: 'srv-reportes', estado: 'ok' });
});

router.use('/api/reportes', reportesRoutes);

module.exports = router;
