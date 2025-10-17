import { vi } from 'vitest'

// Mock objects
export const mockBackend = {
  getAll: vi.fn(),
  add: vi.fn(),
  delete: vi.fn()
}

export const mockRouter = {
  push: vi.fn(),
  currentRoute: {
    value: { name: 'map', params: {} }
  }
}

export const mockI18n = {
  t: vi.fn((key) => {
    const translations = {
      'app.title': 'Square GPS',
      'nav.map': 'Map',
      'nav.about': 'About',
      'about.title': 'About Square GPS',
      'about.description': 'Interactive map application',
      'about.features.map': 'Interactive map with markers',
      'about.features.crud': 'Add and delete markers',
      'about.features.storage': 'Persistent storage',
      'about.features.i18n': 'Multilingual support',
      'about.features.responsive': 'Responsive design',
      'about.version': 'Version',
      'about.technologies': 'Technologies Used'
    }
    return translations[key] || key
  }),
  locale: { value: 'en' }
}

// Common utility functions
export const isValidMarker = (marker) => {
  return marker !== null &&
         marker !== undefined &&
         typeof marker === 'object' &&
         typeof marker.lat === 'number' && 
         typeof marker.lon === 'number' && 
         marker.lat >= -90 && marker.lat <= 90 &&
         marker.lon >= -180 && marker.lon <= 180
}

export const isValidCoordinate = (lat, lon) => {
  return typeof lat === 'number' && 
         typeof lon === 'number' && 
         lat >= -90 && lat <= 90 && 
         lon >= -180 && lon <= 180
}

export const formatCoordinate = (coord, precision = 4) => {
  return Number(coord.toFixed(precision))
}

export const formatCoordinates = (lat, lon) => {
  return `${lat.toFixed(4)}, ${lon.toFixed(4)}`
}

export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

export const generateId = () => {
  return Math.floor(Math.random() * 1000000)
}

export const formatVersion = (version) => {
  if (!version) return '1.0.0'
  const parts = version.split('.')
  return parts.length === 3 ? version : '1.0.0'
}

export const isValidVersion = (version) => {
  if (!version || typeof version !== 'string') return false
  const versionRegex = /^\d+\.\d+\.\d+$/
  return versionRegex.test(version)
}

export const truncateText = (text, maxLength = 50) => {
  if (!text || typeof text !== 'string') return ''
  return text.length > maxLength 
    ? text.substring(0, maxLength) + '...' 
    : text
}

export const formatMarkerTitle = (marker) => {
  if (!marker || !marker.address) return 'Unknown Location'
  return marker.address.length > 30 
    ? marker.address.substring(0, 30) + '...' 
    : marker.address
}

// Test data factories
export const createTestMarker = (overrides = {}) => ({
  id: 1,
  lat: 55.7558,
  lon: 37.6176,
  address: 'Test Location',
  ...overrides
})

export const createTestStore = () => {
  return {
    state: {
      markers: []
    },
    mutations: {
      setMarkers: vi.fn(),
      addMarker: vi.fn(),
      deleteMarker: vi.fn()
    },
    actions: {
      loadMarkers: vi.fn(),
      addMarker: vi.fn(),
      removeMarker: vi.fn()
    },
    commit: vi.fn(),
    dispatch: vi.fn()
  }
}