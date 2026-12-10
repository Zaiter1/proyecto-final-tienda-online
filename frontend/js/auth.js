
//Miguel Zaiter 2025-0928

//obtenemos los formularios de autenticacion
const loginForm = document.getElementById('login-form')
const registroForm = document.getElementById('registro-form')

//obtenemos el elemento donde mostraremos los mensajes
const mensaje = document.getElementById('mensaje')

//funcion para mostrar mensajes de exito o error
function mostrarMensaje(texto,tipo)
{
    mensaje.textContent = texto
    mensaje.className = `mensaje ${tipo}`
}

//funcion para comprobar el formato del correo antes de enviarlo a la API
function esEmailValido(email)
{
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

//funcion para iniciar sesion
async function iniciarSesion(event)
{
    //evitamos que el formulario recargue la pagina
    event.preventDefault()

    //obtenemos los datos introducidos por el usuario
    const email = document.getElementById('email').value.trim()
    const password = document.getElementById('password').value

    //validamos que los campos no esten vacios y que el correo sea valido
    if(!email || !password)
    {
        mostrarMensaje('Todos los campos son obligatorios','error')
        return
    }

    if(!esEmailValido(email))
    {
        mostrarMensaje('El correo electrónico es inválido','error')
        return
    }

    //obtenemos el boton del formulario
    const boton = loginForm.querySelector('button[type="submit"]')

    //desactivamos el boton mientras se procesa la peticion
    boton.disabled = true
    boton.textContent = 'Iniciando sesión...'

    try
    {
        //enviamos las credenciales a la API
        const response = await fetch('/auth/login',{
            method:'POST',
            headers:{
                'Content-Type':'application/json'
            },
            body:JSON.stringify({email,password})
        })

        //convertimos la respuesta a formato JSON
        const data = await response.json()

        //verificamos si la peticion fue exitosa
        if(!response.ok)
        {
            mostrarMensaje(data.mensaje,'error')
            return
        }

        //guardamos el token en el almacenamiento local
        localStorage.setItem('token',data.token)

        //mostramos el mensaje de exito
        mostrarMensaje(data.mensaje,'exito')

        //redirigimos al usuario segun su rol
        if(data.usuario.rol === 'admin')
        {
            window.location.href = 'admin.html'
        }
        else
        {
            window.location.href = '../index.html'
        }
    }
    catch(error)
    {
        //manejamos los errores de comunicacion
        console.error(error)
        mostrarMensaje('No se pudo conectar con el servidor','error')
    }
    finally
    {
        //restauramos el boton del formulario
        boton.disabled = false
        boton.textContent = 'Iniciar sesión'
    }
}

//funcion para registrar un nuevo usuario
async function registrarUsuario(event)
{
    //evitamos que el formulario recargue la pagina
    event.preventDefault()

    //obtenemos los datos del formulario
    const nombre = document.getElementById('nombre').value.trim()
    const email = document.getElementById('email').value.trim()
    const password = document.getElementById('password').value
    const confirmarPassword = document.getElementById('confirmarPassword').value

    //validamos los campos antes de enviarlos a la API
    if(!nombre || !email || !password)
    {
        mostrarMensaje('Todos los campos son obligatorios','error')
        return
    }

    if(nombre.length > 60)
    {
        mostrarMensaje('El nombre no puede superar los 60 caracteres','error')
        return
    }

    if(!esEmailValido(email))
    {
        mostrarMensaje('El correo electrónico es inválido','error')
        return
    }

    if(password.length < 6)
    {
        mostrarMensaje('La contraseña debe tener al menos 6 caracteres','error')
        return
    }

    //validamos que las contraseñas coincidan
    if(password !== confirmarPassword)
    {
        mostrarMensaje('Las contraseñas no coinciden','error')
        return
    }

    //obtenemos el boton del formulario
    const boton = registroForm.querySelector('button[type="submit"]')

    //desactivamos el boton mientras se procesa el registro
    boton.disabled = true
    boton.textContent = 'Creando cuenta...'

    try
    {
        //enviamos los datos del nuevo usuario a la API
        const response = await fetch('/auth/registro',{
            method:'POST',
            headers:{
                'Content-Type':'application/json'
            },
            body:JSON.stringify({nombre,email,password})
        })

        //convertimos la respuesta a formato JSON
        const data = await response.json()

        //verificamos si el registro fue exitoso
        if(!response.ok)
        {
            mostrarMensaje(data.mensaje,'error')
            return
        }

        //mostramos el mensaje de registro exitoso
        mostrarMensaje(data.mensaje,'exito')

        //limpiamos los campos del formulario
        registroForm.reset()

        //redirigimos al login despues de 2 segundos
        setTimeout(()=>{
            window.location.href = 'login.html'
        },2000)

        return
    }
    catch(error)
    {
        //manejamos los errores de comunicacion
        console.error(error)
        mostrarMensaje('No se pudo conectar con el servidor','error')
    }
    finally
    {
        //restauramos el boton del formulario
        boton.disabled = false
        boton.textContent = 'Crear cuenta'
    }
}

//verificamos si estamos en la pagina de inicio de sesion
if(loginForm)
{
    loginForm.addEventListener('submit',iniciarSesion)
}

//verificamos si estamos en la pagina de registro
if(registroForm)
{
    registroForm.addEventListener('submit',registrarUsuario)
}
