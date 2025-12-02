<template>
  <div class="navigation-controls">
    <v-btn
      icon="mdi-minus"
      size="small"
      variant="flat"
      color="secondary"
      class="control-btn"
      @click="onZoomOut"
      :disabled="zoomLevel <= minZoom"
    />
    <v-btn
      icon="mdi-autorenew"
      size="small"
      variant="flat"
      color="primary"
      class="control-btn mx-1"
      @click="onResetView"
    />
    <v-btn
      icon="mdi-plus"
      size="small"
      variant="flat"
      color="secondary"
      class="control-btn"
      @click="onZoomIn"
      :disabled="zoomLevel >= maxZoom"
    />
    
    <!-- Selector de vista -->
    <v-btn
      :icon="autoRotate ? 'mdi-pause' : 'mdi-play'"
      size="small"
      variant="flat"
      :color="autoRotate ? 'primary' : 'secondary'"
      class="control-btn ml-2"
      @click="onToggleRotation"
      :title="autoRotate ? 'Desactivar rotación' : 'Activar rotación'"
    />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useZoomControls } from '@/composables/useZoomControls'

const props = defineProps({
  camera: {
    type: Object,
    default: null
  },
  controls: {
    type: Object,
    default: null
  },
  autoRotate: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['zoomIn', 'zoomOut', 'resetView', 'toggleRotation'])

const autoRotate = ref(props.autoRotate)

// Inicializar con cámara y controles nulos, luego actualizar cuando estén disponibles
const { 
  zoomLevel, 
  minZoom, 
  maxZoom, 
  zoomIn, 
  zoomOut, 
  resetZoom,
  setCamera,
  setControls
} = useZoomControls(props.camera, props.controls)

// Actualizar cuando cambien las props
watch(() => props.camera, (newCamera) => {
  if (newCamera) {
    setCamera(newCamera)
  }
})

watch(() => props.controls, (newControls) => {
  if (newControls) {
    setControls(newControls)
  }
})

watch(() => props.autoRotate, (newValue) => {
  autoRotate.value = newValue
})

const onZoomIn = () => {
  const newZoom = zoomIn()
  emit('zoomIn', newZoom)
}

const onZoomOut = () => {
  const newZoom = zoomOut()
  emit('zoomOut', newZoom)
}

const onResetView = () => {
  resetZoom()
  emit('resetView')
}

const onToggleRotation = () => {
  autoRotate.value = !autoRotate.value
  emit('toggleRotation', autoRotate.value)
}

// Exponer métodos para actualizar
const updateCamera = (newCamera) => {
  setCamera(newCamera)
}

const updateControls = (newControls) => {
  setControls(newControls)
}

defineExpose({
  zoomLevel,
  autoRotate,
  updateCamera,
  updateControls
})
</script>

<style scoped>
/* Estilos igual que antes */
.navigation-controls {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.control-btn {
  min-width: 36px !important;
  width: 36px;
  height: 36px;
  border: 2px solid;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.16);
  transition: all 0.3s ease;
}

.control-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.2);
}

.control-btn:disabled {
  opacity: 0.5;
  transform: none;
  box-shadow: none;
}

@media (max-width: 768px) {
  .control-btn {
    min-width: 32px !important;
    width: 32px;
    height: 32px;
  }
}

@media (max-width: 600px) {
  .control-btn {
    min-width: 28px !important;
    width: 28px;
    height: 28px;
  }
}

@media (max-width: 480px) {
  .control-btn {
    min-width: 24px !important;
    width: 24px;
    height: 24px;
  }
}
</style>