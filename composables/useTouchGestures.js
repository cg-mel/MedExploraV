import { ref } from 'vue'

export function useTouchGestures() {
  const isDragging = ref(false)
  const isRotatingTouch = ref(false)
  const previousMousePosition = ref({ x: 0, y: 0, angle: 0 })

  const handleTouchStart = (event, controls) => {
    event.preventDefault()
    
    if (event.touches.length === 1) {
      // Un dedo - preparar para movimiento
      isDragging.value = true
      isRotatingTouch.value = false
      previousMousePosition.value = {
        x: event.touches[0].clientX,
        y: event.touches[0].clientY
      }
    } else if (event.touches.length === 2) {
      // Dos dedos - rotación
      isDragging.value = true
      isRotatingTouch.value = true
      
      const [t1, t2] = event.touches
      const deltaX = t2.clientX - t1.clientX
      const deltaY = t2.clientY - t1.clientY
      
      previousMousePosition.value = {
        x: (t1.clientX + t2.clientX) / 2,
        y: (t1.clientY + t2.clientY) / 2,
        angle: Math.atan2(deltaY, deltaX)
      }
    }
  }

  const handleTouchMove = (event, camera, controls, model) => {
    if (!isDragging.value) return
    event.preventDefault()

    if (event.touches.length === 1 && !isRotatingTouch.value) {
      // 1 dedo → PAN
      const touch = event.touches[0]
      const deltaX = touch.clientX - previousMousePosition.value.x
      const deltaY = touch.clientY - previousMousePosition.value.y

      // Movimiento suave
      if (camera) {
        camera.position.x -= deltaX * 0.01
        camera.position.y += deltaY * 0.01
      }

      previousMousePosition.value = {
        x: touch.clientX,
        y: touch.clientY
      }

      if (controls) {
        controls.update()
      }
    } else if (event.touches.length === 2) {
      // 2 dedos → ROTACIÓN
      const [t1, t2] = event.touches
      const angle = Math.atan2(t2.clientY - t1.clientY, t2.clientX - t1.clientX)
      const angleDelta = angle - previousMousePosition.value.angle

      if (model) {
        // Rotación en el eje Y (izquierda-derecha)
        model.rotation.y += angleDelta * 3
      }

      previousMousePosition.value = {
        x: (t1.clientX + t2.clientX) / 2,
        y: (t1.clientY + t2.clientY) / 2,
        angle: angle
      }
    }
  }

  const handleTouchEnd = () => {
    isDragging.value = false
    isRotatingTouch.value = false
  }

  return {
    isDragging,
    isRotatingTouch,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd
  }
}