// Vite config for GitHub Pages deployment
import path from 'node:path';
import {defineConfig, normalizePath} from 'vite';
import injectHTML from 'vite-plugin-html-inject';
import {
    PHONE_DISPLAY, EMAIL, WHATSAPP_URL, TEL_HREF, MAILTO_HREF, GOOGLE_MAPS_URL, SITE_URL, OG_IMAGE, ROUTE_PAGES
} from './src/config.js';
import {homepageStructuredData, structuredDataScriptTag} from './src/structured-data.js';
import {priceTableHtml} from './src/price-table.js';
import {routePageFor, routePlaceholders, routeLinksHtml} from './src/route-pages.js';

// Every page of the site: the build inputs and the sitemap both come from
// this list, so a new page can't be left out of either.
const PAGES = [
    'index.html',
    'services.html',
    'fleet.html',
    'airport-transfers.html',
    'contact.html',
    ...ROUTE_PAGES.map((r) => r.page),
];

// "services.html"; "" for the homepage (its canonical address is the folder)
const pageUrlPath = (filePath) => normalizePath(filePath).replace(/(^|\/)index\.html$/, '$1');

// Adds tags worked out from each page to its <head>, at build time and in dev:
// - the canonical link: the page's one official address for search engines
//   (GitHub Pages also serves the homepage as .../index.html);
// - the link-preview tags (Open Graph) that WhatsApp, Telegram, Facebook etc.
//   read when someone shares the page. They're copied from the page's own
//   <title> and <meta name="description">, which stay plain HTML in each
//   source page: written once, and SonarQube/linters see a normal page.
//   X/Twitter falls back to the og:* tags; twitter:card only picks its
//   large-image layout;
// - on the homepage only, the business's structured data (JSON-LD) for
//   search engines: see src/structured-data.js.
// The page's address comes from its file path. The preview picture is made
// by scripts/generate-og-image.mjs.
function pageMetaTags() {
    let root;
    return {
        name: 'page-meta-tags',
        configResolved(config) {
            root = config.root;
        },
        transformIndexHtml(html, ctx) {
            const title = html.match(/<title>([^<]*)<\/title>/i)?.[1].trim();
            const description = html.match(/<meta name="description" content="([^"]*)"/i)?.[1];
            if (!title || !description) {
                throw new Error(`[page-meta-tags] ${ctx.filename} needs a <title> and a <meta name="description" content="...">`);
            }
            // "services.html"; "" for the homepage; "ru/" for a future ru/index.html
            const pagePath = pageUrlPath(path.relative(root, ctx.filename));
            const pageUrl = SITE_URL + pagePath;
            const ogTags = [
                ['og:type', 'website'],
                ['og:site_name', "Paul's Airport Taxi"],
                ['og:title', title.replaceAll('"', '&quot;')], // text content -> attribute value
                ['og:description', description], // already escaped as an attribute value
                ['og:url', pageUrl],
                ['og:image', SITE_URL + OG_IMAGE.file],
                ['og:image:width', OG_IMAGE.width],
                ['og:image:height', OG_IMAGE.height],
                ['og:image:alt', "Paul's Airport Taxi logo: a yellow Mercedes taxi in front of Larnaca Airport's control tower"],
            ].map(([property, content]) => `<meta property="${property}" content="${content}"/>`);
            const tags = [
                `<link rel="canonical" href="${pageUrl}"/>`,
                ...ogTags,
                '<meta name="twitter:card" content="summary_large_image"/>',
            ];
            // JSON-LD for Business
            if (pagePath === '') {
                tags.push(structuredDataScriptTag(homepageStructuredData()));
            }
            return html.replace('</head>', `    ${tags.join('\n    ')}\n</head>`);
        },
    };
}

// Replaces the PRICE_TABLE comment in `page` with the price list from config.js,
// so the prices are in the page's HTML. Fails build if comment not found
const PRICE_TABLE_MARKER = /<!-- PRICE_TABLE[^>]*-->/;
function priceTable({page}) {
    return {
        name: 'price-table',
        transformIndexHtml(html, ctx) {
            if (path.basename(ctx.filename) !== page) {
                return html;
            }

            if (!PRICE_TABLE_MARKER.test(html)) {
                throw new Error(
                    `[price-table] ${ctx.filename} needs a <!-- PRICE_TABLE --> ` +
                    'comment where the price list goes'
                );
            }
            return html.replace(PRICE_TABLE_MARKER, () => priceTableHtml({linkRoutes: true}));
        },
    };
}


// Plugin runs on all pages during build, after the injectHtml phase
// 1. On every page, replaces the footer's <!-- ROUTE_LINKS --> with the route pages from config
// 2. On every route page, replaces <!-- ROUTE_PRICES --> with the pricing table
// 2.1 Also expands dynamic params in route pages such as {{destination}} & {{fromPrice}}
// 3. On any other page, a {{placeholder}} fails the build (it would go live as text)
const ROUTE_LINKS_MARKER = /<!-- ROUTE_LINKS[^>]*-->/;
const ROUTE_PRICES_MARKER = /<!-- ROUTE_PRICES[^>]*-->/;
const PLACEHOLDER = /{{(\w+)}}/g;
function routePages() {
    return {
        name: 'route-pages',
        transformIndexHtml(html, ctx) {
            if (!ROUTE_LINKS_MARKER.test(html)) {
                throw new Error(
                    `[route-pages] ${ctx.filename} needs a <!-- ROUTE_LINKS --> ` +
                    'comment (in the footer) where the route links go'
                );
            }

            html = html.replace(ROUTE_LINKS_MARKER, () => routeLinksHtml());
            const route = routePageFor(path.basename(ctx.filename));
            if (!route) {
                const placeholders = html.match(PLACEHOLDER); // every {{...}} on the page
                if (placeholders) {
                    throw new Error(
                        `[route-pages] ${ctx.filename} isn't a route page, so it can't use ` +
                        `${placeholders.join(', ')}; route pages are listed in ROUTE_PAGES in src/config.js`
                    );
                }
                return html;
            }

            if (!ROUTE_PRICES_MARKER.test(html)) {
                throw new Error(
                    `[route-pages] ${ctx.filename} needs a <!-- ROUTE_PRICES --> ` +
                    'comment where its prices go'
                );
            }

            html = html.replace(ROUTE_PRICES_MARKER, () => priceTableHtml({locationIds: route.locationIds}));
            const values = routePlaceholders(route);
            return html.replace(PLACEHOLDER, (placeholder, name) => {
                if (!(name in values)) {
                    throw new Error(
                        `[route-pages] ${ctx.filename}: unknown ${placeholder}; ` +
                        `known: ${Object.keys(values).join(', ')}`
                    );
                }
                return values[name];
            });
        },
    };
}

// Create sitemap.xml for website, includes all PAGES listed above
function sitemap() {
    return {
        name: 'sitemap',
        apply: 'build',
        generateBundle() {
            const urls = PAGES.map((page) => `  <url><loc>${SITE_URL}${pageUrlPath(page)}</loc></url>`);
            const xml = [
                '<?xml version="1.0" encoding="UTF-8"?>',
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
                ...urls,
                '</urlset>',
            ];
            this.emitFile({
                type: 'asset',
                fileName: 'sitemap.xml',
                source: xml.join('\n') + '\n',
            });
        },
    };
}

export default defineConfig({
    base: '/pavlos-taxi/',
    plugins: [
        // Order of plugins is important !
        injectHTML(), routePages(), pageMetaTags(), priceTable({
            page: 'airport-transfers.html'
        }), sitemap()
    ],
    define: {
        // Config values, will substitute %VITE_*% placeholders
        'import.meta.env.VITE_PHONE_DISPLAY': JSON.stringify(PHONE_DISPLAY),
        'import.meta.env.VITE_EMAIL': JSON.stringify(EMAIL),
        'import.meta.env.VITE_WHATSAPP_URL': JSON.stringify(WHATSAPP_URL),
        'import.meta.env.VITE_TEL_HREF': JSON.stringify(TEL_HREF),
        'import.meta.env.VITE_MAILTO_HREF': JSON.stringify(MAILTO_HREF),
        'import.meta.env.VITE_GOOGLE_MAPS_URL': JSON.stringify(GOOGLE_MAPS_URL),
    },
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        rollupOptions: {
            input: PAGES
        }
    }
});
