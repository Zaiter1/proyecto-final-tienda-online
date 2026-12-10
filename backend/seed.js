// script para crear el usuario administrador y productos de ejemplo
// uso: npm run seed
// requiere ADMIN_EMAIL y ADMIN_PASSWORD en el archivo .env

require('dotenv').config()

const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')
const conectarMongoDB = require('./config/db')
const Usuario = require('./models/Usuario')
const Producto = require('./models/Producto')
const { esEmailValido } = require('./utils/validators')

// productos de ejemplo para probar el catalogo (sin foto: el frontend muestra una imagen de reemplazo)
const PRODUCTOS_EJEMPLO = [
    { nombre: 'Auriculares inalambricos', descripcion: 'Bluetooth con estuche de carga', precio: 39.9, categoria: 'Audio', stock: 30 },
    { nombre: 'Teclado mecanico', descripcion: 'Teclado compacto con retroiluminacion', precio: 59.5, categoria: 'Perifericos', stock: 20 },
    { nombre: 'Mouse ergonomico', descripcion: 'Mouse inalambrico de 6 botones', precio: 24.99, categoria: 'Perifericos', stock: 45 }
]

async function ejecutarSeed() {

    // validamos las credenciales del administrador antes de conectar
    const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
    const password = process.env.ADMIN_PASSWORD || ''

    if (!esEmailValido(email)) {
        console.error('ADMIN_EMAIL no esta definido o es invalido en el archivo .env')
        process.exit(1)
    }

    if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
        console.error('ADMIN_PASSWORD debe tener entre 8 y 72 caracteres')
        process.exit(1)
    }

    if (!process.env.MONGODB_URI) {
        console.error('MONGODB_URI no esta definido en el archivo .env')
        process.exit(1)
    }

    await conectarMongoDB()

    // crea el administrador solo si no existe, nunca modifica uno existente
    const existente = await Usuario.findOne({ email })

    if (existente) {
        console.log(`El usuario ${email} ya existe, no se modifica`)
    } else {
        await Usuario.create({
            nombre: 'Administrador',
            email,
            password: await bcrypt.hash(password, 10),
            rol: 'admin'
        })
        console.log(`Administrador creado: ${email}`)
    }

    // crea los productos de ejemplo solo si el catalogo esta vacio
    if (await Producto.countDocuments() === 0) {
        await Producto.insertMany(PRODUCTOS_EJEMPLO)
        console.log(`${PRODUCTOS_EJEMPLO.length} productos de ejemplo creados`)
    } else {
        console.log('El catalogo ya tiene productos, no se agregan los de ejemplo')
    }

    await mongoose.disconnect()
}

ejecutarSeed().catch(async (error) => {
    console.error('Error en el seed:', error.message)
    await mongoose.disconnect()
    process.exit(1)
})
