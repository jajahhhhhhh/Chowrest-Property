import type { Property } from '@/types'

// How one listing is presented: which side of it (sale or rent), at what price,
// with which photo sizes, and how to ask about it.
//
// The price rules follow the ones chowrest-property.com uses for the same rows
// (dealOf / rentPrice / headline in its app-supabase.js), so the two sites do
// not quote different figures for one property.

export type Deal = 'sale' | 'rent'

// A rental can be quoted by the month and by the night. The holiday-stays view
// (?stay=nightly) leads with the nightly rate; everything else with the monthly.
export type Stay = 'nightly'

const positive = (n: number | null | undefined): number | null =>
  typeof n === 'number' && isFinite(n) && n > 0 ? n : null

export function isForSale(p: Property): boolean {
  if (p.for_sale != null || p.for_rent != null) return !!p.for_sale
  return p.status === 'for_sale'
}

export function isForRent(p: Property): boolean {
  if (p.for_sale != null || p.for_rent != null) return !!p.for_rent
  return p.status === 'for_rent'
}

/** The side a listing leads with when nothing asks for the other: sale first. */
export function primaryDeal(p: Property): Deal {
  if (isForSale(p)) return 'sale'
  if (isForRent(p)) return 'rent'
  return p.status === 'for_rent' || p.status === 'rented' ? 'rent' : 'sale'
}

/** `wanted` if the listing really is offered that way, else its primary side. */
export function dealFor(p: Property, wanted?: string | null): Deal {
  if (wanted === 'rent' && isForRent(p)) return 'rent'
  if (wanted === 'sale' && isForSale(p)) return 'sale'
  return primaryDeal(p)
}

export function monthlyRent(p: Property): number | null {
  return positive(p.rent_monthly_thb) ?? (p.status === 'for_rent' ? positive(p.price) : null)
}

export function nightlyRate(p: Property): number | null {
  return positive(p.nightly_thb)
}

export function salePrice(p: Property): number | null {
  return positive(p.price)
}

/** The figure behind the headline, for the price filters. */
export function amount(p: Property, deal: Deal, stay?: Stay | null): number | null {
  if (deal === 'rent') {
    if (stay === 'nightly') return nightlyRate(p) ?? monthlyRent(p)
    return monthlyRent(p) ?? nightlyRate(p)
  }
  return salePrice(p)
}

export function money(n: number): string {
  if (n >= 1_000_000) return `฿${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`
  return `฿${Math.round(n).toLocaleString('en-US')}`
}

/** "฿79,000/mo", "฿6,900/night", "฿21M", or null when the listing states no price. */
export function headline(p: Property, deal: Deal, stay?: Stay | null): string | null {
  if (deal === 'rent') {
    const m = monthlyRent(p)
    const n = nightlyRate(p)
    if (stay === 'nightly' && n != null) return `${money(n)}/night`
    if (m != null) return `${money(m)}/mo`
    return n != null ? `${money(n)}/night` : null
  }
  const s = salePrice(p)
  return s != null ? money(s) : null
}

/** What else the listing offers, for the line under the headline price. */
export function priceNotes(p: Property, deal: Deal, stay?: Stay | null): string[] {
  const notes: string[] = []
  const m = monthlyRent(p)
  const n = nightlyRate(p)
  const s = salePrice(p)
  if (deal === 'rent') {
    if (m != null && n != null) notes.push(stay === 'nightly' ? `or ${money(m)} per month` : `or ${money(n)} per night`)
    if (isForSale(p) && s != null) notes.push(`also ${dealLabel(p, 'sale').toLowerCase()} at ${money(s)}`)
  } else {
    if (s != null && positive(p.area_sqm) != null) notes.push(`~${money(Math.round(s / p.area_sqm!))} / m²`)
    if (isForRent(p) && m != null) notes.push(`also to rent at ${money(m)} per month`)
    else if (isForRent(p) && n != null) notes.push(`also to rent at ${money(n)} per night`)
  }
  return notes
}

/** A 30-year lease is not a sale, so a leasehold listing says so on its badge. */
export function dealLabel(p: Property, deal: Deal): string {
  if (deal === 'rent') return 'For Rent'
  return p.tenure === 'leasehold' ? 'For Lease' : 'For Sale'
}

export function listingPath(p: Property, deal?: Deal, stay?: Stay | null): string {
  const path = `/listings/${encodeURIComponent(p.slug ?? p.id)}`
  const query = new URLSearchParams()
  if (deal && deal !== primaryDeal(p)) query.set('deal', deal)
  if (stay && deal === 'rent') query.set('stay', stay)
  const qs = query.toString()
  return qs ? `${path}?${qs}` : path
}

// --- Photos ------------------------------------------------------------------

// Photos in the PMS's own bucket are served through Supabase's image
// transformer, resized, exactly as chowrest-property.com serves them: the
// originals are 2-3 MB phone photos. Anything else is used as it is -- a photo
// bundled with this site, or one hosted elsewhere, where /render/image/ answers
// 403.
const PMS_STORAGE = 'https://qbawpfnrajdbntmpcksy.supabase.co/storage/v1/object/public/'
const MUSCACHE_WIDTHS = [240, 320, 480, 720, 960, 1200, 1440, 1920]

export function photo(url: string, width: number): string {
  if (url.includes('a0.muscache.com/')) {
    const rung = MUSCACHE_WIDTHS.find(w => w >= width) ?? 1920
    return `${url.split('?')[0]}?im_w=${rung}`
  }
  if (!url.startsWith(PMS_STORAGE)) return url
  // resize=contain keeps the photo's own proportions; without it the
  // transformer squashes anything wider than `width`.
  return (
    url.replace('/storage/v1/object/public/', '/storage/v1/render/image/public/') +
    (url.includes('?') ? '&' : '?') +
    `width=${width}&resize=contain&quality=70`
  )
}

// --- Asking about a listing ---------------------------------------------------

// Chowrest's WhatsApp, the same number every button on chowrest-property.com
// opens. A listing with its own number (Property.whatsapp) uses that instead.
const SITE_WHATSAPP = '66925791876'

export function whatsappLink(p: Property, pageUrl: string): string {
  const number = (p.whatsapp ?? '').replace(/\D/g, '') || SITE_WHATSAPP
  const text = `Hello, I'm interested in "${p.title}" (${pageUrl}).`
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`
}
