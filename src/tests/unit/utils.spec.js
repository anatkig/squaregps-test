import { describe, it, expect } from 'vitest'
import { 
  isValidMarker, 
  isValidCoordinate,
  formatCoordinate, 
  formatCoordinates,
  calculateDistance,
  generateId,
  formatVersion,
  isValidVersion,
  truncateText,
  formatMarkerTitle
} from './test-helpers.js'

describe('Utility Functions', () => {
  describe('Marker Validation', () => {
    it('should validate valid markers', () => {
      const validMarker = { lat: 55.7558, lon: 37.6176, address: 'Moscow' }
      expect(isValidMarker(validMarker)).toBe(true)
    })

    it('should reject invalid markers', () => {
      expect(isValidMarker(null)).toBe(false)
      expect(isValidMarker({})).toBe(false)
      expect(isValidMarker({ lat: 'invalid', lon: 37.6 })).toBe(false)
      expect(isValidMarker({ lat: 91, lon: 37.6 })).toBe(false)
      expect(isValidMarker({ lat: 55.7, lon: 181 })).toBe(false)
    })
  })

  describe('Coordinate Validation', () => {
    it('should validate coordinates', () => {
      expect(isValidCoordinate(55.7558, 37.6176)).toBe(true)
      expect(isValidCoordinate(0, 0)).toBe(true)
      expect(isValidCoordinate(91, 0)).toBe(false)
      expect(isValidCoordinate(0, 181)).toBe(false)
      expect(isValidCoordinate('55.7', 37.6)).toBe(false)
    })
  })

  describe('Coordinate Formatting', () => {
    it('should format coordinates with precision', () => {
      expect(formatCoordinate(55.758548, 2)).toBe(55.76)
      expect(formatCoordinate(37.617671, 3)).toBe(37.618)
    })

    it('should format coordinate pairs', () => {
      expect(formatCoordinates(55.7558, 37.6176)).toBe('55.7558, 37.6176')
      expect(formatCoordinates(-33.8688, 151.2093)).toBe('-33.8688, 151.2093')
    })
  })

  describe('Distance Calculations', () => {
    it('should calculate distance between points', () => {
      // Moscow to St. Petersburg (approximately 635 km)
      const distance = calculateDistance(55.7558, 37.6176, 59.9311, 30.3609)
      expect(distance).toBeGreaterThan(630)
      expect(distance).toBeLessThan(640)
    })

    it('should return 0 for same coordinates', () => {
      const distance = calculateDistance(55.7558, 37.6176, 55.7558, 37.6176)
      expect(distance).toBe(0)
    })
  })

  describe('ID Generation', () => {
    it('should generate numeric IDs', () => {
      const id = generateId()
      expect(typeof id).toBe('number')
      expect(id).toBeGreaterThan(0)
      expect(id).toBeLessThan(1000000)
    })

    it('should generate different IDs', () => {
      const id1 = generateId()
      const id2 = generateId()
      expect(id1).not.toBe(id2)
    })
  })

  describe('Text Formatting', () => {
    it('should format version strings', () => {
      expect(formatVersion('1.2.3')).toBe('1.2.3')
      expect(formatVersion('2.0')).toBe('1.0.0')
      expect(formatVersion('')).toBe('1.0.0')
    })

    it('should validate version format', () => {
      expect(isValidVersion('1.0.0')).toBe(true)
      expect(isValidVersion('1.0')).toBe(false)
      expect(isValidVersion('v1.0.0')).toBe(false)
    })

    it('should truncate long text', () => {
      const longText = 'This is a very long description that should be truncated'
      expect(truncateText(longText)).toBe('This is a very long description that should be tru...')
      expect(truncateText('Short')).toBe('Short')
    })

    it('should format marker titles', () => {
      const longMarker = { address: 'This is a very long address that should be truncated' }
      expect(formatMarkerTitle(longMarker)).toBe('This is a very long address th...')
      expect(formatMarkerTitle({ address: 'Short' })).toBe('Short')
      expect(formatMarkerTitle(null)).toBe('Unknown Location')
    })
  })
})