import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import { loadListings, findListing, featuredOf } from '@/lib/listings'
import { amount, dealFor, isForRent, isForSale, nightlyRate } from '@/lib/listing'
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
  'Adding a listing from this dashboard is not available. Listings are added in the Chowrest PMS and appear here once published.'

export const LISTINGS_INCOMPLETE =
  'Some listings could not be loaded just now. Please try again in a minute.'

const DEFAULT_FILTERS: PropertyFilters = {
  search: '',
  type: '',
  status: '',
  stay: '',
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

  // The site's listings are the ones published in the PMS, plus the local ones
  // (see src/lib/listings.ts). When the PMS cannot be read, the local ones are
  // shown alone and `error` says the list is incomplete.
  fetchProperties: async () => {
    set({ loading: true, error: null })
    const { listings, complete } = await loadListings()
    set({ properties: listings, loading: false, error: complete ? null : LISTINGS_INCOMPLETE })
  },

  fetchFeatured: async () => {
    set({ loading: true })
    const { listings } = await loadListings()
    set({ featured: featuredOf(listings), loading: false })
  },

  fetchById: async (id: string) => {
    set({ loading: true, current: null, error: null })
    const { listings, complete } = await loadListings()
    const current = findListing(listings, id)
    // Not finding a listing means it is gone only when the whole list was read.
    set({ current, loading: false, error: current || complete ? null : LISTINGS_INCOMPLETE })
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
    const q = filters.search.toLowerCase()
    return properties.filter(p => {
      if (q && ![p.title, p.city, p.address].some(t => t?.toLowerCase().includes(q))) return false
      if (filters.type && p.type !== filters.type) return false
      // A listing can be for sale and for rent at once, so ask it rather than
      // compare `status`, which is only its primary side.
      if (filters.status === 'for_sale' && !isForSale(p)) return false
      if (filters.status === 'for_rent' && !isForRent(p)) return false
      // Holiday stays: rentals that quote a nightly rate.
      const nightly = filters.stay === 'nightly'
      if (nightly && !(isForRent(p) && nightlyRate(p) != null)) return false
      // The price filters apply to the price the card shows.
      const wanted = nightly || filters.status === 'for_rent' ? 'rent' : filters.status === 'for_sale' ? 'sale' : null
      const shown = amount(p, dealFor(p, wanted), nightly ? 'nightly' : null)
      if (filters.minPrice && (shown == null || shown < parseFloat(filters.minPrice))) return false
      if (filters.maxPrice && (shown == null || shown > parseFloat(filters.maxPrice))) return false
      if (filters.bedrooms && (p.bedrooms ?? 0) < parseInt(filters.bedrooms)) return false
      if (filters.city && !p.city?.toLowerCase().includes(filters.city.toLowerCase())) return false
      return true
    })
  },
}))
