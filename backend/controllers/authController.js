//Miguel Zaiter 2025-0928

//importamos las dependencias y el modelo de usuario 
const bcrypt= require('bcryptjs')
const jwt= require('jsonwebtoken')
const Usuario = require ('../models/Usuario')
const { esTextoValido } = require('../utils/validators')

//funcion para registrar un usuario nuevo
async function registrarUsuario(req,res){

    try {

        //obtemos los datos enviados por el usuario 
        const {nombre,email,password}=req.body || {}

        //validamos que los campos sean obligatorios y de tipo string
        if(typeof nombre!== 'string'|| typeof email !== 'string'||
            typeof password!== 'string'|| !nombre.trim() || !email.trim()||
            !password.trim()
        )

        {
            return res.status (400).json ({
                mensaje: 'Todos los campos son obligatorios'
            })
        }

        //validamos que el nombre no supere el largo maximo permitido
        if(!esTextoValido(nombre,60))
        {
            return res.status(400).json({
                mensaje: 'El nombre no puede superar los 60 caracteres'
            })
        }

        //normalizamos el correo electronico
        const emailNormalizado = email.trim ().toLowerCase()

        //validacion del formato de correo
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado))
        {
            return res.status(400).json({
                mensaje: 'El correo electronico es invalido'
            })
        }

        if((password.length < 6))
        {
            return res.status(400).json({
                mensaje: 'La constraseña debe tener al menos 6 caracteres '
            })
        }

        //validamos que la contraseña no supere el limite admitido por bcrypt
        if(Buffer.byteLength(password,'utf8') > 72)
        {
            return res.status(400).json({
                mensaje:'La contraseña es demasiado larga'
            })
        }

        //verificamos si el correo ya esta registrado 
        const usuarioExistente= await Usuario.findOne({
            email:emailNormalizado
        })

        if(usuarioExistente)
        {
            return res.status(409).json({
                mensaje: 'El correo ya esta registrado'
            })
        }

        //generamos un hash de la contraseña antes de guardarla 
        const passwordHash = await bcrypt.hash(password,10)

        //creamos el usuario con el rol cliente por seguridd
        const nuevoUsuario = await Usuario.create({
            nombre,
            email:emailNormalizado,
            password: passwordHash,
            rol:'cliente'
        })

        //devolvemos los datos del usuario sin incluir la contraseña
        return res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            usuario: {
                id: nuevoUsuario._id,
                nombre: nuevoUsuario.nombre,
                email: nuevoUsuario.email,
                rol: nuevoUsuario.rol
            }
        })
    
    }catch(error){

        //controlamos los correos duplicados detectados por mongoDb
        if(error.code=== 11000){

            return res.status(409).json({
                mensaje:'El correo ya esta registrado'
            })
        }

        //constrolamos los errores del servidor 
        console.error (error.message)

        return res.status(500).json({
            mensaje:'Error al registrar el usuario'
        })
    }
}

//funcion para iniciar sesion
async function loginUsuario(req,res){

    try{

        //obtenemos las credenciales enviadas por el usuario
        const {email,password}=req.body || {}

        //validamos que los campos sean obligatorios y de tipo string
        if(typeof email !== 'string' ||
           typeof password !== 'string' ||
           !email.trim() || !password.trim())
        {
            return res.status(400).json({
                mensaje:'Todos los campos son obligatorios'
            })
        }

        //evitamos contraseñas que superen el limite admitido por bcrypt
        if(Buffer.byteLength(password,'utf8') > 72)
        {
            return res.status(401).json({
                mensaje:'Credenciales invalidas'
            })
        }

        //normalizamos el correo electronico
        const emailNormalizado = email.trim().toLowerCase()

        //buscamos al usuario en la base de datos mediante su correo
        const usuario = await Usuario.findOne({
            email:emailNormalizado
        })

        //verificamos si el usuario existe
        if(!usuario)
        {
            return res.status(401).json({
                mensaje:'Credenciales invalidas'
            })
        }

        //comparamos la contraseña recibida con el hash almacenado
        const passwordValido = await bcrypt.compare(
            password,usuario.password
        )

        //verificamos si la contraseña es correcta
        if(!passwordValido)
        {
            return res.status(401).json({
                mensaje:'Credenciales invalidas'
            })
        }

        //generamos un token JWT con el id y el rol del usuario
        const token = jwt.sign(
            {
                id:usuario._id,
                rol:usuario.rol
            },
            process.env.JWT_SECRET,
            {expiresIn:'1h'}
        )

        //devolvemos el token y los datos del usuario sin la contraseña
        return res.status(200).json({
            mensaje:'Inicio de sesion exitoso',
            token,
            usuario:{
                id:usuario._id,
                nombre:usuario.nombre,
                email:usuario.email,
                rol:usuario.rol
            }
        })

    }catch(error){

        //controlamos los errores del servidor
        console.error(error.message)

        return res.status(500).json({
            mensaje:'Error al iniciar sesion'
        })
    }
}

//exportamos la fucnion para usarla en las rutas 
module.exports = {registrarUsuario,loginUsuario}
