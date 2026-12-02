'use strict';

const { Router } = require('express');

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

module.exports = router;
