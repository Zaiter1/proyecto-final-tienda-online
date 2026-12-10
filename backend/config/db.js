const mongoose = require('mongoose')

// establece la conexion con mongodb
async function conectarMongoDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URI)
        console.log('Conexión exitosa a MongoDB')
    } catch (error) {
        console.error('Error al conectar con MongoDB:', error.message)
        process.exit(1)
    }
}

// exporta la funcion de conexion
module.exports = conectarMongoDB