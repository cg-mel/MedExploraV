<template>
  <div class="techniques-list">
    <div v-if="loading" class="text-center py-8">
      <v-progress-circular indeterminate color="primary" />
    </div>
    
    <div v-else-if="techniques.length === 0" class="text-center py-8">
      <v-icon size="x-large" color="grey-lighten-1">mdi-stethoscope</v-icon>
      <p class="mt-2 text-grey">No hay técnicas registradas</p>
    </div>
    
    <v-expansion-panels v-else>
      <v-expansion-panel
        v-for="technique in techniques"
        :key="technique.id"
      >
        <v-expansion-panel-title>
          <v-icon start :icon="getTechniqueIcon(technique.name)" />
          {{ technique.name }}
        </v-expansion-panel-title>
        
        <v-expansion-panel-text>
          <div v-if="technique.description" class="mb-4">
            <p class="font-weight-medium mb-1">Descripción:</p>
            <p>{{ technique.description }}</p>
          </div>
          
          <div v-if="technique.steps && technique.steps.length > 0">
            <p class="font-weight-medium mb-2">Pasos:</p>
            <ol class="pl-4">
              <li v-for="(step, index) in technique.steps" :key="index" class="mb-2">
                {{ step }}
              </li>
            </ol>
          </div>
          
          <div v-if="technique.multimedia" class="mt-4">
            <v-btn 
              v-for="(media, index) in technique.multimedia" 
              :key="index"
              :icon="getMediaIcon(media.type)"
              size="small"
              class="mr-2"
              @click="openMedia(media)"
            />
          </div>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useMedicalStore } from '@/stores/medicalStore'

const props = defineProps({
  systemId: {
    type: [String, Number],
    required: true
  }
})

const medicalStore = useMedicalStore()

const loading = computed(() => medicalStore.loading)
const techniques = computed(() => medicalStore.getTechniquesBySystem(props.systemId))

const getTechniqueIcon = (name) => {
  const icons = {
    'Auscultación': 'mdi-ear-hearing',
    'Palpación': 'mdi-hand-back-right',
    'Percusión': 'mdi-hand-tap',
    'Inspección': 'mdi-eye',
    'Examen': 'mdi-magnify'
  }
  
  for (const [key, icon] of Object.entries(icons)) {
    if (name.includes(key)) return icon
  }
  return 'mdi-stethoscope'
}

const getMediaIcon = (type) => {
  return {
    'image': 'mdi-image',
    'video': 'mdi-video',
    'audio': 'mdi-volume-high'
  }[type] || 'mdi-file'
}

const openMedia = (media) => {
  // Implementar abrir media
  console.log('Opening media:', media)
}

onMounted(() => {
  medicalStore.loadTechniques(props.systemId)
})
</script>