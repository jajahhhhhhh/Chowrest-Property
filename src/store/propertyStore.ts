import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import { LOCAL_LISTINGS, findLocalListing } from '@/lib/localListings'
import type { Property, PropertyFilters, PropertyFormData } from '@/types'

interface PropertyState {
  properties: Property[]
  featured: Property[]
  current: Property | null
  loading: boolean
  error: string | null
  filters: PropertyFilters
  fetchProperties: () => Promise<void>
  fetchFeatured: () => Promise<void>
  fetchById: (id: string) => Promise<void>
  fetchByAgent: (agentId: string) => Promise<void>
  createProperty: (data: PropertyFormData, agentId: string) => Promise<string | null>
  updateProperty: (id: string, data: Partial<PropertyFormData>) => Promise<string | null>
  deleteProperty: (id: string) => Promise<string | null>
  setFilters: (filters: Partial<PropertyFilters>) => void
  getFiltered: () => Property[]
}

export const CREATE_UNAVAILABLE =
  'Adding a listing from the dashboard is not available yet: no listings service is connected.'

const DEFAULT_FILTERS: PropertyFilters = {
  search: '',
  type: '',
  status: '',
  minPrice: '',
  maxPrice: '',
  bedrooms: '',
  city: '',
}

export const usePropertyStore = create<PropertyState>((set, get) => ({
  properties: [],
  featured: [],
  current: null,
  loading: false,
  error: null,
  filters: DEFAULT_FILTERS,

  // The site's listings are the ones published from this repo
  // (src/lib/localListings.ts). No listings service is connected, so these
  // resolve without a request. They stay async so callers need not change when
  // one is.
  fetchProperties: async () => {
    set({ properties: LOCAL_LISTINGS, loading: false, error: null })
  },

  fetchFeatured: async () => {
    set({ featured: LOCAL_LISTINGS.slice(0, 6) })
  },

  fetchById: async (id: string) => {
    set({ current: findLocalListing(id), loading: false })
  },

  fetchByAgent: async (_agentId: string) => {
    // Nothing records which listings belong to which agent yet (that would be a
    // separate agent_listings table), so an agent's own list is empty.
    set({ properties: [], loading: false })
  },

  createProperty: async (_formData, _agentId) => {
    // Nothing is connected to save a new listing to yet. Say so rather than
    // appear to save it.
    return CREATE_UNAVAILABLE
  },

  updateProperty: async (id, data) => {
    try {
      const { error } = await supabase
        .from('properties')
        .update({ ...data, updated_at: new Date().toISOString() })
        .eq('id', id)
      if (error) return error.message
      return null
    } catch {
      return 'Failed to update property.'
    }
  },

  deleteProperty: async (id) => {
    try {
      const { error } = await supabase.from('properties').delete().eq('id', id)
      if (error) return error.message
      set(state => ({ properties: state.properties.filter(p => p.id !== id) }))
      return null
    } catch {
      return 'Failed to delete property.'
    }
  },

  setFilters: (filters) => {
    set(state => ({ filters: { ...state.filters, ...filters } }))
  },

  getFiltered: () => {
    const { properties, filters } = get()
    return properties.filter(p => {
      if (filters.search && !p.title.toLowerCase().includes(filters.search.toLowerCase()) &&
        !p.city?.toLowerCase().includes(filters.search.toLowerCase())) return false
      if (filters.type && p.type !== filters.type) return false
      if (filters.status && p.status !== filters.status) return false
      if (filters.minPrice && p.price < parseFloat(filters.minPrice)) return false
      if (filters.maxPrice && p.price > parseFloat(filters.maxPrice)) return false
      if (filters.bedrooms && (p.bedrooms ?? 0) < parseInt(filters.bedrooms)) return false
      if (filters.city && !p.city?.toLowerCase().includes(filters.city.toLowerCase())) return false
      return true
    })
  },
}))
