import type { Property } from '@/types'

// Listings published from this repo rather than from Airtable.
//
// These are real, live listings — unlike DEMO_PROPERTIES, which only stands in
// when the Airtable fetch fails. A local listing shows on /listings either way,
// and keeps a readable URL (/listings/the-sun-pool-villa) instead of an
// Airtable record id.
//
// Images are imported rather than written as paths so that Vite hashes them and
// prefixes the `base` from vite.config.ts ('/Chowrest-Property/'). A bare
// '/listings/…' string would 404 on GitHub Pages.
import pool from '@/assets/listings/the-sun-pool-villa/01-private-pool.jpg'
import poolTerrace from '@/assets/listings/the-sun-pool-villa/02-pool-terrace.jpg'
import livingRoom from '@/assets/listings/the-sun-pool-villa/03-living-room.jpg'
import livingKitchen from '@/assets/listings/the-sun-pool-villa/04-living-kitchen.jpg'
import kingBedroom from '@/assets/listings/the-sun-pool-villa/05-king-bedroom.jpg'
import bedroom from '@/assets/listings/the-sun-pool-villa/06-bedroom.jpg'
import bathroom from '@/assets/listings/the-sun-pool-villa/07-bathroom.jpg'
import garden from '@/assets/listings/the-sun-pool-villa/08-garden.jpg'
import sideGarden from '@/assets/listings/the-sun-pool-villa/09-side-garden.jpg'
import lane from '@/assets/listings/the-sun-pool-villa/10-lane.jpg'
import oldTrees from '@/assets/listings/the-sun-pool-villa/11-old-trees.jpg'
import villaUnderTrees from '@/assets/listings/the-sun-pool-villa/12-villa-under-trees.jpg'

const THE_SUN_POOL_VILLA: Property = {
  id: 'the-sun-pool-villa',
  agent_id: 'chowrest',
  title: 'The Sun Pool Villa — Two-Bedroom Pool Villa, Bo Phut',
  description:
    'One of twelve two-bedroom pool villas behind a single gate in Bo Phut, on the quiet ' +
    'north-east side of the ridge between the airport and Chaweng. Every villa has its own ' +
    'pool, garden and front door, so guests share no wall, terrace or sunlounger. Two ' +
    'bedrooms, three bathrooms and a separate living room; sleeps up to four guests (including ' +
    'up to two young children) plus one infant who is not counted. Children under 6 stay free ' +
    'where no extra bed is needed.\n\n' +
    'The estate opened in 2015 and is run on site by its owners. Rates are for the whole villa: ' +
    'from ฿6,900 per night with electricity and water included, ฿79,000 per month on a short ' +
    'stay, or ฿69,000 per month on a 12-month lease. Monthly and yearly stays are metered ' +
    'separately at ฿10 per unit of electricity and ฿40 per unit of water. Peak dates are ' +
    '฿11,000 per night: New Year, 27 Dec 2026 – 2 Jan 2027 (minimum 5 nights) and Songkran, ' +
    '10–16 Apr 2027 (minimum 3 nights). A nightly booking takes a refundable ฿5,000 deposit at ' +
    'check-in; monthly and yearly take one month’s rent. Payment is settled at the property.\n\n' +
    'Daily housekeeping with fresh linen, daily pool cleaning, Wi-Fi across the estate, a ' +
    'staffed gate and CCTV on the common areas are all included. There is a shared garden with ' +
    'a barbecue grill to borrow, and an on-site laundry. Check-in is 14:00 and check-out 12:00. ' +
    'The villas are non-smoking, with a smoking area outside; pets are not permitted. Airport ' +
    'transfers, parking, cars and motorbikes can be arranged on request and are charged ' +
    'separately.\n\n' +
    'Samui International Airport is 5.7 km away (18 minutes) and Chaweng Beach 2.0 km. A ' +
    'hospital is an eight-minute walk at 590 m, and a convenience store three minutes at 240 m. ' +
    'Villas are assigned at booking according to the number of guests, and all twelve can be ' +
    'booked together for a group.\n\n' +
    'Rates and availability are confirmed at the time of booking. Enquiries by WhatsApp on ' +
    '+66 95 426 1790, usually answered within the hour, seven days a week.',
  type: 'villa',
  status: 'for_rent',
  // Price carries the monthly short-stay rate, because formatPrice() renders a
  // for_rent price as "฿…/mo". Nightly and yearly rates are in the description.
  price: 79000,
  bedrooms: 2,
  bathrooms: 3,
  // The source lists no land or built area.
  area_sqm: null,
  address: '43/19 Moo 3, Bo Phut',
  city: 'Koh Samui',
  province: 'Surat Thani',
  country: 'Thailand',
  // The source publishes no coordinates.
  lat: null,
  lng: null,
  featured: false,
  images: [
    pool,
    poolTerrace,
    livingRoom,
    livingKitchen,
    kingBedroom,
    bedroom,
    bathroom,
    garden,
    sideGarden,
    lane,
    oldTrees,
    villaUnderTrees,
  ],
  amenities: [
    'Private Pool',
    'Air Conditioning',
    'WiFi',
    'Daily Housekeeping',
    'Daily Pool Cleaning',
    'Laundry Service',
    'Gated Estate',
    'CCTV Security',
    'Shared Garden',
    'BBQ Grill',
    'Parking',
    'Airport Transfer',
    'Separate Living Room',
    'Desk',
    'Non-Smoking',
  ],
  created_at: '2026-12-12T00:00:00.000Z',
  updated_at: '2026-12-12T00:00:00.000Z',
}

export const LOCAL_LISTINGS: Property[] = [THE_SUN_POOL_VILLA]

/** A local listing wins over a record with the same id from Airtable or demo data. */
export function withLocalListings(properties: Property[]): Property[] {
  const localIds = new Set(LOCAL_LISTINGS.map(p => p.id))
  return [...LOCAL_LISTINGS, ...properties.filter(p => !localIds.has(p.id))]
}

export function findLocalListing(id: string): Property | null {
  return LOCAL_LISTINGS.find(p => p.id === id) ?? null
}

// --- Static landing page -----------------------------------------------------
//
// index.html renders its "Recently on the market" grid from airtable.js, whose
// records have a different shape from Property. Rather than write the listing
// out twice, project it: only the fields Property has no room for are listed
// here.

const CARD_EXTRAS: Record<string, { category: string; priceUnit: string; pageUrl: string }> = {
  'the-sun-pool-villa': {
    category: 'Monthly rental',
    priceUnit: 'Per month',
    pageUrl: `${import.meta.env.BASE_URL}listings/the-sun-pool-villa`,
  },
}

/** The local listings in the record shape airtable.js returns. */
export function localListingCards() {
  return LOCAL_LISTINGS.map(p => {
    const extra = CARD_EXTRAS[p.id]
    return {
      id: p.id,
      slug: p.id,
      name: p.title,
      category: extra?.category ?? '',
      status: 'Live',
      price: p.price,
      priceUnit: extra?.priceUnit ?? 'Total',
      location: [p.city, p.province].filter(Boolean).join(', '),
      description: p.description,
      bedrooms: p.bedrooms ?? undefined,
      bathrooms: p.bathrooms ?? undefined,
      landSqm: p.area_sqm ?? undefined,
      builtSqm: p.area_sqm ?? undefined,
      titleType: undefined,
      ownership: undefined,
      features: p.amenities,
      coverPhotoUrl: p.images[0],
      pageUrl: extra?.pageUrl ?? '',
      lat: p.lat ?? undefined,
      lng: p.lng ?? undefined,
    }
  })
}
