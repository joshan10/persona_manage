'use strict';

const AppError = require('./AppError');
const { formatearFecha } = require('./edad');

const TIPOS_TELEFONO = Object.freeze(['Celular', 'Fijo', 'Trabajo', 'Otro']);

function fallo(campo, mensaje) {
  throw AppError.badRequest('Datos invalidos', [{ campo, mensaje }]);
}

function textoRequerido(valor, campo, { min = 1, max = 255, etiqueta = campo } = {}) {
  if (typeof valor !== 'string') {
    fallo(campo, `${etiqueta} es obligatorio`);
  }

  const texto = valor.trim();
  if (texto.length < min || texto.length > max) {
    fallo(campo, `${etiqueta} debe tener entre ${min} y ${max} caracteres`);
  }

  return texto;
}

function idPositivo(valor, campo = 'id') {
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero <= 0) {
    fallo(campo, `${campo} debe ser un entero positivo`);
  }
  return numero;
}

function nombrePersona(valor) {
  return textoRequerido(valor, 'nombre', { max: 120, etiqueta: 'El nombre' });
}

function ciudad(valor) {
  return textoRequerido(valor, 'ciudad', { max: 120, etiqueta: 'La ciudad' });
}

function fechaNacimiento(valor) {
  const iso = formatearFecha(valor);
  if (!iso) {
    fallo('fechaNacimiento', 'La fecha de nacimiento debe tener el formato AAAA-MM-DD');
  }

  const [anio, mes, dia] = iso.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  if (
    fecha.getUTCFullYear() !== anio ||
    fecha.getUTCMonth() !== mes - 1 ||
    fecha.getUTCDate() !== dia
  ) {
    fallo('fechaNacimiento', 'La fecha de nacimiento no existe en el calendario');
  }

  const hoy = new Date();
  const hoyUtc = Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), hoy.getUTCDate());
  if (fecha.getTime() > hoyUtc) {
    fallo('fechaNacimiento', 'La fecha de nacimiento no puede ser futura');
  }

  return iso;
}

function numeroTelefono(valor) {
  if (typeof valor !== 'string') {
    fallo('numero', 'El numero de telefono es obligatorio');
  }

  const numero = valor.replace(/\s+/g, '');
  if (!/^\+?\d{7,15}$/.test(numero)) {
    fallo('numero', 'El numero debe tener entre 7 y 15 digitos (puede iniciar con +)');
  }

  return numero;
}

function tipoTelefono(valor) {
  if (typeof valor !== 'string') {
    fallo('tipo', 'El tipo de telefono es obligatorio');
  }

  const normalizado = valor.trim().toLowerCase();
  const encontrado = TIPOS_TELEFONO.find((tipo) => tipo.toLowerCase() === normalizado);
  if (!encontrado) {
    fallo('tipo', `El tipo debe ser uno de: ${TIPOS_TELEFONO.join(', ')}`);
  }

  return encontrado;
}

function booleano(valor, campo = 'activo') {
  if (typeof valor === 'boolean') {
    return valor;
  }
  if (valor === 1 || valor === 0) {
    return Boolean(valor);
  }
  if (typeof valor === 'string') {
    const texto = valor.trim().toLowerCase();
    if (texto === 'true' || texto === '1') {
      return true;
    }
    if (texto === 'false' || texto === '0') {
      return false;
    }
  }
  fallo(campo, `${campo} debe ser verdadero o falso`);
}

function estado(valor) {
  if (valor === null || valor === undefined || valor === '') {
    fallo('estado', 'El estado debe ser 0 o 1');
  }
  const numero = Number(valor);
  if (numero !== 0 && numero !== 1) {
    fallo('estado', 'El estado debe ser 0 o 1');
  }
  return numero;
}

function nombreRedSocial(valor) {
  return textoRequerido(valor, 'nombre', { max: 60, etiqueta: 'El nombre de la red social' });
}

function urlPerfil(valor) {
  const texto = textoRequerido(valor, 'urlPerfil', { max: 255, etiqueta: 'La URL del perfil' });

  let url;
  try {
    url = new URL(texto);
  } catch (error) {
    fallo('urlPerfil', 'La URL del perfil no es valida');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    fallo('urlPerfil', 'La URL del perfil debe iniciar con http:// o https://');
  }

  return texto;
}

module.exports = {
  TIPOS_TELEFONO,
  fallo,
  textoRequerido,
  idPositivo,
  nombrePersona,
  ciudad,
  fechaNacimiento,
  numeroTelefono,
  tipoTelefono,
  booleano,
  estado,
  nombreRedSocial,
  urlPerfil,
};
