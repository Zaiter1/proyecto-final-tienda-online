// configura multer para subir las fotografias de los productos

const multer = require('multer')
const path = require('path')
const crypto = require('crypto')

// carpeta donde se guardan las fotografias (se sirve con express.static en app.js)
const CARPETA_UPLOADS = path.join(__dirname, '../uploads')

// formatos de imagen permitidos
const EXTENSIONES = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif'
}

// guarda el archivo en uploads/ con un nombre unico: producto-<fecha>-<aleatorio>.<ext>
// el prefijo "producto-" permite distinguir las fotos subidas desde el panel
// de las fotos de prueba del seed (estas ultimas nunca se borran)
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, CARPETA_UPLOADS),
    filename: (req, file, cb) => {
        const sufijo = crypto.randomBytes(4).toString('hex')
        cb(null, `producto-${Date.now()}-${sufijo}${EXTENSIONES[file.mimetype]}`)
    }
})

// solo se aceptan imagenes
function filtroImagenes(req, file, cb) {
    if (!EXTENSIONES[file.mimetype]) {
        const error = new Error('Solo se permiten imagenes JPG, PNG, WEBP o GIF')
        error.codigo = 'FORMATO_INVALIDO'
        return cb(error)
    }
    cb(null, true)
}

const upload = multer({
    storage,
    fileFilter: filtroImagenes,
    limits: { fileSize: 5 * 1024 * 1024 } // 5 MB
}).single('imagen') // campo "imagen" segun docs/API.md

// middleware que sube la foto y responde 400 con { mensaje } si falla
function subirImagen(req, res, next) {
    upload(req, res, (error) => {
        if (!error) return next()

        let mensaje = error.message

        if (error.code === 'LIMIT_FILE_SIZE') {
            mensaje = 'La imagen no puede pesar mas de 5 MB'
        } else if (error.code === 'LIMIT_UNEXPECTED_FILE') {
            mensaje = 'El archivo debe enviarse en el campo "imagen"'
        }

        return res.status(400).json({ mensaje })
    })
}

module.exports = { subirImagen, CARPETA_UPLOADS }
