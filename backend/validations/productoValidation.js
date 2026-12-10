// validaciones de productos: identificador, filtros del listado y datos del formulario
const fs = require('fs')
const { esIdValido, esTextoValido, esPrecioValido, esStockValido, aNumero, rechazar } = require('./comun')

const MAX_NOMBRE = 100
const MAX_DESCRIPCION = 1000
const MAX_CATEGORIA = 50
const MAX_BUSQUEDA = 100

// borra la foto que multer ya guardo cuando los datos del producto no son validos
function descartarFoto(req) {
    if (!req.file || !req.file.path) return

    fs.unlink(req.file.path, (error) => {
        if (error && error.code !== 'ENOENT') {
            console.error('No se pudo borrar la imagen:', error.message)
        }
    })
}

// rechaza la peticion y borra la foto subida, si la hay
function rechazarProducto(req, res, mensaje) {
    descartarFoto(req)
    return rechazar(res, mensaje)
}

// GET /productos/:id, PUT /productos/:id y DELETE /productos/:id
function validarIdProducto(req, res, next) {
    if (!esIdValido(req.params.id)) {
        return rechazar(res, 'Id de producto invalido')
    }

    next()
}

// GET /productos?buscar=...&categoria=...
// los parametros deben ser texto (si se repiten llegan como arreglo)
function validarFiltrosProducto(req, res, next) {
    const { buscar, categoria } = req.query

    if (buscar !== undefined && (typeof buscar !== 'string' || buscar.length > MAX_BUSQUEDA)) {
        return rechazar(res, 'El parametro buscar es invalido')
    }

    if (categoria !== undefined && (typeof categoria !== 'string' || categoria.length > MAX_CATEGORIA)) {
        return rechazar(res, 'El parametro categoria es invalido')
    }

    next()
}

// valida los campos de texto y numericos; con parcial = true solo revisa los enviados
// devuelve el mensaje de error o null si esta todo correcto
function revisarCampos(body, parcial) {
    const { nombre, descripcion, categoria, precio, stock } = body || {}

    if (!parcial || nombre !== undefined) {
        if (!esTextoValido(nombre, MAX_NOMBRE)) {
            return `El nombre es obligatorio y no puede superar los ${MAX_NOMBRE} caracteres`
        }
    }

    if (!parcial || precio !== undefined) {
        if (!esPrecioValido(aNumero(precio))) {
            return 'El precio debe ser un numero mayor que 0'
        }
    }

    if (!parcial || stock !== undefined) {
        if (!esStockValido(aNumero(stock))) {
            return 'El stock debe ser un numero entero mayor o igual que 0'
        }
    }

    if (descripcion !== undefined
        && (typeof descripcion !== 'string' || descripcion.trim().length > MAX_DESCRIPCION)) {
        return `La descripcion no puede superar los ${MAX_DESCRIPCION} caracteres`
    }

    if (categoria !== undefined
        && (typeof categoria !== 'string' || categoria.trim().length > MAX_CATEGORIA)) {
        return `La categoria no puede superar los ${MAX_CATEGORIA} caracteres`
    }

    return null
}

// POST /productos (va despues de subirImagen, porque el formulario es multipart)
function validarProductoCrear(req, res, next) {
    if (!req.file) {
        return rechazarProducto(req, res, 'La imagen del producto es obligatoria')
    }

    const error = revisarCampos(req.body, false)

    if (error) {
        return rechazarProducto(req, res, error)
    }

    next()
}

// PUT /productos/:id (va despues de subirImagen; la foto es opcional)
function validarProductoActualizar(req, res, next) {
    const error = revisarCampos(req.body, true)

    if (error) {
        return rechazarProducto(req, res, error)
    }

    next()
}

module.exports = {
    validarIdProducto,
    validarFiltrosProducto,
    validarProductoCrear,
    validarProductoActualizar
}
