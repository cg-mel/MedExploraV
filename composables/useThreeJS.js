import { onUnmounted } from 'vue'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export function useThreeJS(containerRef) {
  let scene = null
  let camera = null
  let renderer = null
  let controls = null
  let model = null
  let animationId = null
  let autoRotate = true
  let isInitialized = false

  const initialCameraPosition = { x: 0, y: 0, z: 3.0 }
  const initialControlsTarget = { x: 0, y: 0, z: 0 }

  const init = () => {
    if (isInitialized || !containerRef.value) return
    
    // Escena
    scene = new THREE.Scene()
    scene.background = new THREE.Color(0xf8f9fa)
    
    // Cámara
    camera = new THREE.PerspectiveCamera(
      45, // Ángulo más amplio
      containerRef.value.clientWidth / containerRef.value.clientHeight,
      0.1,
      1000
    )
    camera.position.set(initialCameraPosition.x, initialCameraPosition.y, initialCameraPosition.z)
    
    // Renderer
    renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'high-performance'
    })
    renderer.setSize(containerRef.value.clientWidth, containerRef.value.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    containerRef.value.appendChild(renderer.domElement)
    
    // Controles OrbitControls
    controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.25
    controls.enableZoom = false // Deshabilitar zoom con rueda
    controls.enablePan = true
    controls.enableRotate = true
    controls.autoRotate = autoRotate
    controls.autoRotateSpeed = 2.0
    controls.target.set(initialControlsTarget.x, initialControlsTarget.y, initialControlsTarget.z)
    controls.minDistance = 0.5
    controls.maxDistance = 5
    controls.update()
    
    // Luces
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambientLight)
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(10, 15, 10)
    directionalLight.castShadow = true
    directionalLight.shadow.mapSize.width = 2048
    directionalLight.shadow.mapSize.height = 2048
    scene.add(directionalLight)
    
    const backLight = new THREE.DirectionalLight(0xffffff, 0.3)
    backLight.position.set(-10, -5, -10)
    scene.add(backLight)
    
    isInitialized = true
    
    return { scene, camera, renderer, controls }
  }

  const loadModel = (modelPath, onProgress, onError) => {
    const loader = new GLTFLoader()
    
    return new Promise((resolve, reject) => {
      loader.load(
        modelPath,
        (gltf) => {
          model = gltf.scene
          
          // Ajustar escala y posición
          model.scale.set(1, 1, 1)
          model.position.set(0, 0, 0)
          
          // Habilitar sombras para todas las mallas
          model.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true
              child.receiveShadow = true
            }
          })
          
          scene.add(model)
          
          // Calcular centro del modelo para los controles
          const box = new THREE.Box3().setFromObject(model)
          const center = box.getCenter(new THREE.Vector3())
          const size = box.getSize(new THREE.Vector3())
          
          // Ajustar controles al centro del modelo
          if (controls) {
            controls.target.copy(center)
            controls.update()
          }
          
          // Ajustar distancia de cámara basada en tamaño del modelo
          const maxDim = Math.max(size.x, size.y, size.z)
          const cameraDistance = maxDim * 1.5
          
          if (camera) {
            camera.position.z = cameraDistance
            camera.lookAt(center)
          }
          
          resolve(model)
        },
        onProgress,
        (error) => {
          console.error('Error cargando modelo:', error)
          if (onError) onError(error)
          reject(error)
        }
      )
    })
  }

  const createTestModel = () => {
    // Crear un modelo humanoide básico para pruebas
    const group = new THREE.Group()
    
    // Cabeza (esfera)
    const headGeometry = new THREE.SphereGeometry(0.3, 32, 32)
    const headMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xff6b6b,
      transparent: true,
      opacity: 0.8
    })
    const head = new THREE.Mesh(headGeometry, headMaterial)
    head.position.y = 1.5
    head.castShadow = true
    head.name = 'head'
    group.add(head)
    
    // Torso (cilindro)
    const torsoGeometry = new THREE.CylinderGeometry(0.4, 0.5, 1.2, 32)
    const torsoMaterial = new THREE.MeshPhongMaterial({ 
      color: 0x45b7d1,
      transparent: true,
      opacity: 0.8
    })
    const torso = new THREE.Mesh(torsoGeometry, torsoMaterial)
    torso.position.y = 0.6
    torso.castShadow = true
    torso.name = 'chest'
    group.add(torso)
    
    // Brazos
    const armGeometry = new THREE.CylinderGeometry(0.1, 0.12, 0.8, 32)
    const armMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xfeca57,
      transparent: true,
      opacity: 0.8
    })
    
    // Brazo izquierdo
    const leftArm = new THREE.Mesh(armGeometry, armMaterial)
    leftArm.position.set(0.5, 0.7, 0)
    leftArm.rotation.z = Math.PI / 6
    leftArm.castShadow = true
    leftArm.name = 'arm_left'
    group.add(leftArm)
    
    // Brazo derecho
    const rightArm = new THREE.Mesh(armGeometry, armMaterial)
    rightArm.position.set(-0.5, 0.7, 0)
    rightArm.rotation.z = -Math.PI / 6
    rightArm.castShadow = true
    rightArm.name = 'arm_right'
    group.add(rightArm)
    
    // Piernas
    const legGeometry = new THREE.CylinderGeometry(0.15, 0.18, 1, 32)
    const legMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xff9ff3,
      transparent: true,
      opacity: 0.8
    })
    
    // Pierna izquierda
    const leftLeg = new THREE.Mesh(legGeometry, legMaterial)
    leftLeg.position.set(0.2, -0.5, 0)
    leftLeg.castShadow = true
    leftLeg.name = 'leg_left'
    group.add(leftLeg)
    
    // Pierna derecha
    const rightLeg = new THREE.Mesh(legGeometry, legMaterial)
    rightLeg.position.set(-0.2, -0.5, 0)
    rightLeg.castShadow = true
    rightLeg.name = 'leg_right'
    group.add(rightLeg)
    
    model = group
    scene.add(model)
    
    // Ajustar controles al centro del modelo
    if (controls) {
      controls.target.set(0, 0.6, 0)
      controls.update()
    }
    
    return model
  }

  const animate = () => {
    const render = () => {
      animationId = requestAnimationFrame(render)
      if (controls) {
        controls.update()
      }
      if (renderer && scene && camera) {
        renderer.render(scene, camera)
      }
    }
    render()
  }

  const resetView = () => {
    if (camera && controls) {
      // Resetear cámara a posición inicial
      camera.position.set(initialCameraPosition.x, initialCameraPosition.y, initialCameraPosition.z)
      camera.lookAt(initialControlsTarget.x, initialControlsTarget.y, initialControlsTarget.z)
      
      // Resetear controles
      controls.reset()
      controls.target.set(initialControlsTarget.x, initialControlsTarget.y, initialControlsTarget.z)
      controls.update()
      
      // Resetear modelo si existe
      if (model) {
        model.rotation.set(0, 0, 0)
        model.position.set(0, 0, 0)
      }
    }
  }

  const setAutoRotate = (value) => {
    autoRotate = value
    if (controls) {
      controls.autoRotate = autoRotate
    }
  }

  const toggleAutoRotate = () => {
    autoRotate = !autoRotate
    if (controls) {
      controls.autoRotate = autoRotate
    }
    return autoRotate
  }

  const zoomIn = () => {
    if (camera) {
      camera.position.z *= 0.9
      if (controls) controls.update()
    }
  }

  const zoomOut = () => {
    if (camera) {
      camera.position.z *= 1.1
      if (controls) controls.update()
    }
  }

  const handleResize = () => {
    if (!containerRef.value || !camera || !renderer) return
    
    camera.aspect = containerRef.value.clientWidth / containerRef.value.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(containerRef.value.clientWidth, containerRef.value.clientHeight)
  }

  const dispose = () => {
    if (animationId) {
      cancelAnimationFrame(animationId)
    }
    if (renderer) {
      renderer.dispose()
    }
  }

  const getScene = () => scene
  const getCamera = () => camera
  const getRenderer = () => renderer
  const getControls = () => controls
  const getModel = () => model
  const getAutoRotate = () => autoRotate

  onUnmounted(() => {
    dispose()
  })

  return {
    getScene,
    getCamera,
    getRenderer,
    getControls,
    getModel,
    getAutoRotate,
    init,
    loadModel,
    createTestModel,
    animate,
    resetView,
    zoomIn,
    zoomOut,
    setAutoRotate,
    toggleAutoRotate,
    handleResize,
    dispose
  }
}