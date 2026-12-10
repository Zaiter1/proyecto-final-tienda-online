
function esIdValido(id) {
    return typeof id === 'string' && /^[a-f\d]{24}$/i.test(id)
}


function esEmailValido(email) {
    return typeof email === 'string'
        && email.length <= 254
        && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}


function esTextoValido(texto, max = 100) {
    return typeof texto === 'string'
        && texto.trim().length > 0
        && texto.trim().length <= max
}


function esPrecioValido(precio) {
    return typeof precio === 'number' && Number.isFinite(precio) && precio > 0
}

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
