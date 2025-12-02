// src/services/medicalApiService.js
import axios from 'axios'

// Configurar axios
const apiClient = axios.create({
  baseURL: '/',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Interceptor para logging (opcional)
apiClient.interceptors.request.use(
  config => {
    console.log(`🌐 API Request: ${config.method.toUpperCase()} ${config.url}`)
    return config
  },
  error => {
    console.error('❌ API Request Error:', error)
    return Promise.reject(error)
  }
)

apiClient.interceptors.response.use(
  response => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`)
    return response
  },
  error => {
    console.error('❌ API Response Error:', error.response?.status, error.config?.url)
    return Promise.reject(error)
  }
)

class MedicalApiService {
  // Obtener información de una parte del cuerpo por ID
  async getBodyPart(bodyPartId) {
    try {
      const response = await apiClient.get(`/api/BodyPart/${bodyPartId}`)
      return response.data
    } catch (error) {
      console.error(`Error fetching body part ${bodyPartId}:`, error)
      return this.getMockBodyPart(bodyPartId)
    }
  }

  // Obtener secciones de una parte del cuerpo
  async getBodyPartSections(bodyPartId) {
    try {
      const response = await apiClient.get(`/api/BodyPart/${bodyPartId}/sections`)
      return response.data || []
    } catch (error) {
      console.error(`Error fetching sections for body part ${bodyPartId}:`, error)
      return []
    }
  }

  // Obtener exámenes de una sección
  async getSectionExams(sectionId) {
    try {
      const response = await apiClient.get(`/api/SectionExam/section/${sectionId}`)
      return response.data || []
    } catch (error) {
      console.error(`Error fetching exams for section ${sectionId}:`, error)
      return []
    }
  }

  // Obtener todos los tipos de examen
  async getExamTypes() {
    try {
      const response = await apiClient.get('/api/ExamType')
      return response.data || []
    } catch (error) {
      console.error('Error fetching exam types:', error)
      return []
    }
  }

  // Obtener pasos de un examen
  async getExamSteps(sectionExamId) {
    try {
      const response = await apiClient.get(`/api/ExamStep`)
      const allSteps = response.data || []
      return allSteps.filter(step => step.sectionExamId === sectionExamId)
    } catch (error) {
      console.error(`Error fetching steps for exam ${sectionExamId}:`, error)
      return []
    }
  }

  // Obtener multimedia de una parte del cuerpo
  async getMediaAssets(bodyPartId) {
    try {
      const response = await apiClient.get(`/api/MediaAsset/bodypart/${bodyPartId}`)
      return response.data || []
    } catch (error) {
      console.error(`Error fetching media for body part ${bodyPartId}:`, error)
      return []
    }
  }

  // Obtener sistemas del cuerpo
  async getSystems() {
    try {
      const response = await apiClient.get('/api/System')
      return response.data || []
    } catch (error) {
      console.error('Error fetching systems:', error)
      return []
    }
  }

  // Método para obtener toda la información de una región
  async getRegionCompleteInfo(bodyPartId) {
    try {
      console.log(`📋 Obteniendo información completa para bodyPartId: ${bodyPartId}`)
      
      const [bodyPart, sections, mediaAssets, systems] = await Promise.all([
        this.getBodyPart(bodyPartId),
        this.getBodyPartSections(bodyPartId),
        this.getMediaAssets(bodyPartId),
        this.getSystems()
      ])

      // Obtener exámenes para cada sección
      const sectionsWithExams = await Promise.all(
        sections.map(async (section) => {
          const exams = await this.getSectionExams(section.id)
          
          // Obtener pasos para cada examen
          const examsWithSteps = await Promise.all(
            exams.map(async (exam) => {
              const steps = await this.getExamSteps(exam.id)
              return {
                ...exam,
                steps: steps.sort((a, b) => a.stepOrder - b.stepOrder)
              }
            })
          )
          
          return {
            ...section,
            exams: examsWithSteps
          }
        })
      )

      // Filtrar sistemas que correspondan a esta parte del cuerpo
      const relatedSystems = systems.filter(system => 
        system.code === bodyPart.systemCode
      )

      return {
        bodyPart,
        sections: sectionsWithExams,
        mediaAssets,
        systems: relatedSystems
      }

    } catch (error) {
      console.error('Error getting complete region info:', error)
      return this.getMockCompleteInfo(bodyPartId)
    }
  }

  // Datos de prueba como fallback
  getMockBodyPart(bodyPartId) {
    const mockData = {
      1: { id: 1, nameEs: 'Pierna Derecha', descriptionEs: 'Extremidad inferior derecha' },
      2: { id: 2, nameEs: 'Pierna Izquierda', descriptionEs: 'Extremidad inferior izquierda' },
      3: { id: 3, nameEs: 'Tórax y Abdomen', descriptionEs: 'Región central del cuerpo' },
      4: { id: 4, nameEs: 'Brazo Derecho', descriptionEs: 'Extremidad superior derecha' },
      5: { id: 5, nameEs: 'Brazo Izquierdo', descriptionEs: 'Extremidad superior izquierda' },
      6: { id: 6, nameEs: 'Cabeza y Cuello', descriptionEs: 'Región cefálica y cervical' }
    }
    return mockData[bodyPartId] || { id: bodyPartId, nameEs: 'Región desconocida' }
  }

  getMockCompleteInfo(bodyPartId) {
    const mockRegionData = {
      1: {
        bodyPart: { id: 1, nameEs: 'Pierna Derecha', descriptionEs: 'Evaluación de extremidad inferior derecha' },
        sections: [
          {
            id: 101,
            nameEs: 'Examen General',
            exams: [
              {
                id: 1001,
                examTypeCode: 'INSPECTION',
                titleEs: 'Inspección Visual',
                summaryEs: 'Observar forma, color, lesiones y edema',
                steps: [
                  { stepOrder: 1, labelEs: 'Observar coloración', detailEs: 'Buscar palidez, cianosis o eritema' },
                  { stepOrder: 2, labelEs: 'Evaluar edema', detailEs: 'Presionar tibia para buscar godet' },
                  { stepOrder: 3, labelEs: 'Buscar lesiones', detailEs: 'Úlceras, cicatrices o varices' }
                ]
              },
              {
                id: 1002,
                examTypeCode: 'PALPATION',
                titleEs: 'Palpación Ósea y Muscular',
                summaryEs: 'Evaluar sensibilidad y consistencia',
                steps: [
                  { stepOrder: 1, labelEs: 'Palpar tibia', detailEs: 'Buscar puntos dolorosos' },
                  { stepOrder: 2, labelEs: 'Evaluar músculos', detailEs: 'Tonificación y contracturas' }
                ]
              }
            ]
          }
        ],
        mediaAssets: [
          { id: 1, type: 'IMAGE', captionEs: 'Puntos de palpación en pierna', path: '/media/leg-palpation.jpg' },
          { id: 2, type: 'VIDEO', captionEs: 'Examen neurológico de MMII', path: '/media/neuro-exam.mp4' }
        ],
        systems: [
          { code: 'MUSCULAR', nameEs: 'Sistema Muscular' },
          { code: 'SKELETAL', nameEs: 'Sistema Óseo' }
        ]
      },
      3: {
        bodyPart: { id: 3, nameEs: 'Tórax y Abdomen', descriptionEs: 'Evaluación de región toracoabdominal' },
        sections: [
          {
            id: 301,
            nameEs: 'Examen Cardiovascular',
            exams: [
              {
                id: 3001,
                examTypeCode: 'AUSCULTATION',
                titleEs: 'Auscultación Cardíaca',
                summaryEs: 'Evaluar ruidos cardiacos en 4 focos',
                steps: [
                  { stepOrder: 1, labelEs: 'Posicionar estetoscopio', detailEs: 'Foco aórtico en 2° espacio intercostal derecho' },
                  { stepOrder: 2, labelEs: 'Escuchar S1 y S2', detailEs: 'Identificar ruidos normales' },
                  { stepOrder: 3, labelEs: 'Buscar soplos', detailEs: 'Escuchar durante sístole y diástole' }
                ]
              }
            ]
          },
          {
            id: 302,
            nameEs: 'Examen Respiratorio',
            exams: [
              {
                id: 3002,
                examTypeCode: 'AUSCULTATION',
                titleEs: 'Auscultación Pulmonar',
                summaryEs: 'Evaluar sonidos respiratorios',
                steps: [
                  { stepOrder: 1, labelEs: 'Auscultar campos superiores', detailEs: 'Comparar ambos lados' },
                  { stepOrder: 2, labelEs: 'Buscar estertores', detailEs: 'Crepitantes o sibilancias' }
                ]
              }
            ]
          }
        ],
        mediaAssets: [
          { id: 3, type: 'AUDIO', captionEs: 'Sonidos cardíacos normales', path: '/media/heart-normal.wav' },
          { id: 4, type: 'IMAGE', captionEs: 'Puntos de auscultación', path: '/media/auscultation-points.jpg' }
        ],
        systems: [
          { code: 'CARDIOVASCULAR', nameEs: 'Sistema Cardiovascular' },
          { code: 'RESPIRATORY', nameEs: 'Sistema Respiratorio' }
        ]
      },
      6: {
        bodyPart: { id: 6, nameEs: 'Cabeza y Cuello', descriptionEs: 'Evaluación de región cefálica y cervical' },
        sections: [
          {
            id: 601,
            nameEs: 'Examen Neurológico',
            exams: [
              {
                id: 6001,
                examTypeCode: 'NEURO',
                titleEs: 'Pares Craneales',
                summaryEs: 'Evaluar los 12 pares craneales',
                steps: [
                  { stepOrder: 1, labelEs: 'Nervio óptico (II)', detailEs: 'Agudeza visual y campos' },
                  { stepOrder: 2, labelEs: 'Nervio facial (VII)', detailEs: 'Movimientos faciales' },
                  { stepOrder: 3, labelEs: 'Nervio vago (X)', detailEs: 'Elevación de paladar' }
                ]
              }
            ]
          }
        ],
        mediaAssets: [
          { id: 5, type: 'VIDEO', captionEs: 'Examen de pares craneales', path: '/media/cranial-nerves.mp4' },
          { id: 6, type: 'IMAGE', captionEs: 'Puntos de palpación cervical', path: '/media/neck-palpation.jpg' }
        ],
        systems: [
          { code: 'NEUROLOGICAL', nameEs: 'Sistema Neurológico' },
          { code: 'SENSORY', nameEs: 'Sistema Sensorial' }
        ]
      }
    }

    return mockRegionData[bodyPartId] || {
      bodyPart: { id: bodyPartId, nameEs: 'Región general' },
      sections: [],
      mediaAssets: [],
      systems: []
    }
  }
}

// Exportar una instancia única
export default new MedicalApiService()