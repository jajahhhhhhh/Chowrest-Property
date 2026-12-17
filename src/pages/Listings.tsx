import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { usePropertyStore } from '@/store/propertyStore'
import { PropertyCard } from '@/components/PropertyCard'
import type { PropertyType, PropertyStatus } from '@/types'
import './Listings.css'

const TYPES: { value: PropertyType | ''; label: string }[] = [
  { value: '', label: 'All Types' },
  { value: 'villa', label: 'Villa' },
  { value: 'condo', label: 'Condo' },
  { value: 'house', label: 'House' },
  { value: 'townhouse', label: 'Townhouse' },
  { value: 'land', label: 'Land' },
  { value: 'commercial', label: 'Commercial' },
]

const STATUSES: { value: PropertyStatus | ''; label: string }[] = [
  { value: '', label: 'For Sale & Rent' },
  { value: 'for_sale', label: 'For Sale' },
  { value: 'for_rent', label: 'For Rent' },
]

const STAYS: { value: string; label: string }[] = [
  { value: '', label: 'Any length' },
  { value: 'nightly', label: 'Holiday stays (nightly)' },
]

const BEDS = ['', '1', '2', '3', '4', '5']

// Filters that are read from the URL on arrival.
const URL_FILTERS = ['search', 'type', 'status', 'stay']

export default function Listings() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { fetchProperties, loading, error, filters, setFilters, getFiltered } = usePropertyStore()

  useEffect(() => {
    fetchProperties()
    // Sync URL params to filters
    const search = searchParams.get('search') ?? ''
    const type = (searchParams.get('type') ?? '') as PropertyType | ''
    // The site nav links here as ?status=for_rent (Rent) and ?status=for_sale (Buy).
    const wanted = searchParams.get('status') ?? ''
    const status = (STATUSES.some(s => s.value === wanted) ? wanted : '') as PropertyStatus | ''
    // The landing page's "Holiday stays" card links here with &stay=nightly.
    const stay = searchParams.get('stay') === 'nightly' ? 'nightly' : ''
    if (search || type || status || stay) setFilters({ search, type, status, stay })
  }, []) // eslint-disable-line

  const results = getFiltered()
  const stay = filters.stay === 'nightly' ? 'nightly' as const : undefined
  // On the Rent and Buy views each card shows that side of its listing; a
  // holiday stay is always the rent side.
  const deal = stay || filters.status === 'for_rent' ? 'rent' : filters.status === 'for_sale' ? 'sale' : undefined

  const updateFilter = (key: string, value: string) => {
    setFilters({ [key]: value })
    // Keep the filters that can arrive in the URL in step with it, so a reload or a
    // shared link shows what is on screen. Changing one must not drop the others.
    if (URL_FILTERS.includes(key)) {
      const next = new URLSearchParams(searchParams)
      if (value) next.set(key, value)
      else next.delete(key)
      setSearchParams(next, { replace: true })
    }
  }

  const resetFilters = () => {
    setFilters({ search: '', type: '', status: '', stay: '', minPrice: '', maxPrice: '', bedrooms: '', city: '' })
    setSearchParams({}, { replace: true })
  }

  return (
    <div className="listings-page">
      <div className="listings-hero">
        <div className="container">
          <h1 className="listings-hero__title">Property Listings</h1>
          <p className="listings-hero__sub">{loading ? 'Loading…' : `${results.length} ${results.length === 1 ? 'property' : 'properties'} found`}</p>
        </div>
      </div>

      <div className="container">
        <div className="listings-layout">
          {/* Sidebar filters */}
          <aside className="filters-sidebar">
            <div className="filters-panel">
              <h3 className="filters-panel__title">Filters</h3>

              <div className="filter-group">
                <label>Search</label>
                <input
                  className="filter-input"
                  placeholder="Location, title…"
                  value={filters.search}
                  onChange={e => updateFilter('search', e.target.value)}
                />
              </div>

              <div className="filter-group">
                <label>Type</label>
                <select className="filter-select" value={filters.type} onChange={e => updateFilter('type', e.target.value)}>
                  {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>

              <div className="filter-group">
                <label>Status</label>
                <select className="filter-select" value={filters.status} onChange={e => updateFilter('status', e.target.value)}>
                  {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>

              <div className="filter-group">
                <label>Stay</label>
                <select className="filter-select" value={filters.stay} onChange={e => updateFilter('stay', e.target.value)}>
                  {STAYS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>

              <div className="filter-group">
                <label>Min Price (฿)</label>
                <input
                  className="filter-input"
                  type="number"
                  placeholder="e.g. 1000000"
                  value={filters.minPrice}
                  onChange={e => updateFilter('minPrice', e.target.value)}
                />
              </div>

              <div className="filter-group">
                <label>Max Price (฿)</label>
                <input
                  className="filter-input"
                  type="number"
                  placeholder="e.g. 10000000"
                  value={filters.maxPrice}
                  onChange={e => updateFilter('maxPrice', e.target.value)}
                />
              </div>

              <div className="filter-group">
                <label>Min Bedrooms</label>
                <div className="bed-pills">
                  {BEDS.map(b => (
                    <button
                      key={b}
                      className={`bed-pill ${filters.bedrooms === b ? 'bed-pill--active' : ''}`}
                      onClick={() => updateFilter('bedrooms', b)}
                    >
                      {b === '' ? 'Any' : `${b}+`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-group">
                <label>City</label>
                <input
                  className="filter-input"
                  placeholder="Koh Tao, Koh Samui…"
                  value={filters.city}
                  onChange={e => updateFilter('city', e.target.value)}
                />
              </div>

              <button
                className="filter-reset"
                onClick={resetFilters}
              >
                Reset Filters
              </button>
            </div>
          </aside>

          {/* Results grid */}
          <main className="listings-results">
            {error && !loading && <p className="listings-notice" role="status">{error}</p>}
            {loading ? (
              <div className="listings-grid">
                {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton-card" style={{ height: 360 }} />)}
              </div>
            ) : results.length === 0 ? (
              <div className="listings-empty">
                <span>🔍</span>
                <h3>No properties found</h3>
                <p>Try adjusting your filters</p>
              </div>
            ) : (
              <div className="listings-grid">
                {results.map(p => <PropertyCard key={p.id} property={p} deal={deal} stay={stay} />)}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
