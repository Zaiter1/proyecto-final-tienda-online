// validaciones de autenticacion: registro e inicio de sesion
const { esEmailValido, esTextoValido, rechazar } = require('./comun')

const MAX_NOMBRE = 60
const MIN_PASSWORD = 6
const MAX_BYTES_PASSWORD = 72 // limite admitido por bcrypt

// POST /auth/registro
function validarRegistro(req, res, next) {
    const { nombre, email, password } = req.body || {}

    if (typeof nombre !== 'string' || typeof email !== 'string' || typeof password !== 'string'
        || !nombre.trim() || !email.trim() || !password.trim()) {
        return rechazar(res, 'Todos los campos son obligatorios')
    }

    if (!esTextoValido(nombre, MAX_NOMBRE)) {
        return rechazar(res, `El nombre no puede superar los ${MAX_NOMBRE} caracteres`)
    }

    if (!esEmailValido(email)) {
        return rechazar(res, 'El correo electronico es invalido')
    }

    if (password.length < MIN_PASSWORD) {
        return rechazar(res, `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres`)
    }

    if (Buffer.byteLength(password, 'utf8') > MAX_BYTES_PASSWORD) {
        return rechazar(res, 'La contraseña es demasiado larga')
    }

    next()
}

// POST /auth/login
// solo comprueba que lleguen los campos; las credenciales las valida el controlador
function validarLogin(req, res, next) {
    const { email, password } = req.body || {}

    if (typeof email !== 'string' || typeof password !== 'string'
        || !email.trim() || !password.trim()) {
        return rechazar(res, 'Todos los campos son obligatorios')
    }

    next()
}

module.exports = { validarRegistro, validarLogin }
