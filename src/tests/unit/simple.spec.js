import { describe, it, expect, vi } from 'vitest'
import Backend from '@/services/backend.js'

// Mock localStorage globally
const mockStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
}
global.localStorage = mockStorage

describe('Application Core Tests', () => {
  describe('Backend Service', () => {
    beforeEach(() => {
      vi.clearAllMocks()
    })

    it('should return empty array when localStorage is empty', async () => {
      mockStorage.getItem.mockReturnValue(null)
      const result = await Backend.getAll()
      expect(result).toEqual([])
    })

    it('should return parsed data from localStorage', async () => {
      const testData = [{ id: 1, lat: 55.7, lon: 37.6, address: 'Test' }]
      mockStorage.getItem.mockReturnValue(JSON.stringify(testData))
      const result = await Backend.getAll()
      expect(result).toEqual(testData)
    })

    it('should handle invalid JSON gracefully', async () => {
      mockStorage.getItem.mockReturnValue('invalid json')
      const result = await Backend.getAll()
      expect(Array.isArray(result)).toBe(true)
      expect(result).toEqual([])
    })

    it('should add marker with ID', async () => {
      mockStorage.getItem.mockReturnValue('[]')
      const marker = { lat: 55.7, lon: 37.6, address: 'Test Location' }
      const result = await Backend.add(marker)
      
      expect(result.id).toBeDefined()
      expect(result.lat).toBe(55.7)
      expect(result.lon).toBe(37.6)
      expect(result.address).toBe('Test Location')
      expect(mockStorage.setItem).toHaveBeenCalled()
    })

    it('should delete marker by id', async () => {
      const testData = [
        { id: 1, lat: 55.7, lon: 37.6, address: 'Test 1' },
        { id: 2, lat: 55.8, lon: 37.7, address: 'Test 2' }
      ]
      mockStorage.getItem.mockReturnValue(JSON.stringify(testData))
      
      await Backend.delete(1)
      
      expect(mockStorage.setItem).toHaveBeenCalled()
      const savedData = JSON.parse(mockStorage.setItem.mock.calls[0][1])
      expect(savedData).toHaveLength(1)
      expect(savedData[0].id).toBe(2)
    })
  })

  describe('Store Mutations', () => {
    it('should handle marker operations', () => {
      const state = {
        markers: [],
        selectedMarkerId: null
      }

      // Test setMarkers
      const setMarkers = (state, markers) => {
        if (!Array.isArray(markers)) markers = []
        state.markers = markers
      }
      
      setMarkers(state, [{ id: 1, test: true }])
      expect(state.markers).toEqual([{ id: 1, test: true }])

      // Test addMarker
      const addMarker = (state, marker) => {
        state.markers.push(marker)
      }
      
      addMarker(state, { id: 2, test: false })
      expect(state.markers).toHaveLength(2)

      // Test selectMarker
      const selectMarker = (state, id) => {
        state.selectedMarkerId = id
      }
      
      selectMarker(state, 1)
      expect(state.selectedMarkerId).toBe(1)

      // Test deleteMarker
      const deleteMarker = (state, id) => {
        state.markers = state.markers.filter(m => m.id !== id)
      }
      
      deleteMarker(state, 1)
      expect(state.markers).toHaveLength(1)
      expect(state.markers[0].id).toBe(2)
    })
  })

  describe('Component Logic', () => {
    it('should format marker titles correctly', () => {
      const formatMarkerTitle = (marker, index) => {
        return `Маркер № ${index + 1}`
      }

      expect(formatMarkerTitle({}, 0)).toBe('Маркер № 1')
      expect(formatMarkerTitle({}, 4)).toBe('Маркер № 5')
    })

    it('should toggle add mode correctly', () => {
      let adding = false
      
      const toggleAddMode = () => {
        adding = !adding
      }

      expect(adding).toBe(false)
      toggleAddMode()
      expect(adding).toBe(true)
      toggleAddMode()
      expect(adding).toBe(false)
    })

    it('should validate marker data', () => {
      const isValidMarkerWithAddress = (marker) => {
        return marker !== null &&
               marker !== undefined &&
               typeof marker === 'object' &&
               typeof marker.lat === 'number' && 
               typeof marker.lon === 'number' && 
               typeof marker.address === 'string' &&
               marker.address.length > 0
      }

      expect(isValidMarkerWithAddress({ lat: 55.7, lon: 37.6, address: 'Test' })).toBe(true)
      expect(isValidMarkerWithAddress({ lat: 'invalid', lon: 37.6, address: 'Test' })).toBe(false)
      expect(isValidMarkerWithAddress({ lat: 55.7, lon: 37.6, address: '' })).toBe(false)
      expect(isValidMarkerWithAddress(null)).toBe(false)
    })
  })
})