'use strict';

const {
  anchoContenido,
  asegurarEspacio,
  formatearFechaCorta,
} = require('../util');

class PersonasSeccion {
  dibujar(doc, { personas }) {
    const ancho = anchoContenido(doc);

    (personas || []).forEach((persona, indice) => {
      asegurarEspacio(doc, 130);
      doc.moveDown(0.5);

      doc.font('Helvetica-Bold').fontSize(12).fillColor('#111827')
        .text(`${indice + 1}. ${persona.nombre}`, { width: ancho });

      doc.font('Helvetica').fontSize(10).fillColor('#374151')
        .text(
          `Fecha de nacimiento: ${formatearFechaCorta(persona.fechaNacimiento)}   |   Edad: ${persona.edad} años   |   Ciudad: ${persona.ciudad}`,
          { width: ancho },
        );
      doc.moveDown(0.25);

      asegurarEspacio(doc, 40);
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#1f8a4c')
        .text('Teléfonos:', { width: ancho });
      this.#dibujarTelefonos(doc, persona, ancho);
      doc.moveDown(0.25);

      asegurarEspacio(doc, 40);
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#1f8a4c')
        .text('Perfiles sociales:', { width: ancho });
      this.#dibujarPerfiles(doc, persona, ancho);
      doc.moveDown(0.5);

      asegurarEspacio(doc, 12);
      doc.strokeColor('#e5e7eb').lineWidth(0.8)
        .moveTo(doc.page.margins.left, doc.y)
        .lineTo(doc.page.width - doc.page.margins.right, doc.y)
        .stroke();
      doc.moveDown(0.4);
    });
  }

  #dibujarTelefonos(doc, persona, ancho) {
    const telefonos = persona.telefonos || [];

    if (telefonos.length === 0) {
      asegurarEspacio(doc, 16);
      doc.font('Helvetica-Oblique').fontSize(10).fillColor('#6b7280')
        .text('Sin registros', { indent: 12, width: ancho - 12 });
      return;
    }

    for (const telefono of telefonos) {
      const estado = telefono.activo ? 'Activo' : 'Inactivo';
      asegurarEspacio(doc, 16);
      doc.font('Helvetica').fontSize(10).fillColor('#374151')
        .text(`• ${telefono.numero} (${telefono.tipo}) - ${estado}`, {
          indent: 12,
          width: ancho - 12,
        });
    }
  }

  #dibujarPerfiles(doc, persona, ancho) {
    const perfiles = persona.perfiles || [];

    if (perfiles.length === 0) {
      asegurarEspacio(doc, 16);
      doc.font('Helvetica-Oblique').fontSize(10).fillColor('#6b7280')
        .text('Sin registros', { indent: 12, width: ancho - 12 });
      return;
    }

    for (const perfil of perfiles) {
      asegurarEspacio(doc, 16);
      doc.font('Helvetica').fontSize(10).fillColor('#374151')
        .text(`• ${perfil.redSocial}: ${perfil.urlPerfil}`, {
          indent: 12,
          width: ancho - 12,
        });
    }
  }
}

module.exports = PersonasSeccion;
