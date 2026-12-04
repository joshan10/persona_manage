'use strict';

const { Router } = require('express');
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/auth.controller');
const { verificarToken } = require('../middleware/auth');

const router = Router();

router.post('/registro', asyncHandler(controller.registro));
router.post('/verificar', asyncHandler(controller.verificarCodigo));
router.get('/verificar', asyncHandler(controller.verificarEnlace));
router.post('/reenviar-verificacion', asyncHandler(controller.reenviar));
router.post('/login', asyncHandler(controller.login));
router.get('/google', asyncHandler(controller.googleIniciar));
router.get('/google/callback', asyncHandler(controller.googleCallback));
router.post('/oauth/token', asyncHandler(controller.oauthToken));
router.get('/oauth/resultado', controller.oauthResultado);
router.get('/perfil', verificarToken, asyncHandler(controller.perfil));

module.exports = router;
