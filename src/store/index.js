import { createStore } from 'vuex'
import Backend from '@/services/backend'

export default createStore({
  state: {
    markers: [],
    selectedMarkerId: null
  },
  mutations: {
    setMarkers(state, markers) {
      if (!Array.isArray(markers)) {
        markers = []
      }
      state.markers = markers
    },
    addMarker(state, marker) {
      state.markers.push(marker)
    },
    selectMarker(state, id) {
      state.selectedMarkerId = id
    },
    deleteMarker(state, id) {
      state.markers = state.markers.filter(m => m.id !== id)
    }
  },
  actions: {
    async loadMarkers({ commit }) {
      const markers = await Backend.getAll()
      commit('setMarkers', markers)
    },
    async addMarker({ commit, state }, marker) {
      if (!marker.address || marker.address.trim() === '') {
        throw new Error('Marker must have a valid address')
      }
      
      if (typeof marker.lat !== 'number' || typeof marker.lon !== 'number') {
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
  async removeMarker({ commit }, id) {
    await Backend.delete(id)
    commit('deleteMarker', id)
  }
}
})
