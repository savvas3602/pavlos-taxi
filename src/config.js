// config.js - single source of truth for business contact details.
// Consumed By:
//  1. JS modules
//  2. HTML with %VITE_*% placeholders
export const PHONE_NUMBER = '35796699870';
export const PHONE_DISPLAY = '+357 96699870';
export const EMAIL = 'paul@airporttaxi.com';

// Public address of the deployed site
export const SITE_URL = 'https://savvas3602.github.io/pavlos-taxi/';

// Link-preview picture (og:image). scripts/generate-og-image.mjs creates it
export const OG_IMAGE = { file: 'assets/og-image.jpg', width: 1200, height: 630 };

// The business's Google Maps listing (Google Business Profile)
export const GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/4LaXAffru68j5dis9';

// The business's place ID, for loading its Google reviews
// When empty reviews section isn't shown.
export const GOOGLE_PLACE_ID = 'ChIJFSv4Lf-R1qwRfRoyecmYgPg';

export const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61572870895754';
export const INSTAGRAM_URL = 'https://www.instagram.com/pauls_airport_taxi/';

// Business details for JSON-LD - Needs to align with Google business profile   
export const BUSINESS_ADDRESS = { place: 'Larnaca International Airport', town: 'Larnaca', postalCode: '6650', countryCode: 'CY' };
export const SERVICE_AREAS = ['Larnaca', 'Limassol', 'Nicosia', 'Paphos', 'Famagusta'];

export const WHATSAPP_URL = `https://wa.me/${PHONE_NUMBER}`;
export const TEL_HREF = `tel:+${PHONE_NUMBER}`;
export const MAILTO_HREF = `mailto:${EMAIL}`;

export const CURRENCY_SYMBOL = '€';

// Every route the book-now quote calculator supports has Larnaca Airport as
// one end - the other end is one of these. Which end is the pick-up vs. the
// destination is a per-booking choice (see the swap button / DIRECTION_*
// constants in BookingCalculator.js), not fixed per location.
export const AIRPORT_LABEL = 'Larnaca Airport';
export const AIRPORT_CODE = 'LCA'; // IATA code, which travellers also search by

// `tripMinutes`: Paul's usual drive time between Larnaca Airport and the
// destination, as [shortest, longest]
export const LOCATIONS = [
    { id: 'lca-city', description: 'Larnaca City', tripMinutes: [10, 25] },
    { id: 'lca-tourist-area', description: 'Larnaca Tourist Area', tripMinutes: [10, 25] },
    { id: 'ayia-napa', description: 'Ayia Napa', tripMinutes: [35, 40] },
    { id: 'protaras', description: 'Protaras', tripMinutes: [40, 45] },
    { id: 'nicosia', description: 'Nicosia', tripMinutes: [40, 45] },
    { id: 'limassol-city', description: 'Limassol City', tripMinutes: [45, 60] },
    { id: 'limassol-tourist-area', description: 'Limassol Tourist Area', tripMinutes: [45, 60] },
    { id: 'city-of-dreams', description: 'City of Dreams (Limassol)', tripMinutes: [50, 60] },
    { id: 'paphos-city', description: 'Paphos City', tripMinutes: [90, 105] },
    { id: 'paphos-airport', description: 'Paphos Airport', tripMinutes: [90, 105] },
];


// Static HTML pages for popular routes, created for improved SEO.
// The build fills in prices & drive times for `locationIds`
// and adds each page to the sitemap, footer & price list.
// The first of `locationIds` is the main one: the "from" price and the calculator use it.
export const ROUTE_PAGES = [
    { page: 'larnaca-airport-to-larnaca-city.html', destination: 'Larnaca City', locationIds: ['lca-city', 'lca-tourist-area'] },
    { page: 'larnaca-airport-to-ayia-napa.html', destination: 'Ayia Napa', locationIds: ['ayia-napa'] },
    { page: 'larnaca-airport-to-protaras.html', destination: 'Protaras', locationIds: ['protaras'] },
    { page: 'larnaca-airport-to-nicosia.html', destination: 'Nicosia', locationIds: ['nicosia'] },
    { page: 'larnaca-airport-to-limassol.html', destination: 'Limassol', locationIds: ['limassol-city', 'limassol-tourist-area'] },
    { page: 'larnaca-airport-to-city-of-dreams.html', destination: 'City of Dreams', locationIds: ['city-of-dreams'] },
    { page: 'larnaca-airport-to-paphos.html', destination: 'Paphos', locationIds: ['paphos-city', 'paphos-airport'] },
];

// Vehicle capacity/pricing tiers used by the book-now quote calculator and
// the price list. `vehicle` is the full name ("Mercedes E-Class").
export const VEHICLES = [
    { id: '4-seater', make: 'Mercedes', model: 'E-Class', capacity: 4 },
    { id: '6-seater', make: 'Mercedes', model: 'V-Class', capacity: 6 },
    { id: '8-seater', make: 'Mercedes', model: 'Vito', capacity: 8 },
].map((v) => ({ ...v, vehicle: `${v.make} ${v.model}` }));

// A trip whose pick-up time falls in this window (local time, "HH:mm";
// start inclusive, end exclusive - it wraps past midnight) pays the
// `eveningSurcharge` of its PRICING entry on top of the base fare.
export const EVENING_START = '20:30';
export const EVENING_END = '06:00';

// Base fare and evening surcharge per vehicle tier x location, in EUR. Same
// either direction (Larnaca Airport -> location or location -> Larnaca
// Airport). The surcharge is kept per entry, not as one constant, so it
// can differ by route/vehicle later.
export const PRICING = {
    '4-seater': {
        'lca-city': { fare: 20, eveningSurcharge: 10 },
        'lca-tourist-area': { fare: 35, eveningSurcharge: 10 },
        'ayia-napa': { fare: 65, eveningSurcharge: 10 },
        'protaras': { fare: 75, eveningSurcharge: 10 },
        'nicosia': { fare: 65, eveningSurcharge: 10 },
        'limassol-city': { fare: 80, eveningSurcharge: 10 },
        'limassol-tourist-area': { fare: 70, eveningSurcharge: 10 },
        'city-of-dreams': { fare: 90, eveningSurcharge: 10 },
        'paphos-city': { fare: 150, eveningSurcharge: 10 },
        'paphos-airport': { fare: 135, eveningSurcharge: 10 },
    },
    '6-seater': {
        'lca-city': { fare: 30, eveningSurcharge: 10 },
        'lca-tourist-area': { fare: 45, eveningSurcharge: 10 },
        'ayia-napa': { fare: 90, eveningSurcharge: 10 },
        'protaras': { fare: 100, eveningSurcharge: 10 },
        'nicosia': { fare: 90, eveningSurcharge: 10 },
        'limassol-city': { fare: 100, eveningSurcharge: 10 },
        'limassol-tourist-area': { fare: 90, eveningSurcharge: 10 },
        'city-of-dreams': { fare: 120, eveningSurcharge: 10 },
        'paphos-city': { fare: 200, eveningSurcharge: 10 },
        'paphos-airport': { fare: 170, eveningSurcharge: 10 },
    },
    '8-seater': {
        'lca-city': { fare: 40, eveningSurcharge: 10 },
        'lca-tourist-area': { fare: 50, eveningSurcharge: 10 },
        'ayia-napa': { fare: 100, eveningSurcharge: 10 },
        'protaras': { fare: 110, eveningSurcharge: 10 },
        'nicosia': { fare: 100, eveningSurcharge: 10 },
        'limassol-city': { fare: 110, eveningSurcharge: 10 },
        'limassol-tourist-area': { fare: 100, eveningSurcharge: 10 },
        'city-of-dreams': { fare: 130, eveningSurcharge: 10 },
        'paphos-city': { fare: 220, eveningSurcharge: 10 },
        'paphos-airport': { fare: 180, eveningSurcharge: 10 },
    },
};

// Flat add-on fees, in EUR. Luggage size (S/M/L) is collected on the
// book-now form too, but doesn't have a priced rule yet - TBD, see TODO.md.
export const ADD_ONS = [
    { id: 'baby-seat', label: 'Baby Seat', price: 5 },
    { id: 'booster-seat', label: 'Booster Seat', price: 5 },
    { id: 'pet', label: 'Pet', price: 5 },
];

// Round trip = an outbound leg (Larnaca Airport -> location) plus a return
// leg (location -> Larnaca Airport) booked together, only offered when the
// airport is the pick-up (see BookingCalculator.js). This discount applies
// to the combined fare of both legs, not to each leg individually.
export const ROUND_TRIP_DISCOUNT = 0.10;
