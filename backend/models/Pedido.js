// importa mongoose para trabajar con mongodb
const mongoose = require('mongoose')

// estados permitidos de un pedido, en el orden en que avanzan
const ESTADOS_PEDIDO = ['pendiente', 'enviado', 'entregado']

// cada item guarda una copia del nombre y precio al momento de la compra
// asi el historial no cambia si el producto se modifica o se elimina
const itemSchema = new mongoose.Schema({

    producto: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Producto',
        required: true
    },

    nombre: {
        type: String,
        required: true
    },

    precio: {
        type: Number,
        required: true,
        min: 0
    },

    cantidad: {
        type: Number,
        required: true,
        min: 1
    }

}, { _id: false })

// define la estructura de los pedidos segun docs/API.md
const pedidoSchema = new mongoose.Schema({

    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },

    items: {
        type: [itemSchema],
        validate: {
            validator: (items) => items.length > 0,
            message: 'El pedido debe tener al menos un producto'
        }
    },

    total: {
        type: Number,
        required: true,
        min: 0
    },

    estado: {
        type: String,
        enum: ESTADOS_PEDIDO,
        default: 'pendiente'
    },

    fecha: {
        type: Date,
        default: Date.now
    }

})

// indice para consultar rapido el historial de un usuario
pedidoSchema.index({ usuario: 1, fecha: -1 })

// crea y exporta el modelo junto con los estados permitidos
const Pedido = mongoose.model('Pedido', pedidoSchema)

module.exports = Pedido
module.exports.ESTADOS_PEDIDO = ESTADOS_PEDIDO
