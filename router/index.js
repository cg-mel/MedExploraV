// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/inicio-sesion'
  },
  {
    path: '/inicio-sesion',
    name: 'InicioSesion',
    component: () => import('@/views/LoginView.vue'),
    meta: { requiereAuth: false }
  },
  {
    path: '/inicio',
    name: 'Inicio',
    component: () => import('@/views/HomeView.vue'), // Cambié a DashboardView
    meta: { requiereAuth: true }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// Guard de navegación CORREGIDO
router.beforeEach((to, from, next) => {
  // Verificar autenticación usando localStorage directamente
  const estaAutenticado = localStorage.getItem('userAuthenticated') === 'true'
  
  if (to.meta.requiereAuth && !estaAutenticado) {
    next({ name: 'InicioSesion' })
  } else if (to.name === 'InicioSesion' && estaAutenticado) {
    next({ name: 'Inicio' })
  } else {
    next()
  }
})

export default router