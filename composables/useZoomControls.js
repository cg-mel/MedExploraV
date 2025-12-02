import { ref } from 'vue'

export function useZoomControls(camera, controls) {
  const zoomLevel = ref(0)
  const minZoom = -1
  const maxZoom = 8
  const zoomStep = 1

  const initialCameraPosition = { x: 0, y: 0, z: 3.0 }

  // Función para calcular posición de cámara basada en zoom level
  const calculateCameraPosition = (zoom) => {
    const baseDistance = 3.0
    const zoomFactor = Math.pow(0.8, zoom)
    return baseDistance * zoomFactor
  }

  const zoomIn = () => {
    if (zoomLevel.value < maxZoom && camera) {
      zoomLevel.value += zoomStep
      updateCameraZoom()
      return zoomLevel.value
    }
    return zoomLevel.value
  }

  const zoomOut = () => {
    if (zoomLevel.value > minZoom && camera) {
      zoomLevel.value -= zoomStep
      updateCameraZoom()
      return zoomLevel.value
    }
    return zoomLevel.value
  }

  const updateCameraZoom = () => {
    if (!camera) return
    const newDistance = calculateCameraPosition(zoomLevel.value)
    camera.position.z = newDistance
    if (controls) {
      controls.update()
    }
  }

  const resetZoom = () => {
    zoomLevel.value = 0
    if (camera) {
      camera.position.set(initialCameraPosition.x, initialCameraPosition.y, initialCameraPosition.z)
    }
    if (controls) {
      controls.update()
    }
  }

  const setCamera = (newCamera) => {
    camera = newCamera
  }

  const setControls = (newControls) => {
    controls = newControls
  }

  return {
    zoomLevel,
    minZoom,
    maxZoom,
    zoomIn,
    zoomOut,
    resetZoom,
    updateCameraZoom,
    setCamera,
    setControls
  }
}