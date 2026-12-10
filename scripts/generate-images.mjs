// Renders the social share image and Apple touch icon from the HTML sources in scripts/images.
// Requires a local Chrome/Chromium. Usage: CHROME=/path/to/chrome npm run images
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, '..', 'public');
const chrome = process.env.CHROME || 'chromium';

const jobs = [
  { src: 'og.html', dest: 'og-image.png', size: '1200,630' },
  { src: 'icon.html', dest: 'apple-touch-icon.png', size: '180,180' },
];

for (const job of jobs) {
  execFileSync(chrome, [
    '--headless=new',
    '--no-sandbox',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--window-size=${job.size}`,
    `--screenshot=${path.join(out, job.dest)}`,
    pathToFileURL(path.join(here, 'images', job.src)).href,
  ], { stdio: 'ignore' });
  console.log(`wrote public/${job.dest}`);
}
