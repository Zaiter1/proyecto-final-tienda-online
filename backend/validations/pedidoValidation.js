// validaciones de pedidos: carrito, identificador y estados
const { ESTADOS_PEDIDO } = require('../models/Pedido')
const { esIdValido, rechazar } = require('./comun')

const MENSAJE_ESTADO = `Estado invalido. Estados permitidos: ${ESTADOS_PEDIDO.join(', ')}`

// POST /pedidos
// el precio y el total nunca se reciben del cliente: se calculan en el servidor
function validarCrearPedido(req, res, next) {
    const { items } = req.body || {}

    if (!Array.isArray(items) || items.length === 0) {
        return rechazar(res, 'El pedido debe tener al menos un producto')
    }

    for (const item of items) {
        const { producto, cantidad } = item || {}

        if (!esIdValido(producto)) {
            return rechazar(res, 'El pedido contiene un producto invalido')
        }

        if (!Number.isInteger(cantidad) || cantidad < 1) {
            return rechazar(res, 'La cantidad de cada producto debe ser un entero mayor que 0')
        }
    }

    next()
}

// PUT /pedidos/:id/estado
function validarIdPedido(req, res, next) {
    if (!esIdValido(req.params.id)) {
        return rechazar(res, 'El identificador del pedido es invalido')
    }

    next()
}

// PUT /pedidos/:id/estado (cuerpo)
// la regla "el estado solo avanza" necesita el pedido guardado y la valida el controlador
function validarEstadoPedido(req, res, next) {
    const { estado } = req.body || {}

    if (!ESTADOS_PEDIDO.includes(estado)) {
        return rechazar(res, MENSAJE_ESTADO)
    }

    next()
}

// GET /pedidos?estado=...
function validarFiltroEstadoPedido(req, res, next) {
    const { estado } = req.query

    if (estado !== undefined && !ESTADOS_PEDIDO.includes(estado)) {
        return rechazar(res, MENSAJE_ESTADO)
    }

    next()
}

module.exports = {
    validarCrearPedido,
    validarIdPedido,
    validarEstadoPedido,
    validarFiltroEstadoPedido
}
