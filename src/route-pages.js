// Build-time helpers for the route pages listed in ROUTE_PAGES in config.js. 
// vite.config.js uses them to fill in each route page's {{placeholders}} 

import { LOCATIONS, VEHICLES, PRICING, ROUTE_PAGES, AIRPORT_LABEL } from './config.js';
import { formatPrice } from './utils/booking-calculator.js';
import { priceListData } from './utils/price-list.js';

const escapeHtml = (text) => String(text)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// The ROUTE_PAGES entry of a page, or null for a page that isn't a route
// page. Throws if the entry names a destination LOCATIONS doesn't have
// (a typo would otherwise publish "from €Infinity" and an empty price list).
export function routePageFor(fileName) {
    const route = ROUTE_PAGES.find((r) => r.page === fileName);
    if (!route) {
        return null;
    }
    const unknownIds = route.locationIds.filter((id) => !LOCATIONS.some((l) => l.id === id));
    if (route.locationIds.length === 0 || unknownIds.length > 0) {
        const problem = unknownIds.length > 0 
            ? `unknown locationIds ${JSON.stringify(unknownIds)}` 
            : 'no locationIds';
        
        throw new Error(
            `[route-pages] ROUTE_PAGES entry for ${fileName} has ${problem}; ` +
            `known: ${LOCATIONS.map((l) => l.id).join(', ')}`
        );
    }
    return route;
}

// 35 -> "35 min", 90 -> "1 h 30", 60 -> "1 h"
function minutesText(minutes) {
    if (minutes < 60) {
        return `${minutes} min`;
    }
    const rest = minutes % 60;
    return rest ? `${Math.floor(minutes / 60)} h ${rest}` : `${minutes / 60} h`;
}

// "35–40 minutes", "45–60 minutes", "1 h 30–1 h 45": the range over all the page's destinations
function driveTimeText(locations) {
    const shortest = Math.min(...locations.map((l) => l.tripMinutes[0]));
    const longest = Math.max(...locations.map((l) => l.tripMinutes[1]));
    if (longest <= 60) {
        return shortest === longest ? `${shortest} minutes` : `${shortest}–${longest} minutes`;
    }
    return shortest === longest 
        ? minutesText(shortest) 
        : `${minutesText(shortest)}–${minutesText(longest)}`;
}

// What each {{placeholder}} in a route page becomes. Values are plain text,
// escaped for HTML (they also land in <title> and the description attribute).
// The "from" price is the main destination's (the first of `locationIds`,
// where the calculator starts), so the headline matches the first quote.
export function routePlaceholders(route) {
    const locations = LOCATIONS.filter((l) => route.locationIds.includes(l.id));
    const mainLocationId = route.locationIds[0];
    const mainFares = VEHICLES.map((v) => PRICING[v.id][mainLocationId].fare);
    const { eveningHours, eveningSurcharge, roundTripDiscountPercent } = priceListData({
        locationIds: route.locationIds 
    });

    const values = {
        destination: route.destination,
        mainLocationId, // "ayia-napa": the calculator's starting destination
        fromPrice: formatPrice(Math.min(...mainFares)), // "€65"
        driveTime: driveTimeText(locations), // "35–40 minutes"
        eveningHours, // "20:30–06:00"
        eveningSurcharge: eveningSurcharge.replace(/^\+/, ''), // "€10"
        roundTripDiscount: `${roundTripDiscountPercent}%`, // "10%"
    };
    return Object.fromEntries(Object.entries(values)
        .map(([name, value]) => [name, escapeHtml(value)]));
}

// The footer's "Popular routes" list items
export function routeLinksHtml() {
    return ROUTE_PAGES.map((r) =>
        `<li><a href="${escapeHtml(r.page)}" class="text-decoration-none text-light">` +
        `${escapeHtml(AIRPORT_LABEL)} to ${escapeHtml(r.destination)}</a></li>`)
        .join('\n                    ');
}
