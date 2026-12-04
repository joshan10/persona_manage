'use strict';

const PDFDocument = require('pdfkit');

// Generador concreto de reportes de personas. Recibe sus secciones desde la Factory.
class ReportePersonas {
  #secciones;

  constructor(secciones) {
    this.#secciones = secciones;
  }

  generar(datos) {
    return new Promise((resolver, rechazar) => {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
        bufferPages: true,
        info: {
          Title: 'Reporte de Personal',
          Author: 'srv-reportes',
          Subject: 'Reporte de personas activas',
        },
      });

      const partes = [];
      doc.on('data', (parte) => partes.push(parte));
      doc.on('end', () => resolver(Buffer.concat(partes)));
      doc.on('error', rechazar);

      try {
        for (const seccion of this.#secciones) {
          seccion.dibujar(doc, datos);
        }
        this.#dibujarPaginacion(doc);
        doc.end();
      } catch (error) {
        rechazar(error);
      }
    });
  }

  #dibujarPaginacion(doc) {
    const rango = doc.bufferedPageRange();
    const total = rango.count;

    for (let indice = 0; indice < total; indice += 1) {
      doc.switchToPage(rango.start + indice);

      const margenInferior = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;

      doc.font('Helvetica').fontSize(8).fillColor('#6b7280').text(
        `Página ${indice + 1} de ${total}`,
        doc.page.margins.left,
        doc.page.height - 34,
        {
          width: doc.page.width - doc.page.margins.left - doc.page.margins.right,
          align: 'center',
          lineBreak: false,
        },
      );

      doc.page.margins.bottom = margenInferior;
    }
  }
}

module.exports = ReportePersonas;
