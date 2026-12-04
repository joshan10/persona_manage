'use strict';

const { anchoContenido, formatearFechaHora } = require('../util');

class EncabezadoSeccion {
  dibujar(doc, { correo, generadoEn, total }) {
    const ancho = anchoContenido(doc);

    doc.font('Helvetica-Bold').fontSize(20).fillColor('#1f8a4c')
      .text('Reporte de Personal', { align: 'center', width: ancho });
    doc.moveDown(0.2);
    doc.font('Helvetica').fontSize(10).fillColor('#6b7280')
      .text('Sistema de Gestión de Personal · SENA', { align: 'center', width: ancho });
    doc.moveDown(0.8);

    doc.font('Helvetica').fontSize(10).fillColor('#374151');
    doc.text(`Fecha y hora de generación: ${formatearFechaHora(generadoEn)}`, { width: ancho });
    doc.text(`Solicitado por: ${correo}`, { width: ancho });
    doc.text(`Total de personas activas: ${total}`, { width: ancho });
    doc.moveDown(0.5);

    doc.strokeColor('#1f8a4c').lineWidth(1.5)
      .moveTo(doc.page.margins.left, doc.y)
      .lineTo(doc.page.width - doc.page.margins.right, doc.y)
      .stroke();
    doc.moveDown(0.6);
  }
}

module.exports = EncabezadoSeccion;
