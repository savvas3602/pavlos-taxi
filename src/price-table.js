// Builds the price list as plain HTML, so search engines can index the
// prices. The data comes from src/utils/price-list.js; only the HTML lives
// here. When the site moves to Astro, this file becomes a component.
import { priceListData } from './utils/price-list.js';

const escapeHtml = (text) => String(text)
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// One note under the table: a round icon badge, then a small title, the
// amount and a detail line, in brand yellow - or green for a discount, as in
// the calculator (text-success-emphasis: plain green is too dark to read on
// the dark page). Not clickable, so no hover effect.
const ACCENTS = {
    brand: { badge: 'bg-warning', text: 'text-warning' },
    discount: { badge: 'bg-success', text: 'text-success-emphasis' },
};
const note = (icon, title, amount, detail, accent = ACCENTS.brand) => `
        <li class="col-12 col-md-4">
            <div class="d-flex align-items-center gap-3 h-100 p-3 rounded-3 border bg-body text-start">
                <div class="rounded-circle ${accent.badge} bg-opacity-10 d-flex align-items-center justify-content-center pav-price-note-icon">
                    <i class="bi ${icon} ${accent.text}" aria-hidden="true"></i>
                </div>
                <div>
                    <div class="small text-body-secondary">${title}</div>
                    <div class="fw-bold ${accent.text}">${amount}</div>
                    <div class="small text-body-secondary">${detail}</div>
                </div>
            </div>
        </li>`;

// "+€5 each" + "Baby Seat, Booster Seat, Pet" while every extra costs the
// same; otherwise each extra with its own price
function extrasNote(extras) {
    const samePrice = extras.every((e) => e.price === extras[0].price);
    if (samePrice) {
        return note('bi-plus-lg', 'Extras', `+${escapeHtml(extras[0].price)} each`, extras.map((e) => escapeHtml(e.label)).join(', '));
    }
    return note('bi-plus-lg', 'Extras', 'Optional', extras.map((e) => `${escapeHtml(e.label)} +${escapeHtml(e.price)}`).join(', '));
}

// A destination's name, linked to its route page when `linkRoutes` is on
// (the full list) and it has one. No underline: a yellow arrow-in-circle
// icon marks it as a link (see price-table.css); &nbsp; keeps the icon on
// the name's last line.
function destinationHtml(row, linkRoutes) {
    if (!linkRoutes || !row.page) {
        return escapeHtml(row.destination);
    }
    return `<a href="${escapeHtml(row.page)}" class="pav-route-link">` +
        `${escapeHtml(row.destination)}&nbsp;<i class="bi bi-arrow-right-circle text-warning" aria-hidden="true"></i></a>`;
}

// `locationIds`: only these destinations (a route page); all by default.
// `linkRoutes`: link destinations to their route pages.
export function priceTableHtml({ locationIds = null, linkRoutes = false } = {}) {
    const { airport, airportCode, vehicles, rows, eveningHours, eveningSurcharge, roundTripDiscountPercent, extras } = priceListData({ locationIds });

    // The make is hidden on phones ("E-Class"), where four columns barely fit
    const headerCells = vehicles.map((v) => `
                <th scope="col" class="text-warning"><span class="d-none d-sm-inline">${escapeHtml(v.make)} </span>${escapeHtml(v.model)}<br><span class="small fw-normal text-body-secondary">up to ${v.capacity}</span></th>`).join('');
    // Each row is a route: "Larnaca Airport ⇄ Limassol City" (the arrow is
    // the calculator's swap icon); "LCA ⇄" on phones. Screen readers get words.
    const routeHeader = `<span aria-hidden="true"><span class="d-none d-sm-inline">${escapeHtml(airport)}</span><span class="d-sm-none">${escapeHtml(airportCode)}</span> <i class="bi bi-arrow-left-right text-warning"></i></span><span class="visually-hidden">Between ${escapeHtml(airport)} (${escapeHtml(airportCode)}) and</span>`;
    const bodyRows = rows.map((row) => `
            <tr>
                <th scope="row">${destinationHtml(row, linkRoutes)}</th>${row.prices.map((price) => `
                <td>${escapeHtml(price)}</td>`).join('')}
            </tr>`).join('');
    const notes = [
        note('bi-moon-stars-fill', 'Evening pick-ups', escapeHtml(eveningSurcharge), escapeHtml(eveningHours)),
        note('bi-arrow-repeat', 'Round trips', `${roundTripDiscountPercent}% off`, 'the combined fare', ACCENTS.discount),
        extrasNote(extras),
    ].join('');

    return `<div class="table-responsive mb-4">
        <table class="table table-striped table-borderless pav-price-table align-middle text-start mb-0">
            <caption class="caption-top text-center text-body">
                <i class="bi bi-arrow-left-right text-warning me-1" aria-hidden="true"></i>Same price both ways: to or from ${escapeHtml(airport)} (${escapeHtml(airportCode)}).
                <span class="text-body-secondary">Prices are per vehicle.</span>
            </caption>
            <thead>
            <tr>
                <th scope="col">${routeHeader}</th>${headerCells}
            </tr>
            </thead>
            <tbody>${bodyRows}
            </tbody>
        </table>
    </div>
    <ul class="list-unstyled row g-2 mb-4">${notes}
    </ul>`;
}
