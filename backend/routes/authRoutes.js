//Miguel Zaiter 2025-0928

//importamos express para gestionar las rutas
const express=require('express')

//importamos las funciones del controlador de autenticacion
const {registrarUsuario,loginUsuario}= require('../controllers/authController')

//creamos una instacia del router de express
const router= express.Router()

//ruta para registrar un nuevo usuario
router.post('/registro',registrarUsuario)

//ruta para iniciar sesion
router.post('/login',loginUsuario)

//exportamos el router para utilizarlo en app.js
module.exports= router