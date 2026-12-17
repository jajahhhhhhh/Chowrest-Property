import type { Property } from '@/types'
import { fetchPmsListings } from '@/lib/pmsListings'
import { LOCAL_LISTINGS, PMS_SLUG_OF_LOCAL } from '@/lib/localListings'
import { amount, headline, listingPath, monthlyRent, photo, primaryDeal } from '@/lib/listing'

// The site's listings: the ones published in the PMS, plus the ones published
// from this repo (src/lib/localListings.ts) that the PMS does not also have.

export interface Loaded {
  listings: Property[]
  /** false when the PMS could not be read and only the local listings are here. */
  complete: boolean
}

const newestFirst = (a: Property, b: Property) => b.created_at.localeCompare(a.created_at)

function merge(pms: Property[]): Property[] {
  const inPms = new Set(pms.map(p => p.slug))
  const local = LOCAL_LISTINGS.filter(p => !inPms.has(PMS_SLUG_OF_LOCAL[p.id]))
  return [...pms, ...local].sort(newestFirst)
}

let pending: Promise<Loaded> | null = null

/**
 * One request per page load, shared by the landing page and the app. A failed
 * one is not remembered, so the next page that asks tries again.
 */
export function loadListings(): Promise<Loaded> {
  if (!pending) {
    pending = fetchPmsListings().then(
      pms => ({ listings: merge(pms), complete: true }),
      err => {
        console.error('Listings could not be loaded from the PMS:', err)
        pending = null
        return { listings: [...LOCAL_LISTINGS], complete: false }
      },
    )
  }
  return pending
}

/** A listing by the name in its URL. */
export function findListing(listings: Property[], idOrSlug: string): Property | null {
  const direct = listings.find(p => p.slug === idOrSlug || p.id === idOrSlug)
  if (direct) return direct
  // The address of a local listing the PMS has since taken over still opens it.
  const takenOverBy = PMS_SLUG_OF_LOCAL[idOrSlug]
  return (takenOverBy && listings.find(p => p.slug === takenOverBy)) || null
}

/** The home page's pick: featured listings in the order the PMS pins them. */
export function featuredOf(listings: Property[]): Property[] {
  const featured = listings.filter(p => p.featured)
  if (featured.length === 0) return listings.slice(0, 6)
  return featured
    .sort((a, b) => {
      // Unranked first, as on chowrest-property.com: a new listing surfaces
      // ahead of the pinned ones.
      const ra = a.featured_rank ?? -Infinity
      const rb = b.featured_rank ?? -Infinity
      return ra !== rb ? ra - rb : newestFirst(a, b)
    })
    .slice(0, 6)
}

// --- Static landing page -----------------------------------------------------
//
// index.html draws its "Recently on the market" grid from landing-listings.js,
// whose cards have a different shape from Property. Rather than describe a
// listing twice, project it.

function cardCategory(p: Property): { category: string; priceUnit: string } {
  if (primaryDeal(p) === 'rent') {
    return monthlyRent(p) != null
      ? { category: 'Monthly rental', priceUnit: 'Per month' }
      : { category: 'Nightly rental', priceUnit: 'Per night' }
  }
  if (p.type === 'land') return { category: 'Land for sale', priceUnit: 'Total' }
  return { category: p.tenure === 'leasehold' ? 'For lease' : 'For sale', priceUnit: 'Total' }
}

/** Listings in the card shape landing-listings.js hands to index.html. */
export function listingCards(listings: Property[]) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  return listings
    .filter(p => headline(p, primaryDeal(p)) != null)
    .map(p => ({
      id: p.id,
      slug: p.slug ?? p.id,
      name: p.title,
      ...cardCategory(p),
      status: 'Live',
      price: amount(p, primaryDeal(p)),
      location: [p.city, p.province].filter(Boolean).join(', '),
      description: p.description,
      bedrooms: p.bedrooms ?? undefined,
      bathrooms: p.bathrooms ?? undefined,
      landSqm: p.area_sqm ?? undefined,
      builtSqm: p.area_sqm ?? undefined,
      titleType: undefined,
      ownership: undefined,
      features: p.amenities,
      coverPhotoUrl: photo(p.images[0], 800),
      pageUrl: base + listingPath(p),
      lat: p.lat ?? undefined,
      lng: p.lng ?? undefined,
    }))
}
