// logica del catalogo: lista los productos con busqueda por nombre y filtro por categoria
// usa agregarAlCarrito() de carrito.js y rutaImagen() de navegacion.js

const contenedorProductos = document.getElementById('productos')
const sinResultados = document.getElementById('sin-resultados')
const campoBuscar = document.getElementById('buscar')
const campoCategoria = document.getElementById('categoria')
const formularioFiltros = document.getElementById('filtros')
const mensajeCatalogo = document.getElementById('mensaje')

// muestra un mensaje de exito o error
function mostrarMensajeCatalogo(texto, tipo) {
    mensajeCatalogo.textContent = texto
    mensajeCatalogo.className = `mensaje ${tipo}`
}

// crea la tarjeta de un producto
function crearTarjeta(producto) {
    const tarjeta = document.createElement('article')
    tarjeta.className = 'tarjeta'

    const urlDetalle = `pages/producto.html?id=${encodeURIComponent(producto._id)}`

    const imagen = document.createElement('img')
    imagen.className = 'tarjeta-imagen'
    imagen.src = rutaImagen(producto)
    imagen.alt = producto.nombre
    imagen.loading = 'lazy'

    const enlaceImagen = document.createElement('a')
    enlaceImagen.href = urlDetalle
    enlaceImagen.appendChild(imagen)

    const categoria = document.createElement('span')
    categoria.className = 'tarjeta-categoria'
    categoria.textContent = producto.categoria || 'Sin categoría'

    const titulo = document.createElement('h2')
    titulo.className = 'tarjeta-nombre'
    const enlaceNombre = document.createElement('a')
    enlaceNombre.href = urlDetalle
    enlaceNombre.textContent = producto.nombre
    titulo.appendChild(enlaceNombre)

    const precio = document.createElement('p')
    precio.className = 'precio'
    precio.textContent = formatearPrecio(producto.precio)

    const stock = document.createElement('p')
    const agotado = producto.stock <= 0
    stock.className = agotado ? 'stock agotado' : 'stock'
    stock.textContent = agotado ? 'Agotado' : `${producto.stock} disponibles`

    const boton = document.createElement('button')
    boton.type = 'button'
    boton.className = 'boton'
    boton.textContent = agotado ? 'Agotado' : 'Agregar al carrito'
    boton.disabled = agotado
    boton.addEventListener('click', () => {
        const resultado = agregarAlCarrito(producto)
        mostrarMensajeCatalogo(
            resultado.ok ? `${producto.nombre}: ${resultado.mensaje}` : resultado.mensaje,
            resultado.ok ? 'exito' : 'error'
        )
    })

    const cuerpo = document.createElement('div')
    cuerpo.className = 'tarjeta-cuerpo'
    cuerpo.append(categoria, titulo, precio, stock, boton)

    tarjeta.append(enlaceImagen, cuerpo)
    return tarjeta
}

// pide los productos a la API aplicando la busqueda y la categoria elegidas
async function cargarProductos() {
    const parametros = new URLSearchParams()
    const buscar = campoBuscar.value.trim()
    if (buscar) parametros.set('buscar', buscar)
    if (campoCategoria.value) parametros.set('categoria', campoCategoria.value)

    try {
        const response = await fetch(`/productos?${parametros}`)
        const productos = await response.json()

        if (!response.ok) {
            mostrarMensajeCatalogo(productos.mensaje || 'No se pudieron cargar los productos', 'error')
            return
        }

        mensajeCatalogo.textContent = ''
        mensajeCatalogo.className = 'mensaje'
        contenedorProductos.replaceChildren(...productos.map(crearTarjeta))
        sinResultados.hidden = productos.length > 0
    } catch (error) {
        mostrarMensajeCatalogo('No se pudo conectar con el servidor', 'error')
    }
}

// llena el filtro con las categorias que existen en la base de datos
async function cargarCategorias() {
    try {
        const response = await fetch('/productos/categorias')
        if (!response.ok) return

        const categorias = await response.json()
        categorias.forEach((categoria) => {
            const opcion = document.createElement('option')
            opcion.value = categoria
            opcion.textContent = categoria
            campoCategoria.appendChild(opcion)
        })
    } catch (error) {
        // sin categorias el catalogo sigue funcionando con la busqueda por nombre
    }
}

// espera a que el usuario deje de escribir antes de buscar
let temporizador
campoBuscar.addEventListener('input', () => {
    clearTimeout(temporizador)
    temporizador = setTimeout(cargarProductos, 300)
})

campoCategoria.addEventListener('change', cargarProductos)

// evita que Enter recargue la pagina
formularioFiltros.addEventListener('submit', (evento) => {
    evento.preventDefault()
    clearTimeout(temporizador)
    cargarProductos()
})

cargarCategorias()
cargarProductos()
