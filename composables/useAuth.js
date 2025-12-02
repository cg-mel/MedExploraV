import { ref } from 'vue'
import { useRouter } from 'vue-router'

const LLAVES = {
  AUTENTICADO: 'userAuthenticated',
  CORREO: 'userEmail',
  NOMBRE: 'userName'
}

const DOMINIO_ACEPTADO = '@uabc.edu.mx'

export function useAuth() {
  const router = useRouter()
  const cargando = ref(false)
  const error = ref(null)

  const validarGoogleAPI = () => {
    if (!window.google) {
      throw new Error('Google API no está disponible')
    }
  }

  const inicializarGoogleSignIn = (callback) => {
    validarGoogleAPI()

    const clienteID = import.meta.env.VITE_GOOGLE_CLIENT_ID
    
    if (!clienteID || clienteID.includes('TU_CLIENT_ID')) {
      throw new Error('Google Client ID no configurado correctamente')
    }

    window.google.accounts.id.initialize({
      client_id: clienteID,
      callback,
      auto_select: false,
      context: 'signin',
      ux_mode: 'popup',
    })
  }

  const renderizarBotonGoogle = (idElemento) => {
    validarGoogleAPI()

    const elemento = document.getElementById(idElemento)
    if (!elemento) {
      throw new Error(`Elemento con ID '${idElemento}' no encontrado`)
    }

    window.google.accounts.id.renderButton(elemento, {
      theme: 'outline',
      size: 'large',
      text: 'signin_with',
      shape: 'rectangular',
      logo_alignment: 'left',
      width: 300,
    })
  }

  const extraerPayloadToken = (credential) => {
    try {
      const [, payloadBase64] = credential.split('.')
      const payloadJson = atob(payloadBase64)
      return JSON.parse(payloadJson)
    } catch (error) {
      throw new Error('Token de Google inválido')
    }
  }

  const validarCorreoInstitucional = (correo) => {
    return correo.endsWith(DOMINIO_ACEPTADO)
  }

  const guardarDatosAutenticacion = (payload) => {
    const correo = payload.email
    
    localStorage.setItem(LLAVES.AUTENTICADO, 'true')
    localStorage.setItem(LLAVES.CORREO, correo)
    localStorage.setItem(LLAVES.NOMBRE, payload.name || 'Usuario UABC')
  }

  const manejarLoginGoogle = async (respuesta) => {
    try {
      cargando.value = true
      error.value = null

      if (!respuesta?.credential) {
        throw new Error('No se recibió credencial de Google')
      }

      const payload = extraerPayloadToken(respuesta.credential)
      const correo = payload.email

      if (!validarCorreoInstitucional(correo)) {
        error.value = `Solo se permiten correos institucionales ${DOMINIO_ACEPTADO}`
        return
      }

      console.log('Login exitoso:', { 
        email: correo, 
        name: payload.name 
      })
      
      guardarDatosAutenticacion(payload)

      await router.push({ name: 'Inicio' })

    } catch (err) {
      console.error('Error en login:', err)
      error.value = err.message || 'Error al iniciar sesión. Intenta nuevamente.'
    } finally {
      cargando.value = false
    }
  }

  return {
    cargando,
    error,
    manejarLoginGoogle,
    inicializarGoogleSignIn,
    renderizarBotonGoogle,
  }
}