<template>
  <v-card class="region-selector" elevation="4">
    <v-card-title class="pa-3">
      <v-icon icon="mdi-select-drag" class="mr-2" />
      <span>Seleccionar Región</span>
    </v-card-title>
    
    <v-card-text class="pa-2">
      <div class="region-grid">
        <div 
          v-for="region in regions" 
          :key="region.id"
          class="region-item"
          :class="{ 'region-item--selected': selectedRegionId === region.id }"
          @click="selectRegion(region)"
          :style="{
            '--region-color': `#${region.color.toString(16).padStart(6, '0')}`,
            '--region-color-light': `#${lightenColor(region.color, 50)}`
          }"
        >
          <div class="region-color-indicator" />
          <div class="region-info">
            <span class="region-name">{{ region.name }}</span>
            <v-icon 
              v-if="selectedRegionId === region.id" 
              icon="mdi-check-circle" 
              size="small"
              color="primary"
            />
          </div>
        </div>
      </div>
      
      <div class="mt-3">
        <v-btn
          color="secondary"
          variant="text"
          size="small"
          @click="clearSelection"
          :disabled="!selectedRegionId"
        >
          <v-icon icon="mdi-close" class="mr-1" />
          Limpiar selección
        </v-btn>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { ref, computed } from 'vue'
import { getAllRegions, getRegionById } from './BodyRegions.js'

// Props
const props = defineProps({
  selectedRegionId: {
    type: String,
    default: null
  }
})

// Emits
const emit = defineEmits(['regionSelected', 'clearSelection'])

// Estado
const regions = ref(getAllRegions())

// Computed
const selectedRegion = computed(() => {
  return props.selectedRegionId ? getRegionById(props.selectedRegionId) : null
})

// Métodos
const selectRegion = (region) => {
  if (props.selectedRegionId === region.id) {
    clearSelection()
  } else {
    emit('regionSelected', region)
  }
}

const clearSelection = () => {
  emit('clearSelection')
}

const lightenColor = (color, percent) => {
  const r = Math.min(255, ((color >> 16) & 0xff) * (1 + percent / 100))
  const g = Math.min(255, ((color >> 8) & 0xff) * (1 + percent / 100))
  const b = Math.min(255, (color & 0xff) * (1 + percent / 100))
  
  return ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')
}
</script>

<style scoped>
.region-selector {
  position: absolute;
  top: 16px;
  left: 16px;
  max-width: 280px;
  z-index: 10;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
}

.region-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.region-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: var(--region-color-light);
  border: 2px solid transparent;
}

.region-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.1);
  border-color: var(--region-color);
}

.region-item--selected {
  background: white;
  border-color: var(--region-color);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.region-color-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: var(--region-color);
  margin-right: 10px;
  flex-shrink: 0;
}

.region-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: 1;
}

.region-name {
  font-size: 0.875rem;
  font-weight: 500;
  color: #333;
}

@media (max-width: 768px) {
  .region-selector {
    max-width: 240px;
    top: 8px;
    left: 8px;
  }
  
  .region-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .region-selector {
    max-width: 200px;
  }
  
  .region-name {
    font-size: 0.8rem;
  }
}
</style>