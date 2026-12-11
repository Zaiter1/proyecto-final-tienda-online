// Elementos del panel de administración
const formulario = document.getElementById('producto-form')
const tablaProductos = document.getElementById('tabla-productos')
const tablaPedidos = document.getElementById('tabla-pedidos')
const mensajeAdmin = document.getElementById('mensaje')
const productoId = document.getElementById('producto-id')
const tokenAdmin = localStorage.getItem('token')

// Estados permitidos para los pedidos
const estados = ['pendiente', 'enviado', 'entregado']

// Muestra mensajes de confirmación o error
function mostrarMensajeAdmin(texto, tipo) {
    mensajeAdmin.textContent = texto
    mensajeAdmin.className = tipo
}

// Realiza peticiones autenticadas al backend
async function peticionAdmin(url, opciones = {}) {
    const respuesta = await fetch(url, {
        ...opciones,
        headers: {
            ...opciones.headers,
            Authorization: `Bearer ${tokenAdmin}`
        }
    })

    if (respuesta.status === 401) {
        localStorage.removeItem('token')
        window.location.href = 'login.html'
        throw new Error('La sesión ha expirado')
    }

    if (respuesta.status === 403) {
        window.location.href = '../index.html'
        throw new Error('Acceso denegado')
    }

    const datos = await respuesta.json()

    if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'Error en la petición')
    }

    return datos
}

// Crea una celda de una tabla
function crearCelda(fila, contenido) {
    const celda = document.createElement('td')
    celda.textContent = contenido
    fila.appendChild(celda)

    return celda
}

// Crea un botón con su evento correspondiente
function crearBoton(texto, clase, accion) {
    const boton = document.createElement('button')

    boton.type = 'button'
    boton.textContent = texto
    boton.className = clase
    boton.addEventListener('click', accion)

    return boton
}

// Obtiene y muestra todos los productos
async function cargarProductos() {
    const productos = await peticionAdmin('/productos')

    tablaProductos.innerHTML = ''

    if (productos.length === 0) {
        const fila = tablaProductos.insertRow()
        const celda = crearCelda(fila, 'No hay productos registrados')
        celda.colSpan = 6
        return
    }

    productos.forEach(producto => {
        const fila = document.createElement('tr')

        // Foto del producto
        const celdaImagen = document.createElement('td')
        const imagen = document.createElement('img')

        imagen.src = rutaImagen(producto)
        imagen.alt = producto.nombre
        imagen.className = 'producto-imagen'

        celdaImagen.appendChild(imagen)
        fila.appendChild(celdaImagen)

        // Información del producto
        crearCelda(fila, producto.nombre)
        crearCelda(fila, `RD$ ${producto.precio.toFixed(2)}`)
        crearCelda(fila, producto.categoria)
        crearCelda(fila, producto.stock)

        // Botones para editar y eliminar
        const acciones = document.createElement('td')

        acciones.appendChild(
            crearBoton('Editar', 'btn-editar', () => {
                editarProducto(producto)
            })
        )

        acciones.appendChild(
            crearBoton('Eliminar', 'btn-eliminar', () => {
                eliminarProducto(producto._id)
            })
        )

        fila.appendChild(acciones)
        tablaProductos.appendChild(fila)
    })
}

// Carga los datos del producto en el formulario
function editarProducto(producto) {
    productoId.value = producto._id

    document.getElementById('nombre').value = producto.nombre
    document.getElementById('descripcion').value = producto.descripcion
    document.getElementById('precio').value = producto.precio
    document.getElementById('categoria').value = producto.categoria
    document.getElementById('stock').value = producto.stock

    document.getElementById('imagen').value = ''

    document.getElementById('titulo-formulario').textContent =
        'Editar producto'

    document.getElementById('guardar-producto').textContent =
        'Actualizar producto'

    document.getElementById('cancelar-edicion').hidden = false

    formulario.scrollIntoView({ behavior: 'smooth' })
}

// Restablece el formulario para crear otro producto
function limpiarFormulario() {
    formulario.reset()
    productoId.value = ''

    document.getElementById('titulo-formulario').textContent =
        'Crear producto'

    document.getElementById('guardar-producto').textContent =
        'Guardar producto'

    document.getElementById('cancelar-edicion').hidden = true
}

// Crea o actualiza un producto
async function guardarProducto(evento) {
    evento.preventDefault()

    const id = productoId.value
    const archivo = document.getElementById('imagen').files[0]
    const boton = document.getElementById('guardar-producto')

    // La imagen es obligatoria solamente al crear
    if (!id && !archivo) {
        mostrarMensajeAdmin('Debes seleccionar una imagen', 'error')
        return
    }

    const datos = new FormData(formulario)

    // Si no se selecciona una foto nueva, conserva la anterior
    if (!archivo) {
        datos.delete('imagen')
    }

    boton.disabled = true

    try {
        const url = id ? `/productos/${id}` : '/productos'
        const metodo = id ? 'PUT' : 'POST'

        await peticionAdmin(url, {
            method: metodo,
            body: datos
        })

        mostrarMensajeAdmin(
            id ? 'Producto actualizado correctamente'
               : 'Producto creado correctamente',
            'exito'
        )

        limpiarFormulario()
        await cargarProductos()

    } catch (error) {
        mostrarMensajeAdmin(error.message, 'error')

    } finally {
        boton.disabled = false
    }
}

// Elimina un producto después de confirmar
async function eliminarProducto(id) {
    if (!confirm('¿Deseas eliminar este producto?')) {
        return
    }

    try {
        await peticionAdmin(`/productos/${id}`, {
            method: 'DELETE'
        })

        if (productoId.value === id) {
            limpiarFormulario()
        }

        mostrarMensajeAdmin(
            'Producto eliminado correctamente',
            'exito'
        )

        await cargarProductos()

    } catch (error) {
        mostrarMensajeAdmin(error.message, 'error')
    }
}

// Obtiene y muestra todos los pedidos
async function cargarPedidos() {
    const pedidos = await peticionAdmin('/pedidos')

    tablaPedidos.innerHTML = ''

    if (pedidos.length === 0) {
        const fila = tablaPedidos.insertRow()
        const celda = crearCelda(fila, 'No hay pedidos registrados')
        celda.colSpan = 6
        return
    }

    pedidos.forEach(pedido => {
        const fila = document.createElement('tr')

        // Información del cliente
        crearCelda(
            fila,
            pedido.usuario
                ? pedido.usuario.nombre
                : 'Usuario no disponible'
        )

        // Productos incluidos en el pedido
        const productos = pedido.items.map(item =>
            `${item.nombre} (x${item.cantidad})`
        ).join(', ')

        crearCelda(fila, productos)

        crearCelda(
            fila,
            new Date(pedido.fecha).toLocaleDateString('es-DO')
        )

        crearCelda(fila, `RD$ ${pedido.total.toFixed(2)}`)

        // Selector de estados
        const celdaEstado = document.createElement('td')
        const selector = document.createElement('select')

        const posicionActual = estados.indexOf(pedido.estado)

        estados.forEach((estado, indice) => {
            const opcion = document.createElement('option')

            opcion.value = estado
            opcion.textContent = estado
            opcion.selected = estado === pedido.estado

            // Impide regresar a un estado anterior
            opcion.disabled = indice < posicionActual

            selector.appendChild(opcion)
        })

        celdaEstado.appendChild(selector)
        fila.appendChild(celdaEstado)

        // Botón para actualizar el estado
        const acciones = document.createElement('td')

        const boton = crearBoton(
            'Actualizar',
            'btn-editar',
            () => actualizarEstadoPedido(
                pedido._id,
                selector.value
            )
        )

        // Un pedido entregado no puede seguir avanzando
        if (pedido.estado === 'entregado') {
            selector.disabled = true
            boton.disabled = true
        }

        // Solo permite guardar si cambia el estado
        boton.disabled = true

        selector.addEventListener('change', () => {
            boton.disabled = selector.value === pedido.estado
        })

        acciones.appendChild(boton)
        fila.appendChild(acciones)

        tablaPedidos.appendChild(fila)
    })
}

// Actualiza el estado de un pedido
async function actualizarEstadoPedido(id, estado) {
    try {
        await peticionAdmin(`/pedidos/${id}/estado`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ estado })
        })

        mostrarMensajeAdmin(
            'Estado del pedido actualizado correctamente',
            'exito'
        )

        await cargarPedidos()

    } catch (error) {
        mostrarMensajeAdmin(error.message, 'error')
    }
}

// Verifica el acceso antes de cargar el panel
async function iniciarPanelAdmin() {
    const usuario = obtenerDatosToken()

    if (!usuario) {
        window.location.href = 'login.html'
        return
    }

    if (usuario.rol !== 'admin') {
        window.location.href = '../index.html'
        return
    }

    try {
        // Comprueba primero el acceso administrativo en el backend
        await cargarPedidos()
        await cargarProductos()

        formulario.addEventListener('submit', guardarProducto)

        document.getElementById('cancelar-edicion')
            .addEventListener('click', limpiarFormulario)

    } catch (error) {
        mostrarMensajeAdmin(error.message, 'error')
    }
}

// Inicia el panel de administración
iniciarPanelAdmin()