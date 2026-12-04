'use strict';

function asyncHandler(fn) {
  return function manejar(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
