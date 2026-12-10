// responde a las rutas que no existen
function rutaNoEncontrada(req, res) {
    return res.status(404).json({
        mensaje: 'Ruta no encontrada'
    })
}

// captura los errores no controlados y siempre responde en formato json
// express exige los 4 parametros para reconocerlo como manejador de errores
function manejarErrores(error, req, res, next) {

    // json mal formado en el cuerpo de la peticion
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            mensaje: 'El cuerpo de la peticion no es un JSON valido'
        })
    }

    // cuerpo de la peticion demasiado grande
    if (error.type === 'entity.too.large') {
        return res.status(413).json({
            mensaje: 'El cuerpo de la peticion es demasiado grande'
        })
    }

    // errores de validacion de mongoose
    if (error.name === 'ValidationError') {
        return res.status(400).json({
            mensaje: Object.values(error.errors).map((e) => e.message).join('. ')
        })
    }

    // id con formato invalido en una consulta de mongoose
    if (error.name === 'CastError') {
        return res.status(400).json({
            mensaje: 'Identificador invalido'
        })
    }

    console.error(error.message)

    return res.status(500).json({
        mensaje: 'Error interno del servidor'
    })
}

module.exports = { rutaNoEncontrada, manejarErrores }
