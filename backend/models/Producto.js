// importa mongoose para trabajar con mongodb
const mongoose = require('mongoose')

// define la estructura de los productos segun docs/API.md
const productoSchema = new mongoose.Schema({

    nombre: {
        type: String,
        required: true,
        trim: true
    },

    descripcion: {
        type: String,
        trim: true,
        default: ''
    },

    // el precio debe ser mayor que 0
    precio: {
        type: Number,
        required: true,
        validate: {
            validator: (valor) => valor > 0,
            message: 'El precio debe ser mayor que 0'
        }
    },

    categoria: {
        type: String,
        trim: true,
        default: ''
    },

    // el stock es un entero no negativo
    stock: {
        type: Number,
        required: true,
        min: [0, 'El stock no puede ser negativo'],
        default: 0,
        validate: {
            validator: Number.isInteger,
            message: 'El stock debe ser un numero entero'
        }
    },

    // ruta de la imagen con el formato /uploads/nombre-archivo.jpg
    imagen: {
        type: String,
        default: ''
    },

    fechaCreacion: {
        type: Date,
        default: Date.now
    }

})

// crea y exporta el modelo
module.exports = mongoose.model('Producto', productoSchema)
