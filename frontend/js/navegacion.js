// barra de navegacion del catalogo y del detalle de producto
// depende de carrito.js (obtenerDatosToken y actualizarContadorCarrito)
// cada pagina incluye <nav class="barra-enlaces" id="navegacion" data-base="..."></nav>
// data-base es la ruta hacia la raiz del frontend ("" en index.html y "../" en pages/)

function construirNavegacion() {
    const nav = document.getElementById('navegacion')
    if (!nav) return

    const base = nav.dataset.base || ''
    const datos = obtenerDatosToken()
    const enlaces = []

    // crea un enlace de la barra
    const crearEnlace = (texto, destino) => {
        const enlace = document.createElement('a')
        enlace.textContent = texto
        enlace.href = destino
        return enlace
    }

    enlaces.push(crearEnlace('Catálogo', `${base}index.html`))

    if (datos) {
        // el cliente ve sus pedidos y el carrito; el admin ve el panel
        if (datos.rol === 'admin') {
            enlaces.push(crearEnlace('Panel de administración', `${base}pages/admin.html`))
        } else {
            enlaces.push(crearEnlace('Mis pedidos', `${base}pages/mis-pedidos.html`))
        }
    } else {
        enlaces.push(crearEnlace('Iniciar sesión', `${base}pages/login.html`))
        enlaces.push(crearEnlace('Registrarse', `${base}pages/registro.html`))
    }

    // el carrito lo usan los clientes y los visitantes (el admin no compra)
    if (!datos || datos.rol !== 'admin') {
        const carrito = crearEnlace('Carrito (', `${base}pages/carrito.html`)
        const contador = document.createElement('span')
        contador.setAttribute('data-contador-carrito', '')
        contador.textContent = '0'
        carrito.append(contador, ')')
        enlaces.push(carrito)
    }

    if (datos) {
        const salir = document.createElement('button')
        salir.type = 'button'
        salir.textContent = 'Cerrar sesión'
        salir.addEventListener('click', () => {
            localStorage.removeItem('token')
            window.location.href = `${base}pages/login.html`
        })
        enlaces.push(salir)
    }

    nav.replaceChildren(...enlaces)
    actualizarContadorCarrito()
}

// imagen de reemplazo cuando el producto no tiene foto
const IMAGEN_VACIA = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">' +
    '<rect width="400" height="300" fill="#e2e8f0"/>' +
    '<text x="200" y="158" font-family="Arial" font-size="20" fill="#64748b" text-anchor="middle">Sin imagen</text>' +
    '</svg>'
)

// devuelve la ruta de la foto de un producto o la imagen de reemplazo
function rutaImagen(producto) {
    return producto.imagen || IMAGEN_VACIA
}

construirNavegacion()
