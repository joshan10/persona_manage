'use strict';

function formatearFecha(valor) {
  if (valor instanceof Date) {
    if (Number.isNaN(valor.getTime())) {
      return null;
    }
    const anio = valor.getUTCFullYear();
    const mes = String(valor.getUTCMonth() + 1).padStart(2, '0');
    const dia = String(valor.getUTCDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }

  if (typeof valor === 'string') {
    const coincidencia = valor.match(/^(\d{4}-\d{2}-\d{2})/);
    return coincidencia ? coincidencia[1] : null;
  }

  return null;
}

// La edad se calcula siempre en el servidor; nunca se recibe del cliente.
function calcularEdad(fechaNacimiento) {
  const iso = formatearFecha(fechaNacimiento);
  if (!iso) {
    return null;
  }

  const [anio, mes, dia] = iso.split('-').map(Number);
  const hoy = new Date();
  const anioHoy = hoy.getUTCFullYear();
  const mesHoy = hoy.getUTCMonth() + 1;
  const diaHoy = hoy.getUTCDate();

  let edad = anioHoy - anio;
  if (mesHoy < mes || (mesHoy === mes && diaHoy < dia)) {
    edad -= 1;
  }

  return edad;
}

module.exports = { formatearFecha, calcularEdad };
