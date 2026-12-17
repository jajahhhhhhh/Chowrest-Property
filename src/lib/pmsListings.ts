import type { Property, PropertyStatus, PropertyType } from '@/types'

// The listings Chowrest publishes in its PMS (pms.chowrest-property.com), read
// straight from that Supabase project's public API -- the same rows, through
// the same publishable key, that chowrest-property.com shows. The key is the
// kind Supabase issues for browsers: row-level security lets it read only
// listings whose status is for_sale or for_rent, and nothing else.
//
// These are constants rather than the VITE_SUPABASE_* variables on purpose:
// those configure sign-in for this site, and a build without them (which is
// how the site is deployed today) must still show the listings.
const PMS_URL = 'https://qbawpfnrajdbntmpcksy.supabase.co'
const PMS_PUBLISHABLE_KEY = 'sb_publishable_CU0-LC_Sbts7XXH2ZQaU2A_yPNdOf13'

// Only what the pages show. Not select=*: the row has columns this site has no
// use for, and a column added to the PMS later should not ship here unasked.
const COLUMNS = [
  'id', 'slug', 'title', 'description', 'type', 'status',
  'for_sale', 'for_rent', 'price', 'rent_monthly_thb', 'nightly_thb', 'tenure',
  'bedrooms', 'bathrooms', 'area_sqm',
  'address', 'city', 'province', 'country', 'lat', 'lng',
  'featured', 'featured_rank', 'images', 'amenities',
  'pets_allowed', 'utilities_note', 'whatsapp',
  'created_at', 'updated_at',
].join(',')

const TIMEOUT_MS = 12_000

type Row = Record<string, unknown>

const str = (v: unknown): string => (typeof v === 'string' ? v : '')
const num = (v: unknown): number | null => (typeof v === 'number' && isFinite(v) ? v : null)
const bool = (v: unknown): boolean | null => (typeof v === 'boolean' ? v : null)
const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x !== '') : []

function toProperty(r: Row): Property | null {
  const id = str(r.id)
  const slug = str(r.slug)
  const images = strings(r.images)
  // A row with no slug has no URL, and one with no photo is not ready to show.
  if (!id || !slug || !str(r.title) || images.length === 0) return null
  const tenure = str(r.tenure)
  return {
    id,
    slug,
    agent_id: '',
    title: str(r.title),
    // Descriptions typed in the PMS come with Windows line endings.
    description: str(r.description).replace(/\r\n/g, '\n'),
    type: (str(r.type) || 'house') as PropertyType,
    status: str(r.status) as PropertyStatus,
    price: num(r.price),
    for_sale: bool(r.for_sale),
    for_rent: bool(r.for_rent),
    rent_monthly_thb: num(r.rent_monthly_thb),
    nightly_thb: num(r.nightly_thb),
    tenure: tenure === 'freehold' || tenure === 'leasehold' || tenure === 'both' ? tenure : null,
    pets_allowed: bool(r.pets_allowed),
    utilities_note: str(r.utilities_note) || null,
    whatsapp: str(r.whatsapp) || null,
    featured_rank: num(r.featured_rank),
    bedrooms: num(r.bedrooms),
    bathrooms: num(r.bathrooms),
    area_sqm: num(r.area_sqm),
    address: str(r.address),
    city: str(r.city),
    province: str(r.province),
    country: str(r.country),
    lat: num(r.lat),
    lng: num(r.lng),
    featured: r.featured === true,
    images,
    amenities: strings(r.amenities),
    created_at: str(r.created_at),
    updated_at: str(r.updated_at),
  }
}

/** Every listing published in the PMS, newest first. Throws if it cannot be read. */
export async function fetchPmsListings(): Promise<Property[]> {
  const url =
    `${PMS_URL}/rest/v1/properties?select=${COLUMNS}` +
    '&status=in.(for_sale,for_rent)&order=created_at.desc'
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(url, {
      headers: { apikey: PMS_PUBLISHABLE_KEY, Authorization: `Bearer ${PMS_PUBLISHABLE_KEY}` },
      signal: abort.signal,
    })
    if (!res.ok) throw new Error(`The listings service answered ${res.status}`)
    const rows: unknown = await res.json()
    if (!Array.isArray(rows)) throw new Error('The listings service sent something that is not a list')
    return rows.map(r => toProperty(r as Row)).filter((p): p is Property => p !== null)
  } finally {
    clearTimeout(timer)
  }
}
