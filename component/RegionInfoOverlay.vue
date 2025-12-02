<template>
  <v-card
    v-if="selectedRegion"
    class="region-info-overlay"
    elevation="4"
  >
    <v-card-title class="pa-3">
      <div class="region-header">
        <div class="region-color-indicator" :style="{ backgroundColor: regionColor }" />
        <span class="text-h6 ml-2">{{ selectedRegion.name }}</span>
      </div>
      <v-spacer />
      <v-btn
        icon="mdi-close"
        size="small"
        @click="clearSelection"
      />
    </v-card-title>
    
    <v-card-text class="pa-3">
      <div class="region-details">
        <p class="region-description">{{ selectedRegion.description }}</p>
        
        <div class="region-systems">
          <v-chip
            v-for="system in selectedRegion.systems"
            :key="system"
            size="small"
            class="mr-1 mb-1"
            color="primary"
            variant="outlined"
          >
            {{ system }}
          </v-chip>
        </div>
      </div>
      
      <div class="region-actions mt-3">
        <v-btn
          color="primary"
          variant="flat"
          size="small"
          @click="exploreRegion(selectedRegion)"
          class="mr-2"
        >
          <v-icon icon="mdi-magnify" class="mr-1" />
          Explorar {{ selectedRegion.name }}
        </v-btn>
        
        <v-btn
          color="secondary"
          variant="text"
          size="small"
          @click="zoomToRegion(selectedRegion)"
        >
          <v-icon icon="mdi-zoom-in" class="mr-1" />
          Acercar
        </v-btn>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { computed } from 'vue'

// Props
const props = defineProps({
  selectedRegion: {
    type: Object,
    default: null
  }
})

// Emits
const emit = defineEmits(['clearSelection', 'exploreRegion', 'zoomToRegion'])

// Computed
const regionColor = computed(() => {
  if (!props.selectedRegion || !props.selectedRegion.color) return '#ff6b6b'
  return `#${props.selectedRegion.color.toString(16).padStart(6, '0')}`
})

// Métodos
const clearSelection = () => {
  emit('clearSelection')
}

const exploreRegion = (region) => {
  emit('exploreRegion', region)
}

const zoomToRegion = (region) => {
  emit('zoomToRegion', region)
}
</script>

<style scoped>
.region-info-overlay {
  position: absolute;
  top: 16px;
  right: 16px;
  max-width: 350px;
  z-index: 10;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
}

.region-header {
  display: flex;
  align-items: center;
}

.region-color-indicator {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  flex-shrink: 0;
}

.region-details {
  margin-bottom: 16px;
}

.region-description {
  font-size: 0.9rem;
  color: #555;
  line-height: 1.4;
  margin-bottom: 12px;
}

.region-systems {
  display: flex;
  flex-wrap: wrap;
}

.region-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

@media (max-width: 768px) {
  .region-info-overlay {
    max-width: 300px;
    top: 8px;
    right: 8px;
  }
}

@media (max-width: 600px) {
  .region-info-overlay {
    max-width: 280px;
  }
  
  .region-actions {
    flex-direction: column;
  }
  
  .region-actions .v-btn {
    margin-right: 0 !important;
    margin-bottom: 8px;
    width: 100%;
  }
}

@media (max-width: 480px) {
  .region-info-overlay {
    max-width: 250px;
  }
}
</style>