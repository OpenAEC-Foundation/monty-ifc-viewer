import { chromium, firefox } from 'playwright';

export const base = process.env.MONTY_BASE_URL ?? 'http://127.0.0.1:3052';
export const browserName = process.env.MONTY_BROWSER ?? 'chromium';

export async function launchBrowser() {
  if (browserName === 'firefox') {
    return firefox.launch({
      headless: true,
      firefoxUserPrefs: { 'webgl.force-enabled': true },
    });
  }
  if (browserName !== 'chromium') throw new Error(`Unknown MONTY_BROWSER: ${browserName}`);
  return chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || undefined,
    args: ['--enable-unsafe-swiftshader'],
  });
}
