<template>
  <v-card class="checklist-card">
    <v-card-title>
      <v-icon start>mdi-checkbox-marked-circle-outline</v-icon>
      Checklist de Exploración
    </v-card-title>
    
    <v-card-text>
      <div v-if="checklist && checklist.items">
        <v-list>
          <v-list-item
            v-for="item in checklist.items"
            :key="item.id"
          >
            <template v-slot:prepend>
              <v-checkbox
                :model-value="item.completed"
                @update:model-value="toggleItem(item.id, $event)"
                hide-details
                color="primary"
              />
            </template>
            
            <v-list-item-title :class="{ 'text-decoration-line-through': item.completed }">
              {{ item.text }}
            </v-list-item-title>
            
            <v-list-item-subtitle v-if="item.description">
              {{ item.description }}
            </v-list-item-subtitle>
          </v-list-item>
        </v-list>
        
        <div class="text-center mt-4">
          <v-btn color="primary" @click="completeAll" :disabled="allCompleted">
            Marcar todas
          </v-btn>
          <v-btn color="secondary" @click="resetAll" class="ml-2">
            Reiniciar
          </v-btn>
        </div>
        
        <div class="progress-section mt-6">
          <p class="text-caption text-medium-emphasis mb-1">
            Progreso: {{ completedCount }} de {{ totalItems }} ({{ progressPercentage }}%)
          </p>
          <v-progress-linear
            :model-value="progressPercentage"
            color="primary"
            height="8"
            rounded
          />
        </div>
      </div>
      
      <div v-else class="text-center py-8">
        <v-icon size="x-large" color="grey-lighten-1">mdi-checkbox-marked</v-icon>
        <p class="mt-2 text-grey">No hay checklist disponible</p>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useMedicalStore } from '@/stores/medicalStore'

const props = defineProps({
  region: String,
  systemId: [String, Number]
})

const medicalStore = useMedicalStore()

const checklist = computed(() => 
  medicalStore.getChecklistByRegionAndSystem(props.region, props.systemId)
)

const completedCount = computed(() => {
  if (!checklist.value || !checklist.value.items) return 0
  return checklist.value.items.filter(item => item.completed).length
})

const totalItems = computed(() => {
  if (!checklist.value || !checklist.value.items) return 0
  return checklist.value.items.length
})

const progressPercentage = computed(() => {
  if (totalItems.value === 0) return 0
  return Math.round((completedCount.value / totalItems.value) * 100)
})

const allCompleted = computed(() => completedCount.value === totalItems.value)

const toggleItem = async (itemId, completed) => {
  if (checklist.value) {
    await medicalStore.toggleChecklistItem(checklist.value.id, itemId, completed)
  }
}

const completeAll = () => {
  if (checklist.value && checklist.value.items) {
    checklist.value.items.forEach(item => {
      if (!item.completed) {
        toggleItem(item.id, true)
      }
    })
  }
}

const resetAll = () => {
  if (checklist.value && checklist.value.items) {
    checklist.value.items.forEach(item => {
      if (item.completed) {
        toggleItem(item.id, false)
      }
    })
  }
}

// Cargar checklist cuando cambien las props
watch(() => [props.region, props.systemId], () => {
  medicalStore.loadChecklists(props.region)
}, { immediate: true })
</script>

<style scoped>
.checklist-card {
  border: 2px solid #e0e0e0;
}

.progress-section {
  background: #f5f5f5;
  padding: 16px;
  border-radius: 8px;
}
</style>