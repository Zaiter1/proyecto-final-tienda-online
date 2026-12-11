# Tienda Online - Proyecto Final de Programación Web

## Descripción del proyecto

Aplicación web de comercio electrónico orientada a la venta de productos tecnológicos. Permite a los clientes registrarse, iniciar sesión, consultar el catálogo, agregar productos al carrito, realizar pedidos y consultar su historial de compras.

El sistema también cuenta con un panel administrativo para gestionar productos, fotografías, inventario y estados de los pedidos.

## Integrantes y división del trabajo

| Integrante | Matrícula | Responsabilidad |
|---|---|---|
| Miguel Ángel Zaiter Balbuena | 2025-0928 | Arquitectura inicial, autenticación, usuarios, JWT, roles, panel administrativo, seed de datos, integración final y pruebas funcionales. |
| Esmerlin Martinez | 2025-0912 | CRUD de productos, carga de fotografías, catálogo, búsqueda por nombre y filtro por categoría. |
| Marcos Adrián Feliz | 2025-0934 | Carrito de compras, creación de pedidos, control de stock e historial de compras. |
| Wilson Benjamin Rosa Rosario | 2025-0968 | Validaciones administrativas. |

## Tecnologías utilizadas

### Backend

- Node.js
- Express
- MongoDB Atlas
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Multer
- dotenv
- CORS
- Nodemon

### Frontend

- HTML5
- CSS3
- JavaScript
- Fetch API
- LocalStorage

### Control de versiones

- Git
- GitHub
- Flujo de trabajo basado en Git Flow

## Funcionalidades

### Cliente

- Registro e inicio de sesión.
- Consulta del catálogo de productos.
- Búsqueda por nombre.
- Filtro por categoría.
- Visualización del detalle de productos.
- Carrito de compras persistente.
- Realización de pedidos.
- Consulta del historial de compras.
- Cierre de sesión.

### Administrador

- Inicio de sesión con rol administrativo.
- Creación de productos con fotografías.
- Edición de productos.
- Eliminación de productos.
- Gestión del inventario.
- Visualización de los pedidos de clientes.
- Actualización del estado de los pedidos.

## Arquitectura del proyecto

El backend utiliza una arquitectura MVC para separar los modelos, controladores, rutas y middlewares.

- models: definición de los esquemas de MongoDB.
- controllers: lógica de negocio.
- routes: definición de los endpoints.
- middlewares: autenticación, autorización y carga de imágenes.
- config: configuración y conexión a la base de datos.
- uploads: almacenamiento de fotografías.
- frontend: interfaz de usuario.
- docs: documentación de la API.

## Requisitos previos

- Node.js 24 o una versión compatible con las dependencias.
- npm.
- MongoDB local o MongoDB Atlas.
- Git (opcional si se descarga el proyecto como ZIP).
- Navegador web.

## Instalación y ejecución

### 1. Descargar el repositorio
```bash
git clone https://github.com/Zaiter1/proyecto-final-tienda-online.git
```
También se puede descargar el proyecto mediante la opción Download ZIP de GitHub.


### 2. Entrar a la carpeta backend
```bash
cd proyecto-final-tienda-online/backend
```

### 3. Instalar las dependencias
```bash
npm install
```
### 4. Configurar las variables de entorno

Crear un archivo .env dentro de la carpeta backend, utilizando como referencia el archivo .env.example.

Configurar las siguientes variables:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/tienda_online_test
JWT_SECRET=reemplazar_por_una_clave_secreta_segura
```
Si se utiliza MongoDB Atlas, sustituir MONGODB_URI por la cadena de conexión correspondiente y autorizar la dirección IP desde Network Access.

El archivo .env no debe subirse al repositorio.

### 5. Generar los datos iniciales

```bash
npm run seed
```

Este comando genera:

- Seis productos tecnológicos con fotografías.
- Tres categorías de productos.
- Un usuario administrador.
- Un usuario cliente.

IMPORTANTE: el script elimina los registros anteriores de productos, usuarios y pedidos antes de generar los nuevos datos.

Por seguridad, el nombre de la base de datos debe terminar en dev, test o demo. Se recomienda utilizar una base de datos exclusiva para pruebas.

### 6. Iniciar el servidor

```bash
npm run dev
```

También se puede iniciar mediante:

```bash
npm start
```

### 7. Acceder a la aplicación

Abrir el navegador e ingresar a:

http://localhost:3000

El frontend y la API son servidos por el mismo servidor Express.

## Credenciales de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@tienda.com | Admin123 |
| Cliente | cliente@tienda.com | Cliente123 |

Estas credenciales son exclusivamente para fines de demostración y pruebas.

## Endpoints de la API

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| GET | /api | Verificar funcionamiento de la API | Público |
| POST | /auth/registro | Registrar usuario | Público |
| POST | /auth/login | Iniciar sesión | Público |
| GET | /productos | Listar productos | Público |
| GET | /productos/categorias | Listar categorías | Público |
| GET | /productos/:id | Consultar producto | Público |
| POST | /productos | Crear producto | Admin |
| PUT | /productos/:id | Actualizar producto | Admin |
| DELETE | /productos/:id | Eliminar producto | Admin |
| POST | /pedidos | Crear pedido | Cliente |
| GET | /pedidos/mis-pedidos | Consultar historial | Cliente |
| GET | /pedidos | Listar todos los pedidos | Admin |
| PUT | /pedidos/:id/estado | Actualizar estado del pedido | Admin |

### Búsqueda y filtrado

Ejemplo de búsqueda por nombre:

```text
GET /productos?buscar=mouse
```

Ejemplo de filtro por categoría:

```text
GET /productos?categoria=Periféricos
```

### Autenticación

Las rutas protegidas requieren un token JWT mediante el encabezado:

```text
Authorization: Bearer TOKEN
```

Las solicitudes para crear o actualizar productos con fotografías utilizan multipart/form-data.

## Seguridad y validaciones

- Contraseñas protegidas mediante bcryptjs.
- Autenticación mediante JWT.
- Autorización basada en roles.
- Validación de datos recibidos.
- Protección de rutas administrativas.
- Variables de entorno para información sensible.
- Validación de precios y cantidades.
- Verificación del stock disponible.
- Cálculo del total del pedido desde el backend.

## Estados de los pedidos

Los pedidos pueden tener los siguientes estados:

- pendiente
- enviado
- entregado


## Repositorio

https://github.com/Zaiter1/proyecto-final-tienda-online

## Video de presentación

[Agregar enlace de YouTube]

## Información académica

- Institución: Instituto Tecnológico de Las Américas (ITLA).
- Carrera: Desarrollo de Software.
- Asignatura: Programación Web.
- Docente: Luis Soto.
- Proyecto final.
- Diciembre de 2026.
