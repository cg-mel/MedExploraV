// /src/stores/medicalStore.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { medicalApiService } from '@/services/medicalApiService'

export const useMedicalStore = defineStore('medical', () => {
  // Estado
  const selectedRegion = ref(null)
  const selectedBodyPart = ref(null)
  const bodyParts = ref([])
  const regionContent = ref(null)
  const examTypes = ref([])
  const isLoading = ref(false)
  const error = ref(null)

  // Getters
  const hasSelectedRegion = computed(() => !!selectedRegion.value)
  const hasSelectedBodyPart = computed(() => !!selectedBodyPart.value)
  const hasContent = computed(() => !!regionContent.value)

  // Acciones
  async function selectRegion(region) {
    try {
      isLoading.value = true
      error.value = null
      
      // Guardar región seleccionada
      selectedRegion.value = region
      selectedBodyPart.value = null
      regionContent.value = null
      
      // Cargar partes del cuerpo de esta región
      bodyParts.value = await medicalApiService.getBodyPartsByRegion(region.code)
      
      // Cargar tipos de examen
      examTypes.value = await medicalApiService.getExamTypes()
      
    } catch (err) {
      error.value = 'Error al cargar las partes del cuerpo'
      console.error('Error al cargar región:', err)
    } finally {
      isLoading.value = false
    }
  }

  async function selectBodyPart(bodyPart) {
    try {
      isLoading.value = true
      error.value = null
      
      // Guardar parte del cuerpo seleccionada
      selectedBodyPart.value = bodyPart
      
      // Cargar contenido de esta parte
      regionContent.value = await medicalApiService.getBodyPartContent(bodyPart.id)
      
      console.log('📚 Contenido cargado:', regionContent.value)
      
    } catch (err) {
      error.value = 'Error al cargar el contenido médico'
      console.error('Error al cargar parte del cuerpo:', err)
    } finally {
      isLoading.value = false
    }
  }

  async function loadExamSteps(sectionExamId) {
    try {
      return await medicalApiService.getExamSteps(sectionExamId)
    } catch (err) {
      console.error('Error al cargar pasos de examen:', err)
      return []
    }
  }

  function clearSelection() {
    selectedRegion.value = null
    selectedBodyPart.value = null
    bodyParts.value = []
    regionContent.value = null
    examTypes.value = []
    error.value = null
  }

  return {
    // Estado
    selectedRegion,
    selectedBodyPart,
    bodyParts,
    regionContent,
    examTypes,
    isLoading,
    error,
    
    // Getters
    hasSelectedRegion,
    hasSelectedBodyPart,
    hasContent,
    
    // Acciones
    selectRegion,
    selectBodyPart,
    loadExamSteps,
    clearSelection
  }
})