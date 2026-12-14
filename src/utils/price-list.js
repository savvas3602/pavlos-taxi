// Pricing table - every destination's fare per vehicle, plus the surcharge/discount/extras
// notes, as plain values ready to print.

import {
    LOCATIONS, VEHICLES, PRICING, ADD_ONS, EVENING_START, EVENING_END, AIRPORT_LABEL, AIRPORT_CODE, ROUTE_PAGES,
} from '../config.js';
import { formatPrice, ROUND_TRIP_DISCOUNT_PERCENT } from './booking-calculator.js';

// "+€10", or "+€10–€15" if the surcharge differs between the given
// destinations or vehicles
function eveningSurchargeText(locations) {
    const amounts = VEHICLES.flatMap((v) => locations.map((l) => PRICING[v.id][l.id].eveningSurcharge));
    const min = Math.min(...amounts);
    const max = Math.max(...amounts);
    return min === max ? `+${formatPrice(min)}` : `+${formatPrice(min)}–${formatPrice(max)}`;
}

/**
 * {
 *   airport: 'Larnaca Airport', airportCode: 'LCA',
 *   vehicles: [{ make: 'Mercedes', model: 'E-Class', capacity: 4 }, ...],
 *   rows: [{ destination: 'Ayia Napa', page: 'larnaca-airport-to-ayia-napa.html', prices: ['€65', '€90', '€100'] }, ...],
 *   eveningHours: '20:30–06:00', eveningSurcharge: '+€10',
 *   roundTripDiscountPercent: 10,
 *   extras: [{ label: 'Baby Seat', price: '€5' }, ...],
 * }
 * `page` is the destination's route page (see ROUTE_PAGES in config.js),
 * or null. `locationIds` limits the rows, and the evening surcharge, to
 * those destinations, in LOCATIONS order; all of them by default.
 */
export function priceListData({ locationIds = null } = {}) {
    const locations = locationIds ? LOCATIONS.filter((l) => locationIds.includes(l.id)) : LOCATIONS;
    return {
        airport: AIRPORT_LABEL,
        airportCode: AIRPORT_CODE,
        vehicles: VEHICLES.map(({ make, model, capacity }) => ({ make, model, capacity })),
        rows: locations.map((l) => ({
            destination: l.description,
            page: ROUTE_PAGES.find((r) => r.locationIds.includes(l.id))?.page ?? null,
            prices: VEHICLES.map((v) => formatPrice(PRICING[v.id][l.id].fare)),
        })),
        eveningHours: `${EVENING_START}–${EVENING_END}`,
        eveningSurcharge: eveningSurchargeText(locations),
        roundTripDiscountPercent: ROUND_TRIP_DISCOUNT_PERCENT,
        extras: ADD_ONS.map((a) => ({ label: a.label, price: formatPrice(a.price) })),
    };
}
