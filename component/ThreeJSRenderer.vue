<template>
  <div
    ref="containerRef"
    class="threejs-container"
    @mousedown="onMouseDown"
    @mousemove="onMouseMove"
    @mouseup="onMouseUp"
    @wheel="onWheel"
    @touchstart="onTouchStart"
    @touchmove="onTouchMove"
    @touchend="onTouchEnd"
  >
    <!-- Loading overlay -->
    <div v-if="isLoading" class="loading-overlay">
      <v-progress-circular indeterminate color="primary" />
      <span class="ml-3">Cargando modelo...</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { Raycaster, Vector2 } from 'three'
import { useThreeJS } from '@/composables/useThreeJS'
import { useTouchGestures } from '@/composables/useTouchGestures'
import { useBodyRegionHighlighter } from '@/composables/useRegionHighlighter'

const props = defineProps({
  modelPath: {
    type: String,
    default: '/models/human_body.glb'
  },
  selectedRegionId: {
    type: String,
    default: null
  }
})

const emit = defineEmits(['regionSelected', 'modelLoaded', 'meshClicked', 'loadingChanged'])

const containerRef = ref(null)
const isLoading = ref(false)

// Inicializar composables
const { 
  getScene, getCamera, getRenderer, getControls, getModel, getAutoRotate,
  init, loadModel, createTestModel, animate, resetView, zoomIn, zoomOut, 
  setAutoRotate, toggleAutoRotate, handleResize 
} = useThreeJS(containerRef)

const {
  handleTouchStart, handleTouchMove, handleTouchEnd
} = useTouchGestures()

// Inicializar el highlighter
const bodyRegionHighlighter = useBodyRegionHighlighter()

// Variables de interacción
const raycaster = new Raycaster()
const mouse = new Vector2()
const isDragging = ref(false)
const previousMousePosition = ref({ x: 0, y: 0 })

// Preparar modelo
const prepareModel = (model) => {
  if (!model) return
  
  console.log('🔄 Preparando modelo para interacción...')
  
  // Configurar highlighter
  bodyRegionHighlighter.setupModelMeshes(model)
  
  const camera = getCamera()
  if (camera) {
    // Guardar la posición inicial REAL
    window.initialCameraPosition = {
      x: camera.position.x,
      y: camera.position.y,
      z: camera.position.z
    }
    console.log('📷 Posición inicial guardada:', window.initialCameraPosition)
  }
  
  emit('modelLoaded', model)
}

// Event handlers corregidos
const onMouseDown = (event) => {
  event.preventDefault()
  isDragging.value = true
  previousMousePosition.value = {
    x: event.clientX,
    y: event.clientY
  }
  console.log('🖱️ Mouse down - arrastre iniciado')
}

const onMouseMove = (event) => {
  if (!isDragging.value) return
  
  const deltaMove = {
    x: event.clientX - previousMousePosition.value.x,
    y: event.clientY - previousMousePosition.value.y
  }
  
  // Rotación con OrbitControls (funciona automáticamente al arrastrar)
  const controls = getControls()
  if (controls) {
    // Desactivar auto-rotación durante interacción manual
    controls.autoRotate = false
  }
  
  previousMousePosition.value = {
    x: event.clientX,
    y: event.clientY
  }
}

const onMouseUp = (event) => {
  event.preventDefault()
  
  const wasDragging = isDragging.value
  isDragging.value = false
  
  const controls = getControls()
  if (controls) {
    // Restaurar auto-rotación si estaba activa
    controls.autoRotate = getAutoRotate()
  }
  
  console.log('🖱️ Mouse up - arrastre terminado')
  
  // Solo detectar click si no fue un drag significativo
  if (wasDragging) {
    const moveThreshold = 5
    const deltaX = Math.abs(event.clientX - previousMousePosition.value.x)
    const deltaY = Math.abs(event.clientY - previousMousePosition.value.y)
    
    if (deltaX < moveThreshold && deltaY < moveThreshold) {
      console.log('🎯 Click detectado (no arrastre)')
      handleClick(event)
    } else {
      console.log('↕️ Fue un arrastre, no un click')
    }
  }
}

const handleClick = (event) => {
  if (!containerRef.value) {
    console.log('❌ No hay containerRef')
    return
  }
  
  const scene = getScene()
  const camera = getCamera()
  if (!scene || !camera) {
    console.log('❌ No hay escena o cámara')
    return
  }
  
  const rect = containerRef.value.getBoundingClientRect()
  
  // Calcular coordenadas normalizadas del mouse
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  
  console.log(`📍 Coordenadas mouse: x=${mouse.x.toFixed(2)}, y=${mouse.y.toFixed(2)}`)
  
  raycaster.setFromCamera(mouse, camera)
  
  // Buscar intersecciones con TODOS los objetos de la escena
  const intersects = raycaster.intersectObjects(scene.children, true)
  
  console.log(`🔍 Intersecciones encontradas: ${intersects.length}`)
  
  if (intersects.length > 0) {
    const clickedObject = intersects[0].object
    
    console.log('🎯 Objeto clickeado:', {
      name: clickedObject.name,
      type: clickedObject.type,
      clickable: clickedObject.userData?.clickable,
      region: clickedObject.userData?.region?.name
    })
    
    // Usar highlighter para manejar el click
    if (bodyRegionHighlighter.handleMeshClick) {
      const region = bodyRegionHighlighter.handleMeshClick(clickedObject, event)
      if (region) {
        console.log('✅ Región seleccionada:', region)
        emit('regionSelected', region)
      }
    }
    
    emit('meshClicked', clickedObject)
  } else {
    console.log('❌ No se encontraron intersecciones')
  }
}

const onWheel = (event) => {
  event.preventDefault()
  // Zoom manejado por botones, no por rueda
}

const onTouchStart = (event) => {
  event.preventDefault()
  const controls = getControls()
  handleTouchStart(event, controls)
}

const onTouchMove = (event) => {
  event.preventDefault()
  const camera = getCamera()
  const controls = getControls()
  const model = getModel()
  handleTouchMove(event, camera, controls, model)
}

const onTouchEnd = (event) => {
  event.preventDefault()
  handleTouchEnd()
  
  // Detectar toque para selección
  if (event.touches.length === 0) {
    handleClick(event.changedTouches[0])
  }
}

// Métodos para controles externos
const doZoomIn = () => {
  zoomIn()
}

const doZoomOut = () => {
  zoomOut()
}

const doResetView = () => {
  resetView()
}

const doSetAutoRotate = (value) => {
  setAutoRotate(value)
}

const doToggleAutoRotate = () => {
  return toggleAutoRotate()
}

// Método para limpiar selección
const clearSelection = () => {
  bodyRegionHighlighter.clearHighlight()
}

// Inicialización mejorada
onMounted(async () => {
  if (containerRef.value) {
    isLoading.value = true
    emit('loadingChanged', true)
    
    try {
      console.log('🚀 Inicializando Three.js...')
      init()
      animate()
      
      // Cargar modelo
      try {
        console.log('📦 Cargando modelo desde:', props.modelPath)
        const model = await loadModel(props.modelPath)
        prepareModel(model)
      } catch (error) {
        console.log('⚠️ Error cargando modelo, creando modelo de prueba:', error)
        const model = createTestModel()
        prepareModel(model)
      }
      
      // Manejar redimensionamiento
      window.addEventListener('resize', handleResize)
      
    } catch (error) {
      console.error('❌ Error inicializando Three.js:', error)
    } finally {
      isLoading.value = false
      emit('loadingChanged', false)
    }
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})

// Exponer métodos
defineExpose({
  zoomIn: doZoomIn,
  zoomOut: doZoomOut,
  resetView: doResetView,
  setAutoRotate: doSetAutoRotate,
  toggleAutoRotate: doToggleAutoRotate,
  clearSelection,
  getScene,
  getCamera,
  getControls,
  getModel
})
</script>

<style scoped>
.threejs-container {
  width: 100%;
  height: 100%;
  cursor: grab;
  position: relative;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.threejs-container:active {
  cursor: grabbing;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.9);
  z-index: 100;
  font-size: 1.1rem;
  color: #333;
  flex-direction: column;
  gap: 16px;
}
</style>