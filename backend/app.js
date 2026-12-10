// carga las variables de entorno
require('dotenv').config()

// comprueba que las variables de entorno obligatorias esten definidas
require('./config/env')()

// importa las dependencias
const express = require('express')
const cors = require('cors')
const path = require('path')
const conectarMongoDB = require('./config/db')
const authRoutes = require('./routes/authRoutes') //rutas de autenticacion
const pedidoRoutes = require('./routes/pedidoRoutes') // rutas de pedidos
const productoRoutes = require('./routes/productoRoutes') // rutas de productos
const { limitarAutenticacion } = require('./middlewares/rateLimitMiddleware')
const { rutaNoEncontrada, manejarErrores } = require('./middlewares/errorMiddleware')

// crea la instancia de express
const app = express()

// configura los middlewares
app.use(cors())
app.use(express.json({ limit: '100kb' })) // limita el tamano del cuerpo de las peticiones

// configura las rutas de autenticacion
// limita los intentos por ip para frenar ataques de fuerza bruta
app.use('/auth', limitarAutenticacion, authRoutes)

// configura las rutas de productos
app.use('/productos', productoRoutes)

// configura las rutas de pedidos
app.use('/pedidos', pedidoRoutes)

// permite acceder a las fotografias de los productos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// ruta para comprobar el funcionamiento de la api
app.get('/api', (req, res) => {
    res.status(200).json({
        mensaje: 'API de tienda online funcionando correctamente'
    })
})

// sirve los archivos del frontend
app.use(express.static(path.join(__dirname, '../frontend')))

// responde con json a las rutas inexistentes y a los errores no controlados
// deben ir al final, despues de todas las rutas
app.use(rutaNoEncontrada)
app.use(manejarErrores)

// configura el puerto del servidor
const PORT = process.env.PORT || 3000

// conecta la base de datos e inicia el servidor
async function iniciarServidor() {
    await conectarMongoDB()

    app.listen(PORT, () => {
        console.log(`Servidor ejecutándose en http://localhost:${PORT}`)
    })
}

iniciarServidor()