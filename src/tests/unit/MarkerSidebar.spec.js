import { describe, it, expect, vi } from 'vitest'
import { formatCoordinates, formatMarkerTitle, createTestMarker } from './test-helpers.js'

describe('MarkerSidebar Component Logic', () => {
  describe('Marker Display', () => {
    it('should format marker titles correctly', () => {
      const longMarker = { 
        id: 1, 
        address: 'This is a very long address that should be truncated for display' 
      }
      const shortMarker = { 
        id: 2, 
        address: 'Short address' 
      }

      expect(formatMarkerTitle(longMarker)).toBe('This is a very long address th...')
      expect(formatMarkerTitle(shortMarker)).toBe('Short address')
      expect(formatMarkerTitle(null)).toBe('Unknown Location')
      expect(formatMarkerTitle({})).toBe('Unknown Location')
    })

    it('should generate coordinate display text', () => {
      expect(formatCoordinates(55.7558, 37.6176)).toBe('55.7558, 37.6176')
      expect(formatCoordinates(-33.8688, 151.2093)).toBe('-33.8688, 151.2093')
      expect(formatCoordinates(0, 0)).toBe('0.0000, 0.0000')
    })

    it('should create marker list items', () => {
      const createMarkerListItem = (marker) => {
        return {
          id: marker.id,
          title: marker.address || 'Unknown Location',
          coordinates: formatCoordinates(marker.lat, marker.lon),
          isValid: marker.lat !== undefined && marker.lon !== undefined
        }
      }

      const marker = createTestMarker({ address: 'Moscow, Russia' })
      const listItem = createMarkerListItem(marker)
      
      expect(listItem.id).toBe(1)
      expect(listItem.title).toBe('Moscow, Russia')
      expect(listItem.coordinates).toBe('55.7558, 37.6176')
      expect(listItem.isValid).toBe(true)
    })
  })

  describe('Marker Filtering', () => {
    it('should filter markers by search term', () => {
      const markers = [
        { id: 1, address: 'Moscow, Russia', lat: 55.7558, lon: 37.6176 },
        { id: 2, address: 'St. Petersburg, Russia', lat: 59.9311, lon: 30.3609 },
        { id: 3, address: 'London, UK', lat: 51.5074, lon: -0.1278 }
      ]

      const filterMarkers = (searchTerm) => {
        if (!searchTerm) return markers
        return markers.filter(m => 
          m.address.toLowerCase().includes(searchTerm.toLowerCase())
        )
      }

      expect(filterMarkers('')).toHaveLength(3)
      expect(filterMarkers('moscow')).toHaveLength(1)
      expect(filterMarkers('Russia')).toHaveLength(2)
      expect(filterMarkers('UK')).toHaveLength(1)
      expect(filterMarkers('nonexistent')).toHaveLength(0)
    })

    it('should sort markers by different criteria', () => {
      const markers = [
        { id: 3, address: 'London, UK', lat: 51.5074, lon: -0.1278 },
        { id: 1, address: 'Moscow, Russia', lat: 55.7558, lon: 37.6176 },
        { id: 2, address: 'St. Petersburg, Russia', lat: 59.9311, lon: 30.3609 }
      ]

      const sortByAddress = (markers) => {
        return [...markers].sort((a, b) => a.address.localeCompare(b.address))
      }

      const sortById = (markers) => {
        return [...markers].sort((a, b) => a.id - b.id)
      }

      const sortedByAddress = sortByAddress(markers)
      expect(sortedByAddress[0].address).toBe('London, UK')
      expect(sortedByAddress[1].address).toBe('Moscow, Russia')

      const sortedById = sortById(markers)
      expect(sortedById[0].id).toBe(1)
      expect(sortedById[1].id).toBe(2)
      expect(sortedById[2].id).toBe(3)
    })
  })

  describe('Marker Actions', () => {
    it('should handle marker deletion', () => {
      const deleteMarker = vi.fn()
      const confirmDelete = vi.fn().mockReturnValue(true)
      
      const handleDeleteClick = (markerId) => {
        if (confirmDelete(`Delete marker ${markerId}?`)) {
          deleteMarker(markerId)
        }
      }

      handleDeleteClick(1)
      expect(confirmDelete).toHaveBeenCalledWith('Delete marker 1?')
      expect(deleteMarker).toHaveBeenCalledWith(1)
    })

    it('should handle marker selection', () => {
      const selectedMarkers = new Set()
      
      const toggleSelection = (markerId) => {
        if (selectedMarkers.has(markerId)) {
          selectedMarkers.delete(markerId)
        } else {
          selectedMarkers.add(markerId)
        }
        return selectedMarkers.has(markerId)
      }

      expect(toggleSelection(1)).toBe(true)
      expect(selectedMarkers.has(1)).toBe(true)
      expect(toggleSelection(1)).toBe(false)
      expect(selectedMarkers.has(1)).toBe(false)
    })

    it('should emit marker events', () => {
      const emittedEvents = []
      
      const mockEmit = (eventName, data) => {
        emittedEvents.push({ event: eventName, data })
      }

      const handleMarkerClick = (marker) => {
        mockEmit('marker-selected', marker)
      }

      const handleDeleteMarker = (markerId) => {
        mockEmit('marker-delete', markerId)
      }

      const marker = { id: 1, lat: 55.7558, lon: 37.6176 }
      handleMarkerClick(marker)
      handleDeleteMarker(1)

      expect(emittedEvents).toHaveLength(2)
      expect(emittedEvents[0].event).toBe('marker-selected')
      expect(emittedEvents[0].data).toEqual(marker)
      expect(emittedEvents[1].event).toBe('marker-delete')
      expect(emittedEvents[1].data).toBe(1)
    })
  })

  describe('List State Management', () => {
    it('should handle empty state', () => {
      const getEmptyStateMessage = (markers) => {
        return markers.length === 0 ? 'No markers found' : null
      }

      expect(getEmptyStateMessage([])).toBe('No markers found')
      expect(getEmptyStateMessage([{ id: 1 }])).toBe(null)
    })

    it('should calculate list statistics', () => {
      const calculateStats = (markers) => {
        return {
          total: markers.length,
          hasMarkers: markers.length > 0,
          averageLat: markers.length > 0 
            ? markers.reduce((sum, m) => sum + m.lat, 0) / markers.length 
            : 0,
          averageLon: markers.length > 0 
            ? markers.reduce((sum, m) => sum + m.lon, 0) / markers.length 
            : 0
        }
      }

      const markers = [
        { id: 1, lat: 55.0, lon: 37.0 },
        { id: 2, lat: 57.0, lon: 39.0 }
      ]

      const stats = calculateStats(markers)
      expect(stats.total).toBe(2)
      expect(stats.hasMarkers).toBe(true)
      expect(stats.averageLat).toBe(56.0)
      expect(stats.averageLon).toBe(38.0)

      const emptyStats = calculateStats([])
      expect(emptyStats.total).toBe(0)
      expect(emptyStats.hasMarkers).toBe(false)
      expect(emptyStats.averageLat).toBe(0)
    })
  })

  describe('Data Validation', () => {
    it('should validate marker data completeness', () => {
      const isCompleteMarker = (marker) => {
        return marker !== null &&
               marker !== undefined &&
               typeof marker === 'object' &&
               typeof marker.id === 'number' &&
               typeof marker.lat === 'number' &&
               typeof marker.lon === 'number' &&
               typeof marker.address === 'string' &&
               marker.address.trim().length > 0
      }

      const completeMarker = { id: 1, lat: 55.7558, lon: 37.6176, address: 'Moscow' }
      const incompleteMarker1 = { id: 1, lat: 55.7558, lon: 37.6176 } // missing address
      const incompleteMarker2 = { id: 1, lat: 55.7558, address: 'Moscow' } // missing lon
      
      expect(isCompleteMarker(completeMarker)).toBe(true)
      expect(isCompleteMarker(incompleteMarker1)).toBe(false)
      expect(isCompleteMarker(incompleteMarker2)).toBe(false)
      expect(isCompleteMarker(null)).toBe(false)
    })

    it('should sanitize marker data', () => {
      const sanitizeMarker = (marker) => {
        if (!marker) return null
        
        return {
          id: Number(marker.id) || 0,
          lat: Number(marker.lat) || 0,
          lon: Number(marker.lon) || 0,
          address: String(marker.address || '').trim()
        }
      }

      const dirtyMarker = { id: '1', lat: '55.7558', lon: 37.6176, address: '  Moscow  ' }
      const cleanMarker = sanitizeMarker(dirtyMarker)
      
      expect(cleanMarker.id).toBe(1)
      expect(cleanMarker.lat).toBe(55.7558)
      expect(cleanMarker.address).toBe('Moscow')
      expect(sanitizeMarker(null)).toBe(null)
    })
  })
})