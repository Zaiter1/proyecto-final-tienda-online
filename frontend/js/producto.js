// logica de la pagina de detalle (pages/producto.html?id=...)
// usa agregarAlCarrito() de carrito.js y rutaImagen() de navegacion.js

const seccionDetalle = document.getElementById('detalle')
const mensajeDetalle = document.getElementById('mensaje')
const campoCantidad = document.getElementById('detalle-cantidad')
const botonAgregar = document.getElementById('detalle-agregar')

// producto que se esta mostrando
let productoActual = null

// muestra un mensaje de exito o error
function mostrarMensajeDetalle(texto, tipo) {
    mensajeDetalle.textContent = texto
    mensajeDetalle.className = `mensaje ${tipo}`
}

// pinta los datos del producto en la pagina
function mostrarProducto(producto) {
    document.title = `${producto.nombre} | Tienda Online`

    const imagen = document.getElementById('detalle-imagen')
    imagen.src = rutaImagen(producto)
    imagen.alt = producto.nombre

    document.getElementById('detalle-categoria').textContent = producto.categoria || 'Sin categoría'
    document.getElementById('detalle-nombre').textContent = producto.nombre
    document.getElementById('detalle-precio').textContent = formatearPrecio(producto.precio)
    document.getElementById('detalle-descripcion').textContent =
        producto.descripcion || 'Este producto no tiene descripción.'

    const agotado = producto.stock <= 0
    const stock = document.getElementById('detalle-stock')
    stock.textContent = agotado ? 'Agotado' : `Stock disponible: ${producto.stock}`
    stock.className = agotado ? 'stock agotado' : 'stock'

    campoCantidad.max = producto.stock
    campoCantidad.disabled = agotado
    botonAgregar.disabled = agotado
    botonAgregar.textContent = agotado ? 'Agotado' : 'Agregar al carrito'

    seccionDetalle.hidden = false
}

// consulta el producto indicado en la URL
async function cargarProducto() {
    const id = new URLSearchParams(window.location.search).get('id')

    if (!id) {
        mostrarMensajeDetalle('No se indicó qué producto mostrar', 'error')
        return
    }

    try {
        const response = await fetch(`/productos/${encodeURIComponent(id)}`)
        const datos = await response.json()

        if (!response.ok) {
            mostrarMensajeDetalle(datos.mensaje || 'No se pudo cargar el producto', 'error')
            return
        }

        productoActual = datos
        mostrarProducto(datos)
    } catch (error) {
        mostrarMensajeDetalle('No se pudo conectar con el servidor', 'error')
    }
}

botonAgregar.addEventListener('click', () => {
    if (!productoActual) return

    const cantidad = Math.floor(Number(campoCantidad.value))
    if (!Number.isInteger(cantidad) || cantidad < 1) {
        mostrarMensajeDetalle('La cantidad debe ser al menos 1', 'error')
        return
    }

    const resultado = agregarAlCarrito(productoActual, cantidad)
    mostrarMensajeDetalle(resultado.mensaje, resultado.ok ? 'exito' : 'error')
})

cargarProducto()
