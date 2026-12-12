// Pricing table - every destination's fare per vehicle, plus the surcharge/discount/extras
// notes, as plain values ready to print.

import { LOCATIONS, VEHICLES, PRICING, ADD_ONS, EVENING_START, EVENING_END, AIRPORT_LABEL, AIRPORT_CODE } from '../config.js';
import { formatPrice, ROUND_TRIP_DISCOUNT_PERCENT } from './booking-calculator.js';

// "+€10", or "+€10–€15" if the surcharge ever differs by route/vehicle
function eveningSurchargeText() {
    const amounts = VEHICLES.flatMap((v) => LOCATIONS.map((l) => PRICING[v.id][l.id].eveningSurcharge));
    const min = Math.min(...amounts);
    const max = Math.max(...amounts);
    return min === max ? `+${formatPrice(min)}` : `+${formatPrice(min)}–${formatPrice(max)}`;
}

/**
 * {
 *   airport: 'Larnaca Airport', airportCode: 'LCA',
 *   vehicles: [{ make: 'Mercedes', model: 'E-Class', capacity: 4 }, ...],
 *   rows: [{ destination: 'Larnaca City', prices: ['€20', '€30', '€40'] }, ...],
 *   eveningHours: '20:30–06:00', eveningSurcharge: '+€10',
 *   roundTripDiscountPercent: 10,
 *   extras: [{ label: 'Baby Seat', price: '€5' }, ...],
 * }
 */
export function priceListData() {
    return {
        airport: AIRPORT_LABEL,
        airportCode: AIRPORT_CODE,
        vehicles: VEHICLES.map(({ make, model, capacity }) => ({ make, model, capacity })),
        rows: LOCATIONS.map((l) => ({
            destination: l.description,
            prices: VEHICLES.map((v) => formatPrice(PRICING[v.id][l.id].fare)),
        })),
        eveningHours: `${EVENING_START}–${EVENING_END}`,
        eveningSurcharge: eveningSurchargeText(),
        roundTripDiscountPercent: ROUND_TRIP_DISCOUNT_PERCENT,
        extras: ADD_ONS.map((a) => ({ label: a.label, price: formatPrice(a.price) })),
    };
}
