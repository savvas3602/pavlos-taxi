// GoogleReviews.js - fills the hidden section from partials/google-reviews.html
// with the business's Google rating and up to 5 reviews (Google picks them),
// loaded from the Places API (New) once the visitor scrolls near it. If
// anything is missing or fails, the section is removed instead.
//
// Loaded live in the browser because Google's terms don't allow storing
// reviews, so they can't be fetched at build time. Every call is billed; see
// README.md for the daily quota that caps the cost.
//
// Google's display rules (developers.google.com/maps/documentation/places/web-service/policies)
// require each review's author name, photo and profile link, a link to the
// review on Google Maps, a "Google Maps" credit saying how reviews are
// ordered, and a label on reviews Google translated.
//
// Review text, names and links are written by strangers: they only go in
// through textContent / attributes - never innerHTML - and only https links
// are used.
import bootstrap from 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { GOOGLE_MAPS_URL, GOOGLE_PLACE_ID } from '../config.js';

// Set from the GOOGLE_PLACES_API_KEY GitHub secret at build time, or from
// .env.local in development (see README.md).
const API_KEY = import.meta.env.VITE_GOOGLE_PLACES_API_KEY;
// Everything in one call. "reviews" puts the request in the Enterprise +
// Atmosphere price tier; the other fields cost nothing extra on top of it.
const FIELD_MASK = 'rating,userRatingCount,reviews';
// Reviews written in other languages come back translated into this one.
const LANGUAGE = 'en';
// Start loading while the section is still this far below the screen, so the
// reviews are in place by the time the visitor reaches it.
const PRELOAD_MARGIN = '0px 0px 800px 0px';
// In `npm run dev` without a key or place ID, the section shows the made-up
// reviews from GoogleReviewsSample.js instead, to preview the layout.
// import.meta.env.DEV is false in a build, so that code and file are left out.
const USE_SAMPLE = import.meta.env.DEV && !(API_KEY && GOOGLE_PLACE_ID);

// section: the #google-reviews element from partials/google-reviews.html.
// Until the reviews are in, its content is hidden and it takes up no space.
export function initializeGoogleReviews(section) {
    if (!USE_SAMPLE && !(API_KEY && GOOGLE_PLACE_ID)) {
        section.remove();
        return;
    }
    const observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        // Not awaited: loadReviews() handles its own errors
        void loadReviews(section);
    }, { rootMargin: PRELOAD_MARGIN });
    observer.observe(section);
}

async function loadReviews(section) {
    try {
        const place = await fetchPlace();
        // Star-only reviews (no text) have nothing to show in a quote.
        const reviews = (place.reviews ?? []).filter((review) => review.text?.text);
        if (!reviews.length) {
            section.remove();
            return;
        }
        fillSection(section, place, reviews);
        slot(section, 'content').hidden = false;
        // Created by hand: Bootstrap only sets up carousels marked
        // data-bs-ride by itself, and swiping and the arrow keys only work
        // once there's an instance. Its options come from the data-bs-*
        // attributes in partials/google-reviews.html.
        new bootstrap.Carousel(section.querySelector('.carousel'));
    } catch (error) {
        console.warn('Google reviews not shown:', error);
        section.remove();
    }
}

// TODO: when this call moves into a Cloudflare Worker (to keep the key
// secret), limit each visitor IP to a few calls a day there, so nobody can use
// up the daily quota.
async function fetchPlace() {
    if (USE_SAMPLE) {
        console.info('Google reviews: showing made-up sample reviews (no API key or place ID set)');
        return (await import('./GoogleReviewsSample.js')).SAMPLE_PLACE;
    }
    // Key and fields go in the URL, not in X-Goog-* headers: custom headers
    // make the browser first ask Google for permission (a CORS preflight), an
    // extra round trip before every call.
    const params = new URLSearchParams({ languageCode: LANGUAGE, fields: FIELD_MASK, key: API_KEY });
    const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(GOOGLE_PLACE_ID)}?${params}`;
    const response = await fetch(url);
    if (!response.ok) {
        // Google's explanation, e.g. "Requests from referer ... are blocked."
        throw new Error(`Places API ${response.status}: ${await response.text()}`);
    }
    return response.json();
}

function fillSection(section, place, reviews) {
    fillSummary(slot(section, 'summary'), place);

    const carousel = section.querySelector('.carousel');
    const template = section.querySelector('#google-review-template');
    const slides = reviews.map((review, index) => reviewSlide(template, review, index, reviews.length));
    carousel.querySelector('.carousel-inner').append(...slides);

    if (reviews.length > 1) {
        addDots(carousel, reviews.length);
    } else {
        slot(carousel, 'nav').remove();
    }
}

// "★★★★★ 4.9 from 87 Google reviews"
function fillSummary(summary, place) {
    const { rating, userRatingCount: count } = place;
    if (!rating || !count) {
        summary.textContent = 'What our passengers say about us on Google.';
        return;
    }
    fillStars(slot(summary, 'stars'), rating);
    slot(summary, 'rating').textContent = rating.toFixed(1);
    slot(summary, 'count').textContent = `from ${count.toLocaleString('en')} Google ${count === 1 ? 'review' : 'reviews'}`;
}

// A copy of the template's slide, filled in with one review. Parts the
// review has no data for are removed.
function reviewSlide(template, review, index, total) {
    const slide = document.importNode(template.content.firstElementChild, true);
    if (index === 0) slide.classList.add('active');
    slot(slide, 'slide').setAttribute('aria-label', `${index + 1} of ${total}`);

    if (review.rating) {
        fillStars(slot(slide, 'stars'), review.rating);
    } else {
        slot(slide, 'stars').remove();
    }

    const text = slot(slide, 'text');
    text.textContent = review.text.text;
    if (review.text.languageCode) text.lang = review.text.languageCode;

    const author = review.authorAttribution ?? {};
    const photoUrl = safeUrl(author.photoUri);
    if (photoUrl) {
        slot(slide, 'photo').src = photoUrl;
    } else {
        slot(slide, 'photo').remove();
    }
    // Linked name if there's a profile link, plain name otherwise
    let name = slot(slide, 'author-link');
    if (setLink(name, author.uri)) {
        slot(slide, 'author-name').remove();
    } else {
        name = slot(slide, 'author-name');
    }
    if (author.displayName) name.textContent = author.displayName;

    fillOrRemove(slot(slide, 'time'), review.relativePublishTimeDescription);
    if (!isTranslated(review)) slot(slide, 'translated').remove();
    // Without a link to the review itself, the business's listing, where the
    // reviews are, is the next best place to read it in full
    setLink(slot(slide, 'link'), review.googleMapsUri || GOOGLE_MAPS_URL);
    return slide;
}

function isTranslated(review) {
    const originalLanguage = review.originalText?.languageCode;
    return Boolean(originalLanguage) && originalLanguage !== review.text.languageCode;
}

// One dot per review, between the prev and next buttons
function addDots(carousel, count) {
    const dots = carousel.querySelector('.carousel-indicators');
    for (let index = 0; index < count; index++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.dataset.bsTarget = `#${carousel.id}`;
        dot.dataset.bsSlideTo = String(index);
        dot.setAttribute('aria-label', `Review ${index + 1}`);
        if (index === 0) {
            dot.className = 'active';
            dot.setAttribute('aria-current', 'true');
        }
        dots.append(dot);
    }
}

// Sets a row of five Bootstrap Icons stars to the rating, rounded to the
// nearest half star. Screen readers skip the icons and read the row's hidden
// label instead.
function fillStars(row, rating) {
    slot(row, 'stars-label').textContent = `Rated ${rating} out of 5`;
    const halves = Math.round(rating * 2);
    row.querySelectorAll('i').forEach((icon, index) => {
        const star = index + 1;
        let name = 'bi-star';
        if (halves >= star * 2) {
            name = 'bi-star-fill';
        }
        else if (halves === star * 2 - 1) {
            name = 'bi-star-half';
        }
        icon.className = `bi ${name}`;
    });
}

// Points the link at the URL if it's a valid https address; otherwise removes
// the link. Returns whether the link was kept.
function setLink(link, url) {
    const href = safeUrl(url);
    if (href) {
        link.href = href;
    } else {
        link.remove();
    }
    return Boolean(href);
}

// The URL as given if it's a valid https address, otherwise null.
function safeUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === 'https:' ? url.href : null;
    } catch {
        return null;
    }
}

function fillOrRemove(element, text) {
    if (text) {
        element.textContent = text;
    } else {
        element.remove();
    }
}

// The element inside root marked data-review="name" in partials/google-reviews.html
function slot(root, name) {
    return root.querySelector(`[data-review="${name}"]`);
}
