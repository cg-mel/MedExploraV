<!-- src/views/DashboardView.vue -->
<template>
  <v-app>
    <AppHeader />
    
    <!-- Contenido Principal -->
    <v-main class="main-content">
      <v-container fluid class="pa-4 dashboard-container">
        <!-- Modelo Anatómico -->
        <div class="human-body-wrapper">
          <HumanBody />
        </div>
      </v-container>
    </v-main>
    
    <!-- Footer -->
    <AppFooter />
  </v-app>
</template>

<script setup>
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import HumanBody from '@/component/HumanBody.vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const navigateTo = (destination) => {
  console.log('Navegando a:', destination)
}
</script>

<style scoped>
.dashboard-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: calc(100vh - 120px); /* Altura mínima para evitar cortes */
}

.main-content {
  padding-bottom: 56px;
}

/* Responsive */
@media (max-width: 960px) {
  .dashboard-container {
    padding: 8px;
    min-height: calc(100vh - 100px);
  }
}

@media (max-width: 600px) {
  .dashboard-container {
    padding: 4px;
    min-height: calc(100vh - 80px);
  }
}
</style>