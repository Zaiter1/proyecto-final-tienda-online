# Contratos de la API - Tienda Online

## 1. Tecnologías

- Frontend: HTML, CSS y JavaScript.
- Backend: Node.js y Express.
- Base de datos: MongoDB con Mongoose.
- Arquitectura: MVC.
- Autenticación: JWT y bcryptjs.
- Fotografías: Multer.
- Control de versiones: Git Flow simplificado.

## 2. Modelos de datos

### Usuario

| Campo | Tipo |
|---|---|
| nombre | String |
| email | String, único |
| password | String, hash con bcryptjs |
| rol | String: cliente o admin |
| fechaRegistro | Date |

### Producto

| Campo | Tipo |
|---|---|
| nombre | String |
| descripcion | String |
| precio | Number, mayor que 0 |
| categoria | String |
| stock | Number, entero no negativo |
| imagen | String |
| fechaCreacion | Date |

### Pedido

| Campo | Tipo |
|---|---|
| usuario | ObjectId, referencia a Usuario |
| items | Array |
| total | Number |
| estado | String |
| fecha | Date |

Cada item del pedido contiene:

- producto: ObjectId.
- nombre: String.
- precio: Number.
- cantidad: Number.

Estados permitidos: pendiente, enviado y entregado.

## 3. Endpoints

| Método | Ruta | Acceso |
|---|---|---|
| POST | /auth/registro | Público |
| POST | /auth/login | Público |
| GET | /productos | Público |
| GET | /productos/:id | Público |
| POST | /productos | Admin |
| PUT | /productos/:id | Admin |
| DELETE | /productos/:id | Admin |
| POST | /pedidos | Cliente |
| GET | /pedidos/mis-pedidos | Cliente |
| GET | /pedidos | Admin |
| PUT | /pedidos/:id/estado | Admin |

El listado de productos acepta los parámetros buscar y categoria.

## 4. Acuerdos de integración

- Utilizar los nombres de los campos definidos en este documento.
- Enviar el JWT mediante Authorization: Bearer TOKEN.
- Guardar el token en localStorage con la clave token.
- Guardar el carrito en localStorage con la clave carrito.
- El registro público solamente crea usuarios con rol cliente.
- Utilizar multipart/form-data para subir fotografías, con el campo imagen.
- Guardar las rutas de imágenes con el formato /uploads/nombre-archivo.jpg.
- Los errores devolverán un objeto JSON con el campo mensaje.
- El backend calculará el total del pedido utilizando los precios de la base de datos.
- El backend validará y descontará el stock al realizar un pedido.
- No devolver contraseñas en las respuestas de la API.

## 5. Distribución de ramas

| Rama | Responsabilidad |
|---|---|
| main | Versión final estable |
| developer | Integración de funcionalidades |
| feature/auth | Autenticación y usuarios |
| feature/productos | Productos y catálogo |
| feature/pedidos | Carrito y pedidos |
| feature/admin | Panel administrativo y seed |

## 6. Reglas de trabajo

- Cada integrante trabaja en su rama correspondiente.
- Realizar commits frecuentes y descriptivos.
- Integrar las funcionalidades mediante Pull Requests hacia developer.
- No subir archivos .env ni node_modules.
- Probar las funcionalidades antes de solicitar su integración.
- No modificar los archivos de otros integrantes sin coordinación previa.