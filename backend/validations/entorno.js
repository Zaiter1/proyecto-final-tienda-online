// validacion de las variables de entorno que la aplicacion necesita para funcionar
const VARIABLES_REQUERIDAS = ['MONGODB_URI', 'JWT_SECRET']

// comprueba al arrancar que no falte ninguna variable obligatoria
function validarEntorno() {
    const faltantes = VARIABLES_REQUERIDAS.filter(
        (nombre) => !process.env[nombre] || !process.env[nombre].trim()
    )

    if (faltantes.length > 0) {
        console.error(`Faltan variables de entorno: ${faltantes.join(', ')}`)
        console.error('Copia backend/.env.example a backend/.env y completa los valores')
        process.exit(1)
    }
}

module.exports = validarEntorno
