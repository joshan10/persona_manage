'use strict';

const { Router } = require('express');
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/perfilSocial.controller');
const { verificarToken } = require('../middleware/auth');

const router = Router();

router.use(verificarToken);

router.get('/', asyncHandler(controller.listar));
router.get('/usuario/:usuarioId', asyncHandler(controller.listarPorUsuario));
router.get('/:redSocialId/:usuarioId', asyncHandler(controller.obtener));
router.post('/', asyncHandler(controller.crear));
router.put('/:redSocialId/:usuarioId', asyncHandler(controller.actualizar));
router.delete('/:redSocialId/:usuarioId', asyncHandler(controller.eliminar));

module.exports = router;
