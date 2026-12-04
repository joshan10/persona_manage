'use strict';

function formatearFechaHora(fecha) {
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(fecha);
}

function fechaArchivo(fecha) {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(fecha);

  const obtener = (tipo) => {
    const parte = partes.find((elemento) => elemento.type === tipo);
    return parte ? parte.value : '';
  };

  return `${obtener('year')}-${obtener('month')}-${obtener('day')}`;
}

function formatearFechaCorta(iso) {
  if (typeof iso !== 'string') {
    return '';
  }
  const [anio, mes, dia] = iso.slice(0, 10).split('-');
  if (!anio || !mes || !dia) {
    return iso;
  }
  return `${dia}/${mes}/${anio}`;
}

function anchoContenido(doc) {
  return doc.page.width - doc.page.margins.left - doc.page.margins.right;
}

function asegurarEspacio(doc, alto) {
  const limite = doc.page.height - doc.page.margins.bottom;
  if (doc.y + alto > limite) {
    doc.addPage();
  }
}

module.exports = {
  formatearFechaHora,
  fechaArchivo,
  formatearFechaCorta,
  anchoContenido,
  asegurarEspacio,
};
