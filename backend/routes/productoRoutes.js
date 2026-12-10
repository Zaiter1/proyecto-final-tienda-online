// importa express para gestionar las rutas
const express = require('express')

// importa los controladores y middlewares
const {
    listarProductos,
    listarCategorias,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} = require('../controllers/productoController')
const { verificarToken, verificarAdmin } = require('../middlewares/authMiddleware')
const { subirImagen } = require('../middlewares/uploadMiddleware')

const router = express.Router()

// listado publico con los parametros buscar y categoria
router.get('/', listarProductos)

// categorias para el filtro (va antes de /:id para que no se tome como un id)
router.get('/categorias', listarCategorias)

// detalle publico
router.get('/:id', obtenerProducto)

// las rutas de administracion verifican el token y el rol antes de recibir la foto
router.post('/', verificarToken, verificarAdmin, subirImagen, crearProducto)
router.put('/:id', verificarToken, verificarAdmin, subirImagen, actualizarProducto)
router.delete('/:id', verificarToken, verificarAdmin, eliminarProducto)

// exporta el router para utilizarlo en app.js
module.exports = router
