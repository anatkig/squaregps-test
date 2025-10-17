const STORAGE_KEY = 'squaregps_markers'

class Backend {
  static async getAll() {
    const data = localStorage.getItem(STORAGE_KEY)
    try {
      return data ? JSON.parse(data) : []
    } catch (error) {
      console.warn('Invalid JSON in localStorage, returning empty array')
      return []
    }
  }

  static async add(marker) {
    const markers = await this.getAll()
    marker.id = Date.now() + Math.random() * 1000 // Ensure uniqueness
    markers.push(marker)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(markers))
    return marker
  }

  static async delete(id) {
    const markers = await this.getAll()
    const filtered = markers.filter(m => m.id !== id)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
  }
}

export default Backend
