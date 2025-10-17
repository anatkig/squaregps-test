import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

// Create a global Vuetify instance for testing
global.vuetify = createVuetify({
  components,
  directives,
})

// Setup global test utilities
global.console = {
  ...console,
  warn: () => {}, // Suppress console.warn in tests
  log: () => {},  // Suppress console.log in tests
}