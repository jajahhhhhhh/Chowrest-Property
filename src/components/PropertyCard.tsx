import { Link } from 'react-router-dom'
import type { Property } from '@/types'
import { typeLabel } from '@/lib/utils'
import { dealFor, dealLabel, headline, listingPath, photo, type Deal, type Stay } from '@/lib/listing'
import './PropertyCard.css'

interface Props {
  property: Property
  featured?: boolean
  // Which side of the listing this card presents. A listing can be for sale and
  // for rent at once: the Rent page shows its rent, the Buy page its price.
  // Without it the card shows the listing's primary side.
  deal?: Deal
  // On the holiday-stays view the card leads with the nightly rate.
  stay?: Stay
}

export function PropertyCard({ property: p, featured, deal: wanted, stay }: Props) {
  const deal = dealFor(p, wanted)
  const price = headline(p, deal, stay)

  const specs: string[] = []
  if (p.bedrooms  != null) specs.push(`${p.bedrooms} bed`)
  if (p.bathrooms != null) specs.push(`${p.bathrooms} bath`)
  if (p.area_sqm  != null) specs.push(`${p.area_sqm.toLocaleString()} m²`)

  return (
    <Link to={listingPath(p, deal, stay)} className={`prop-card${featured ? ' prop-card--featured' : ''}`}>
      <div className="prop-card__photo">
        {p.images[0] && <img src={photo(p.images[0], 800)} alt={p.title} loading="lazy" />}
        <div className="prop-card__badges">
          <span className={`prop-card__badge prop-card__badge--${deal === 'rent' ? 'for_rent' : 'for_sale'}`}>
            {dealLabel(p, deal)}
          </span>
          <span className="prop-card__badge prop-card__badge--type">
            {typeLabel(p.type)}
          </span>
        </div>
      </div>

      <div className="prop-card__body">
        <p className="prop-card__location">📍 {[p.city, p.province].filter(Boolean).join(', ')}</p>
        <h3 className="prop-card__title">{p.title}</h3>
        <p className="prop-card__price">{price ?? 'Price on request'}</p>
        {specs.length > 0 && <p className="prop-card__specs">{specs.join(' · ')}</p>}
      </div>
    </Link>
  )
}
