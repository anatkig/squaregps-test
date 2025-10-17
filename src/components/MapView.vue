<template>
  <v-container class="fill-height" fluid>
    <v-row no-gutters class="content-row" style="height: 100%;">
      <v-col cols="12" md="3" class="pa-4 sidebar">
        <MarkerSidebar :mapRef="map" :markersMap="markersMap" @marker-deleted="deleteMarker"/>
      </v-col>

      <v-col cols="12" md="9" class="position-relative map-wrapper">
         <MapContainer
          :mapRef="map"
          :markersMap="markersMap"
          :adding="adding"
          @toggle-add="toggleAddMode"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import MarkerSidebar from '@/components/MarkerSidebar.vue'
import MapContainer from '@/components/MapContainer.vue'
import { onMounted, ref } from 'vue'
import { useStore } from 'vuex'

const store = useStore()

const map = ref(null)
const markersMap = new Map()
const adding = ref(false)

onMounted(async () => {
  await store.dispatch('loadMarkers')
})

const toggleAddMode = () => {
  adding.value = !adding.value
}

const deleteMarker = async (id) => {
  if (confirm('Удалить этот маркер?')) {
    try {
      await store.dispatch('removeMarker', id)

      const marker = markersMap.get(id)
      if (marker && map.value) {
        map.value.removeLayer(marker)
        markersMap.delete(id)
      }
    } catch (error) {
      console.error('Error deleting marker:', error)
      alert('Ошибка при удалении маркера')
    }
  }
}
</script>

<style scoped>
.v-container {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 64px - 40px);
  overflow: hidden;
  width: 100vw;
  max-width: 100vw;
  margin: 0;
  padding: 0;
}

.v-row {
  flex: 1;
  height: 100%;
  width: 100%;
}
</style>
