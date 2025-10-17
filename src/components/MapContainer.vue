<template>
  <div id="map" class="map-container"></div>

  <div v-if="adding" class="add-overlay d-flex align-center justify-center">
    <div class="overlay-message">
      <v-icon size="32" color="white" class="mb-2">mdi-map-marker-plus</v-icon>
      <div>{{ t('clickToAdd') }}</div>
    </div>
  </div>

  <v-btn
    class="fab-btn"
    color="primary"
    icon
    size="large"
    @click="$emit('toggle-add')"
  >
    <v-icon>{{ adding ? 'mdi-close' : 'mdi-plus' }}</v-icon>
  </v-btn>
</template>

<script setup>
import { onMounted, watch, computed } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useStore } from 'vuex'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  mapRef: Object,
  markersMap: Object,
  adding: Boolean
})
const emit = defineEmits(['toggle-add', 'delete-marker'])

const store = useStore()
const { t } = useI18n()

let mapInstance = null
const markers = computed(() => store.state.markers)

const syncMarkersWithMap = () => {
  if (!mapInstance || !props.markersMap) return
  
  const storeMarkerIds = new Set(store.state.markers.map(m => m.id))
  
  for (const [markerId, leafletMarker] of props.markersMap.entries()) {
    if (!storeMarkerIds.has(markerId)) {
      mapInstance.removeLayer(leafletMarker)
      props.markersMap.delete(markerId)
    }
  }
  
  store.state.markers.forEach(m => {
    if (!props.markersMap.has(m.id)) {
      const marker = L.marker([m.lat, m.lon]).addTo(mapInstance)
      marker.bindPopup(`<b>ID:</b> ${m.id}<br>Lat: ${m.lat}<br>Lon: ${m.lon}`)
      marker.on('click', () => {
        store.commit('selectMarker', m.id)
      })
      props.markersMap.set(m.id, marker)
    }
  })
}

onMounted(async () => {
  try {
    await store.dispatch('loadMarkers')

    await new Promise(resolve => setTimeout(resolve, 100))
    
    const mapElement = document.getElementById('map')
    if (!mapElement) {
      console.error('Map element not found')
      return
    }
    
    mapInstance = L.map('map').setView([55.751244, 37.618423], 13)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapInstance)

    setTimeout(() => {
      mapInstance.invalidateSize()
    }, 200)

    if (props.mapRef) {
      props.mapRef.value = mapInstance
    }

    mapInstance.on('click', async e => {
      if (!props.adding) return

      try {
        const res = await fetch(`https://geocode.maps.co/reverse?lat=${e.latlng.lat}&lon=${e.latlng.lng}`)
        
        if (!res.ok) {
          throw new Error(`Geocoding API error: ${res.status}`)
        }
        
        const data = await res.json()
        
        if (!data.display_name || data.display_name.trim() === '') {
          alert('Адрес не найден для данной локации. Маркер не был добавлен.')
          return
        }

        const marker = { 
          lat: e.latlng.lat, 
          lon: e.latlng.lng, 
          address: data.display_name.trim() 
        }
        
        await store.dispatch('addMarker', marker)
        emit('toggle-add')
        
      } catch (error) {
        console.error('Error adding marker:', error)
        if (error.message.includes('Geocoding API')) {
          alert('Ошибка при получении адреса. Проверьте подключение к интернету.')
        } else {
          alert('Ошибка при добавлении маркера. Попробуйте снова.')
        }
      }
    })

    syncMarkersWithMap()
  } catch (error) {
    console.error('Error initializing map:', error)
  }
})

watch(markers, () => {
  syncMarkersWithMap()
}, { deep: true })
</script>

<style scoped>
.map-container {
  position: absolute;
  inset: 0;
}
.fab-btn {
  position: absolute;
  bottom: 24px;
  right: 24px;
  z-index: 1001;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}
.add-overlay {
  position: absolute;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.35);
  z-index: 1000;
  color: white;
  text-align: center;
  font-size: 16px;
  pointer-events: none;
}
.overlay-message {
  background-color: rgba(0, 0, 0, 0.6);
  padding: 20px 30px;
  border-radius: 12px;
}
</style>
