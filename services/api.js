export const API_CONFIG = {
  // Tu API local de .NET
  BASE_URL: 'https://localhost:7238/api',
  
  ENDPOINTS: {
    // Basado en tu Swagger
    BODY_PARTS: '/BodyPart',
    TECHNIQUES: '/Technique', // Ajusta según tu API
    CHECKLISTS: '/Checklist', // Ajusta según tu API
    SYSTEMS: '/System', // Ajusta según tu API
    REGIONS: '/Region', // Si tienes este endpoint
    GET_BODY_PART: (id) => `/BodyPart/${id}`,
    GET_BODY_PARTS_BY_PARENT: (parentId) => `/BodyPart/parent/${parentId}`
  },
  
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
}

// Mapeo de regiones 3D a nombres de API
export const REGION_MAPPING = {
  // Nombres de meshes 3D → Nombres en tu API
  'head': 'Cabeza',
  'skull': 'Cabeza',
  'face': 'Cabeza',
  'neck': 'Cuello',
  'throat': 'Cuello',
  'chest': 'Tórax',
  'thorax': 'Tórax',
  'ribs': 'Tórax',
  'abdomen': 'Abdomen',
  'stomach': 'Abdomen',
  'arm': 'Extremidad Superior',
  'hand': 'Extremidad Superior',
  'shoulder': 'Extremidad Superior',
  'leg': 'Extremidad Inferior',
  'foot': 'Extremidad Inferior',
  'hip': 'Extremidad Inferior',
  'pelvis': 'Pelvis',
  'genitals': 'Genitales'
}

// Inversa para buscar
export const API_TO_3D_MAPPING = Object.entries(REGION_MAPPING).reduce((acc, [key, value]) => {
  if (!acc[value]) acc[value] = []
  acc[value].push(key)
  return acc
}, {})