'use strict';

const { Router } = require('express');
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/telefono.controller');
const { verificarToken } = require('../middleware/auth');

const router = Router();

router.use(verificarToken);

router.get('/', asyncHandler(controller.listar));
router.get('/usuario/:usuarioId', asyncHandler(controller.listarPorUsuario));
router.get('/:id', asyncHandler(controller.obtener));
router.post('/', asyncHandler(controller.crear));
router.put('/:id', asyncHandler(controller.actualizar));
router.delete('/:id', asyncHandler(controller.eliminar));

module.exports = router;
