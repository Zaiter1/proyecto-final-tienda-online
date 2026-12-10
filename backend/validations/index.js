// punto unico de acceso a todas las validaciones del sistema
// uso: const { validarRegistro, validarCrearPedido } = require('../validations')
//
//   comun.js              funciones base: id, correo, texto, precio, stock
//   entorno.js            variables de entorno obligatorias
//   authValidation.js     registro e inicio de sesion
//   productoValidation.js productos, filtros e imagen subida
//   pedidoValidation.js   pedidos, estados e identificadores
//
// las validaciones del esquema (tipos, enum, minimos) siguen en backend/models/

module.exports = {
    ...require('./comun'),
    ...require('./authValidation'),
    ...require('./productoValidation'),
    ...require('./pedidoValidation'),
    validarEntorno: require('./entorno')
}
