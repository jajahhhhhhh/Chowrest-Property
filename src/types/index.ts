export interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  phone: string | null
  role: 'agent' | 'buyer' | 'admin'
  created_at: string
}

export type PropertyType = 'house' | 'condo' | 'villa' | 'townhouse' | 'land' | 'commercial'
export type PropertyStatus = 'for_sale' | 'for_rent' | 'off_market' | 'sold' | 'rented'

export interface Property {
  id: string
  // The name in the listing's URL, /listings/<slug>. Listings read from the PMS
  // have one; a listing published from this repo uses its id.
  slug?: string
  agent_id: string
  title: string
  description: string
  type: PropertyType
  status: PropertyStatus
  // The sale price, or the monthly rent on a listing that is only `for_rent` and
  // has no rent_monthly_thb. Read it through src/lib/listing.ts, not directly.
  price: number | null
  // A PMS listing can be for sale and for rent at once; these two say which,
  // and `status` is then only its primary side. Absent on a local listing.
  for_sale?: boolean | null
  for_rent?: boolean | null
  rent_monthly_thb?: number | null
  nightly_thb?: number | null
  tenure?: 'freehold' | 'leasehold' | 'both' | null
  // null means the owner has not been asked, which is not "no".
  pets_allowed?: boolean | null
  utilities_note?: string | null
  // A listing's own WhatsApp number; without one the site's number is used.
  whatsapp?: string | null
  featured_rank?: number | null
  bedrooms: number | null
  bathrooms: number | null
  area_sqm: number | null
  address: string
  city: string
  province: string
  country: string
  lat?: number | null
  lng?: number | null
  featured: boolean
  images: string[]
  amenities: string[]
  created_at: string
  updated_at: string
  profiles?: { full_name: string | null; avatar_url: string | null; phone: string | null }
}

export interface PropertyFormData {
  title: string
  description: string
  type: PropertyType
  status: PropertyStatus
  price: string
  bedrooms: string
  bathrooms: string
  area_sqm: string
  address: string
  city: string
  province: string
  images: string[]
  amenities: string[]
}

export interface PropertyFilters {
  search: string
  type: string
  status: string
  // 'nightly' = holiday stays: rentals that quote a nightly rate.
  stay: string
  minPrice: string
  maxPrice: string
  bedrooms: string
  city: string
}
