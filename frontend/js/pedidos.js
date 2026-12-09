// historial de compras del usuario (pages/mis-pedidos.html)
// usa formatearPrecio, obtenerDatosToken y redirigirALogin de carrito.js

const listaPedidos = document.getElementById('pedidos-lista')

// formatea una fecha en español
function formatearFecha(fecha) {
    return new Date(fecha).toLocaleString('es', {
        dateStyle: 'medium',
        timeStyle: 'short'
    })
}

// muestra un mensaje de error en la pagina
function mostrarMensajePedidos(texto, tipo) {
    const mensaje = document.getElementById('mensaje')
    mensaje.textContent = texto
    mensaje.className = `mensaje ${tipo}`
}

// crea la tarjeta de un pedido con su detalle
function crearTarjetaPedido(pedido) {
    const tarjeta = document.createElement('article')
    tarjeta.className = 'pedido'

    // cabecera: fecha, numero, estado y total
    const cabecera = document.createElement('header')
    cabecera.className = 'pedido-cabecera'

    const datos = document.createElement('div')

    const fecha = document.createElement('h3')
    fecha.textContent = formatearFecha(pedido.fecha)

    const numero = document.createElement('p')
    numero.className = 'texto-secundario'
    numero.textContent = `Pedido #${pedido._id.slice(-8).toUpperCase()}`

    datos.append(fecha, numero)

    const estado = document.createElement('span')
    estado.className = `estado estado-${pedido.estado}`
    estado.textContent = pedido.estado

    const total = document.createElement('p')
    total.className = 'pedido-total'
    total.textContent = formatearPrecio(pedido.total)

    cabecera.append(datos, estado, total)

    // detalle de productos con el precio pagado en su momento
    const detalle = document.createElement('ul')
    detalle.className = 'pedido-items'

    pedido.items.forEach((item) => {
        const fila = document.createElement('li')

        const descripcion = document.createElement('span')
        descripcion.textContent = `${item.cantidad} × ${item.nombre}`

        const importe = document.createElement('span')
        importe.textContent = formatearPrecio(item.precio * item.cantidad)

        fila.append(descripcion, importe)
        detalle.appendChild(fila)
    })

    tarjeta.append(cabecera, detalle)
    return tarjeta
}

// pide al backend el historial del usuario autenticado
async function cargarMisPedidos() {
    if (!obtenerDatosToken()) {
        redirigirALogin()
        return
    }

    try {
        const response = await fetch('/pedidos/mis-pedidos', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        })

        if (response.status === 401) {
            redirigirALogin()
            return
        }

        const data = await response.json()

        if (!response.ok) {
            mostrarMensajePedidos(data.mensaje, 'error')
            return
        }

        document.getElementById('pedidos-vacio').hidden = data.length > 0
        listaPedidos.replaceChildren(...data.map(crearTarjetaPedido))
    } catch (error) {
        console.error(error)
        mostrarMensajePedidos('No se pudo conectar con el servidor', 'error')
    }
}

if (listaPedidos) {
    cargarMisPedidos()
}
