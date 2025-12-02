// src/composables/BodyRegionHighlighter.js
import { ref } from 'vue'
import * as THREE from 'three'

export function useBodyRegionHighlighter() {
  const selectedRegion = ref(null)
  const originalMaterials = new Map()
  let currentHighlightedMesh = null
  
  // Mapeo de meshes a regiones del cuerpo
  const regionMapping = {
    'VH_M_skinLegR': { 
      name: 'Pierna Derecha', 
      color: 0x4CAF50, // Verde
      bodyPartId: 6,
      system: 'osteomuscular'
    },
    'VH_M_skinLegL': { 
      name: 'Pierna Izquierda', 
      color: 0x4CAF50, // Verde
      bodyPartId: 7,
      system: 'osteomuscular'
    },
    'VH_M_skinTorso': { 
      name: 'Tórax y Abdomen', 
      color: 0xF44336, // Rojo
      bodyPartId: 3,
      system: 'cardiovascular'
    },
    'VH_M_skinArmR': { 
      name: 'Brazo Derecho', 
      color: 0x2196F3, // Azul
      bodyPartId: 4,
      system: 'osteomuscular'
    },
    'VH_M_skinArmL': { 
      name: 'Brazo Izquierdo', 
      color: 0x2196F3, // Azul
      bodyPartId: 5,
      system: 'osteomuscular'
    },
    'VH_M_skinHead': { 
      name: 'Cabeza y Cuello', 
      color: 0xFF9800, // Naranja
      bodyPartId: 2,
      system: 'neurologico'
    }
  }

  const init = () => {
    console.log('✅ BodyRegionHighlighter inicializado')
  }

  const setupModelMeshes = (model) => {
    if (!model) return
    
    console.log('🔍 Configurando mallas del modelo...')
    
    model.traverse((child) => {
      if (child.isMesh) {
        // Buscar si este mesh está en nuestro mapeo
        const regionInfo = regionMapping[child.name]
        
        if (regionInfo) {
          console.log(`🎯 Mesh encontrado: ${child.name} -> ${regionInfo.name}`)
          
          // Marcar como clickable
          child.userData.clickable = true
          child.userData.region = regionInfo
          
          // Guardar material original
          if (!originalMaterials.has(child.uuid)) {
            originalMaterials.set(child.uuid, {
              material: child.material.clone(),
              mesh: child
            })
          }
        }
      }
    })
    
    console.log(`📊 Total de mallas configuradas: ${originalMaterials.size}`)
  }

  const highlightMesh = (mesh) => {
    if (!mesh || !mesh.userData.region) {
      console.log('⚠️ Mesh no válido para resaltar')
      return null
    }
    
    console.log(`🎨 Resaltando: ${mesh.userData.region.name}`)
    
    // Si ya hay una malla resaltada, restaurar su material primero
    if (currentHighlightedMesh && currentHighlightedMesh !== mesh) {
      restoreOriginalMaterial(currentHighlightedMesh)
    }
    
    // Guardar referencia a la región seleccionada
    selectedRegion.value = mesh.userData.region
    currentHighlightedMesh = mesh
    
    // Crear material de resaltado
    const highlightMaterial = new THREE.MeshPhongMaterial({
      color: mesh.userData.region.color,
      transparent: true,
      opacity: 0.7,
      shininess: 50,
      specular: 0x444444
    })
    
    // Aplicar material de resaltado
    mesh.material = highlightMaterial
    
    return mesh.userData.region
  }

  const restoreOriginalMaterial = (mesh) => {
    if (!mesh) return
    
    const original = originalMaterials.get(mesh.uuid)
    if (original) {
      mesh.material = original.material
      console.log(`🔄 Material restaurado para: ${mesh.name}`)
    }
  }

  const clearHighlight = () => {
    console.log(`🗑️ Limpiando resaltado...`)
    
    // Restaurar material de la malla actualmente resaltada
    if (currentHighlightedMesh) {
      restoreOriginalMaterial(currentHighlightedMesh)
      currentHighlightedMesh = null
    }
    
    // Limpiar referencia a la región
    selectedRegion.value = null
  }

  const handleMeshClick = (mesh, event) => {
    console.log('🖱️ Click detectado en mesh:', mesh?.name)
    
    if (!mesh || !mesh.userData?.clickable) {
      console.log('❌ Mesh no clickable')
      return null
    }
    
    console.log(`✅ Mesh clickable: ${mesh.name} -> ${mesh.userData.region.name}`)
    
    // Si se hace click en la misma malla, deseleccionar
    if (currentHighlightedMesh === mesh) {
      console.log('🔄 Click en la misma región, deseleccionando...')
      clearHighlight()
      return null
    }
    
    // Resaltar la nueva malla
    const region = highlightMesh(mesh)
    
    return region
  }

  return {
    selectedRegion,
    init,
    setupModelMeshes,
    highlightMesh,
    clearHighlight,
    handleMeshClick
  }
}