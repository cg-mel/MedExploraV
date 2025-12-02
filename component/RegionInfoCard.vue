<template>
  <v-card
    v-if="region"
    class="region-info-card"
    elevation="8"
    :color="cardColor"
    dark
  >
    <v-card-title class="d-flex align-center pa-4">
      <v-icon :icon="regionIcon" class="mr-2" size="large" />
      <span class="text-h5 font-weight-bold">{{ region.name }}</span>
      <v-spacer />
      <v-btn
        icon="mdi-close"
        variant="text"
        size="small"
        @click="$emit('close')"
        class="close-btn"
      />
    </v-card-title>

    <v-divider />

    <v-card-text class="pa-4">
      <!-- Descripción -->
      <div class="mb-4">
        <p class="text-body-1">{{ region.description }}</p>
      </div>

      <!-- Detalles en tabla -->
      <v-table density="compact" class="details-table">
        <tbody>
          <tr v-for="(value, key) in region.details" :key="key">
            <td class="font-weight-bold text-caption" style="width: 40%;">
              {{ key }}:
            </td>
            <td class="text-body-2">{{ value }}</td>
          </tr>
        </tbody>
      </v-table>

      <!-- Sistemas relacionados -->
      <div class="mt-4">
        <span class="text-caption font-weight-bold">SISTEMAS RELACIONADOS:</span>
        <div class="chips-container mt-2">
          <v-chip
            v-for="system in region.relatedSystems"
            :key="system"
            size="small"
            variant="outlined"
            class="mr-1 mb-1"
          >
            {{ system }}
          </v-chip>
        </div>
      </div>
    </v-card-text>

    <v-card-actions class="pa-4">
      <v-btn
        color="white"
        variant="flat"
        prepend-icon="mdi-magnify"
        @click="$emit('explore', region)"
        class="explore-btn"
      >
        Explorar {{ region.name }}
      </v-btn>
      <v-spacer />
      <v-btn
        color="white"
        variant="text"
        prepend-icon="mdi-information"
        @click="showMoreInfo"
      >
        Más información
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  region: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close', 'explore'])

// Mapeo de iconos por región
const regionIcons = {
  'head': 'mdi-brain',
  'neck': 'mdi-necklace',
  'chest': 'mdi-heart-pulse',
  'abdomen': 'mdi-stomach',
  'arms': 'mdi-arm-flex',
  'legs': 'mdi-run',
  'pelvis': 'mdi-human-male-female'
}

const regionIcon = computed(() => {
  return regionIcons[props.region?.id] || 'mdi-human'
})

const cardColor = computed(() => {
  // Convertir color hexadecimal a rgba para el fondo
  const color = props.region?.color || 0x2196f3
  const r = (color >> 16) & 255
  const g = (color >> 8) & 255
  const b = color & 255
  return `rgb(${r}, ${g}, ${b})`
})

const showMoreInfo = () => {
  // Aquí puedes implementar navegación a vista detallada
  console.log('Mostrar más información para:', props.region.name)
}
</script>

<style scoped>
.region-info-card {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 380px;
  max-width: 90%;
  z-index: 100;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.1) !important;
}

.close-btn {
  color: white !important;
}

.explore-btn {
  background: rgba(255, 255, 255, 0.2) !important;
}

.details-table {
  background: transparent !important;
}

.details-table :deep(tbody tr) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.details-table :deep(tbody tr:last-child) {
  border-bottom: none;
}

.details-table :deep(td) {
  color: white !important;
  border: none !important;
}

.chips-container {
  display: flex;
  flex-wrap: wrap;
}

.chips-container :deep(.v-chip) {
  border-color: rgba(255, 255, 255, 0.5) !important;
  color: white !important;
}

/* Animaciones */
.region-info-card {
  animation: slideInRight 0.3s ease-out;
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(100%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .region-info-card {
    width: 320px;
    top: 8px;
    right: 8px;
  }
}

@media (max-width: 600px) {
  .region-info-card {
    width: 280px;
  }
  
  .region-info-card :deep(.v-card-title) {
    padding: 12px !important;
  }
  
  .region-info-card :deep(.v-card-text) {
    padding: 12px !important;
  }
}

@media (max-width: 480px) {
  .region-info-card {
    width: 250px;
    top: 4px;
    right: 4px;
  }
}
</style>