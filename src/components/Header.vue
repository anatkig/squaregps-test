<template>
  <v-app-bar
    app
    color="primary"
    dark
    elevate-on-scroll
    density="comfortable"
    image="https://images.unsplash.com/photo-1503264116251-35a269479413?auto=format&fit=crop&w=1200&q=60"
  >
    <v-toolbar-title class="text-h6 font-weight-medium">
       {{ $t('title') }}
    </v-toolbar-title>

    <v-spacer></v-spacer>

    <v-btn
      variant="text"
      to="/about"
      class="mx-2"
      exact
    >
      {{ $t('about') }}
    </v-btn>

    <v-btn
      variant="text"
      to="/map"
      class="mx-2"
      exact
    >
      {{ $t('map') }}
    </v-btn>

    <v-divider vertical class="mx-3"></v-divider>

    <v-menu>
      <template #activator="{ props }">
        <v-btn
          v-bind="props"
          variant="outlined"
          size="small"
          color="white"
          class="text-capitalize"
        >
          🌐 {{ currentLangLabel }}
        </v-btn>
      </template>

      <v-list>
        <v-list-item
          v-for="lang in languages"
          :key="lang.code"
          @click="switchLang(lang.code)"
        >
          <v-list-item-title>{{ lang.label }}</v-list-item-title>
        </v-list-item>
      </v-list>
    </v-menu>
  </v-app-bar>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()

const languages = [
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' }
]

const currentLang = ref(locale.value)

const currentLangLabel = computed(() =>
  languages.find(l => l.code === currentLang.value)?.label
)

function switchLang(code) {
  locale.value = code
  currentLang.value = code
  localStorage.setItem('lang', code)
}
</script>

<style scoped>
.v-toolbar-title {
  white-space: nowrap;
}
</style>
