import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import './styles/theme.css';
import './styles/custom-cards.css';
import './styles/price-table.css';
import './styles/scroll-animation.css';
import './styles/hero.css';
import './styles/booking-calculator.css';
import './styles/index.css';
import './styles/navbar.css';
import './styles/whatsapp-bubble.css';
import './styles/google-reviews.css';

import { createBookingCalculator } from './components/BookingCalculator.js';
import { initializeGoogleReviews } from './components/GoogleReviews.js';
import { initializeScrollAnimations } from "./utils/scroll-animation.js";

// Booking calculator is loaded with JS injection. A route page's mount
// sets the starting route: data-location="ayia-napa" data-direction="from-airport"
document.addEventListener('DOMContentLoaded', () => {
    const bookingCalculatorMount = document.getElementById('booking-calculator');
    if (bookingCalculatorMount) {
        const { location, direction } = bookingCalculatorMount.dataset;
        bookingCalculatorMount.replaceWith(createBookingCalculator({ locationId: location, direction }));
    }
    // Google reviews load from Google once the visitor scrolls near them
    const googleReviewsSection = document.getElementById('google-reviews');
    if (googleReviewsSection) {
        initializeGoogleReviews(googleReviewsSection);
    }
    initializeScrollAnimations();
});
