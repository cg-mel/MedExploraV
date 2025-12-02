<!-- src/components/medical/MedicalContentCard.vue -->
<template>
  <div 
    v-if="selectedRegion"
    class="medical-content-card"
  >
    <!-- Encabezado -->
    <div class="card-header">
      <div class="region-title">
        <v-icon :color="getRegionColor(selectedRegion.name)" class="mr-2">
          mdi-human
        </v-icon>
        <div>
          <h3>{{ regionInfo?.bodyPart?.nameEs || selectedRegion.name }}</h3>
          <p class="region-description" v-if="regionInfo?.bodyPart?.descriptionEs">
            {{ regionInfo.bodyPart.descriptionEs }}
          </p>
        </div>
      </div>
      <v-btn
        icon
        size="small"
        @click="clearSelection"
        class="close-btn"
      >
        <v-icon>mdi-close</v-icon>
      </v-btn>
    </div>

    <!-- Indicador de carga -->
    <div v-if="loading" class="loading-state">
      <v-progress-circular indeterminate color="primary" />
      <p class="mt-3">Cargando información médica...</p>
    </div>

    <!-- Contenido principal -->
    <div v-else class="card-content">
      <!-- Sistemas del cuerpo -->
      <div v-if="regionInfo?.systems?.length > 0" class="systems-section">
        <h4 class="section-title">
          <v-icon color="primary" size="small" class="mr-1">mdi-heart-pulse</v-icon>
          Sistemas Corporales
        </h4>
        <v-chip-group class="mt-2">
          <v-chip
            v-for="system in regionInfo.systems"
            :key="system.code"
            size="small"
            color="primary"
            variant="outlined"
          >
            {{ system.nameEs }}
          </v-chip>
        </v-chip-group>
      </div>

      <!-- Secciones y exámenes -->
      <div v-if="regionInfo?.sections?.length > 0" class="sections-section">
        <h4 class="section-title">
          <v-icon color="secondary" size="small" class="mr-1">mdi-clipboard-text</v-icon>
          Técnicas de Exploración
        </h4>
        
        <v-expansion-panels variant="accordion" class="mt-2">
          <v-expansion-panel
            v-for="section in regionInfo.sections"
            :key="section.id"
          >
            <v-expansion-panel-title>
              <template v-slot:default="{ expanded }">
                <v-row no-gutters>
                  <v-col cols="10" class="d-flex align-center">
                    {{ section.nameEs || 'Sección' }}
                    <v-chip
                      v-if="section.exams?.length"
                      size="x-small"
                      color="info"
                      class="ml-2"
                    >
                      {{ section.exams.length }}
                    </v-chip>
                  </v-col>
                  <v-col cols="2" class="text-right">
                    <v-icon :icon="expanded ? 'mdi-chevron-up' : 'mdi-chevron-down'" />
                  </v-col>
                </v-row>
              </template>
            </v-expansion-panel-title>
            
            <v-expansion-panel-text>
              <div v-if="section.exams?.length > 0" class="exams-list">
                <v-list density="compact">
                  <v-list-item
                    v-for="exam in section.exams"
                    :key="exam.id"
                    @click="viewExamDetail(exam)"
                    class="exam-item"
                  >
                    <template v-slot:prepend>
                      <v-icon :color="getExamColor(exam.examTypeCode)" class="mr-2">
                        {{ getExamIcon(exam.examTypeCode) }}
                      </v-icon>
                    </template>
                    
                    <v-list-item-title class="exam-title">
                      {{ exam.titleEs }}
                    </v-list-item-title>
                    
                    <v-list-item-subtitle v-if="exam.summaryEs" class="exam-summary">
                      {{ exam.summaryEs }}
                    </v-list-item-subtitle>
                    
                    <template v-slot:append>
                      <v-chip
                        v-if="exam.steps?.length"
                        size="x-small"
                        color="grey"
                        variant="outlined"
                      >
                        {{ exam.steps.length }} pasos
                      </v-chip>
                      <v-icon size="small">mdi-chevron-right</v-icon>
                    </template>
                  </v-list-item>
                </v-list>
              </div>
              <div v-else class="no-exams">
                <p class="text-caption text-grey">No hay técnicas disponibles</p>
              </div>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
      </div>

      <!-- Recursos multimedia -->
      <div v-if="regionInfo?.mediaAssets?.length > 0" class="media-section">
        <h4 class="section-title">
          <v-icon color="accent" size="small" class="mr-1">mdi-image-multiple</v-icon>
          Recursos Multimedia
        </h4>
        
        <div class="media-grid">
          <div
            v-for="media in regionInfo.mediaAssets.slice(0, 4)"
            :key="media.id"
            class="media-item"
            @click="viewMedia(media)"
          >
            <div class="media-thumbnail" :class="`media-${media.type?.toLowerCase()}`">
              <v-icon size="large" class="media-icon">
                {{ getMediaIcon(media.type) }}
              </v-icon>
            </div>
            <p class="media-caption">
              {{ media.captionEs || 'Recurso multimedia' }}
            </p>
          </div>
        </div>
      </div>

      <!-- Sin contenido -->
      <div v-if="!loading && (!regionInfo?.sections?.length && !regionInfo?.mediaAssets?.length)" class="no-content">
        <v-icon size="large" color="grey" class="mb-2">mdi-information-outline</v-icon>
        <p class="text-grey">No hay información médica disponible para esta región.</p>
      </div>
    </div>

    <!-- Pie de tarjeta -->
    <div class="card-footer">
      <v-btn
        color="primary"
        @click="exploreRegion"
        block
        :disabled="loading"
      >
        <v-icon start>mdi-magnify-expand</v-icon>
        Explorar en detalle
      </v-btn>
      
      <v-btn
        color="secondary"
        variant="outlined"
        @click="refreshContent"
        block
        class="mt-2"
        :loading="loading"
        :disabled="loading"
      >
        <v-icon start>mdi-refresh</v-icon>
        Actualizar información
      </v-btn>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import medicalApiService from '@/services/medicalApiService'

const props = defineProps({
  selectedRegion: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['clearSelection', 'exploreRegion', 'viewExam', 'viewMedia'])

// Estado
const regionInfo = ref(null)
const loading = ref(false)
const error = ref(null)

// Colores por región
const getRegionColor = (regionName) => {
  const colors = {
    'Cabeza y Cuello': 'orange',
    'Tórax y Abdomen': 'red',
    'Brazo Derecho': 'blue',
    'Brazo Izquierdo': 'blue',
    'Pierna Derecha': 'green',
    'Pierna Izquierda': 'green'
  }
  return colors[regionName] || 'grey'
}

// Iconos y colores para tipos de examen
const getExamIcon = (examTypeCode) => {
  const icons = {
    'INSPECTION': 'mdi-eye',
    'PALPATION': 'mdi-hand-back-right',
    'PERCUSSION': 'mdi-hand-tap',
    'AUSCULTATION': 'mdi-stethoscope',
    'NEURO': 'mdi-brain',
    'MEASUREMENT': 'mdi-ruler',
    'TEST': 'mdi-flask'
  }
  return icons[examTypeCode] || 'mdi-clipboard-text'
}

const getExamColor = (examTypeCode) => {
  const colors = {
    'INSPECTION': 'info',
    'PALPATION': 'warning',
    'PERCUSSION': 'secondary',
    'AUSCULTATION': 'error',
    'NEURO': 'success',
    'MEASUREMENT': 'accent',
    'TEST': 'purple'
  }
  return colors[examTypeCode] || 'grey'
}

// Iconos para tipos de multimedia
const getMediaIcon = (type) => {
  const icons = {
    'IMAGE': 'mdi-image',
    'VIDEO': 'mdi-video',
    'AUDIO': 'mdi-volume-high',
    'PDF': 'mdi-file-pdf-box',
    'DOCUMENT': 'mdi-file-document'
  }
  return icons[type] || 'mdi-file'
}

// Cargar información de la región
const loadRegionInfo = async () => {
  if (!props.selectedRegion?.bodyPartId) {
    regionInfo.value = null
    return
  }

  loading.value = true
  error.value = null
  
  try {
    console.log(`📥 Cargando información para bodyPartId: ${props.selectedRegion.bodyPartId}`)
    
    const info = await medicalApiService.getRegionCompleteInfo(props.selectedRegion.bodyPartId)
    regionInfo.value = info
    
    console.log('✅ Información cargada:', {
      bodyPart: info.bodyPart?.nameEs,
      sections: info.sections?.length,
      exams: info.sections?.flatMap(s => s.exams).length,
      media: info.mediaAssets?.length,
      systems: info.systems?.length
    })
    
  } catch (err) {
    console.error('❌ Error cargando información:', err)
    error.value = 'No se pudo cargar la información médica'
  } finally {
    loading.value = false
  }
}

// Refrescar contenido
const refreshContent = () => {
  loadRegionInfo()
}

// Limpiar selección
const clearSelection = () => {
  regionInfo.value = null
  emit('clearSelection')
}

// Explorar región en detalle
const exploreRegion = () => {
  emit('exploreRegion', props.selectedRegion)
}

// Ver detalle de examen
const viewExamDetail = (exam) => {
  emit('viewExam', {
    ...exam,
    regionName: props.selectedRegion.name,
    regionId: props.selectedRegion.bodyPartId
  })
}

// Ver multimedia
const viewMedia = (media) => {
  emit('viewMedia', media)
}

// Cargar información cuando cambia la región seleccionada
watch(() => props.selectedRegion, (newRegion) => {
  if (newRegion) {
    console.log('👁️ Región cambiada, cargando información...')
    loadRegionInfo()
  } else {
    regionInfo.value = null
  }
}, { immediate: true })

onMounted(() => {
  if (props.selectedRegion) {
    loadRegionInfo()
  }
})
</script>

<style scoped>
.medical-content-card {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 380px;
  max-height: 85vh;
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  animation: slideIn 0.3s ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  align-items: flex-start;
  padding: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  flex-shrink: 0;
}

.region-title {
  display: flex;
  align-items: flex-start;
  flex: 1;
}

.region-title h3 {
  margin: 0 0 4px 0;
  font-size: 1.2rem;
  line-height: 1.3;
}

.region-description {
  margin: 0;
  font-size: 0.8rem;
  opacity: 0.9;
  line-height: 1.2;
}

.close-btn {
  color: white !important;
  margin-left: 8px;
}

.loading-state {
  padding: 40px 20px;
  text-align: center;
  color: #666;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.card-content {
  padding: 16px;
  overflow-y: auto;
  flex: 1;
}

.section-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #333;
  margin: 16px 0 8px 0;
  display: flex;
  align-items: center;
}

.section-title:first-child {
  margin-top: 0;
}

.systems-section {
  margin-bottom: 16px;
}

.exams-list {
  margin-top: 8px;
}

.exam-item {
  border-left: 3px solid;
  margin-bottom: 4px;
  border-radius: 0 4px 4px 0;
  cursor: pointer;
  transition: all 0.2s ease;
}

.exam-item:hover {
  background-color: rgba(0, 0, 0, 0.04);
  transform: translateX(2px);
}

.exam-title {
  font-size: 0.85rem !important;
  font-weight: 500;
}

.exam-summary {
  font-size: 0.75rem !important;
  line-height: 1.3;
  white-space: normal;
  margin-top: 2px;
}

.media-section {
  margin-top: 20px;
}

.media-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-top: 8px;
}

.media-item {
  cursor: pointer;
  transition: transform 0.2s ease;
}

.media-item:hover {
  transform: translateY(-2px);
}

.media-thumbnail {
  height: 80px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}

.media-image {
  background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
}

.media-video {
  background: linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%);
}

.media-audio {
  background: linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%);
}

.media-pdf, .media-document {
  background: linear-gradient(135deg, #f6d365 0%, #fda085 100%);
}

.media-icon {
  color: rgba(0, 0, 0, 0.6);
}

.media-caption {
  font-size: 0.7rem;
  text-align: center;
  margin: 0;
  line-height: 1.2;
  color: #555;
}

.no-content {
  text-align: center;
  padding: 30px 20px;
  color: #888;
}

.card-footer {
  padding: 16px;
  border-top: 1px solid #eee;
  background: #f9f9f9;
  flex-shrink: 0;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* Responsive */
@media (max-width: 600px) {
  .medical-content-card {
    width: 320px;
    right: 10px;
    top: 10px;
    max-height: 80vh;
  }
  
  .media-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .medical-content-card {
    width: 280px;
  }
}
</style>