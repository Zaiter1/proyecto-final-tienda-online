// importa express para gestionar las rutas
const express = require('express')

// importa los controladores y middlewares
const {
    crearPedido,
    obtenerMisPedidos,
    obtenerPedidos,
    actualizarEstadoPedido
} = require('../controllers/pedidoController')
const { verificarToken, verificarAdmin, verificarCliente } = require('../middlewares/authMiddleware')

const router = express.Router()

// crea un pedido con los productos del carrito (usuario autenticado)
router.post('/', verificarToken, verificarCliente, crearPedido)

// historial de compras del usuario autenticado
// va antes de /:id para que "mis-pedidos" no se tome como un id
router.get('/mis-pedidos', verificarToken, verificarCliente, obtenerMisPedidos)

// lista todos los pedidos (admin)
router.get('/', verificarToken, verificarAdmin, obtenerPedidos)

// cambia el estado de un pedido (admin)
router.put('/:id/estado', verificarToken, verificarAdmin, actualizarEstadoPedido)

// exporta el router para utilizarlo en app.js
module.exports = router
