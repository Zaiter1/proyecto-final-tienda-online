//Miguel Zaiter 2025-0928

//aca se importa mongoose para trabajar con mongoDb
const mongoose= require("mongoose")

//define la estructura que tendran los usuarios en la base de datos
const usuarioSchema= new mongoose.Schema({

    nombre: {
        type:String,
        required:true,
        trim:true  //elimina espacios al inicio y al final
    },

    email:{
        type:String,
        required:true,
        unique:true, //es para eviatr correos duplicados
        lowercase:true, //convierte el correo a minuscula
        trim:true
    },

    //la contraseña se guardar como un hash generado con bcrypt
    password:{
        type:String,
        required:true
    },

    //definimos el rol del usuario y sus permisos
    rol:{
        type:String,
        enum:['cliente','admin'],
        default:'cliente' //rol asignado por defecto 
    },

    //se almacena la fecha en el registro de usuario
    fechaRegistro:{
        type: Date,
        default:Date.now //asigna la fecha actual 
    }

})

//se crea y exporta el modelo para usarlo en otros archivos 
module.exports=mongoose.model('Usuario',usuarioSchema)