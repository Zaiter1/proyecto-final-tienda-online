// funciones de validacion reutilizables por controladores y middlewares

// comprueba que un valor sea un ObjectId valido de 24 caracteres hexadecimales
function esIdValido(id) {
    return typeof id === 'string' && /^[a-f\d]{24}$/i.test(id)
}

// comprueba el formato de un correo electronico
function esEmailValido(email) {
    return typeof email === 'string'
        && email.length <= 254
        && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

// comprueba que un texto no este vacio y no supere un largo maximo
function esTextoValido(texto, max = 100) {
    return typeof texto === 'string'
        && texto.trim().length > 0
        && texto.trim().length <= max
}

// comprueba que un valor sea un numero finito mayor que 0
function esPrecioValido(precio) {
    return typeof precio === 'number' && Number.isFinite(precio) && precio > 0
}

// comprueba que un valor sea un entero mayor o igual que 0
function esStockValido(stock) {
    return Number.isInteger(stock) && stock >= 0
}

module.exports = {
    esIdValido,
    esEmailValido,
    esTextoValido,
    esPrecioValido,
    esStockValido
}
