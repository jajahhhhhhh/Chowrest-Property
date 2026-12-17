import { useEffect, useState } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { usePropertyStore } from '@/store/propertyStore'
import { typeLabel } from '@/lib/utils'
import { dealFor, dealLabel, headline, photo, priceNotes, whatsappLink } from '@/lib/listing'
import './PropertyDetail.css'

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const { current, fetchById, loading, error } = usePropertyStore()
  const [activeImg, setActiveImg] = useState(0)

  useEffect(() => {
    if (id) fetchById(id)
    setActiveImg(0)
  }, [id, fetchById])

  if (loading) return (
    <div className="detail-loading">
      <div className="detail-skeleton" />
    </div>
  )

  // The list could not be read, so whether this listing exists is not known.
  if (!current && error) return (
    <div className="detail-notfound container">
      <h2>This listing can't be loaded right now</h2>
      <p>{error}</p>
      <Link to="/listings" className="btn btn--primary">Back to Listings</Link>
    </div>
  )

  if (!current) return (
    <div className="detail-notfound container">
      <h2>Property not found</h2>
      <Link to="/listings" className="btn btn--primary">Back to Listings</Link>
    </div>
  )

  // A card on the Rent page links here with ?deal=rent, so a listing that is
  // also for sale opens on the side the visitor was looking at. A card on the
  // holiday-stays view adds ?stay=nightly, and the nightly rate leads.
  const stay = searchParams.get('stay') === 'nightly' ? 'nightly' as const : null
  const deal = dealFor(current, searchParams.get('deal') ?? (stay ? 'rent' : null))
  const price = headline(current, deal, stay)
  const notes = priceNotes(current, deal, stay)
  const hero = current.images[Math.min(activeImg, current.images.length - 1)]

  return (
    <div className="detail-page">
      {/* Gallery */}
      <div className="detail-gallery">
        {hero && <img src={photo(hero, 1400)} alt={current.title} className="detail-gallery__main" />}
        {current.images.length > 1 && (
          <div className="detail-gallery__thumbs">
            {current.images.map((img, i) => (
              <button
                key={i}
                className={`detail-gallery__thumb ${i === activeImg ? 'detail-gallery__thumb--active' : ''}`}
                onClick={() => setActiveImg(i)}
              >
                <img src={photo(img, 600)} alt={`View ${i + 1}`} loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="container">
        <div className="detail-layout">
          {/* Main info */}
          <div className="detail-main">
            <div className="detail-badges">
              <span className={`prop-card__badge prop-card__badge--${deal === 'rent' ? 'for_rent' : 'for_sale'}`}>{dealLabel(current, deal)}</span>
              <span className="prop-card__badge prop-card__badge--type">{typeLabel(current.type)}</span>
            </div>

            <h1 className="detail-title">{current.title}</h1>

            <p className="detail-location">
              📍 {[current.address, current.city, current.province, current.country].filter(Boolean).join(', ')}
            </p>

            <div className="detail-price">
              {price ?? 'Price on request'}
              {notes.length > 0 && <span className="detail-price__note">{notes.join(' · ')}</span>}
            </div>

            {/* Specs */}
            <div className="detail-specs">
              {current.bedrooms != null && (
                <div className="detail-spec">
                  <span className="detail-spec__icon">🛏</span>
                  <strong>{current.bedrooms}</strong>
                  <span>Bedrooms</span>
                </div>
              )}
              {current.bathrooms != null && (
                <div className="detail-spec">
                  <span className="detail-spec__icon">🚿</span>
                  <strong>{current.bathrooms}</strong>
                  <span>Bathrooms</span>
                </div>
              )}
              {current.area_sqm != null && (
                <div className="detail-spec">
                  <span className="detail-spec__icon">📐</span>
                  <strong>{current.area_sqm.toLocaleString()}</strong>
                  <span>m²</span>
                </div>
              )}
            </div>

            {/* Description */}
            {current.description && (
              <div className="detail-section">
                <h2 className="detail-section__title">About this property</h2>
                <p className="detail-description">{current.description}</p>
              </div>
            )}

            {/* Facts the PMS records beyond the description */}
            {(current.pets_allowed != null || current.utilities_note) && (
              <div className="detail-section">
                <h2 className="detail-section__title">Good to know</h2>
                <ul className="detail-facts">
                  {current.pets_allowed != null && <li>Pets: {current.pets_allowed ? 'allowed' : 'not allowed'}</li>}
                  {current.utilities_note && <li>{current.utilities_note}</li>}
                </ul>
              </div>
            )}

            {/* Amenities */}
            {current.amenities.length > 0 && (
              <div className="detail-section">
                <h2 className="detail-section__title">Amenities</h2>
                <div className="detail-amenities">
                  {current.amenities.map(a => (
                    <span key={a} className="detail-amenity">✓ {a}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Enquiry: a WhatsApp chat about this listing */}
          <aside className="detail-sidebar">
            <div className="inquiry-card">
              <h3 className="inquiry-card__title">Ask About This Property</h3>
              <p className="inquiry-card__text">
                Message us on WhatsApp for availability, a viewing or anything the listing does not say.
              </p>
              <a
                className="btn btn--primary inquiry-submit"
                href={whatsappLink(current, window.location.origin + window.location.pathname)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Chat on WhatsApp
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
