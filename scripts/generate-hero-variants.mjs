// Generates the hero image's responsive variants for the srcset in index.html.
// Vite can't resize images referenced from HTML, so the files are made here
// (run by predev/prebuild; output is gitignored).
//
// AVIF + WebP only: JPG would lose the logo's transparency. Max width 1920,
// as the image never fills more than half the screen.
import sharp from 'sharp';
import { mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = path.join(__dirname, '../src/assets/profile_img-02_circle.png');
const OUT_DIR = path.join(__dirname, '../src/assets/hero');

const WIDTHS = [640, 828, 1080, 1440, 1920];
const FORMATS = [
    { ext: 'avif', quality: 55 },
    { ext: 'webp', quality: 75 },
];

if (!existsSync(SOURCE)) {
    console.error(`[generate-hero-variants] source image not found: ${SOURCE}`);
    process.exitCode = 1;
} else {
    await rm(OUT_DIR, { recursive: true, force: true }); // drop stale variants
    await mkdir(OUT_DIR, { recursive: true });

    const jobs = WIDTHS.flatMap((width) =>
        FORMATS.map(async ({ ext, quality }) => {
            const outFile = path.join(OUT_DIR, `profile-${width}.${ext}`);
            await sharp(SOURCE).resize({ width })[ext]({ quality }).toFile(outFile);
        })
    );

    await Promise.all(jobs);
    console.log(`[generate-hero-variants] generated ${jobs.length} files in ${path.relative(process.cwd(), OUT_DIR)}/`);
}
