<template>
  <v-card
    class="human-body-3d-card"
    elevation="6"
    rounded="lg"
  >
    <!-- Header con controles -->
    <v-card-title class="card-header-responsive pa-2">
      <div class="header-left">
        <v-icon icon="mdi-human" class="mr-2" color="secondary" />
        <span class="title-text">Modelo Anatómico Interactivo</span>
      </div>
      
      <ModelControls
        ref="controlsRef"
        :camera="camera"
        :controls="controls"
        :autoRotate="autoRotate"
        @zoomIn="onZoomIn"
        @zoomOut="onZoomOut"
        @resetView="onResetView"
        @toggleRotation="onToggleRotation"
      />
    </v-card-title>

    <v-divider />

    <!-- Contenedor del modelo 3D -->
    <v-card-text class="model-container pa-0">
      <ThreeJSRenderer
        ref="rendererRef"
        :modelPath="modelPath"
        @regionSelected="onRegionSelected"
        @modelLoaded="onModelLoaded"
      />
      
      <!-- Tarjeta de contenido médico -->
      <MedicalContentCard
        v-if="selectedRegion"
        :selectedRegion="selectedRegion"
        @clearSelection="onClearSelection"
        @exploreRegion="onExploreRegion"
        @viewExam="onViewExam"
        @viewMedia="onViewMedia"
      />

      <ExamDetailModal
        v-if="selectedExam"
        :exam="selectedExam"
        @close="selectedExam = null"
      />
    </v-card-text>
  </v-card>
</template>

<script setup>
import { ref } from 'vue'
import ThreeJSRenderer from './ThreeJSRenderer.vue'
import ModelControls from './ModelControls.vue'
import MedicalContentCard from './MedicalContentCard.vue'

const examDetailModal = ref(null)
const selectedExam = ref(null)

// Métodos para manejar eventos
const onViewExam = (exam) => {
  console.log('📋 Ver examen:', exam.titleEs)
  selectedExam.value = exam
  // Aquí podrías abrir un modal o navegar a otra vista
}

const onViewMedia = (media) => {
  console.log('🎬 Ver multimedia:', {
    tipo: media.type,
    titulo: media.captionEs,
    ruta: media.path
  })
  
  selectedMedia.value = media
  
  // Mostrar información del multimedia
  const tipoTexto = {
    'IMAGE': '🖼️ Imagen',
    'VIDEO': '🎥 Video',
    'AUDIO': '🔊 Audio',
    'PDF': '📄 Documento PDF'
  }[media.type] || '📁 Archivo'
  
  alert(`${tipoTexto}: ${media.captionEs || 'Sin título'}\n\nRuta: ${media.path}\n\n(En una versión futura, esto se reproducirá o mostrará directamente)`)
}

// Props
const props = defineProps({
  modelPath: {
    type: String,
    default: '/models/human_body.glb'
  }
})

// Emits
const emit = defineEmits(['regionSelected'])

// Referencias
const rendererRef = ref(null)
const controlsRef = ref(null)

// Estado
const selectedRegion = ref(null)
const autoRotate = ref(true)
const camera = ref(null)
const controls = ref(null)

// Event handlers
const onRegionSelected = (region) => {
  console.log('📍 Región seleccionada en HumanBody:', region)
  selectedRegion.value = region
  emit('regionSelected', region)
}

const onClearSelection = () => {
  console.log('🗑️ Limpiando selección')
  selectedRegion.value = null
  if (rendererRef.value && rendererRef.value.clearSelection) {
    rendererRef.value.clearSelection()
  }
}

const onExploreRegion = (region) => {
  console.log('🔍 Explorando región:', region.name)
  emit('regionSelected', region)
}

const onZoomIn = (zoomLevel) => {
  console.log('🔍 Zoom in:', zoomLevel)
}

const onZoomOut = (zoomLevel) => {
  console.log('🔍 Zoom out:', zoomLevel)
}

const onResetView = () => {
  if (rendererRef.value && rendererRef.value.resetView) {
    rendererRef.value.resetView()
  }
}

const onToggleRotation = (isAutoRotating) => {
  autoRotate.value = isAutoRotating
  if (rendererRef.value && rendererRef.value.setAutoRotate) {
    rendererRef.value.setAutoRotate(isAutoRotating)
  }
}

const onModelLoaded = (model) => {
  console.log('✅ Modelo cargado:', model)
  // Una vez que el modelo está cargado, podemos obtener la cámara y controles del renderizador
  if (rendererRef.value) {
    camera.value = rendererRef.value.getCamera()
    controls.value = rendererRef.value.getControls()
    
    // Actualizar la cámara y controles en los controles de navegación
    if (controlsRef.value) {
      if (controlsRef.value.updateCamera) {
        controlsRef.value.updateCamera(camera.value)
      }
      if (controlsRef.value.updateControls) {
        controlsRef.value.updateControls(controls.value)
      }
    }
  }
}

// Exponer métodos para acceder a la cámara y controles
const getCamera = () => camera.value
const getControls = () => controls.value

defineExpose({
  getCamera,
  getControls
})
</script>

<style scoped>
/* Estilos igual que antes */
.human-body-3d-card {
  width: 95vw;
  height: 32vw;
  max-width: 1400px;
  margin: 10px auto;
  display: flex;
  flex-direction: column;
  min-height: 450px;
  max-height: 1500px;
  position: relative;
}

.card-header-responsive {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  min-height: 60px;
  padding: 12px 16px !important;
}

.header-left {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 200px;
}

.title-text {
  font-size: 1.25rem;
  font-weight: bold;
}

.model-container {
  position: relative;
  height: 100%;
  overflow: hidden;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 0 0 8px 8px;
  flex: 1;
}

/* Responsivo */
@media (max-width: 768px) {
  .human-body-3d-card {
    width: 92vw;
    max-height: 500px;
    margin: 8px auto;
  }
  
  .card-header-responsive {
    min-height: 50px;
    padding: 8px 12px !important;
  }
  
  .title-text {
    font-size: 1.1rem;
  }
}

@media (max-width: 600px) {
  .human-body-3d-card {
    width: 94vw;
    max-height: 450px;
    margin: 6px auto;
    min-height: 400px;
  }
  
  .card-header-responsive {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
    min-height: auto;
  }
  
  .header-left {
    min-width: auto;
    justify-content: center;
  }
  
  .title-text {
    font-size: 1rem;
    text-align: center;
  }
}

@media (max-width: 480px) {
  .human-body-3d-card {
    width: 96vw;
    max-height: 400px;
    min-height: 350px;
  }
  
  .title-text {
    font-size: 0.9rem;
  }
}
</style>