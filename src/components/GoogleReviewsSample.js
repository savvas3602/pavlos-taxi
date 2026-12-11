// GoogleReviewsSample.js - made-up reviews, in the shape the Places API
// returns, so the reviews section can be previewed with `npm run dev` before
// the API key and place ID are set. Only GoogleReviews.js loads this, and only
// in development: it is never part of a build, so these never reach the live
// site.
//
// Between them they cover each case the section handles: a half-star rating,
// a review long enough to be cut short, one Google translated, one without a
// profile link, photo or review link (its link goes to the business's listing
// instead), and a star-only review (no text), which is skipped.
const MAPS = 'https://www.google.com/maps';

export const SAMPLE_PLACE = {
    rating: 4.6,
    userRatingCount: 87,
    reviews: [
        {
            rating: 5,
            relativePublishTimeDescription: '2 weeks ago',
            text: { text: 'Sample review: the driver was waiting at arrivals with a name sign, helped with our luggage and got us to Ayia Napa on time. Clean, comfortable car.', languageCode: 'en' },
            authorAttribution: { displayName: 'Sample Reviewer', uri: MAPS },
            googleMapsUri: MAPS,
        },
        {
            rating: 4,
            relativePublishTimeDescription: 'a month ago',
            text: { text: 'Sample review, long enough to be cut short on the card. '.repeat(12).trim(), languageCode: 'en' },
            originalText: { text: 'Beispielbewertung.', languageCode: 'de' },
            authorAttribution: { displayName: 'Translated Sample', uri: MAPS },
            googleMapsUri: MAPS,
        },
        {
            rating: 5,
            relativePublishTimeDescription: '3 months ago',
            text: { text: 'Sample review from someone whose Google profile has no link or photo.', languageCode: 'en' },
            authorAttribution: { displayName: 'No Profile Sample' },
        },
        {
            rating: 5,
            relativePublishTimeDescription: '4 months ago',
            authorAttribution: { displayName: 'Star-only Sample', uri: MAPS },
        },
    ],
};
