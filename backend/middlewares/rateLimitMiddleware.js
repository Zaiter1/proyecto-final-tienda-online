// importa la libreria que limita la cantidad de peticiones por ip
const rateLimit = require('express-rate-limit')

// limita los intentos de login y registro para frenar ataques de fuerza bruta
// maximo 20 peticiones cada 15 minutos por direccion ip
const limitarAutenticacion = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            mensaje: 'Demasiados intentos. Intenta de nuevo en unos minutos'
        })
    }
})

module.exports = { limitarAutenticacion }
