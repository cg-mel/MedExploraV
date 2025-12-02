<template>
  <v-card class="region-content-panel" elevation="2">
    <!-- Header -->
    <v-card-title class="pa-4 d-flex justify-space-between align-center">
      <div>
        <v-icon :icon="regionIcon" color="primary" size="large" class="mr-2" />
        <span class="text-h6">{{ region.name }}</span>
      </div>
      <v-btn icon @click="$emit('close')" size="small">
        <v-icon>mdi-close</v-icon>
      </v-btn>
    </v-card-title>

    <v-divider />

    <!-- Contenido -->
    <v-card-text class="pa-4">
      <v-tabs v-model="activeTab" color="primary" grow>
        <v-tab value="sistemas">
          <v-icon start>mdi-heart-pulse</v-icon>
          Sistemas
        </v-tab>
        <v-tab value="tecnicas">
          <v-icon start>mdi-stethoscope</v-icon>
          Técnicas
        </v-tab>
        <v-tab value="checklist">
          <v-icon start>mdi-checkbox-marked</v-icon>
          Checklist
        </v-tab>
      </v-tabs>

      <v-window v-model="activeTab" class="mt-4">
        <!-- Pestaña Sistemas -->
        <v-window-item value="sistemas">
          <div v-if="loading" class="text-center py-8">
            <v-progress-circular indeterminate color="primary" />
            <p class="mt-2">Cargando sistemas...</p>
          </div>
          
          <div v-else-if="systems.length === 0" class="text-center py-8">
            <v-icon size="x-large" color="grey-lighten-1">mdi-information-outline</v-icon>
            <p class="mt-2 text-grey">No hay sistemas disponibles para esta región</p>
          </div>
          
          <v-list v-else>
            <v-list-item
              v-for="system in systems"
              :key="system.id"
              @click="selectSystem(system)"
              class="mb-2"
              :active="selectedSystem?.id === system.id"
            >
              <template v-slot:prepend>
                <v-icon :icon="getSystemIcon(system.name)" color="secondary" />
              </template>
              
              <v-list-item-title class="font-weight-medium">
                {{ system.name }}
              </v-list-item-title>
              
              <v-list-item-subtitle>
                {{ system.description?.substring(0, 60) }}...
              </v-list-item-subtitle>
            </v-list-item>
          </v-list>
        </v-window-item>

        <!-- Pestaña Técnicas -->
        <v-window-item value="tecnicas">
          <TechniquesList 
            v-if="selectedSystem"
            :systemId="selectedSystem.id"
          />
          <EmptyTechniquesState v-else />
        </v-window-item>

        <!-- Pestaña Checklist -->
        <v-window-item value="checklist">
          <ChecklistView 
            v-if="selectedSystem"
            :region="region.name"
            :systemId="selectedSystem.id"
          />
          <EmptyChecklistState v-else />
        </v-window-item>
      </v-window>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useMedicalStore } from '@/stores/medicalStore'
import TechniquesList from './TechniquesList.vue'
import ChecklistView from './ChecklistView.vue'
// import EmptyTechniquesState from './EmptyTechniquesState.vue'
// import EmptyChecklistState from './EmptyChecklistState.vue'

const props = defineProps({
  region: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close'])

const medicalStore = useMedicalStore()
const activeTab = ref('sistemas')
const selectedSystem = ref(null)

// Computed
const regionIcon = computed(() => {
  const icons = {
    'Cabeza': 'mdi-head',
    'Cuello': 'mdi-necklace',
    'Tórax': 'mdi-heart',
    'Abdomen': 'mdi-stomach',
    'Extremidades Superiores': 'mdi-arm-flex',
    'Extremidades Inferiores': 'mdi-run',
    'Genitales': 'mdi-gender-male-female'
  }
  return icons[props.region.name] || 'mdi-human'
})

const systems = computed(() => medicalStore.getSystemsByRegion(props.region.name))
const loading = computed(() => medicalStore.loading)

// Métodos
const getSystemIcon = (systemName) => {
  const icons = {
    'Cardiovascular': 'mdi-heart-pulse',
    'Respiratorio': 'mdi-lungs',
    'Abdominal': 'mdi-stomach',
    'Neurológico': 'mdi-brain',
    'Osteomuscular': 'mdi-bone',
    'Digestivo': 'mdi-food',
    'Urinario': 'mdi-water',
    'Reproductivo': 'mdi-baby-face'
  }
  return icons[systemName] || 'mdi-medical-bag'
}

const selectSystem = (system) => {
  selectedSystem.value = system
  medicalStore.loadTechniques(system.id)
  activeTab.value = 'tecnicas'
}

// Watch region changes
watch(() => props.region, async (newRegion) => {
  selectedSystem.value = null
  activeTab.value = 'sistemas'
  await medicalStore.loadRegionContent(newRegion.name)
}, { immediate: true })
</script>

<style scoped>
.region-content-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 0 !important;
}

:deep(.v-card-text) {
  flex: 1;
  overflow-y: auto;
}

.v-list-item {
  border-radius: 8px;
  transition: all 0.2s;
}

.v-list-item:hover {
  background-color: rgba(var(--v-theme-primary), 0.1);
  transform: translateX(4px);
}

.v-list-item--active {
  background-color: rgba(var(--v-theme-primary), 0.15);
  border-left: 4px solid rgb(var(--v-theme-primary));
}
</style>