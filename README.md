# Pavlos Taxi

Static website for Paul's Airport Taxi service — a multi-page marketing site (home, services, fleet, airport transfers, contact) built with [Vite](https://vitejs.dev/) and Bootstrap 5, deployed to GitHub Pages.

## Requirements

- Node.js 20 (matches the version used in CI — see [.github/workflows/gh-pages.yml](.github/workflows/gh-pages.yml))
- npm

## Setup

```bash
npm ci
```

## Development

Start the Vite dev server with hot reload:

```bash
npm run dev
```

## Build

Produce a production build in `dist/`:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

The build is multi-page (`index.html`, `services.html`, `fleet.html`, `airport-transfers.html`, `contact.html`, plus the route pages below) and is configured in [vite.config.js](vite.config.js) with `base: '/pavlos-taxi/'` for GitHub Pages hosting under that subpath. The page list there (`PAGES`) also produces `sitemap.xml` at build time.

## Route pages

Pages such as [larnaca-airport-to-ayia-napa.html](larnaca-airport-to-ayia-napa.html) target searches for one route ("larnaca airport to ayia napa taxi"). To add one:

1. Add it to `ROUTE_PAGES` in [src/config.js](src/config.js), with the destinations whose prices it shows. That adds it to the build, the sitemap, the footer's "Popular routes" and the price list's links.
2. Copy an existing route page and rewrite its text. Keep most of it specific to the destination (the journey, places nearby, questions): Google ignores pages that are near-copies of each other.
3. Leave prices and drive times to the placeholders, which the build fills in from config: `{{fromPrice}}`, `{{driveTime}}`, `{{eveningHours}}`, `{{eveningSurcharge}}`, `{{roundTripDiscount}}`, `{{destination}}`, `{{mainLocationId}}` (the booking calculator's `data-location`), and the `<!-- ROUTE_PRICES -->` comment for the price list. `{{fromPrice}}` and the calculator use the first of the page's `locationIds`. An unknown placeholder, or a placeholder on a page that isn't a route page, fails the build.

## Google reviews

The "What Our Passengers Say" section ([partials/google-reviews.html](partials/google-reviews.html)) loads the Google rating and up to 5 reviews from the Places API in the visitor's browser ([src/components/GoogleReviews.js](src/components/GoogleReviews.js)). Google's terms forbid storing reviews, so they can't be fetched at build time. Until the setup below is done, the section is hidden on the live site and `npm run dev` shows made-up sample reviews instead ([src/components/GoogleReviewsSample.js](src/components/GoogleReviewsSample.js)); builds never include them. To show the section on another page, add `<load src="partials/google-reviews.html" />` there; every page with it shares the daily quota.

1. In the [Google Cloud console](https://console.cloud.google.com/): create a project, attach a billing account, and enable **Places API (New)**.
2. Create an API key (APIs & Services → Credentials) and restrict it:
   - Websites: `https://savvas3602.github.io/*` and `http://localhost:5173/*`. No `/pavlos-taxi/` path: browsers only send the domain.
   - APIs: Places API (New) only.
3. Set quotas (Google Maps Platform → Quotas → Places API (New)):
   - **GetPlaceRequest per day** → `50`: each visit that scrolls to the reviews is one call, 1,000 a month are free, then $25 per 1,000, so at most about $14 a month (`32` keeps it free). When the quota runs out, the section stays hidden until it resets.
   - **SearchText**, **SearchNearby**, **Autocomplete**, **GetPhotoMedia** → `0` (per minute where there's no daily quota): the key can't be limited to single methods, so block the ones the site doesn't use.
4. Add the key as the repository secret `GOOGLE_PLACES_API_KEY`. For local development, put `VITE_GOOGLE_PLACES_API_KEY=<key>` in `.env.local` (git-ignored).
5. Set `GOOGLE_PLACE_ID` in [src/config.js](src/config.js).

The key is visible in the site's JavaScript, as browser keys always are; the restrictions and quotas protect it. A budget alert (Billing → Budgets & alerts) warns about charges but doesn't stop them.

## Deploy

Deployment is automated via GitHub Actions ([.github/workflows/gh-pages.yml](.github/workflows/gh-pages.yml)): every push to `main` installs dependencies, runs `npm run build`, and publishes `dist/` to GitHub Pages. No manual deploy step is needed — merging to `main` is the release.
