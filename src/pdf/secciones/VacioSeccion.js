'use strict';

const { anchoContenido } = require('../util');

class VacioSeccion {
  dibujar(doc, { personas }) {
    if (personas && personas.length > 0) {
      return;
    }

    const ancho = anchoContenido(doc);
    doc.moveDown(1.2);
    doc.font('Helvetica-Bold').fontSize(13).fillColor('#111827')
      .text('No hay personas activas registradas.', { align: 'center', width: ancho });
    doc.moveDown(0.4);
    doc.font('Helvetica').fontSize(10).fillColor('#6b7280')
      .text('Agregue personas en el servicio de gestión para generar el reporte.', {
        align: 'center',
        width: ancho,
      });
  }
}

module.exports = VacioSeccion;
