// Definición de regiones anatómicas con sus propiedades
export const BODY_REGIONS = {
  HEAD: {
    id: 'head',
    name: 'Cabeza',
    color: 0xff6b6b, // Rojo
    meshes: ['head', 'skull', 'face', 'brain', 'cabeza', 'craneo', 'rostro'],
    description: 'Parte superior del cuerpo que contiene el cerebro, ojos, nariz, boca y orejas.',
    systems: ['Nervioso', 'Sensorial']
  },
  NECK: {
    id: 'neck',
    name: 'Cuello',
    color: 0x4ecdc4, // Turquesa
    meshes: ['neck', 'throat', 'cervical', 'trachea', 'esophagus', 'cuello', 'garganta'],
    description: 'Conecta la cabeza con el torso, contiene la tráquea, esófago y vértebras cervicales.',
    systems: ['Respiratorio', 'Digestivo']
  },
  CHEST: {
    id: 'chest',
    name: 'Tórax',
    color: 0x45b7d1, // Azul claro
    meshes: ['chest', 'thorax', 'ribs', 'lungs', 'heart', 'pecho', 'torax', 'pulmones', 'corazon'],
    description: 'Contiene los pulmones, corazón y protege los órganos vitales con las costillas.',
    systems: ['Respiratorio', 'Cardiovascular']
  },
  ABDOMEN: {
    id: 'abdomen',
    name: 'Abdomen',
    color: 0x96ceb4, // Verde claro
    meshes: ['abdomen', 'stomach', 'intestines', 'liver', 'kidneys', 'abdomen', 'estomago', 'higado'],
    description: 'Contiene los órganos digestivos y excretores como estómago, hígado e intestinos.',
    systems: ['Digestivo', 'Excretor']
  },
  PELVIS: {
    id: 'pelvis',
    name: 'Pelvis',
    color: 0x54a0ff, // Azul
    meshes: ['pelvis', 'hips', 'bladder', 'reproductive', 'pelvis', 'caderas'],
    description: 'Estructura ósea que protege los órganos reproductivos y urinarios.',
    systems: ['Reproductor', 'Urinario']
  },
  ARM_LEFT: {
    id: 'arm_left',
    name: 'Brazo Izquierdo',
    color: 0xfeca57, // Naranja
    meshes: ['arm_left', 'left_arm', 'left_hand', 'left_shoulder', 'brazo_izquierdo'],
    description: 'Extremidad superior izquierda, incluye hombro, brazo, antebrazo y mano.',
    systems: ['Muscular', 'Esquelético']
  },
  ARM_RIGHT: {
    id: 'arm_right',
    name: 'Brazo Derecho',
    color: 0xfeca57, // Naranja
    meshes: ['arm_right', 'right_arm', 'right_hand', 'right_shoulder', 'brazo_derecho'],
    description: 'Extremidad superior derecha, incluye hombro, brazo, antebrazo y mano.',
    systems: ['Muscular', 'Esquelético']
  },
  LEG_LEFT: {
    id: 'leg_left',
    name: 'Pierna Izquierda',
    color: 0xff9ff3, // Rosa
    meshes: ['leg_left', 'left_leg', 'left_foot', 'left_thigh', 'pierna_izquierda'],
    description: 'Extremidad inferior izquierda, incluye muslo, pierna y pie.',
    systems: ['Muscular', 'Esquelético']
  },
  LEG_RIGHT: {
    id: 'leg_right',
    name: 'Pierna Derecha',
    color: 0xff9ff3, // Rosa
    meshes: ['leg_right', 'right_leg', 'right_foot', 'right_thigh', 'pierna_derecha'],
    description: 'Extremidad inferior derecha, incluye muslo, pierna y pie.',
    systems: ['Muscular', 'Esquelético']
  }
}

// Función para detectar región basada en nombre de mesh
export const detectRegionFromMesh = (meshName) => {
  const lowerName = meshName.toLowerCase()
  
  for (const regionKey in BODY_REGIONS) {
    const region = BODY_REGIONS[regionKey]
    if (region.meshes.some(mesh => lowerName.includes(mesh.toLowerCase()))) {
      return region
    }
  }
  
  return null
}

// Función para obtener todas las regiones como array
export const getAllRegions = () => {
  return Object.values(BODY_REGIONS)
}

// Función para obtener región por ID
export const getRegionById = (id) => {
  return getAllRegions().find(region => region.id === id)
}