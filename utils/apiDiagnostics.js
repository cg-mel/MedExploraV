// /src/utils/apiDiagnostics.js
export const apiDiagnostics = {
  // Verificar conexión con la API
  async testConnection() {
    try {
      console.log('🔍 Probando conexión con API...')
      
      const response = await fetch('https://api-medexplora.com/api/health', {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      })
      
      const data = await response.json()
      
      const result = {
        success: response.ok,
        status: response.status,
        statusText: response.statusText,
        data: data,
        timestamp: new Date().toISOString(),
        url: response.url
      }
      
      console.log('✅ Resultado conexión API:', result)
      this.saveDiagnostic(result)
      
      return result
    } catch (error) {
      console.error('❌ Error conexión API:', error)
      
      const result = {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      }
      
      this.saveDiagnostic(result)
      return result
    }
  },
  
  // Guardar diagnóstico
  saveDiagnostic(result) {
    const diagnostics = JSON.parse(localStorage.getItem('api_diagnostics') || '[]')
    diagnostics.push(result)
    
    if (diagnostics.length > 50) {
      diagnostics.shift()
    }
    
    localStorage.setItem('api_diagnostics', JSON.stringify(diagnostics))
  },
  
  // Obtener logs recientes
  getRecentLogs(limit = 10) {
    const logs = JSON.parse(localStorage.getItem('api_logs') || '[]')
    return logs.slice(-limit).reverse()
  },
  
  // Obtener últimos diagnósticos
  getRecentDiagnostics(limit = 5) {
    const diagnostics = JSON.parse(localStorage.getItem('api_diagnostics') || '[])
    return diagnostics.slice(-limit).reverse()
  },
  
  // Limpiar logs
  clearLogs() {
    localStorage.removeItem('api_logs')
    localStorage.removeItem('api_diagnostics')
  }
}