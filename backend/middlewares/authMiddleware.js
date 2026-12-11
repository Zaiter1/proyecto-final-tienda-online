//Miguel Zaiter 2025-0928

//importamos jsonwebtoken para verificar los tokens
const jwt = require('jsonwebtoken')

//importamos para verificar el token del usuario 
function verificarToken(req,res,next){

    //obtenemos el encabezado authorization d ela peticion
    const authorization = req.headers.authorization

    //verificamos que el encabezado exista y tenga el formato bearer
    if (!authorization || !authorization.startsWith('Bearer '))
    {
        return res.status(401).json({
            mensaje:'Token no proporcionado'
        })
    }

    //extraemos el token del encabezado 
    const token = authorization.split(' ')[1]

    try{

        //verificamos la validez del token utilizando la clave secreta
        const datos= jwt.verify(token,process.env.JWT_SECRET)

        //guardamos los datos del usuario en la peticion
        req.usuario=datos

        //permitimos que la peticion continue
        next()

    }catch(error){

        //controlamos los tokens invalidos o expirados
        return res.status(401).json({
            mensaje:'Token invalido o expirado'
        })
    }
}

//middleware para verificar si el usuario es administrador 
function verificarAdmin(req,res,next){

    //verificamos que el usuario este autenticado 
    if(!req.usuario)
    {
        return res.status(401).json({
            mensaje:'Usuario no autenticado'
        })
    }

    //verificamos que el usuario tenga el rol administrador 
    if(req.usuario.rol !== 'admin')
    {
        return res.status(403).json({
            mensaje:'Acceso denegado. Se necesita el rol de administrador'
        })
    }

    //permitimos que la peticion continue
    next()
}

// Middleware para verificar el rol del cliente
function verificarCliente(req, res, next) {

    // Verifica que el usuario esté autenticado
    if (!req.usuario) {
        return res.status(401).json({
            mensaje: 'Usuario no autenticado'
        })
    }

    // Restringe el acceso a usuarios con rol cliente
    if (req.usuario.rol !== 'cliente') {
        return res.status(403).json({
            mensaje: 'Acceso denegado. Se necesita el rol de cliente'
        })
    }

    next()
}

//exportamos los middlewares para usarlos en las rutas
module.exports = {verificarToken, verificarAdmin, verificarCliente}