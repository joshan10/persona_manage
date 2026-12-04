'use strict';

const ReportePersonas = require('../../pdf/ReportePersonas');
const EncabezadoSeccion = require('../../pdf/secciones/EncabezadoSeccion');
const PersonasSeccion = require('../../pdf/secciones/PersonasSeccion');
const VacioSeccion = require('../../pdf/secciones/VacioSeccion');
const AppError = require('../../utils/AppError');

// Patron Factory: arma el generador con sus secciones segun el tipo de reporte.
class ReporteFactory {
  static crear(tipo) {
    if (tipo === 'personas') {
      return new ReportePersonas([
        new EncabezadoSeccion(),
        new PersonasSeccion(),
        new VacioSeccion(),
      ]);
    }

    throw AppError.badRequest('Tipo de reporte no soportado', [
      { campo: 'tipo', mensaje: `Tipo de reporte desconocido: ${tipo}` },
    ]);
  }
}

module.exports = ReporteFactory;
