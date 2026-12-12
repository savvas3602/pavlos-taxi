// Homepage structured data (JSON-LD): the business details for search
// engines, added at build time by vite.config.js. 
// 
// Contact details come from src/config.js. No ratings (Google ignores self-added ones) or FAQ markup
// (only shown for government/health sites).
// Test: https://search.google.com/test/rich-results

import {
    PHONE_NUMBER, EMAIL, SITE_URL, OG_IMAGE, GOOGLE_MAPS_URL,
    FACEBOOK_URL, INSTAGRAM_URL, BUSINESS_ADDRESS, SERVICE_AREAS, PRICING,
} from './config.js';

const BUSINESS_NAME = "Paul's Airport Taxi";
const BUSINESS_ID = `${SITE_URL}#business`;

// "€20–€220": cheapest to dearest base fare in the price list
function priceRange() {
    const fares = Object.values(PRICING).flatMap((routes) => Object.values(routes).map((r) => r.fare));
    return `€${Math.min(...fares)}–€${Math.max(...fares)}`;
}

export function homepageStructuredData() {
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'LocalBusiness',
                '@id': BUSINESS_ID,
                name: BUSINESS_NAME,
                description: 'Airport transfers, local rides, private tours and corporate travel across Cyprus in premium Mercedes vehicles, from Larnaca Airport.',
                url: SITE_URL,
                logo: `${SITE_URL}assets/taxi-logo.png`,
                image: SITE_URL + OG_IMAGE.file,
                telephone: `+${PHONE_NUMBER}`,
                email: EMAIL,
                address: {
                    '@type': 'PostalAddress',
                    streetAddress: BUSINESS_ADDRESS.place,
                    addressLocality: BUSINESS_ADDRESS.town,
                    postalCode: BUSINESS_ADDRESS.postalCode,
                    addressCountry: BUSINESS_ADDRESS.countryCode,
                },
                areaServed: [{ '@type': 'Country', name: 'Cyprus' }, ...SERVICE_AREAS],
                openingHoursSpecification: {
                    '@type': 'OpeningHoursSpecification',
                    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
                    opens: '00:00', // 00:00-23:59 every day is schema.org's way of saying 24/7
                    closes: '23:59',
                },
                priceRange: priceRange(),
                hasMap: GOOGLE_MAPS_URL,
                sameAs: [GOOGLE_MAPS_URL, FACEBOOK_URL, INSTAGRAM_URL],
            },
            {
                '@type': 'WebSite',
                '@id': `${SITE_URL}#website`,
                name: BUSINESS_NAME,
                url: SITE_URL,
                publisher: { '@id': BUSINESS_ID },
            },
        ],
    };
}

// Puts the JSON in a <script> tag. The browser ends a script at the first
// "</script>" it sees, even inside a JSON value, which would cut the data
// short. Writing every "<" as \u003c prevents that; JSON reads it as "<".
export function structuredDataScriptTag(data) {
    const json = JSON.stringify(data, null, 2).replaceAll('<', String.raw`\u003c`);
    return `<script type="application/ld+json">\n${json}\n</script>`;
}
