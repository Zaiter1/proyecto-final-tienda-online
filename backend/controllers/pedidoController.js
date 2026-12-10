// importa los modelos necesarios
const Pedido = require('../models/Pedido')
const Producto = require('../models/Producto')
const { ESTADOS_PEDIDO } = require('../models/Pedido')

// comprueba que un valor sea un ObjectId valido de 24 caracteres hexadecimales
function esIdValido(id) {
    return typeof id === 'string' && /^[a-f\d]{24}$/i.test(id)
}

// redondea un importe a 2 decimales
function redondear(valor) {
    return Math.round(valor * 100) / 100
}

// devuelve el stock de los productos ya descontados si el pedido no se completa
async function devolverStock(descontados) {
    await Promise.all(descontados.map(({ producto, cantidad }) =>
        Producto.updateOne({ _id: producto }, { $inc: { stock: cantidad } })
    ))
}

// POST /pedidos - crea un pedido con los productos del carrito
async function crearPedido(req, res) {

    // productos a los que ya se les desconto stock, para poder revertirlo
    const descontados = []

    try {

        const { items } = req.body || {}

        // validamos que el carrito tenga productos
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                mensaje: 'El pedido debe tener al menos un producto'
            })
        }

        // validamos cada item y juntamos los productos repetidos
        const cantidades = new Map()

        for (const item of items) {
            const { producto, cantidad } = item || {}

            if (!esIdValido(producto)) {
                return res.status(400).json({
                    mensaje: 'El pedido contiene un producto invalido'
                })
            }

            if (!Number.isInteger(cantidad) || cantidad < 1) {
                return res.status(400).json({
                    mensaje: 'La cantidad de cada producto debe ser un entero mayor que 0'
                })
            }

            cantidades.set(producto, (cantidades.get(producto) || 0) + cantidad)
        }

        // comprobamos que todos los productos existan
        const ids = [...cantidades.keys()]
        const encontrados = await Producto.countDocuments({ _id: { $in: ids } })

        if (encontrados !== ids.length) {
            return res.status(404).json({
                mensaje: 'Uno o varios productos del pedido no existen'
            })
        }

        // descontamos el stock de forma atomica: solo se actualiza si hay stock suficiente
        // esto evita que dos compras simultaneas dejen el stock en negativo
        const itemsPedido = []

        for (const [id, cantidad] of cantidades) {
            const producto = await Producto.findOneAndUpdate(
                { _id: id, stock: { $gte: cantidad } },
                { $inc: { stock: -cantidad } },
                { returnDocument: 'after' }
            )

            if (!producto) {
                // no hay stock suficiente: revertimos lo ya descontado
                await devolverStock(descontados)
                const sinStock = await Producto.findById(id).select('nombre stock')

                return res.status(409).json({
                    mensaje: `Stock insuficiente para ${sinStock ? sinStock.nombre : 'un producto'}`
                        + (sinStock ? `. Disponible: ${sinStock.stock}` : '')
                })
            }

            descontados.push({ producto: producto._id, cantidad })

            // el precio se toma siempre de la base de datos, nunca del cliente
            itemsPedido.push({
                producto: producto._id,
                nombre: producto.nombre,
                precio: producto.precio,
                cantidad
            })
        }

        // calculamos el total con los precios de la base de datos
        const total = redondear(
            itemsPedido.reduce((suma, item) => suma + item.precio * item.cantidad, 0)
        )

        // creamos el pedido a nombre del usuario autenticado
        const pedido = await Pedido.create({
            usuario: req.usuario.id,
            items: itemsPedido,
            total
        })

        return res.status(201).json({
            mensaje: 'Pedido realizado correctamente',
            pedido
        })

    } catch (error) {

        // si algo falla despues de descontar stock, lo devolvemos
        try {
            await devolverStock(descontados)
        } catch (errorRevertir) {
            console.error('Error al devolver el stock:', errorRevertir.message)
        }

        console.error(error.message)

        return res.status(500).json({
            mensaje: 'Error al realizar el pedido'
        })
    }
}

// GET /pedidos/mis-pedidos - historial de compras del usuario autenticado
async function obtenerMisPedidos(req, res) {

    try {

        const pedidos = await Pedido.find({ usuario: req.usuario.id })
            .sort({ fecha: -1 })

        return res.status(200).json(pedidos)

    } catch (error) {

        console.error(error.message)

        return res.status(500).json({
            mensaje: 'Error al obtener el historial de pedidos'
        })
    }
}

// GET /pedidos - lista todos los pedidos (admin)
async function obtenerPedidos(req, res) {

    try {

        // permite filtrar por estado: /pedidos?estado=pendiente
        const filtro = {}
        const { estado } = req.query

        if (estado !== undefined) {
            if (!ESTADOS_PEDIDO.includes(estado)) {
                return res.status(400).json({
                    mensaje: `Estado invalido. Estados permitidos: ${ESTADOS_PEDIDO.join(', ')}`
                })
            }
            filtro.estado = estado
        }

        // incluimos el nombre y el correo del cliente, nunca la contraseña
        const pedidos = await Pedido.find(filtro)
            .populate('usuario', 'nombre email')
            .sort({ fecha: -1 })

        return res.status(200).json(pedidos)

    } catch (error) {

        console.error(error.message)

        return res.status(500).json({
            mensaje: 'Error al obtener los pedidos'
        })
    }
}

// PUT /pedidos/:id/estado - cambia el estado de un pedido (admin)
async function actualizarEstadoPedido(req, res) {

    try {

        const { id } = req.params
        const { estado } = req.body || {}

        if (!esIdValido(id)) {
            return res.status(400).json({
                mensaje: 'El identificador del pedido es invalido'
            })
        }

        if (!ESTADOS_PEDIDO.includes(estado)) {
            return res.status(400).json({
                mensaje: `Estado invalido. Estados permitidos: ${ESTADOS_PEDIDO.join(', ')}`
            })
        }

        const pedido = await Pedido.findById(id)

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            })
        }

        // el estado solo puede avanzar: pendiente -> enviado -> entregado
        if (ESTADOS_PEDIDO.indexOf(estado) <= ESTADOS_PEDIDO.indexOf(pedido.estado)) {
            return res.status(400).json({
                mensaje: `No se puede cambiar el estado de ${pedido.estado} a ${estado}`
            })
        }

        pedido.estado = estado
        await pedido.save()
        await pedido.populate('usuario', 'nombre email')

        return res.status(200).json({
            mensaje: 'Estado del pedido actualizado',
            pedido
        })

    } catch (error) {

        console.error(error.message)

        return res.status(500).json({
            mensaje: 'Error al actualizar el estado del pedido'
        })
    }
}

// exporta las funciones para usarlas en las rutas
module.exports = {
    crearPedido,
    obtenerMisPedidos,
    obtenerPedidos,
    actualizarEstadoPedido
}
