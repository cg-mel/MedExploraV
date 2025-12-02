import { ref } from 'vue'
import { Raycaster, Vector2 } from 'three'

export function useModelInteractions() {
  const raycaster = new Raycaster()
  const mouse = new Vector2()
  const selectedRegion = ref(null)
  const isDragging = ref(false)
  const previousMousePosition = ref({ x: 0, y: 0 })

  // Regiones anatómicas configurables
  const anatomicalRegions = [
    { name: 'Cabeza', meshes: ['head', 'skull', 'face'], color: 0xff6b6b },
    { name: 'Cuello', meshes: ['neck', 'throat'], color: 0x4ecdc4 },
    { name: 'Tórax', meshes: ['chest', 'thorax', 'ribs'], color: 0x45b7d1 },
    { name: 'Abdomen', meshes: ['abdomen', 'stomach'], color: 0x96ceb4 },
    { name: 'Extremidades Superiores', meshes: ['arm', 'hand', 'shoulder'], color: 0xfeca57 },
    { name: 'Extremidades Inferiores', meshes: ['leg', 'foot', 'hip'], color: 0xff9ff3 },
    { name: 'Genitales', meshes: ['pelvis', 'genitals'], color: 0x54a0ff }
  ]

  const detectRegion = (meshName) => {
    const lowerName = meshName.toLowerCase()
    return anatomicalRegions.find(region => 
      region.meshes.some(mesh => lowerName.includes(mesh.toLowerCase()))
    )
  }

  const setupModelInteractions = (model) => {
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = true
        child.userData.clickable = true
        child.userData.region = detectRegion(child.name)
      }
    })
  }

  const handleMouseDown = (event) => {
    isDragging.value = true
    previousMousePosition.value = {
      x: event.clientX,
      y: event.clientY
    }
  }

  const handleMouseMove = (event, controls) => {
    if (!isDragging.value) return
    
    const deltaMove = {
      x: event.clientX - previousMousePosition.value.x,
      y: event.clientY - previousMousePosition.value.y
    }
    
    // SOLO MOVIMIENTO (traslación) - sin rotación
    if (controls) {
      controls.position.x -= deltaMove.x * 0.01
      controls.position.y += deltaMove.y * 0.01
      controls.update()
    }
    
    previousMousePosition.value = {
      x: event.clientX,
      y: event.clientY
    }
  }

  const handleMouseUp = (event, containerRef, emit) => {
    isDragging.value = false
    
    const moveThreshold = 5
    const deltaX = Math.abs(event.clientX - previousMousePosition.value.x)
    const deltaY = Math.abs(event.clientY - previousMousePosition.value.y)
    
    if (deltaX < moveThreshold && deltaY < moveThreshold) {
      handleClick(event, containerRef, emit)
    }
  }

  const handleClick = (event, containerRef, camera, scene, emit) => {
    if (!containerRef.value || !camera || !scene) return
    
    const rect = containerRef.value.getBoundingClientRect()
    const clientX = event.clientX || event.pageX
    const clientY = event.clientY || event.pageY
    
    mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1
    mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1
    
    raycaster.setFromCamera(mouse, camera)
    
    const intersects = raycaster.intersectObjects(scene.children, true)
    
    if (intersects.length > 0) {
      const clickedObject = intersects[0].object
      
      if (clickedObject.userData.clickable && clickedObject.userData.region) {
        selectedRegion.value = clickedObject.userData.region
        highlightRegion(clickedObject)
        emit('regionSelected', selectedRegion.value)
      }
    }
  }

  const highlightRegion = (mesh) => {
    if (!mesh.userData.originalMaterial) {
      mesh.userData.originalMaterial = mesh.material
    }
    
    const highlightMaterial = new THREE.MeshPhongMaterial({
      color: 0xffff00,
      transparent: true,
      opacity: 0.7
    })
    
    mesh.material = highlightMaterial
  }

  const clearSelection = (scene) => {
    if (selectedRegion.value && scene) {
      scene.traverse((child) => {
        if (child.isMesh && child.userData.originalMaterial) {
          child.material = child.userData.originalMaterial
          delete child.userData.originalMaterial
        }
      })
      selectedRegion.value = null
    }
  }

  return {
    selectedRegion,
    isDragging,
    anatomicalRegions,
    setupModelInteractions,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleClick,
    clearSelection,
    highlightRegion
  }
}