import { expect, type Page, test } from '@playwright/test';

const switchName = /^Switch to (dark|light) mode$/;
const theme = (page: Page) =>
  page.locator('header').getByRole('button', { name: switchName });
const sky = (page: Page) => page.locator('.decor-home-sky');

const expectTheme = async (page: Page, name: 'Light' | 'Dark') => {
  await expect(theme(page)).toHaveAccessibleName(
    name === 'Dark' ? 'Switch to light mode' : 'Switch to dark mode',
  );
  await expect
    .poll(() =>
      page.locator('html').evaluate((root) => root.classList.contains('dark')),
    )
    .toBe(name === 'Dark');
};

test('the home preview follows its URL and leaves the guide preference alone', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() =>
    localStorage.setItem('tina-design-mode', 'dark'),
  );
  await page.goto('/?ref=review#top');
  await expectTheme(page, 'Light');
  await theme(page).click();
  await expectTheme(page, 'Dark');
  await expect(page).toHaveURL('/?ref=review&theme=dark#top');
  await page.reload();
  await expectTheme(page, 'Dark');
  await theme(page).click();
  await expectTheme(page, 'Light');
  await expect(page).toHaveURL('/?ref=review#top');
  expect(
    await page.evaluate(() => localStorage.getItem('tina-design-mode')),
  ).toBe('dark');
});

test('dark preview ends on navigation and returns with browser Back', async ({
  page,
}) => {
  await page.goto('/?theme=dark');
  await expectTheme(page, 'Dark');
  await page.locator('main a[href="/blog"]').first().click();
  await page.waitForURL('**/blog');
  await expect(theme(page)).toHaveCount(0);
  await expect(sky(page)).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
  await page.goBack();
  await expectTheme(page, 'Dark');
});

test('both homepage themes fit phones, tablets and desktop', async ({
  page,
}) => {
  await page.goto('/');
  for (const name of ['Light', 'Dark'] as const) {
    if (name === 'Dark') {
      await theme(page).click();
    }
    await expectTheme(page, name);
    for (const width of [320, 390, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(theme(page)).toHaveCount(1);
      await expect(theme(page)).toHaveText('');
      await expect(theme(page)).toHaveCSS('width', '44px');
      await expect(theme(page).locator('svg.opacity-100')).toHaveCSS(
        'width',
        '20px',
      );
      await expect(theme(page)).toBeInViewport({ ratio: 1 });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width);
    }
  }
});

test('the desktop theme control stays beside the language picker on scroll', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const nav = page
    .locator('header nav')
    .filter({ has: page.getByRole('button', { name: switchName }) });
  const flag = nav.getByRole('button', { name: 'Change language' });
  await expect(flag).toBeVisible();
  const flagBox = await flag.boundingBox();
  const switchBox = await theme(page).boundingBox();
  expect(switchBox.x).toBeGreaterThan(flagBox.x + flagBox.width);
  await page.mouse.wheel(0, 600);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(400);
  await expect(theme(page)).toBeInViewport({ ratio: 1 });
  await theme(page).click();
  await expectTheme(page, 'Dark');
});

test('dark homepage cards stay solid and borderless, including on hover', async ({
  page,
}) => {
  await page.goto('/?theme=dark');
  await expectTheme(page, 'Dark');
  const cards = page.locator('main :is(.surface-glass, .surface-frosted)');
  await expect(cards.first()).toBeVisible();
  const unexpectedStyles = await cards.evaluateAll((elements) =>
    elements
      .filter((card) => {
        const css = getComputedStyle(card);
        return (
          css.backgroundColor === 'rgba(0, 0, 0, 0)' ||
          css.boxShadow !== 'none' ||
          css.borderWidth !== '0px'
        );
      })
      .map((card) => card.textContent.slice(0, 40)),
  );
  expect(unexpectedStyles).toEqual([]);
  const pageFill = await page
    .locator('main')
    .evaluate(
      (el) => getComputedStyle(el.closest('.surface-page')).backgroundColor,
    );
  await expect(page.locator('#tinadocs [data-feature-hexagon]')).toHaveCSS(
    'color',
    pageFill,
  );
  const featured = page
    .locator('main div.surface-glass.hover\\:surface-card')
    .first();
  await featured.hover();
  await expect(featured).toHaveCSS('box-shadow', 'none');
});

test('homepage colors fade with the sky in both directions', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expectTheme(page, 'Light');
  const sample = () =>
    sky(page).evaluate((el) => {
      const css = (selector: string) =>
        getComputedStyle(document.querySelector(selector));
      return {
        daylight: Number(getComputedStyle(el, '::after').opacity),
        colors: [
          css('main .role-body').color,
          css('.command-field').backgroundColor,
          css('.role-page-title').backgroundImage,
          css('.surface-cloud-banner').backgroundImage,
          css('main .surface-glass').backgroundColor,
        ],
      };
    });
  let before = await sample();
  for (const mode of ['Dark', 'Light'] as const) {
    await theme(page).click();
    let midway: Awaited<ReturnType<typeof sample>>;
    await expect
      .poll(
        async () => {
          midway = await sample();
          return midway.daylight > 0.2 && midway.daylight < 0.8;
        },
        { intervals: [50] },
      )
      .toBe(true);
    await expectTheme(page, mode);
    await expect(page.locator('html')).not.toHaveAttribute('data-home-fade');
    const settled = await sample();
    midway.colors.forEach((color, index) => {
      expect(color).not.toBe(before.colors[index]);
      expect(color).not.toBe(settled.colors[index]);
    });
    before = settled;
  }
});

test('stars fade as they descend and brighten as they rise', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/?theme=dark');
  await expectTheme(page, 'Dark');
  const moving = () =>
    sky(page).evaluate((el) => el.getAnimations({ subtree: true }).length > 0);
  const starState = () =>
    sky(page).evaluate((el) => {
      const stars = getComputedStyle(
        el.querySelector('[data-stars]'),
        '::before',
      );
      const day = getComputedStyle(el, '::after');
      return {
        offset: new DOMMatrixReadOnly(stars.transform).m42 / el.clientHeight,
        opacity: Number(stars.opacity),
        visible:
          Number(day.opacity) < 0.25 &&
          stars.backgroundImage.includes('night-sky.png'),
      };
    });
  const isFadingInView = async () => {
    const { offset, opacity, visible } = await starState();
    return visible && offset > 0 && opacity > 0 && opacity < 1;
  };
  // The mask stays on the stationary layer while its pseudo-element moves.
  const mask = sky(page).locator('[data-stars]');
  await expect(mask).toHaveCSS('mask-image', /25%[^%]+50%/);
  await expect(mask).toHaveCSS('transform', 'none');
  expect(await moving()).toBe(false);
  expect(await starState()).toEqual({ offset: 0, opacity: 1, visible: true });
  await theme(page).click();
  await expect.poll(isFadingInView, { intervals: [50] }).toBe(true);
  await expectTheme(page, 'Light');
  await expect.poll(moving).toBe(false);
  expect(await starState()).toMatchObject({ opacity: 0, visible: false });
  await theme(page).click();
  await expect.poll(isFadingInView, { intervals: [50] }).toBe(true);
  await expectTheme(page, 'Dark');
  await expect.poll(moving).toBe(false);
  expect(await starState()).toEqual({ offset: 0, opacity: 1, visible: true });
});

test('a second switch reverses the stars without changing the final theme', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/?theme=dark');
  await expectTheme(page, 'Dark');
  await theme(page).click();
  await expect(sky(page)).toHaveAttribute('data-night', 'false');
  await theme(page).click();
  await expectTheme(page, 'Dark');
  await expect
    .poll(() =>
      sky(page).evaluate((el) => el.getAnimations({ subtree: true }).length),
    )
    .toBe(0);
  await expect(sky(page)).toHaveAttribute('data-night', 'true');
  await expect(page).toHaveURL('/?theme=dark');
});

test('keyboard switching respects reduced motion and keeps focus', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expectTheme(page, 'Light');
  await theme(page).focus();
  await page.keyboard.press('Enter');
  await expectTheme(page, 'Dark');
  await expect(page.locator('html')).not.toHaveAttribute('data-home-fade');
  await expect(theme(page)).toBeFocused();
  expect(
    await sky(page).evaluate(
      (el) => el.getAnimations({ subtree: true }).length,
    ),
  ).toBe(0);
  await page.keyboard.press('Space');
  await expectTheme(page, 'Light');
  await expect(theme(page)).toBeFocused();
});
