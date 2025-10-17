<template>
  <v-col class="pa-4 sidebar">
    <h3 class="mb-4">{{ $t('markers') }}:</h3>

    <template v-if="markers.length">
      <v-list density="compact">
        <v-list-item
          v-for="m in markers"
          :key="m.id"
          :class="{
            'bg-blue-lighten-4': m.id === selectedMarkerId,
            'cursor-pointer': true
          }"
          @click="focusMarker(m)"
        >
          <v-list-item-title>{{ formatMarkerTitle(m) }}</v-list-item-title>
          <v-list-item-subtitle>
            {{ m.lat.toFixed(6) }}, {{ m.lon.toFixed(6) }}
          </v-list-item-subtitle>

          <template #append>
            <v-btn
              color="red"
              variant="text"
              size="small"
              @click.stop="$emit('marker-deleted', m.id)"
            >
              <v-icon>mdi-delete</v-icon>
            </v-btn>
          </template>
        </v-list-item>
      </v-list>
    </template>

    <template v-else>
      <div class="text-grey text-center mt-6">
        {{ $t('noMarkers') }}
      </div>
    </template>
  </v-col>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

const props = defineProps({
  mapRef: Object,
  markersMap: Object
})

const store = useStore()
const router = useRouter()

const markers = computed(() => store.state.markers)
const selectedMarkerId = computed(() => store.state.selectedMarkerId)

const formatMarkerTitle = (m) => `Маркер № ${m.number}`

const focusMarker = (m) => {
  if (props.mapRef?.value) {
    props.mapRef.value.setView([m.lat, m.lon], 16)
  }
  store.commit('selectMarker', m.id)
  router.push(`/map/${m.id}`)
}
</script>

<style scoped>
.sidebar {
  flex: 0 0 40%;
  background-color: #f9f9f9;
  overflow-y: auto;
  border-left: 1px solid #ddd;
}

.cursor-pointer {
  cursor: pointer;
}
.pa-4 {
  padding: 0!important;
}
</style>
