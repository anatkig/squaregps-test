// src/plugins/i18n.js
import { createI18n } from 'vue-i18n'

const messages = {
  ru: {
    about: 'О задании',
    map: 'Карта',
    title: 'Тестовое задание для SquareGPS',
    addMarker: 'Добавить маркер',
    clickToAdd: 'Кликните по карте, чтобы добавить маркер',
    marker: 'Маркер №{n}',
    markers: 'Маркеры',
    noMarkers: 'Нет маркеров',
    description: 'Это тестовое задание для компании SquareGPS...'
  },
  en: {
    about: 'About',
    map: 'Map',
    title: 'Frontend Test for SquareGPS',
    addMarker: 'Add marker',
    clickToAdd: 'Click on the map to add a marker',
    marker: 'Marker #{n}',
    markers: 'Markers',
    noMarkers: 'No markers',
    description: 'This is a test assignment for SquareGPS...'
  }
}

// Load saved language or default to Russian
const locale = localStorage.getItem('lang') || 'ru'

export default createI18n({
  legacy: false,
  locale,
  fallbackLocale: 'en',
  messages
})
