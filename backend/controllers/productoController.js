// controlador de productos: listado, detalle y CRUD con fotografia

const fs = require('fs/promises')
const path = require('path')
const Producto = require('../models/Producto')
const { CARPETA_UPLOADS } = require('../middlewares/uploadMiddleware')

// comprueba que un valor sea un ObjectId valido de 24 caracteres hexadecimales
function esIdValido(id) {
    return typeof id === 'string' && /^[a-f\d]{24}$/i.test(id)
}

// escapa los caracteres especiales para usar el texto de busqueda dentro de una regex
function escaparRegex(texto) {
    return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// borra del disco una foto subida desde el panel (producto-*.ext)
// las fotos del seed y las imagenes con URL externa no se tocan
async function borrarImagen(ruta) {
    if (typeof ruta !== 'string' || !ruta.startsWith('/uploads/')) return

    const nombre = path.basename(ruta)
    if (!nombre.startsWith('producto-')) return

    try {
        await fs.unlink(path.join(CARPETA_UPLOADS, nombre))
    } catch (error) {
        // si el archivo ya no existe no hay nada que hacer
    }
}

// responde con 400 si Mongoose rechaza los datos; devuelve true si respondio
function responderErrorValidacion(error, res) {
    if (error.name === 'ValidationError') {
        const mensaje = Object.values(error.errors).map((e) => e.message).join('. ')
        res.status(400).json({ mensaje })
        return true
    }
    if (error.name === 'CastError') {
        res.status(400).json({ mensaje: 'Algun campo tiene un valor invalido' })
        return true
    }
    return false
}

// convierte los campos numericos que llegan como texto en multipart/form-data
// los campos que no vienen se dejan sin definir
function leerNumero(valor) {
    if (valor === undefined || valor === '') return undefined
    return Number(valor)
}

// valida los campos recibidos y devuelve un mensaje claro, o null si estan bien
// en una actualizacion (parcial) solo se revisan los campos enviados
function validarCampos(body, parcial) {
    const { nombre, precio, stock } = body

    if ((!parcial || nombre !== undefined) && (typeof nombre !== 'string' || !nombre.trim())) {
        return 'El nombre del producto es obligatorio'
    }

    if (!parcial || precio !== undefined) {
        const valor = leerNumero(precio)
        if (valor === undefined || Number.isNaN(valor)) return 'El precio debe ser un numero'
    }

    if (!parcial || stock !== undefined) {
        const valor = leerNumero(stock)
        if (valor === undefined || Number.isNaN(valor)) return 'El stock debe ser un numero entero'
    }

    return null
}

// GET /productos?buscar=texto&categoria=nombre - listado publico
async function listarProductos(req, res) {
    try {
        const filtro = {}

        const buscar = typeof req.query.buscar === 'string' ? req.query.buscar.trim() : ''
        if (buscar) {
            filtro.nombre = { $regex: escaparRegex(buscar), $options: 'i' }
        }

        const categoria = typeof req.query.categoria === 'string' ? req.query.categoria.trim() : ''
        if (categoria) {
            // coincidencia exacta sin distinguir mayusculas
            filtro.categoria = { $regex: `^${escaparRegex(categoria)}$`, $options: 'i' }
        }

        const productos = await Producto.find(filtro).sort({ fechaCreacion: -1 })
        res.status(200).json(productos)
    } catch (error) {
        console.error('Error al listar productos:', error)
        res.status(500).json({ mensaje: 'Error al obtener los productos' })
    }
}

// GET /productos/categorias - categorias distintas para el filtro
async function listarCategorias(req, res) {
    try {
        const categorias = await Producto.distinct('categoria', { categoria: { $ne: '' } })
        categorias.sort((a, b) => a.localeCompare(b, 'es'))
        res.status(200).json(categorias)
    } catch (error) {
        console.error('Error al listar categorias:', error)
        res.status(500).json({ mensaje: 'Error al obtener las categorias' })
    }
}

// GET /productos/:id - detalle publico
async function obtenerProducto(req, res) {
    try {
        if (!esIdValido(req.params.id)) {
            return res.status(400).json({ mensaje: 'Id de producto invalido' })
        }

        const producto = await Producto.findById(req.params.id)
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.status(200).json(producto)
    } catch (error) {
        console.error('Error al obtener el producto:', error)
        res.status(500).json({ mensaje: 'Error al obtener el producto' })
    }
}

// POST /productos - crea un producto con foto (admin, multipart/form-data)
async function crearProducto(req, res) {
    try {
        const { nombre, descripcion, categoria } = req.body || {}

        // la foto es obligatoria para crear un producto
        if (!req.file) {
            return res.status(400).json({ mensaje: 'La imagen del producto es obligatoria' })
        }

        const errorCampos = validarCampos(req.body || {}, false)
        if (errorCampos) {
            await borrarImagen(`/uploads/${req.file.filename}`)
            return res.status(400).json({ mensaje: errorCampos })
        }

        const producto = await Producto.create({
            nombre,
            descripcion,
            categoria,
            precio: leerNumero(req.body.precio),
            stock: leerNumero(req.body.stock),
            imagen: `/uploads/${req.file.filename}`
        })

        res.status(201).json(producto)
    } catch (error) {
        // si el producto no se pudo guardar se elimina la foto recien subida
        if (req.file) await borrarImagen(`/uploads/${req.file.filename}`)

        if (responderErrorValidacion(error, res)) return

        console.error('Error al crear el producto:', error)
        res.status(500).json({ mensaje: 'Error al crear el producto' })
    }
}

// PUT /productos/:id - actualiza un producto (admin, multipart/form-data)
// solo se modifican los campos enviados; la foto es opcional
async function actualizarProducto(req, res) {
    const nuevaImagen = req.file ? `/uploads/${req.file.filename}` : null

    try {
        if (!esIdValido(req.params.id)) {
            if (nuevaImagen) await borrarImagen(nuevaImagen)
            return res.status(400).json({ mensaje: 'Id de producto invalido' })
        }

        const producto = await Producto.findById(req.params.id)
        if (!producto) {
            if (nuevaImagen) await borrarImagen(nuevaImagen)
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        const body = req.body || {}
        const imagenAnterior = producto.imagen

        const errorCampos = validarCampos(body, true)
        if (errorCampos) {
            if (nuevaImagen) await borrarImagen(nuevaImagen)
            return res.status(400).json({ mensaje: errorCampos })
        }

        if (body.nombre !== undefined) producto.nombre = body.nombre
        if (body.descripcion !== undefined) producto.descripcion = body.descripcion
        if (body.categoria !== undefined) producto.categoria = body.categoria
        if (body.precio !== undefined) producto.precio = leerNumero(body.precio)
        if (body.stock !== undefined) producto.stock = leerNumero(body.stock)
        if (nuevaImagen) producto.imagen = nuevaImagen

        await producto.save()

        // la foto anterior se borra solo cuando la nueva ya quedo guardada
        if (nuevaImagen) await borrarImagen(imagenAnterior)

        res.status(200).json(producto)
    } catch (error) {
        if (nuevaImagen) await borrarImagen(nuevaImagen)

        if (responderErrorValidacion(error, res)) return

        console.error('Error al actualizar el producto:', error)
        res.status(500).json({ mensaje: 'Error al actualizar el producto' })
    }
}

// DELETE /productos/:id - elimina un producto y su foto (admin)
async function eliminarProducto(req, res) {
    try {
        if (!esIdValido(req.params.id)) {
            return res.status(400).json({ mensaje: 'Id de producto invalido' })
        }

        const producto = await Producto.findByIdAndDelete(req.params.id)
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        await borrarImagen(producto.imagen)

        res.status(200).json({ mensaje: 'Producto eliminado correctamente' })
    } catch (error) {
        console.error('Error al eliminar el producto:', error)
        res.status(500).json({ mensaje: 'Error al eliminar el producto' })
    }
}

module.exports = {
    listarProductos,
    listarCategorias,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
}
