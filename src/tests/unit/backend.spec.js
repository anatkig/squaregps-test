import { describe, it, expect, beforeEach, vi } from 'vitest'
import Backend from '@/services/backend.js'

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
}

global.localStorage = localStorageMock

describe('Backend Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getAll', () => {
    it('returns empty array when no data in localStorage', async () => {
      localStorageMock.getItem.mockReturnValue(null)
      
      const result = await Backend.getAll()
      
      expect(result).toEqual([])
      expect(localStorageMock.getItem).toHaveBeenCalledWith('squaregps_markers')
    })

    it('returns parsed data from localStorage', async () => {
      const mockData = [
        { id: 1, lat: 55.7, lon: 37.6, address: 'Test 1' },
        { id: 2, lat: 55.8, lon: 37.7, address: 'Test 2' }
      ]
      
      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockData))
      
      const result = await Backend.getAll()
      
      expect(result).toEqual(mockData)
    })

    it('handles invalid JSON gracefully', async () => {
      localStorageMock.getItem.mockReturnValue('invalid json')
      
      // This should not throw, but might return empty array or handle error
      await expect(Backend.getAll()).resolves.toBeDefined()
    })
  })

  describe('add', () => {
    it('adds marker with generated id and saves to localStorage', async () => {
      const existingMarkers = [
        { id: 1, lat: 55.7, lon: 37.6, address: 'Existing' }
      ]
      
      localStorageMock.getItem.mockReturnValue(JSON.stringify(existingMarkers))
      
      const newMarker = { lat: 55.8, lon: 37.7, address: 'New Test' }
      const result = await Backend.add(newMarker)
      
      expect(result.id).toBeDefined()
      expect(result.lat).toBe(55.8)
      expect(result.lon).toBe(37.7)
      expect(result.address).toBe('New Test')
      
      expect(localStorageMock.setItem).toHaveBeenCalled()
      const savedData = JSON.parse(localStorageMock.setItem.mock.calls[0][1])
      expect(savedData).toHaveLength(2)
    })

    it('generates unique timestamps for ids', async () => {
      localStorageMock.getItem.mockReturnValue('[]')
      
      const marker1 = await Backend.add({ lat: 55.7, lon: 37.6, address: 'Test 1' })
      const marker2 = await Backend.add({ lat: 55.8, lon: 37.7, address: 'Test 2' })
      
      expect(marker1.id).not.toBe(marker2.id)
    })
  })

  describe('delete', () => {
    it('removes marker by id from localStorage', async () => {
      const existingMarkers = [
        { id: 1, lat: 55.7, lon: 37.6, address: 'Test 1' },
        { id: 2, lat: 55.8, lon: 37.7, address: 'Test 2' },
        { id: 3, lat: 55.9, lon: 37.8, address: 'Test 3' }
      ]
      
      localStorageMock.getItem.mockReturnValue(JSON.stringify(existingMarkers))
      
      await Backend.delete(2)
      
      expect(localStorageMock.setItem).toHaveBeenCalled()
      const savedData = JSON.parse(localStorageMock.setItem.mock.calls[0][1])
      expect(savedData).toHaveLength(2)
      expect(savedData.find(m => m.id === 2)).toBeUndefined()
      expect(savedData.find(m => m.id === 1)).toBeDefined()
      expect(savedData.find(m => m.id === 3)).toBeDefined()
    })

    it('handles deleting non-existent marker', async () => {
      const existingMarkers = [
        { id: 1, lat: 55.7, lon: 37.6, address: 'Test 1' }
      ]
      
      localStorageMock.getItem.mockReturnValue(JSON.stringify(existingMarkers))
      
      await Backend.delete(999) // Non-existent id
      
      expect(localStorageMock.setItem).toHaveBeenCalled()
      const savedData = JSON.parse(localStorageMock.setItem.mock.calls[0][1])
      expect(savedData).toHaveLength(1) // Should remain unchanged
    })
  })
})