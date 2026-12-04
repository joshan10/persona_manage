'use strict';

const AppError = require('../../utils/AppError');
const ReporteFactory = require('../factory/ReporteFactory');

function normalizarPersona(persona) {
  return {
    nombre: String(persona && persona.nombre ? persona.nombre : 'Sin nombre'),
    fechaNacimiento: persona && persona.fechaNacimiento ? persona.fechaNacimiento : '',
    edad: persona && persona.edad !== undefined ? persona.edad : '',
    ciudad: persona && persona.ciudad ? persona.ciudad : '',
    telefonos: persona && Array.isArray(persona.telefonos) ? persona.telefonos : [],
    perfiles: persona && Array.isArray(persona.perfiles) ? persona.perfiles : [],
  };
}

function normalizarInforme(datos) {
  if (!datos || !Array.isArray(datos.personas)) {
    throw AppError.badGateway('Respuesta invalida del servicio de gestion');
  }

  const personas = datos.personas.map(normalizarPersona);
  const total = typeof datos.total === 'number' ? datos.total : personas.length;

  return { total, personas };
}

// Patron Facade: una sola operacion coordina consulta, normalizacion y generacion.
class ReporteFacade {
  #cliente;

  constructor(cliente) {
    this.#cliente = cliente;
  }

  async generar({ authorization, correo }) {
    const datos = await this.#cliente.obtenerInforme(authorization);
    const informe = normalizarInforme(datos);

    const generador = ReporteFactory.crear('personas');
    const generadoEn = new Date();
    const pdf = await generador.generar({
      ...informe,
      correo: correo || 'No disponible',
      generadoEn,
    });

    return { pdf, generadoEn };
  }
}

module.exports = ReporteFacade;
