import { createRouter, createWebHistory } from 'vue-router'
import AboutView from '@/components/AboutView.vue'
import MapView from '@/components/MapView.vue'


const routes = [
  { path: '/', redirect: '/about' },
  { path: '/about', component: AboutView },
  { path: '/map/:id?', component: MapView, props: true }
]

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})
