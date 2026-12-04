'use strict';

const AppError = require('./AppError');

// Traduce codigos de PostgreSQL a errores HTTP con el formato uniforme.
function traducirError(error, contexto = 'operacion') {
  if (!error || !error.code) {
    return error;
  }

  switch (error.code) {
    case '23505':
      return AppError.conflict('El registro ya existe');
    case '23503':
      return contexto === 'borrado'
        ? AppError.conflict('No se puede eliminar: tiene registros asociados')
        : AppError.badRequest('El registro relacionado no existe');
    case '23514':
      return AppError.badRequest('Un dato no cumple las restricciones de la base de datos');
    case '22P02':
      return AppError.badRequest('Identificador o dato con formato invalido');
    default:
      return error;
  }
}

module.exports = { traducirError };
