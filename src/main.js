import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import './styles/theme.css';
import './styles/custom-cards.css';
import './styles/scroll-animation.css';
import './styles/hero.css';
import './styles/booking-calculator.css';
import './styles/index.css';

import { createNavbar } from './components/Navbar.js';
import { createFooter } from './components/Footer.js';
import { createLanguageModal } from './components/LanguageModal.js';
import { createWhatsappBubble } from './components/WhatsappBubble.js';
import { createBookingCalculator } from './components/BookingCalculator.js';
import { initializeScrollAnimations } from "./utils/scroll-animation.js";

document.addEventListener('DOMContentLoaded', () => {
    const navbarMount = document.getElementById('navbar');
    if (navbarMount) {
        const navbarElement = createNavbar();
        navbarMount.replaceWith(navbarElement);
    }
    const languageModalMount = document.getElementById('language-modal');
    if (languageModalMount) {
        languageModalMount.replaceWith(createLanguageModal());
    }
    const whatsappBubbleMount = document.getElementById('whatsapp-bubble');
    if (whatsappBubbleMount) {
        whatsappBubbleMount.replaceWith(createWhatsappBubble());
    }
    const bookingCalculatorMount = document.getElementById('booking-calculator');
    if (bookingCalculatorMount) {
        bookingCalculatorMount.replaceWith(createBookingCalculator());
    }
    const footerMount = document.getElementById('footer');
    if (footerMount) {
        footerMount.replaceWith(createFooter());
    }
    initializeScrollAnimations();
});
