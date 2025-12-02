<!-- src/components/medical/ExamDetailModal.vue -->
<template>
  <v-dialog v-model="dialog" max-width="600">
    <v-card v-if="exam">
      <v-card-title class="d-flex justify-space-between align-center">
        <div>
          <v-icon :color="getExamColor(exam.examTypeCode)" class="mr-2">
            {{ getExamIcon(exam.examTypeCode) }}
          </v-icon>
          <span>{{ exam.titleEs }}</span>
        </div>
        <v-btn icon @click="close">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      
      <v-card-subtitle v-if="exam.summaryEs">
        {{ exam.summaryEs }}
      </v-card-subtitle>
      
      <v-card-text>
        <!-- Pasos del examen -->
        <div v-if="exam.steps?.length > 0" class="steps-section">
          <h4 class="mb-3">Pasos de la técnica:</h4>
          <v-timeline density="compact" align="start">
            <v-timeline-item
              v-for="(step, index) in exam.steps"
              :key="step.id || index"
              :dot-color="getStepColor(index)"
              size="small"
            >
              <div class="step-content">
                <strong class="step-label">{{ step.labelEs }}</strong>
                <p class="step-detail" v-if="step.detailEs">{{ step.detailEs }}</p>
              </div>
            </v-timeline-item>
          </v-timeline>
        </div>
        
        <div v-else class="no-steps">
          <p class="text-grey">No hay pasos detallados disponibles.</p>
        </div>
        
        <!-- Información adicional -->
        <div v-if="exam.sourceRef" class="source-ref mt-4">
          <v-divider class="my-3" />
          <p class="text-caption text-grey">
            <v-icon size="small" class="mr-1">mdi-book-open-variant</v-icon>
            Referencia: {{ exam.sourceRef }}
          </p>
        </div>
      </v-card-text>
      
      <v-card-actions>
        <v-spacer />
        <v-btn color="primary" @click="close">
          Cerrar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  exam: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close'])

const dialog = ref(false)

const getExamIcon = (examTypeCode) => {
  const icons = {
    'INSPECTION': 'mdi-eye',
    'PALPATION': 'mdi-hand-back-right',
    'PERCUSSION': 'mdi-hand-tap',
    'AUSCULTATION': 'mdi-stethoscope',
    'NEURO': 'mdi-brain'
  }
  return icons[examTypeCode] || 'mdi-clipboard-text'
}

const getExamColor = (examTypeCode) => {
  const colors = {
    'INSPECTION': 'info',
    'PALPATION': 'warning',
    'PERCUSSION': 'secondary',
    'AUSCULTATION': 'error',
    'NEURO': 'success'
  }
  return colors[examTypeCode] || 'grey'
}

const getStepColor = (index) => {
  const colors = ['primary', 'secondary', 'accent', 'success', 'warning', 'error']
  return colors[index % colors.length]
}

const close = () => {
  dialog.value = false
  emit('close')
}

// Abrir modal cuando llegue un examen
watch(() => props.exam, (newExam) => {
  if (newExam) {
    dialog.value = true
  }
})
</script>

<style scoped>
.step-content {
  padding-left: 8px;
}

.step-label {
  display: block;
  font-size: 0.9rem;
  margin-bottom: 4px;
}

.step-detail {
  font-size: 0.8rem;
  color: #666;
  margin: 0;
  line-height: 1.4;
}
</style>