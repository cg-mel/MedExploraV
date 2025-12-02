// /src/plugins/axios.js
import axios from 'axios'

const apiClient = axios.create({
  baseURL: 'https://localhost:7238',  // URL DIRECTA
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
})

// Interceptor para agregar logging detallado
apiClient.interceptors.request.use(
  config => {
    console.log(`🌐 [Request] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`)
    console.log('📦 Headers:', config.headers)
    return config
  },
  error => {
    console.error('❌ [Request Error]', error)
    return Promise.reject(error)
  }
)

// Interceptor para respuestas
apiClient.interceptors.response.use(
  response => {
    console.log(`✅ [Response] ${response.status} ${response.config.url}`)
    console.log('📊 Data:', response.data)
    return response
  },
  error => {
    console.error('❌ [Response Error]', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    })
    
    // Si es error 500, podemos intentar algo
    if (error.response?.status === 500) {
      console.warn('⚠️ Error 500 del servidor')
    }
    
    return Promise.reject(error)
  }
)

export default apiClient