// plugins/vuetify.js
import { createVuetify } from 'vuetify'
import 'vuetify/styles'
import { aliases, mdi } from 'vuetify/iconsets/mdi'
import '@mdi/font/css/materialdesignicons.css'

const temaUABC = {
  dark: false,
  colors: {
    primary: '#00723f',     // Verde principal UABC
    secondary: '#dd971a',   // Dorado UABC
    accent: '#50b848',      // Verde claro UABC
    success: '#febe10',     // Amarillo UABC
    warning: '#b08208',     // Dorado oscuro UABC
    error: '#d32f2f',       // Rojo para errores
    info: '#024731',        // Verde oscuro UABC
    background: '#ffffff',
    surface: '#ffffff',
  }
}

export default createVuetify({
  theme: {
    defaultTheme: 'temaUABC',
    themes: {
      temaUABC,
    },
  },

  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: {
      mdi,
    },
  }
})