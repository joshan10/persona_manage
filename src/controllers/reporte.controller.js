'use strict';

const service = require('../services/reporte.service');
const { fechaArchivo } = require('../pdf/util');

async function personas(req, res) {
  const authorization = req.headers.authorization;
  const correo = req.usuario && req.usuario.correo;

  const { pdf, generadoEn } = await service.generarPersonas({ authorization, correo });
  const nombre = `reporte_personas_${fechaArchivo(generadoEn)}.pdf`;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
  res.setHeader('Content-Length', pdf.length);
  res.status(200).end(pdf);
}

module.exports = { personas };
