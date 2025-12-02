<template>
  <div class="contenedor-principal">
    <!-- Fondo -->
    <div class="imagen-fondo"></div>
    <div class="superposicion-fondo"></div>
    
    <!-- Contenido principal -->
    <v-container fluid class="contenedor-login fill-height pa-0">
      <v-row 
        class="fill-height mx-0" 
        align="center" 
        justify="center"
        no-gutters
      >
        <v-col 
          cols="11"
          sm="10"
          md="8" 
          lg="5"
          xl="4"
          class="px-2 px-sm-4"
        >
          <LoginCard />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup>
import LoginCard from '@/components/auth/LoginCard.vue'
</script>

<style scoped>
.contenedor-principal {
  position: relative;
  min-height: 100vh;
  width: 100%;
  overflow: hidden;
}

.contenedor-login {
  position: relative;
  min-height: 100vh;
  z-index: 2;
}

.imagen-fondo {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('@/assets/images/fondo-facultad-medicina.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  z-index: 0;
}

.superposicion-fondo {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1;
}

/* Soporte para alto zoom */
@media (min-width: 1921px) {
  .contenedor-principal {
    max-width: 1920px;
    margin: 0 auto;
  }
}

/* Rotación en móviles */
@media (max-height: 500px) and (orientation: landscape) {
  .contenedor-login {
    padding-top: 20px;
    padding-bottom: 60px;
  }
}
</style>