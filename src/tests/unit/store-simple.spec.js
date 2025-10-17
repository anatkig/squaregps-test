import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createStore } from 'vuex'

// Mock the backend service
vi.mock('@/services/backend.js', () => ({
  default: {
    getAll: vi.fn(),
    add: vi.fn(),
    delete: vi.fn()
  }
}))

import Backend from '@/services/backend.js'

// Store configuration (mimicking our actual store)
const createTestStore = () => {
  return createStore({
    state: {
      markers: []
    },
    mutations: {
      setMarkers(state, markers) {
        state.markers = markers
      },
      addMarker(state, marker) {
        state.markers.push(marker)
      },
      deleteMarker(state, markerId) {
        state.markers = state.markers.filter(marker => marker.id !== markerId)
      }
    },
    actions: {
      async loadMarkers({ commit }) {
        try {
          const markers = await Backend.getAll()
          commit('setMarkers', markers)
        } catch (error) {
          console.error('Failed to load markers:', error)
        }
      },
      async addMarker({ commit, state }, marker) {
        // Validate marker has a valid address
        if (!marker.address || typeof marker.address !== 'string' || marker.address.trim() === '') {
          throw new Error('Marker must have a valid address')
        }
        
        // Validate marker has valid coordinates
        if (typeof marker.lat !== 'number' || typeof marker.lon !== 'number' || 
            isNaN(marker.lat) || isNaN(marker.lon)) {
          throw new Error('Marker must have valid coordinates')
        }
        
        // Generate stable sequential number
        const nextNumber = 
          state.markers.length > 0
            ? Math.max(...state.markers.map(m => m.number || 0)) + 1
            : 1
        
        const saved = await Backend.add({ ...marker, number: nextNumber })
        commit('addMarker', saved)
      },
      async removeMarker({ commit }, markerId) {
        try {
          await Backend.delete(markerId)
          commit('deleteMarker', markerId)
        } catch (error) {
          console.error('Failed to remove marker:', error)
          throw error
        }
      }
    }
  })
}

describe('Store Tests', () => {
  let store
  
  beforeEach(() => {
    store = createTestStore()
    vi.clearAllMocks()
  })

  describe('Mutations', () => {
    it('should set markers', () => {
      const markers = [
        { id: 1, lat: 55.7, lon: 37.6, address: 'Test 1' },
        { id: 2, lat: 55.8, lon: 37.7, address: 'Test 2' }
      ]
      store.commit('setMarkers', markers)
      expect(store.state.markers).toEqual(markers)
    })

    it('should add marker', () => {
      const marker = { id: 1, lat: 55.7, lon: 37.6, address: 'Test' }
      store.commit('addMarker', marker)
      expect(store.state.markers).toHaveLength(1)
      expect(store.state.markers[0]).toEqual(marker)
    })

    it('should delete marker', () => {
      const markers = [
        { id: 1, lat: 55.7, lon: 37.6, address: 'Test 1' },
        { id: 2, lat: 55.8, lon: 37.7, address: 'Test 2' }
      ]
      store.commit('setMarkers', markers)
      store.commit('deleteMarker', 1)
      
      expect(store.state.markers).toHaveLength(1)
      expect(store.state.markers[0].id).toBe(2)
    })
  })

  describe('Actions', () => {
    it('should load markers', async () => {
      const mockMarkers = [
        { id: 1, lat: 55.7, lon: 37.6, address: 'Test 1' }
      ]
      Backend.getAll.mockResolvedValue(mockMarkers)

      await store.dispatch('loadMarkers')
      
      expect(Backend.getAll).toHaveBeenCalled()
      expect(store.state.markers).toEqual(mockMarkers)
    })

    it('should add marker through action', async () => {
      const markerData = { lat: 55.7, lon: 37.6, address: 'Test' }
      const returnedMarker = { id: 1, ...markerData, number: 1 }
      Backend.add.mockResolvedValue(returnedMarker)

      await store.dispatch('addMarker', markerData)
      
      expect(Backend.add).toHaveBeenCalledWith({ ...markerData, number: 1 })
      expect(store.state.markers).toHaveLength(1)
      expect(store.state.markers[0]).toEqual(returnedMarker)
    })

    it('should remove marker through action', async () => {
      const marker = { id: 1, lat: 55.7, lon: 37.6, address: 'Test' }
      store.commit('addMarker', marker)
      Backend.delete.mockResolvedValue(true)

      await store.dispatch('removeMarker', 1)
      
      expect(Backend.delete).toHaveBeenCalledWith(1)
      expect(store.state.markers).toHaveLength(0)
    })

    it('should handle backend errors gracefully', async () => {
      Backend.add.mockRejectedValue(new Error('Backend error'))
      
      const markerData = { lat: 55.7, lon: 37.6, address: 'Test' }
      
      await expect(store.dispatch('addMarker', markerData))
        .rejects.toThrow('Backend error')
      
      expect(store.state.markers).toHaveLength(0)
    })

    it('should validate marker address before adding', async () => {
      // Reset the mock to avoid backend errors
      Backend.add.mockResolvedValue({ id: 1, lat: 55.7, lon: 37.6, address: 'Test' })
      
      const invalidMarkers = [
        { lat: 55.7, lon: 37.6 }, // no address
        { lat: 55.7, lon: 37.6, address: '' }, // empty address
        { lat: 55.7, lon: 37.6, address: '   ' }, // whitespace only
      ]

      for (const invalidMarker of invalidMarkers) {
        await expect(store.dispatch('addMarker', invalidMarker))
          .rejects.toThrow('Marker must have a valid address')
        expect(store.state.markers).toHaveLength(0)
      }
    })

    it('should validate marker coordinates before adding', async () => {
      // Reset the mock to avoid backend errors
      Backend.add.mockResolvedValue({ id: 1, lat: 55.7, lon: 37.6, address: 'Test' })
      
      const invalidMarkers = [
        { address: 'Test', lon: 37.6 }, // no lat
        { address: 'Test', lat: 55.7 }, // no lon
        { address: 'Test', lat: '55.7', lon: 37.6 }, // string lat
        { address: 'Test', lat: 55.7, lon: '37.6' }, // string lon
      ]

      for (const invalidMarker of invalidMarkers) {
        await expect(store.dispatch('addMarker', invalidMarker))
          .rejects.toThrow('Marker must have valid coordinates')
        expect(store.state.markers).toHaveLength(0)
      }
    })
  })
})