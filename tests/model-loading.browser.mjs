import assert from 'node:assert/strict';
import { base, browserName, launchBrowser } from './browser-setup.mjs';

const browser = await launchBrowser();
const context = await browser.newContext({ viewport: { width: 960, height: 720 } });
const page = await context.newPage();
const errors = [];
const logs = [];
const goto = async path => {
  const response = await page.goto(`${base}${path}`);
  assert.equal(response.status(), 200, path);
};
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => logs.push(message.text()));
page.on('requestfailed', request => logs.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText}`));
const ready = async () => {
  await page.waitForFunction(() => Boolean(window.__instance) || document.querySelector('#loading-indicator.error'), {}, { timeout: 120_000 });
  assert.equal(await page.locator('#loading-indicator.error').count(), 0, await page.locator('#loading-indicator').textContent());
  const roots = await page.evaluate(() => window.__instance.viewer.getWorldTree().root.children.map(node => node.model.id));
  assert.ok(roots.some(id => id.endsWith('/objects/6092c069f93aa63dbb900424b3ca8ab2')), JSON.stringify(roots));
};

try {
  await goto('/demo/');
  const creditsButton = page.getByRole('button', { name: 'Over Monty en credits' });
  await creditsButton.click();
  const dialog = page.getByRole('dialog', { name: 'Over Monty IFC Viewer' });
  await dialog.waitFor();
  assert.equal(await dialog.getByRole('link', { name: 'Piet Mol', exact: true }).getAttribute('href'), 'https://github.com/piyton');
  assert.equal(await dialog.getByRole('link', { name: 'Speckle Viewer', exact: true }).count(), 1);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await creditsButton.evaluate(button => button === document.activeElement), true);

  await page.setViewportSize({ width: 390, height: 844 });
  await creditsButton.click();
  const bounds = await dialog.boundingBox();
  assert.ok(bounds.x >= 0 && bounds.width <= 390 && bounds.y >= 0 && bounds.height <= 844);
  assert.equal(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth), true);
  await dialog.getByRole('button', { name: 'Credits sluiten' }).click();
  await page.setViewportSize({ width: 960, height: 720 });
  console.log('Credits: attribution, keyboard focus, close and mobile layout passed.');

  const query = '?project=5e0fe816a2&model=1e024f2485&server=https%3A%2F%2Fspeckle.open-aec.com';
  await goto(`/${query}`);
  await ready();
  assert.equal(new URL(page.url()).search, query);
  await page.reload();
  await ready();
  assert.equal(new URL(page.url()).search, query);
  console.log('Direct model ID loads and survives refresh with server selection.');

  await page.getByTitle('Wissel dag/nacht modus').click();
  await page.getByTitle('Over Monty en credits').click();
  await dialog.waitFor();
  assert.equal(await page.locator('html').evaluate(el => el.classList.contains('dark-theme')), true);
  if (process.env.MONTY_CREDITS_SCREENSHOT) await page.screenshot({ path: process.env.MONTY_CREDITS_SCREENSHOT });
  await page.keyboard.press('Escape');

  const url = 'https://speckle.open-aec.com/projects/5e0fe816a2/models/1e024f2485@7af331d0be';
  await goto(`/?url=${encodeURIComponent(url)}`);
  await ready();
  assert.equal(new URL(page.url()).searchParams.get('url'), url);
  console.log('Pinned Speckle model/version link loads.');

  await page.route('**/graphql', route => route.fulfill({
    contentType: 'application/json',
    body: JSON.stringify({ data: { project: null }, errors: [{ message: 'Project access denied' }] }),
  }));
  await goto(`/${query}`);
  const message = page.locator('#loading-indicator.error');
  await message.waitFor({ timeout: 30_000 });
  assert.match(await message.textContent(), /Project access denied/);
  assert.equal(await page.evaluate(() => Boolean(window.__instance)), false);
  assert.equal(new URL(page.url()).search, query);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ browserName, credits: 'passed', modelLinks: 'passed', refresh: 'passed', serverError: 'passed', errors }));
} catch (error) {
  console.error({ url: page.url(), errors, logs });
  throw error;
} finally {
  await browser.close();
}
