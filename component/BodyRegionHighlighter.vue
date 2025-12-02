<template>
  <!-- Este componente es lógico, no tiene template -->
</template>

<script setup>
import { ref, watch } from 'vue'
import * as THREE from 'three'
import { BODY_REGIONS, detectRegionFromMesh } from './BodyRegions.js'

// Props
const props = defineProps({
  scene: {
    type: Object,
    default: null
  },
  selectedRegionId: {
    type: String,
    default: null
  },
  highlightColor: {
    type: Number,
    default: 0xffff00 // Amarillo por defecto
  },
  highlightOpacity: {
    type: Number,
    default: 0.7
  }
})

// Emits
const emit = defineEmits(['regionClicked'])

// Variables internas
const originalMaterials = new Map() // Para almacenar materiales originales
const currentHighlightedMeshes = new Set() // Para rastrear mallas resaltadas

// Método para limpiar resaltado
const clearHighlight = () => {
  for (const mesh of currentHighlightedMeshes) {
    if (originalMaterials.has(mesh)) {
      mesh.material = originalMaterials.get(mesh)
      originalMaterials.delete(mesh)
    }
  }
  currentHighlightedMeshes.clear()
}

// Método para resaltar una región específica
const highlightRegion = (regionId) => {
  if (!props.scene || !regionId) return
  
  clearHighlight()
  
  const region = BODY_REGIONS[regionId.toUpperCase()] || getRegionById(regionId)
  if (!region) return
  
  // Recorrer toda la escena buscando mallas que pertenezcan a la región
  props.scene.traverse((object) => {
    if (object.isMesh && object.userData.clickable !== false) {
      const regionFromMesh = detectRegionFromMesh(object.name) || object.userData.region
      
      if (regionFromMesh && regionFromMesh.id === region.id) {
        // Guardar material original
        if (!originalMaterials.has(object)) {
          originalMaterials.set(object, object.material)
        }
        
        // Crear material de resaltado
        const highlightMaterial = new THREE.MeshPhongMaterial({
          color: props.highlightColor,
          transparent: true,
          opacity: props.highlightOpacity,
          shininess: 100,
          specular: 0x222222
        })
        
        // Aplicar material de resaltado
        object.material = highlightMaterial
        currentHighlightedMeshes.add(object)
        
        // Añadir evento de click a la malla
        object.userData.onClick = () => {
          emit('regionClicked', region)
        }
      }
    }
  })
}

// Método para resaltar por clic directo en mesh
const highlightMesh = (mesh) => {
  if (!mesh || !props.scene) return
  
  clearHighlight()
  
  // Buscar región a la que pertenece el mesh
  const region = detectRegionFromMesh(mesh.name) || mesh.userData.region
  if (!region) return
  
  // Resaltar toda la región
  highlightRegion(region.id)
  return region
}

// Método para preparar todas las mallas del modelo
const prepareModelMeshes = (model) => {
  if (!model) return
  
  model.traverse((object) => {
    if (object.isMesh) {
      // Marcar como clickable
      object.userData.clickable = true
      
      // Detectar y asignar región
      const region = detectRegionFromMesh(object.name)
      if (region) {
        object.userData.region = region
        object.userData.regionId = region.id
      }
      
      // Añadir interactividad
      object.cursor = 'pointer'
      
      // Mejorar apariencia visual
      if (object.material) {
        object.material.shininess = 30
        object.material.specular = new THREE.Color(0x111111)
      }
    }
  })
}

// Watcher para cambiar región seleccionada
watch(() => props.selectedRegionId, (newRegionId) => {
  if (newRegionId) {
    highlightRegion(newRegionId)
  } else {
    clearHighlight()
  }
})

// Exponer métodos
defineExpose({
  clearHighlight,
  highlightRegion,
  highlightMesh,
  prepareModelMeshes
})
</script>