// Carga las variables de entorno
require('dotenv').config()

// Importa las dependencias
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const fs = require('fs')
const path = require('path')

// Importa los modelos
const Usuario = require('./models/Usuario')
const Producto = require('./models/Producto')
const Pedido = require('./models/Pedido')

// Productos iniciales de la tienda
const productos = [
    {
        nombre: 'Mouse Logitech G502',
        descripcion: 'Mouse gaming con sensor óptico y botones programables.',
        precio: 2200,
        categoria: 'Periféricos',
        stock: 20,
        imagen: '/uploads/mouse.jpg'
    },
    {
        nombre: 'Teclado mecánico RGB',
        descripcion: 'Teclado mecánico con iluminación RGB.',
        precio: 3500,
        categoria: 'Periféricos',
        stock: 15,
        imagen: '/uploads/teclado.jpeg'
    },
    {
        nombre: 'Monitor Full HD 24 pulgadas',
        descripcion: 'Monitor de 24 pulgadas con resolución Full HD.',
        precio: 8500,
        categoria: 'Monitores',
        stock: 10,
        imagen: '/uploads/monitor.jpg'
    },
    {
        nombre: 'Audífonos HyperX Cloud',
        descripcion: 'Audífonos gaming con micrófono integrado.',
        precio: 4200,
        categoria: 'Periféricos',
        stock: 12,
        imagen: '/uploads/audifonos.jpeg'
    },
    {
        nombre: 'SSD Kingston 1TB',
        descripcion: 'Unidad de almacenamiento SSD de 1 TB.',
        precio: 4500,
        categoria: 'Componentes',
        stock: 18,
        imagen: '/uploads/ssd.jpeg'
    },
    {
        nombre: 'Memoria RAM DDR4 16GB',
        descripcion: 'Memoria RAM DDR4 de 16 GB para computadoras.',
        precio: 2800,
        categoria: 'Componentes',
        stock: 25,
        imagen: '/uploads/ram.jpeg'
    }
]

// Función para generar los datos iniciales
async function ejecutarSeed() {
    try {
        // Verifica que las fotografías existan antes de borrar datos
        for (const producto of productos) {
            const ruta = path.join(
                __dirname,
                'uploads',
                path.basename(producto.imagen)
            )

            if (!fs.existsSync(ruta)) {
                throw new Error(
                    `No se encontró la imagen: ${producto.imagen}`
                )
            }
        }

        // Establece la conexión con MongoDB
        await mongoose.connect(process.env.MONGODB_URI)

        console.log('Conexión exitosa a MongoDB')

        // Evita eliminar datos de una base no destinada a pruebas
        const baseDatos = mongoose.connection.name

        if (!/(dev|test|demo)$/i.test(baseDatos)) {
            throw new Error(
                'El seed solo puede ejecutarse en una base de desarrollo o pruebas'
            )
        }

        // Genera las contraseñas hasheadas
        const passwordAdmin = await bcrypt.hash('Admin123', 10)
        const passwordCliente = await bcrypt.hash('Cliente123', 10)

        // Elimina los datos anteriores
        await Pedido.deleteMany({})
        await Producto.deleteMany({})
        await Usuario.deleteMany({})

        console.log('Datos anteriores eliminados correctamente')

        // Crea los usuarios de prueba
        await Usuario.create([
            {
                nombre: 'Administrador',
                email: 'admin@tienda.com',
                password: passwordAdmin,
                rol: 'admin'
            },
            {
                nombre: 'Cliente de prueba',
                email: 'cliente@tienda.com',
                password: passwordCliente,
                rol: 'cliente'
            }
        ])

        console.log('Usuarios de prueba creados correctamente')

        // Inserta los productos iniciales
        await Producto.insertMany(productos)

        console.log('6 productos creados correctamente')
        console.log('Seed ejecutado exitosamente')

    } catch (error) {
        console.error('Error al ejecutar el seed:', error.message)
        process.exitCode = 1

    } finally {
        // Cierra la conexión con la base de datos
        await mongoose.disconnect()
        console.log('Conexión con MongoDB cerrada')
    }
}

// Ejecuta la función principal
ejecutarSeed()