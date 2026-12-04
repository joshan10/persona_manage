'use strict';

const cliente = require('../clients');
const ReporteFacade = require('../patterns/facade/ReporteFacade');

const facade = new ReporteFacade(cliente);

async function generarPersonas({ authorization, correo }) {
  return facade.generar({ authorization, correo });
}

module.exports = { generarPersonas };
