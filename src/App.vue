<template>
  <v-app>
    <!-- Header -->
    <Header />

    <!-- Main router area -->
    <v-main>
      <router-view />
    </v-main>

    <!-- Optional footer -->
    <v-footer app padless color="grey lighten-4">
      <v-col class="text-center py-2" cols="12">
        © {{ new Date().getFullYear() }} SquareGPS Test App
      </v-col>
    </v-footer>
  </v-app>
</template>

<script setup>
import Header from '@/components/Header.vue'
</script>

<style>
html, body, #app {
  height: 100%;
  margin: 0;
}

.v-main {
  padding: 16px;
  background-color: #fafafa;
}
</style>
