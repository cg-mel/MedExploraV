<!-- /src/components/dev/ApiDiagnosticPanel.vue -->
<template>
  <v-card v-if="showPanel" class="diagnostic-panel" elevation="24">
    <v-card-title class="d-flex justify-space-between align-center pa-3">
      <div class="d-flex align-center">
        <v-icon icon="mdi-api" class="mr-2" />
        <span>Diagnóstico API</span>
      </div>
      <div class="d-flex gap-2">
        <v-btn icon="mdi-refresh" size="small" @click="testConnection" />
        <v-btn icon="mdi-close" size="small" @click="closePanel" />
      </div>
    </v-card-title>
    
    <v-divider />
    
    <v-card-text class="pa-3">
      <!-- Estado de conexión -->
      <div class="connection-status mb-4">
        <div class="d-flex align-center mb-2">
          <v-icon :color="connectionStatus.color" :icon="connectionStatus.icon" class="mr-2" />
          <span><strong>Estado API:</strong> {{ connectionStatus.text }}</span>
        </div>
        <v-alert v-if="connectionResult" :type="connectionResult.success ? 'success' : 'error'" density="compact">
          <div v-if="connectionResult.success">
            ✅ Conectado correctamente
            <div class="text-caption mt-1">
              Status: {{ connectionResult.status }} - {{ connectionResult.data?.message || 'OK' }}
            </div>
          </div>
          <div v-else>
            ❌ Error de conexión
            <div class="text-caption mt-1">
              {{ connectionResult.error || `Status: ${connectionResult.status}` }}
            </div>
          </div>
        </v-alert>
      </div>
      
      <!-- Últimas peticiones -->
      <div class="recent-requests">
        <h4 class="mb-2">Últimas peticiones:</h4>
        <v-list density="compact" class="bg-transparent">
          <v-list-item v-for="log in recentLogs" :key="log.timestamp" class="px-0">
            <template #prepend>
              <v-icon :color="log.success ? 'green' : 'red'" size="small">
                {{ log.success ? 'mdi-check-circle' : 'mdi-alert-circle' }}
              </v-icon>
            </template>
            <v-list-item-title class="text-caption">
              <code>{{ log.method }} {{ log.url }}</code>
            </v-list-item-title>
            <v-list-item-subtitle class="text-caption">
              {{ new Date(log.timestamp).toLocaleTimeString() }} - 
              Status: {{ log.status }}
            </v-list-item-subtitle>
          </v-list-item>
        </v-list>
      </div>
      
      <!-- Información del entorno -->
      <div class="environment-info mt-4">
        <h4 class="mb-2">Información del entorno:</h4>
        <v-list density="compact" class="bg-transparent">
          <v-list-item class="px-0">
            <v-list-item-title class="text-caption">
              Base URL: <code>{{ apiBaseUrl }}</code>
            </v-list-item-title>
          </v-list-item>
          <v-list-item class="px-0">
            <v-list-item-title class="text-caption">
              Modo: <v-chip size="x-small" :color="isDev ? 'orange' : 'green'">
                {{ isDev ? 'Desarrollo' : 'Producción' }}
              </v-chip>
            </v-list-item-title>
          </v-list-item>
        </v-list>
      </div>
    </v-card-text>
    
    <v-divider />
    
    <v-card-actions class="pa-3">
      <v-btn variant="outlined" size="small" @click="copyLogs" prepend-icon="mdi-content-copy">
        Copiar logs
      </v-btn>
      <v-btn variant="outlined" size="small" @click="clearLogs" prepend-icon="mdi-delete">
        Limpiar
      </v-btn>
    </v-card-actions>
  </v-card>
  
  <!-- Botón flotante para abrir panel -->
  <v-btn
    v-if="!showPanel"
    class="diagnostic-toggle-btn"
    icon="mdi-bug"
    size="small"
    color="primary"
    @click="openPanel"
  />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { apiDiagnostics } from '@/utils/apiDiagnostics'

const showPanel = ref(false)
const connectionResult = ref(null)
const recentLogs = ref([])

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'https://api-medexplora.com/api'
const isDev = import.meta.env.DEV

const connectionStatus = computed(() => {
  if (!connectionResult.value) {
    return { text: 'No verificado', icon: 'mdi-help-circle', color: 'grey' }
  }
  
  if (connectionResult.value.success) {
    return { text: 'Conectado', icon: 'mdi-check-circle', color: 'green' }
  } else {
    return { text: 'Error', icon: 'mdi-alert-circle', color: 'red' }
  }
})

async function testConnection() {
  connectionResult.value = await apiDiagnostics.testConnection()
  loadRecentLogs()
}

function loadRecentLogs() {
  recentLogs.value = apiDiagnostics.getRecentLogs(5)
}

function openPanel() {
  showPanel.value = true
  loadRecentLogs()
  if (!connectionResult.value) {
    testConnection()
  }
}

function closePanel() {
  showPanel.value = false
}

function copyLogs() {
  const logs = apiDiagnostics.getRecentLogs(50)
  const logText = logs.map(log => 
    `${log.timestamp} - ${log.method} ${log.url} - Status: ${log.status}`
  ).join('\n')
  
  navigator.clipboard.writeText(logText)
}

function clearLogs() {
  apiDiagnostics.clearLogs()
  recentLogs.value = []
  connectionResult.value = null
}

onMounted(() => {
  // Solo en desarrollo, testear conexión automáticamente
  if (isDev) {
    testConnection()
  }
})
</script>

<style scoped>
.diagnostic-panel {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 400px;
  max-height: 500px;
  overflow-y: auto;
  z-index: 9999;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
}

.diagnostic-toggle-btn {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 9998;
}

/* Responsive */
@media (max-width: 600px) {
  .diagnostic-panel {
    width: 90vw;
    left: 5vw;
    right: 5vw;
    bottom: 10px;
  }
  
  .diagnostic-toggle-btn {
    bottom: 10px;
    right: 10px;
  }
}
</style>