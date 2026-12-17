// ============================================================================
//  CHOWTO — listings for the static landing page
// ----------------------------------------------------------------------------
//  index.html draws its "Recently on the market" grid with the helpers below.
//  The listings are the ones the app shows: published in the Chowrest PMS, plus
//  the ones published from this repo (src/lib/listings.ts). If the PMS cannot
//  be reached, the grid shows the local ones alone.
// ============================================================================

import { loadListings, listingCards } from './src/lib/listings';

// Newest first; index.html takes the first three.
window.fetchProperties = async function () {
  const { listings } = await loadListings();
  return listingCards(listings);
};

// ----------------------------------------------------------------------------
//  Price formatters
// ----------------------------------------------------------------------------
window.formatPrice = function (price, unit) {
  if (price === null || price === undefined) return '';
  const formatted = '฿' + price.toLocaleString('en-US');
  if (unit === 'Per night') return formatted + ' / night';
  if (unit === 'Per month') return formatted + ' / month';
  return formatted;
};

window.formatPriceHTML = function (price, unit) {
  if (price === null || price === undefined) return '';
  const formatted = '฿' + price.toLocaleString('en-US');
  const suffix = unit === 'Per night' ? ' / night' : unit === 'Per month' ? ' / month' : '';
  if (!suffix) return formatted;
  return formatted + ' <span style="color:var(--text-muted);font-weight:400">' + suffix + '</span>';
};

window.formatPriceShort = function (price) {
  if (!price) return '฿—';
  if (price >= 1000000) {
    const m = price / 1000000;
    return '฿' + (m % 1 === 0 ? m : m.toFixed(1)) + 'M';
  }
  if (price >= 1000) {
    const k = price / 1000;
    return '฿' + (k % 1 === 0 ? k : k.toFixed(1)) + 'K';
  }
  return '฿' + price;
};

// ----------------------------------------------------------------------------
//  Category-aware specs string (e.g., "4 bed · 5 bath · 1,200 sqm · Chanote")
// ----------------------------------------------------------------------------
window.formatSpecs = function (v) {
  const parts = [];
  if (v.category === 'Land for sale') {
    if (v.landSqm) {
      const rai = v.landSqm / 1600;
      parts.push((rai % 1 === 0 ? rai : rai.toFixed(1)) + ' rai');
    }
    if (v.titleType) parts.push(v.titleType);
  } else {
    if (v.bedrooms) parts.push(v.bedrooms + ' bed');
    if (v.bathrooms) parts.push(v.bathrooms + ' bath');
    if (v.landSqm) parts.push(v.landSqm.toLocaleString() + ' sqm');
  }
  return parts.join(' · ');
};

window.escapeHTML = function (s) {
  if (s === null || s === undefined) return '';
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
};
