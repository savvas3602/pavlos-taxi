// booking-calculator.js - pure vehicle-selection/pricing logic for the
// book-now quote form. No DOM access here on purpose, so the rules can be
// reasoned about (and tested) independently of the UI that renders them.
import { VEHICLES, PRICING, ADD_ONS, ROUND_TRIP_DISCOUNT, EVENING_START, EVENING_END, CURRENCY_SYMBOL } from '../config.js';

export const ROUND_TRIP_DISCOUNT_PERCENT = Math.round(ROUND_TRIP_DISCOUNT * 100);

// Every price shown - the calculator, its WhatsApp message and the price
// list - goes through here. Amounts are already rounded to whole cents
// (roundToCents()); this only fixes how they print: whole euros stay "€20",
// anything with cents always gets two decimals ("€5.50", not "€5.5").
export function formatPrice(amount) {
    const value = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
    return `${CURRENCY_SYMBOL}${value}`;
}

export const MAX_PASSENGERS = Math.max(...VEHICLES.map((v) => v.capacity));

/**
 * Picks the smallest vehicle tier whose capacity covers the given
 * passenger count (adults + children counted equally - each takes a seat).
 * Returns null if the party is larger than the biggest available vehicle.
 */
export function selectVehicle(totalPassengers) {
    const candidates = VEHICLES
        .filter((v) => v.capacity >= totalPassengers)
        .sort((a, b) => a.capacity - b.capacity);
    return candidates[0] ?? null;
}

/**
 * Calculates an indicative quote for the given selections.
 *
 * `locationId` is the non-airport end of the trip - every supported route is
 * Larnaca Airport <-> that location, and the fare is the same either
 * direction, so which end is the pick-up vs. the destination doesn't affect
 * price and isn't needed here (it's a presentational concern, handled in
 * BookingCalculator.js for the on-screen summary and WhatsApp message).
 *
 * Luggage counts (how many of each size) are collected on the form and sent
 * in the WhatsApp summary, but aren't passed in here - they don't yet affect
 * vehicle choice or price, that pricing rule is still TBD (see TODO.md).
 *
 * Returns:
 *   - { totalPassengers: 0, vehicle: null, ... }              nothing selected yet
 *   - { vehicle: null, totalPassengers, overCapacity: true }  party too large for any vehicle
 *   - { vehicle, basePrice: null, ... }                       vehicle found but no price for that location
 *   - { vehicle, basePrice, eveningSurcharge, addOns, addOnsTotal, total }  normal quote
 */
export function calculateQuote({ locationId, pickupDateTime = '', adults = 0, children = 0, addOnIds = [] } = {}) {
    const totalPassengers = adults + children;

    if (totalPassengers === 0) {
        return { totalPassengers, vehicle: null, overCapacity: false, basePrice: null, eveningSurcharge: 0, addOns: [], addOnsTotal: 0, total: null };
    }

    const vehicle = selectVehicle(totalPassengers);
    if (!vehicle) {
        return { totalPassengers, vehicle: null, overCapacity: true, basePrice: null, eveningSurcharge: 0, addOns: [], addOnsTotal: 0, total: null };
    }

    const addOns = ADD_ONS.filter((addOn) => addOnIds.includes(addOn.id));
    const addOnsTotal = addOns.reduce((sum, addOn) => sum + addOn.price, 0);
    const pricing = PRICING[vehicle.id]?.[locationId] ?? null;
    const basePrice = pricing ? pricing.fare : null;
    const eveningSurcharge = pricing && isEveningPickup(pickupDateTime) ? pricing.eveningSurcharge : 0;
    const total = basePrice === null ? null : basePrice + eveningSurcharge + addOnsTotal;

    return { totalPassengers, vehicle, overCapacity: false, basePrice, eveningSurcharge, addOns, addOnsTotal, total };
}

/**
 * Whether a "YYYY-MM-DDTHH:mm" pick-up time (as typed into the form - local
 * time, no conversion) falls in the evening window. False while no time has
 * been chosen yet. "HH:mm" values sort correctly as plain strings, and the
 * window wraps past midnight, hence the OR.
 */
export function isEveningPickup(pickupDateTime) {
    if (!pickupDateTime) {
        return false;
    }
    const time = pickupDateTime.slice(11, 16);
    return time >= EVENING_START || time < EVENING_END;
}

/**
 * Combines two independently-priced one-way quotes (see calculateQuote)
 * into a round-trip quote: ROUND_TRIP_DISCOUNT applies once, to the
 * combined fare - not to each leg separately. The two legs don't need to
 * match (different passenger counts, luggage, add-ons, even vehicle tiers
 * are all fine); this just adds their totals and discounts the sum.
 *
 * subtotal/discount/total are all null unless both legs have a price.
 */
export function combineRoundTripQuote(outboundQuote, returnQuote) {
    if (outboundQuote.total === null || returnQuote.total === null) {
        return { subtotal: null, discount: null, total: null };
    }

    const subtotal = outboundQuote.total + returnQuote.total;
    const discount = roundToCents(subtotal * ROUND_TRIP_DISCOUNT);
    const total = roundToCents(subtotal - discount);

    return { subtotal, discount, total };
}

function roundToCents(value) {
    return Math.round(value * 100) / 100;
}
