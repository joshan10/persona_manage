'use strict';

const { Router } = require('express');
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/reporte.controller');
const { verificarToken } = require('../middleware/auth');

const router = Router();

router.use(verificarToken);

router.get('/personas', asyncHandler(controller.personas));

module.exports = router;
