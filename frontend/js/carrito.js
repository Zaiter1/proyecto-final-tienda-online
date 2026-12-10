// logica del carrito de compras
// el carrito se guarda en localStorage con la clave "carrito" (docs/API.md)
// estructura: [{ producto, nombre, precio, imagen, stock, cantidad }]
//
// este archivo se puede incluir en cualquier pagina (por ejemplo el catalogo)
// para usar agregarAlCarrito(producto) desde el boton "Agregar al carrito"

const CLAVE_CARRITO = 'carrito'

// ---------- utilidades compartidas ----------

// formatea un importe como moneda
function formatearPrecio(valor) {
    return '$' + Number(valor).toLocaleString('es', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })
}

// lee los datos del usuario guardados dentro del token (id, rol, exp)
function obtenerDatosToken() {
    const token = localStorage.getItem('token')
    if (!token) return null

    try {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
        const datos = JSON.parse(atob(base64))

        // si el token ya expiro lo eliminamos
        if (datos.exp && datos.exp * 1000 < Date.now()) {
            localStorage.removeItem('token')
            return null
        }

        return datos
    } catch (error) {
        localStorage.removeItem('token')
        return null
    }
}

// elimina la sesion y redirige al login
function redirigirALogin() {
    localStorage.removeItem('token')
    window.location.href = '/pages/login.html'
}

// ---------- operaciones del carrito ----------

// devuelve el carrito guardado o un arreglo vacio
function obtenerCarrito() {
    try {
        const carrito = JSON.parse(localStorage.getItem(CLAVE_CARRITO))
        return Array.isArray(carrito) ? carrito : []
    } catch (error) {
        return []
    }
}

// guarda el carrito y actualiza el contador de la pagina
function guardarCarrito(carrito) {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito))
    actualizarContadorCarrito()
}

// agrega un producto al carrito o suma la cantidad si ya estaba
// producto: objeto devuelto por la API ({ _id, nombre, precio, imagen, stock })
// devuelve { ok, mensaje }
function agregarAlCarrito(producto, cantidad = 1) {
    if (!producto || !producto._id) {
        return { ok: false, mensaje: 'Producto invalido' }
    }

    if (producto.stock !== undefined && producto.stock <= 0) {
        return { ok: false, mensaje: 'Producto agotado' }
    }

    const carrito = obtenerCarrito()
    const existente = carrito.find((item) => item.producto === producto._id)
    const cantidadActual = existente ? existente.cantidad : 0
    let nuevaCantidad = cantidadActual + cantidad

    // no permitimos superar el stock disponible
    let mensaje = 'Producto agregado al carrito'
    if (producto.stock !== undefined && nuevaCantidad > producto.stock) {
        nuevaCantidad = producto.stock
        mensaje = `Solo hay ${producto.stock} unidades disponibles`
    }

    if (nuevaCantidad === cantidadActual) {
        return { ok: false, mensaje }
    }

    if (existente) {
        existente.cantidad = nuevaCantidad
        existente.precio = producto.precio
        existente.stock = producto.stock
    } else {
        carrito.push({
            producto: producto._id,
            nombre: producto.nombre,
            precio: producto.precio,
            imagen: producto.imagen || '',
            stock: producto.stock,
            cantidad: nuevaCantidad
        })
    }

    guardarCarrito(carrito)
    return { ok: true, mensaje }
}

// cambia la cantidad de un producto del carrito
function actualizarCantidad(idProducto, cantidad) {
    const carrito = obtenerCarrito()
    const item = carrito.find((i) => i.producto === idProducto)
    if (!item) return

    let nuevaCantidad = Math.max(1, Math.floor(cantidad) || 1)
    if (item.stock !== undefined && nuevaCantidad > item.stock) {
        nuevaCantidad = item.stock
    }

    item.cantidad = nuevaCantidad
    guardarCarrito(carrito)
}

// quita un producto del carrito
function eliminarDelCarrito(idProducto) {
    guardarCarrito(obtenerCarrito().filter((item) => item.producto !== idProducto))
}

// vacia el carrito
function vaciarCarrito() {
    guardarCarrito([])
}

// total de unidades en el carrito
function contarUnidades() {
    return obtenerCarrito().reduce((suma, item) => suma + item.cantidad, 0)
}

// total estimado del carrito (el total real lo calcula el backend)
function calcularTotal() {
    return obtenerCarrito().reduce((suma, item) => suma + item.precio * item.cantidad, 0)
}

// actualiza cualquier elemento con el atributo data-contador-carrito
function actualizarContadorCarrito() {
    const unidades = contarUnidades()
    document.querySelectorAll('[data-contador-carrito]').forEach((elemento) => {
        elemento.textContent = unidades
    })
}

// ---------- pagina del carrito (pages/carrito.html) ----------

const listaCarrito = document.getElementById('carrito-lista')

// muestra un mensaje de exito o error en la pagina
function mostrarMensajeCarrito(texto, tipo) {
    const mensaje = document.getElementById('mensaje')
    if (!mensaje) return
    mensaje.textContent = texto
    mensaje.className = `mensaje ${tipo}`
}

// actualiza precio, nombre y stock con los datos actuales del servidor
async function refrescarCarrito() {
    const carrito = obtenerCarrito()

    await Promise.all(carrito.map(async (item) => {
        try {
            const response = await fetch(`/productos/${item.producto}`)
            if (!response.ok) return

            const producto = await response.json()
            item.nombre = producto.nombre
            item.precio = producto.precio
            item.imagen = producto.imagen || ''
            item.stock = producto.stock

            if (item.cantidad > producto.stock) {
                item.cantidad = producto.stock
            }
        } catch (error) {
            // si no se puede consultar el producto se mantienen los datos guardados
        }
    }))

    // los productos agotados se quitan del carrito
    guardarCarrito(carrito.filter((item) => item.cantidad > 0))
}

// crea la fila de un producto del carrito
function crearFilaCarrito(item) {
    const fila = document.createElement('article')
    fila.className = 'carrito-item'

    const imagen = document.createElement('img')
    imagen.className = 'carrito-imagen'
    imagen.alt = item.nombre
    if (item.imagen) imagen.src = item.imagen

    const info = document.createElement('div')
    info.className = 'carrito-info'

    const nombre = document.createElement('h3')
    nombre.textContent = item.nombre

    const precio = document.createElement('p')
    precio.className = 'texto-secundario'
    precio.textContent = `${formatearPrecio(item.precio)} c/u`

    info.append(nombre, precio)

    const cantidad = document.createElement('input')
    cantidad.type = 'number'
    cantidad.min = 1
    if (item.stock !== undefined) cantidad.max = item.stock
    cantidad.value = item.cantidad
    cantidad.className = 'carrito-cantidad'
    cantidad.setAttribute('aria-label', `Cantidad de ${item.nombre}`)
    cantidad.addEventListener('change', () => {
        actualizarCantidad(item.producto, Number(cantidad.value))
        renderizarCarrito()
    })

    const subtotal = document.createElement('p')
    subtotal.className = 'carrito-subtotal'
    subtotal.textContent = formatearPrecio(item.precio * item.cantidad)

    const eliminar = document.createElement('button')
    eliminar.type = 'button'
    eliminar.className = 'boton-texto'
    eliminar.textContent = 'Eliminar'
    eliminar.addEventListener('click', () => {
        eliminarDelCarrito(item.producto)
        renderizarCarrito()
    })

    fila.append(imagen, info, cantidad, subtotal, eliminar)
    return fila
}

// dibuja el contenido del carrito
function renderizarCarrito() {
    const carrito = obtenerCarrito()
    const resumen = document.getElementById('carrito-resumen')
    const vacio = document.getElementById('carrito-vacio')

    listaCarrito.replaceChildren(...carrito.map(crearFilaCarrito))

    vacio.hidden = carrito.length > 0
    resumen.hidden = carrito.length === 0

    document.getElementById('carrito-total').textContent = formatearPrecio(calcularTotal())
}

// envia el carrito al backend para crear el pedido
async function confirmarPedido() {
    const carrito = obtenerCarrito()
    if (carrito.length === 0) return

    // el usuario debe haber iniciado sesion para comprar
    if (!obtenerDatosToken()) {
        redirigirALogin()
        return
    }

    const boton = document.getElementById('confirmar-pedido')
    boton.disabled = true
    boton.textContent = 'Procesando...'

    try {
        // solo se envian ids y cantidades: el backend usa sus propios precios
        const response = await fetch('/pedidos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                items: carrito.map((item) => ({
                    producto: item.producto,
                    cantidad: item.cantidad
                }))
            })
        })

        const data = await response.json()

        if (response.status === 401) {
            redirigirALogin()
            return
        }

        if (!response.ok) {
            mostrarMensajeCarrito(data.mensaje, 'error')
            // el stock pudo cambiar: actualizamos el carrito con los datos reales
            await refrescarCarrito()
            renderizarCarrito()
            return
        }

        vaciarCarrito()
        renderizarCarrito()
        mostrarMensajeCarrito(
            `${data.mensaje}. Total: ${formatearPrecio(data.pedido.total)}`,
            'exito'
        )

        setTimeout(() => {
            window.location.href = 'mis-pedidos.html'
        }, 1500)
    } catch (error) {
        console.error(error)
        mostrarMensajeCarrito('No se pudo conectar con el servidor', 'error')
    } finally {
        boton.disabled = false
        boton.textContent = 'Confirmar pedido'
    }
}

// inicializa la pagina del carrito
async function iniciarPaginaCarrito() {
    renderizarCarrito()
    await refrescarCarrito()
    renderizarCarrito()

    document.getElementById('confirmar-pedido')
        .addEventListener('click', confirmarPedido)

    document.getElementById('vaciar-carrito').addEventListener('click', () => {
        vaciarCarrito()
        renderizarCarrito()
    })
}

// ---------- inicio ----------

actualizarContadorCarrito()

if (listaCarrito) {
    iniciarPaginaCarrito()
}
