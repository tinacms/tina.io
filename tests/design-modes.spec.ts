import {
  type ConsoleMessage,
  expect,
  type Locator,
  type Page,
  test,
} from '@playwright/test';

/**
 * check:design-modes — the style guide at /design works in light and dark.
 *
 *   pnpm check:design-modes                          against http://localhost:3000
 *   BASE_URL=http://localhost:3010 pnpm check:design-modes
 *
 * The browser comes from playwright.config.ts: CHROMIUM_PATH, else Playwright's
 * own, else the nearest newer headless Chromium in the cache.
 *
 * Every section, in both modes, at desktop and phone width: it must render
 * content, stay inside the viewport with no sideways scroll on the page, and
 * log no console errors. Each section is screenshotted into test-results/.
 *
 * Then the toggle, the sticky index and the map of the guide, from lg up.
 * Below lg the index column gives way to the phone navigation: an "On this
 * page" trigger opening a menu of the sections, with the toggle beside it.
 * The map stacks in one column, rules sit in one column, and the colour
 * strip shows its colours only. Every phone control is a 44px tap target.
 */

const ROUTE = '/design';
const MODES = ['light', 'dark'] as const;
type Mode = (typeof MODES)[number];

const WIDTHS = { desktop: 1440, phone: 390, smallPhone: 320 } as const;
/** The narrowest width with side-by-side table cells (md). */
const TABLE_MIN_WIDTH = 768;
/** The narrowest width with the index column and the toggle (lg). */
const INDEX_MIN_WIDTH = 1024;
const VIEWPORT_HEIGHT = 900;
const NAVIGATION_TIMEOUT_MS = 90_000;
/** A section run walks and screenshots every section on a dev server. */
const SECTION_RUN_TIMEOUT_MS = 240_000;
/**
 * How long a section screenshot may take before the run goes on without it.
 * Headless Chromium can stall painting /design at phone width (over 20,000px
 * tall, with fixed page backgrounds), so a screenshot is evidence for people,
 * never the check itself: the section assertions are.
 */
const SCREENSHOT_TIMEOUT_MS = 10_000;

/** Sub-pixel rounding allowed before a box counts as past the viewport edge. */
const EDGE_TOLERANCE_PX = 0.5;

/**
 * Console errors that come from site chrome in local dev, not from /design.
 * Anything not listed here fails the check.
 */
const KNOWN_CONSOLE_ERRORS: {
  matches: (message: ConsoleMessage) => boolean;
  reason: string;
}[] = [
  {
    matches: (message) =>
      message.text().startsWith('Error fetching GitHub stars') ||
      message.location().url.includes('/api/githubstar'),
    reason:
      'the nav star count: /api/githubstar returns 500 without GitHub access in local dev',
  },
];

/**
 * The toggle and index contract: .dark on <html>,
 * a "Color theme" group with the active mode pressed, the choice stored under
 * tina-design-mode, and the visible "Style guide sections" nav as the index.
 * Below lg that label is on the phone menu instead, shown while it is open.
 */
const MODE_ROOT_SELECTOR = 'html';
const TOGGLE_NAME = 'Color theme';
const STORAGE_KEY = 'tina-design-mode';
const INDEX_LABEL = 'Style guide sections';
/** The guide's categories, in order, as the index and the map label them. */
const CATEGORY_LABELS = ['Foundations', 'Components'];
const MAP_LABEL = 'Map of the guide';
/** The phone navigation's trigger. */
const MENU_TRIGGER_NAME = /^on this page$/i;
/** The trigger's height, and the smallest tap target on a phone. */
const MENU_TRIGGER_HEIGHT_PX = 44;
const TAP_TARGET_PX = MENU_TRIGGER_HEIGHT_PX;
const DARK_CLASS = /\bdark\b/;

const modeRoot = (page: Page): Locator =>
  page.locator(MODE_ROOT_SELECTOR).first();
const toggleLocator = (page: Page): Locator =>
  page.getByRole('group', { name: TOGGLE_NAME });
const modeButton = (page: Page, mode: Mode) =>
  toggleLocator(page).getByRole('button', {
    name: mode === 'light' ? 'Light' : 'Dark',
    exact: true,
  });
/** Only the visible nav: the index from lg up, the open phone menu below. */
const indexLocator = (page: Page): Locator =>
  page.getByRole('navigation', { name: INDEX_LABEL });
const isDark = (page: Page) =>
  modeRoot(page).evaluate((root) => root.classList.contains('dark'));

const swatchColor = (page: Page, token: string) =>
  page
    .locator('#text-colors p')
    .filter({ hasText: token })
    .locator('span')
    .evaluate((element) => getComputedStyle(element).backgroundColor);

/**
 * Picks a mode with the toggle, at any width. Retries the click until it
 * takes, since a click before hydration does nothing.
 */
const chooseMode = async (page: Page, mode: Mode) => {
  await expect(async () => {
    if ((await isDark(page)) !== (mode === 'dark')) {
      await modeButton(page, mode).click();
    }
    expect(await isDark(page)).toBe(mode === 'dark');
    await expect(modeButton(page, mode)).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  }).toPass();
};

const collectConsoleErrors = (page: Page): string[] => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() !== 'error') {
      return;
    }
    if (KNOWN_CONSOLE_ERRORS.some((known) => known.matches(message))) {
      return;
    }
    errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
};

const openDesign = async (page: Page) => {
  const response = await page.goto(ROUTE, {
    waitUntil: 'load',
    timeout: NAVIGATION_TIMEOUT_MS,
  });
  expect(response?.status(), `${ROUTE} status`).toBe(200);
  await page.locator('main section[id]').first().waitFor();
};

/** Resolves once React has hydrated the control, so keys and taps take. */
const waitForHydration = (control: Locator) =>
  expect
    .poll(() =>
      control.evaluate((element) =>
        Object.keys(element).some((key) => key.startsWith('__reactProps')),
      ),
    )
    .toBe(true);

/** What's wrong with one section, or nothing. Runs in the page. */
type SectionReport = {
  id: string;
  empty: boolean;
  emptyGroups: string[];
  overflowing: string[];
};

const inspectSections = (page: Page, tolerance: number) =>
  page.evaluate((edgeTolerance): SectionReport[] => {
    const viewportWidth = document.documentElement.clientWidth;
    const hasBox = (element: Element) => {
      const box = element.getBoundingClientRect();
      return box.width > 0 && box.height > 0;
    };
    const describe = (element: Element) => {
      const label =
        element.id ||
        element.getAttribute('aria-label') ||
        element.textContent?.trim().slice(0, 40) ||
        '';
      return `${element.tagName.toLowerCase()} "${label}"`;
    };
    // Content inside a scroll or clip container may run past the edge on purpose.
    const isClippedWithin = (element: Element, section: Element) => {
      for (
        let parent = element.parentElement;
        parent && parent !== section;
        parent = parent.parentElement
      ) {
        if (getComputedStyle(parent).overflowX !== 'visible') {
          return true;
        }
      }
      return false;
    };

    return Array.from(document.querySelectorAll('main section[id]')).map(
      (section) => {
        // A Section is its heading block, then its groups.
        const [, ...groups] = Array.from(section.children);
        const emptyGroups = groups
          .filter((group) => {
            const [, ...body] = Array.from(group.children);
            return group.children.length > 1 && !body.some(hasBox);
          })
          .map((group) => group.id || describe(group));
        const overflowing = Array.from(section.querySelectorAll('*'))
          .filter(
            (element) =>
              hasBox(element) &&
              element.getBoundingClientRect().right >
                viewportWidth + edgeTolerance &&
              !isClippedWithin(element, section),
          )
          .map(describe);
        return {
          id: section.id,
          empty: !groups.some(hasBox),
          emptyGroups,
          overflowing,
        };
      },
    );
  }, tolerance);

for (const mode of MODES) {
  for (const [widthName, width] of Object.entries(WIDTHS)) {
    test(`every section renders in ${mode} at ${widthName} (${width}px)`, async ({
      page,
    }, testInfo) => {
      test.setTimeout(SECTION_RUN_TIMEOUT_MS);
      await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
      const consoleErrors = collectConsoleErrors(page);
      await openDesign(page);
      await chooseMode(page, mode);

      const reports = await inspectSections(page, EDGE_TOLERANCE_PX);
      expect(reports.length, 'sections on /design').toBeGreaterThan(0);
      const scroll = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(
        scroll.scrollWidth,
        `no sideways scroll at ${width}px in ${mode}`,
      ).toBeLessThanOrEqual(scroll.clientWidth);
      let screenshots = true;

      for (const report of reports) {
        await test.step(`#${report.id}`, async () => {
          // The screen at the section's top. After one stalled screenshot the
          // run skips the rest and notes it (SCREENSHOT_TIMEOUT_MS).
          await page
            .locator(`section#${report.id}`)
            .evaluate((section) =>
              section.scrollIntoView({ block: 'start', behavior: 'instant' }),
            );
          if (screenshots) {
            await page
              .screenshot({
                path: testInfo.outputPath(`${report.id}-${mode}-${width}.png`),
                timeout: SCREENSHOT_TIMEOUT_MS,
              })
              .catch(() => {
                screenshots = false;
                testInfo.annotations.push({
                  type: 'screenshots skipped',
                  description: `from #${report.id} at ${width}px in ${mode}: headless Chromium stalled painting the page`,
                });
              });
          }

          expect
            .soft(report.empty, `#${report.id} has no content in ${mode}`)
            .toBe(false);
          expect
            .soft(
              report.emptyGroups,
              `#${report.id} has empty groups in ${mode}`,
            )
            .toEqual([]);
          expect
            .soft(
              report.overflowing,
              `#${report.id} overflows ${width}px in ${mode}`,
            )
            .toEqual([]);
        });
      }

      expect(consoleErrors, `console errors on /design in ${mode}`).toEqual([]);
    });
  }
}

test('guide headings link to their existing section or group', async ({
  page,
}) => {
  await openDesign(page);
  const headings = page.locator('main section[id] :is(h2, h3)');
  const missing = await headings.evaluateAll((items) =>
    items
      .filter((heading) => {
        const target = heading.closest('[id]');
        return !target || heading.querySelector('a')?.hash !== `#${target.id}`;
      })
      .map((heading) => heading.textContent),
  );
  expect(missing).toEqual([]);

  const link = page.locator('#text-links h3 a');
  await expect(link).toHaveAccessibleName('Standalone links');
  await link.hover();
  await expect(link.locator('svg')).toHaveCSS('opacity', '1');
  await page.mouse.move(0, 0);
  await expect(link.locator('svg')).toHaveCSS('opacity', '0');
  await page.locator('#text-links a.arrow-link').first().focus();
  await page.keyboard.press('Shift+Tab');
  await expect(link).toBeFocused();
  await expect(link.locator('svg')).toHaveCSS('opacity', '1');
  await link.press('Enter');
  await expect(page).toHaveURL(/#text-links$/);
  await expect(
    indexLocator(page).locator('[aria-current="location"]'),
  ).toHaveText('Links');
});

test('surface names fit their column when the table and sidebar appear', async ({
  page,
}) => {
  await openDesign(page);
  await page.evaluate(() => document.fonts.ready);
  const names = page.locator('#surfaces').getByText(/^SURFACE\./);
  await expect(names.filter({ hasText: 'SURFACE.pagePlain' })).toBeVisible();
  for (const width of [TABLE_MIN_WIDTH, INDEX_MIN_WIDTH, WIDTHS.desktop]) {
    await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
    const overflowing = await names.evaluateAll((labels) =>
      labels
        .filter((label) => label.scrollWidth > label.clientWidth)
        .map((label) => label.textContent),
    );
    expect(overflowing, `surface names at ${width}px`).toEqual([]);
  }
});

// Section and group ids stay unique even when their titles change.
test('no DOM id repeats on /design', async ({ page }) => {
  await openDesign(page);
  const repeated = await page.evaluate(() => {
    const counts = new Map<string, number>();
    for (const element of Array.from(document.querySelectorAll('[id]'))) {
      counts.set(element.id, (counts.get(element.id) ?? 0) + 1);
    }
    return Array.from(counts)
      .filter(([, count]) => count > 1)
      .map(([id]) => id);
  });
  expect(repeated, 'ids that appear more than once').toEqual([]);
});

/** Each test is numbered by its item in the toggle and index contract. */
test.describe('toggle', () => {
  const desktop = { width: WIDTHS.desktop, height: VIEWPORT_HEIGHT };
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(desktop);
  });

  test('1. first frame follows the system setting, with no flash, at every width', async ({
    browser,
  }) => {
    const runs = [
      ...MODES.map((colorScheme) => ({ colorScheme, width: WIDTHS.desktop })),
      { colorScheme: 'dark' as const, width: WIDTHS.phone },
    ];
    for (const { colorScheme, width } of runs) {
      const context = await browser.newContext({
        colorScheme,
        viewport: { width, height: VIEWPORT_HEIGHT },
      });
      // Records the mode root's class on the first animation frame.
      await context.addInitScript((selector) => {
        requestAnimationFrame(() => {
          const root = document.querySelector(selector);
          (window as unknown as { firstFrameDark: boolean }).firstFrameDark =
            !!root?.classList.contains('dark');
        });
      }, MODE_ROOT_SELECTOR);
      const page = await context.newPage();
      await openDesign(page);
      const firstFrameDark = await page.evaluate(
        () => (window as unknown as { firstFrameDark: boolean }).firstFrameDark,
      );
      expect(
        firstFrameDark,
        `first frame under system ${colorScheme} at ${width}px`,
      ).toBe(colorScheme === 'dark');
      await context.close();
    }
  });

  test('2. a choice persists across reload and beats the system', async ({
    browser,
  }) => {
    const darkSystem = await browser.newContext({
      colorScheme: 'dark',
      viewport: desktop,
    });
    const page = await darkSystem.newPage();
    await openDesign(page);
    await chooseMode(page, 'light');
    await page.reload();
    await expect(modeRoot(page)).not.toHaveClass(DARK_CLASS);
    expect(
      await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY),
    ).toBe('light');
    await darkSystem.close();

    const lightSystem = await browser.newContext({
      colorScheme: 'light',
      viewport: desktop,
    });
    await lightSystem.addInitScript((key) => {
      localStorage.setItem(key, 'dark');
    }, STORAGE_KEY);
    const stored = await lightSystem.newPage();
    await openDesign(stored);
    await expect(modeRoot(stored)).toHaveClass(DARK_CLASS);
    await lightSystem.close();
  });

  test('3. the system setting is followed live only without a stored choice', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await openDesign(page);
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(modeRoot(page)).toHaveClass(DARK_CLASS);
    await expect(modeButton(page, 'dark')).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await chooseMode(page, 'light');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(modeRoot(page)).not.toHaveClass(DARK_CLASS);
  });

  for (const width of [INDEX_MIN_WIDTH, ...Object.values(WIDTHS)]) {
    test(`4. the toggle is named, keyboard-operable, outlined and visible at ${width}px`, async ({
      page,
    }) => {
      const MAX_TABS = 40;
      await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
      await page.emulateMedia({ colorScheme: 'light' });
      await openDesign(page);
      const toggle = toggleLocator(page);
      await expect(toggle).toHaveAccessibleName(TOGGLE_NAME);
      await expect(toggle, `toggle at ${width}px`).toBeInViewport({ ratio: 1 });
      // Key presses before hydration do nothing, so wait for React's handlers.
      const light = modeButton(page, 'light');
      const dark = modeButton(page, 'dark');
      await waitForHydration(light);
      await expect(light).toHaveText('Light');
      await expect(dark).toHaveText('Dark');

      for (let tab = 0; tab < MAX_TABS; tab++) {
        await page.keyboard.press('Tab');
        if (
          await light.evaluate((element) => element === document.activeElement)
        ) {
          break;
        }
      }
      await expect(light).toBeFocused();
      await expect(light).not.toHaveCSS('outline-style', 'none');
      await page.keyboard.press('Tab');
      await expect(dark).toBeFocused();
      await expect(dark).not.toHaveCSS('outline-style', 'none');
      await page.keyboard.press('Space');
      await expect(modeRoot(page)).toHaveClass(DARK_CLASS);
      await expect(dark).toHaveAttribute('aria-pressed', 'true');
      await expect(light).toHaveAttribute('aria-pressed', 'false');
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Enter');
      await expect(modeRoot(page)).not.toHaveClass(DARK_CLASS);
      await expect(light).toHaveAttribute('aria-pressed', 'true');
      await expect(dark).toHaveAttribute('aria-pressed', 'false');
    });
  }

  test('5. no console error, hydration included, in either mode', async ({
    browser,
  }) => {
    for (const colorScheme of MODES) {
      const context = await browser.newContext({
        colorScheme,
        viewport: desktop,
      });
      const page = await context.newPage();
      const consoleErrors = collectConsoleErrors(page);
      await openDesign(page);
      await chooseMode(page, colorScheme === 'dark' ? 'light' : 'dark');
      expect(
        consoleErrors,
        `console errors under system ${colorScheme}`,
      ).toEqual([]);
      await context.close();
    }
  });

  test('6. leaving /design leaves nothing dark', async ({ page }) => {
    await openDesign(page);
    await chooseMode(page, 'dark');
    await page.locator('a[href="/"]').filter({ visible: true }).first().click();
    await page.waitForURL('/');
    expect(await page.locator('.dark').count(), '.dark after leaving').toBe(0);
  });
});

test.describe('index', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({
      width: WIDTHS.desktop,
      height: VIEWPORT_HEIGHT,
    });
  });

  const sectionIds = (page: Page) =>
    page
      .locator('main section[id]')
      .evaluateAll((sections) => sections.map((section) => section.id));
  const currentLinks = (page: Page) =>
    indexLocator(page).locator('a[aria-current="location"]');

  for (const mode of MODES) {
    test(`section links use the documented orange in ${mode} and keep the current marker`, async ({
      page,
    }) => {
      await openDesign(page);
      await chooseMode(page, mode);
      const orange = await swatchColor(page, '--section-nav-hover');
      const expectHover = async (link: Locator) => {
        await link.hover();
        await expect(link).toHaveCSS('color', orange);
        await expect(link).toHaveCSS('font-weight', '700');
      };

      const index = indexLocator(page);
      const marker = currentLinks(page);
      await expect(marker).toHaveAttribute('href', '#typography');
      const bar = await marker.evaluate(
        (element) => getComputedStyle(element).borderLeft,
      );
      const color = index.getByRole('link', { name: 'Colors', exact: true });
      await expect(color).toHaveCSS('font-weight', '500');
      await expectHover(color);
      await expect(marker).toHaveAttribute('href', '#typography');
      await expect(marker).toHaveCSS('border-left', bar);
      await expectHover(page.locator('#section-navigation a[href="#color"]'));

      const menuLink = page.locator('#menus').getByRole('link', {
        name: 'Docs for TinaCMS',
      });
      await menuLink.hover();
      await expect(menuLink).toHaveCSS('font-weight', '500');
      await expect(menuLink).not.toHaveCSS('color', orange);

      await page.setViewportSize({
        width: WIDTHS.phone,
        height: VIEWPORT_HEIGHT,
      });
      await page.getByRole('button', { name: MENU_TRIGGER_NAME }).click();
      await expectHover(color);
    });
  }

  test('7. the index lists the category labels and every section once, in page order', async ({
    page,
  }) => {
    await openDesign(page);
    const result = await page.evaluate((label) => {
      // The header row shares the label; read the one that shows.
      const index = Array.from(
        document.querySelectorAll(`nav[aria-label="${label}"]`),
      ).find((nav) => nav.getClientRects().length > 0);
      const hrefs = Array.from(
        index?.querySelectorAll('a[href^="#"]') ?? [],
      ).map((link) => link.getAttribute('href')?.slice(1) ?? '');
      const sections = Array.from(
        document.querySelectorAll('main section[id]'),
      ).map((element) => element.id);
      const labels = Array.from(index?.querySelectorAll('p') ?? []).map(
        (element) => element.textContent?.trim() ?? '',
      );
      return { hrefs, sections, labels };
    }, INDEX_LABEL);
    expect(result.hrefs, 'one index link per section, in page order').toEqual(
      result.sections,
    );
    expect(result.labels, 'category labels').toEqual(CATEGORY_LABELS);
    const index = indexLocator(page);
    for (const heading of await index.locator('p').all()) {
      await expect(heading).toHaveCSS('font-size', '16px');
      await expect(heading).toHaveCSS('font-weight', '600');
    }
    await expect(index.locator(':scope > ul')).toHaveCSS('row-gap', '32px');
    await expect(index.locator('..')).toHaveCSS('row-gap', '32px');
  });

  test('7a. the page labels each category above the section it opens', async ({
    page,
  }) => {
    await openDesign(page);
    const labels = await page
      .locator('main section[id] > :first-child > p:first-child')
      .evaluateAll((elements) =>
        elements
          .filter((element) => element.nextElementSibling?.tagName === 'H2')
          .map((element) => element.textContent?.trim() ?? ''),
      );
    expect(labels, 'category labels above section headings').toEqual(
      CATEGORY_LABELS,
    );
  });

  test('8. scrolling marks one section current', async ({ page }) => {
    await openDesign(page);
    const index = indexLocator(page);
    const ids = await sectionIds(page);
    for (const id of ids) {
      await page.locator(`section#${id}`).scrollIntoViewIfNeeded();
      await expect(index.locator(`a[href="#${id}"]`)).toHaveAttribute(
        'aria-current',
        'location',
      );
      await expect(
        currentLinks(page),
        `one current section at #${id}`,
      ).toHaveCount(1);
    }

    // Brought to the top as a jump brings it (the site's scroll padding and
    // the group's scroll margin leave it above the middle), not centred:
    // that padding pushes a centred group below the activation line.
    const group = page.locator('main section[id] > div[id]').last();
    const sectionId = await group.evaluate(
      (element) => element.closest('section')?.id,
    );
    await group.evaluate((element) =>
      element.scrollIntoView({ block: 'start', behavior: 'instant' }),
    );
    await expect(index.locator(`a[href="#${sectionId}"]`)).toHaveAttribute(
      'aria-current',
      'location',
    );
    await expect(currentLinks(page), 'one current section').toHaveCount(1);
  });

  test('9. a deep link to a part marks its section current', async ({
    page,
  }) => {
    await page.goto(`${ROUTE}#tabs`, { timeout: NAVIGATION_TIMEOUT_MS });
    await expect(currentLinks(page)).toHaveText(['Navigation']);
  });

  test('9a. the old Links and navigation anchor lands on Links', async ({
    page,
  }) => {
    await page.goto(`${ROUTE}#links-and-navigation`, {
      timeout: NAVIGATION_TIMEOUT_MS,
    });
    await expect(page.locator('section#links')).toBeInViewport();
    await expect(currentLinks(page)).toHaveText(['Links']);
  });

  test('10. the index stays in view at desktop width', async ({ page }) => {
    const SCREENS_TO_SCROLL = 3;
    await openDesign(page);
    await page.evaluate(
      (screens) => window.scrollBy(0, window.innerHeight * screens),
      SCREENS_TO_SCROLL,
    );
    await expect(indexLocator(page)).toBeInViewport();
  });

  for (const mode of MODES) {
    test(`11. at phone width in ${mode}, On this page opens the section menu, each item lands on its section, and Escape and an outside tap close it`, async ({
      browser,
    }) => {
      const context = await browser.newContext({
        colorScheme: mode,
        hasTouch: true,
        viewport: { width: WIDTHS.phone, height: VIEWPORT_HEIGHT },
      });
      const page = await context.newPage();
      const consoleErrors = collectConsoleErrors(page);
      await openDesign(page);
      expect(await isDark(page), `${mode} from the system`).toBe(
        mode === 'dark',
      );
      await expect(page.locator('aside'), 'no index column').toBeHidden();
      await expect(toggleLocator(page), 'the toggle').toBeVisible();

      const trigger = page.getByRole('button', { name: MENU_TRIGGER_NAME });
      const menu = indexLocator(page);
      await expect(trigger).toBeVisible();
      await waitForHydration(trigger);
      const triggerBox = await trigger.boundingBox();
      expect(triggerBox?.height, 'trigger height').toBeCloseTo(
        MENU_TRIGGER_HEIGHT_PX,
        0,
      );
      const toggleBox = await toggleLocator(page).boundingBox();
      expect(
        Math.abs(
          (toggleBox?.y ?? 0) +
            (toggleBox?.height ?? 0) / 2 -
            ((triggerBox?.y ?? 0) + (triggerBox?.height ?? 0) / 2),
        ),
        'the toggle sits beside the trigger',
      ).toBeLessThanOrEqual(EDGE_TOLERANCE_PX);
      await expect(menu, 'closed at first').toBeHidden();
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');

      // Opens anchored under the trigger, the sections under their labels.
      await trigger.tap();
      await expect(menu).toBeVisible();
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      const menuBox = await menu.boundingBox();
      expect(menuBox?.y, 'menu under the trigger').toBeGreaterThanOrEqual(
        (triggerBox?.y ?? 0) + (triggerBox?.height ?? 0),
      );
      expect(menuBox?.x, 'menu aligned to the trigger').toBeCloseTo(
        triggerBox?.x ?? 0,
        0,
      );
      expect(
        (menuBox?.x ?? 0) + (menuBox?.width ?? 0),
        'menu inside the viewport',
      ).toBeLessThanOrEqual(WIDTHS.phone + EDGE_TOLERANCE_PX);
      await expect(menu.locator('p')).toHaveText(CATEGORY_LABELS);
      const ids = await sectionIds(page);
      const items = menu.getByRole('link');
      await expect(items, 'one item per section').toHaveCount(ids.length);
      expect(
        await items.evaluateAll((links) =>
          links.map((link) => link.getAttribute('href')?.slice(1) ?? ''),
        ),
        'items in page order',
      ).toEqual(ids);

      // Escape closes it and hands focus back to the trigger.
      await page.keyboard.press('Escape');
      await expect(menu, 'closed by Escape').toBeHidden();
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');

      // A tap outside closes it.
      await trigger.tap();
      await expect(menu).toBeVisible();
      await page.locator('main h1').tap();
      await expect(menu, 'closed by an outside tap').toBeHidden();

      // Each item closes the menu and lands on its section.
      for (const id of ids) {
        await trigger.tap();
        await expect(menu).toBeVisible();
        await menu.locator(`a[href="#${id}"]`).tap();
        await expect(menu, `closed after #${id}`).toBeHidden();
        await expect(page).toHaveURL(new RegExp(`#${id}$`));
        const section = page.locator(`section#${id}`);
        await expect(section).toBeInViewport();
        await expect
          .poll(
            () =>
              section.evaluate(
                (element) => element.getBoundingClientRect().top,
              ),
            `#${id} at the top`,
          )
          .toBeLessThan(VIEWPORT_HEIGHT / 2);
      }

      expect(consoleErrors, `console errors at phone in ${mode}`).toEqual([]);
      await context.close();
    });
  }
});

test.describe('map', () => {
  for (const mode of MODES) {
    test(`card titles and part links share default and hover colours in ${mode}`, async ({
      page,
    }) => {
      await openDesign(page);
      await chooseMode(page, mode);
      const map = page.getByRole('navigation', { name: MAP_LABEL });
      const strong = await swatchColor(page, '--text-strong');
      const orange = await swatchColor(page, '--section-nav-hover');

      const rows = map.getByRole('list');
      await expect(rows).toHaveCount(CATEGORY_LABELS.length);
      for (const row of await rows.all()) {
        const title = row.locator('li > a').first();
        const part = row.locator('li p a').first();
        await expect(title).toHaveCSS('color', strong);
        await expect(part).toHaveCSS('color', strong);
        await title.hover();
        await expect(title).toHaveCSS('color', orange);
        await expect(part).toHaveCSS('color', strong);
        await part.hover();
        await expect(part).toHaveCSS('color', orange);
        await expect(title).toHaveCSS('color', strong);
      }
    });
  }

  test('12. the map shows each category in its own row, every section with a preview, its name and its parts', async ({
    page,
  }) => {
    await page.setViewportSize({
      width: WIDTHS.desktop,
      height: VIEWPORT_HEIGHT,
    });
    await openDesign(page);
    const map = page.getByRole('navigation', { name: MAP_LABEL });
    await expect(map).toBeVisible();
    const result = await map.evaluate((nav) => {
      const rows = Array.from(nav.querySelectorAll(':scope > div')).map(
        (row) => ({
          label: row.querySelector('p')?.textContent?.trim() ?? '',
          tops: Array.from(row.querySelectorAll(':scope > ul > li')).map(
            (item) => Math.round(item.getBoundingClientRect().top),
          ),
          sections: Array.from(
            row.querySelectorAll(':scope > ul > li > a'),
          ).map((link) => link.getAttribute('href')?.slice(1) ?? ''),
          emptyPreviews: Array.from(
            row.querySelectorAll(':scope > ul > li > div:first-child'),
          ).filter((preview) => !preview.firstElementChild).length,
        }),
      );
      const parts = Array.from(nav.querySelectorAll('li p a')).map(
        (link) => link.getAttribute('href')?.slice(1) ?? '',
      );
      const groups = Array.from(
        document.querySelectorAll('main section[id] > div[id]'),
      ).map((group) => group.id);
      const sections = Array.from(
        document.querySelectorAll('main section[id]'),
      ).map((section) => section.id);
      return { rows, parts, groups, sections };
    });
    expect(
      result.rows.map((row) => row.label),
      'one row per category',
    ).toEqual(CATEGORY_LABELS);
    expect(
      result.rows.flatMap((row) => row.sections),
      'every section once, in page order',
    ).toEqual(result.sections);
    for (const row of result.rows) {
      expect(new Set(row.tops).size, `${row.label} sits in one row`).toBe(1);
      expect(row.emptyPreviews, `${row.label} previews`).toBe(0);
    }
    expect(result.parts, 'every part once, in page order').toEqual(
      result.groups,
    );
  });

  test('12a. below lg the map stacks in one column with its previews, rules sit in one column and the colour strip shows its colours only', async ({
    page,
  }) => {
    const layout = () =>
      page.evaluate((mapLabel) => {
        const nav = document.querySelector(`nav[aria-label="${mapLabel}"]`);
        const cards = Array.from(
          nav?.querySelectorAll(':scope > div > ul > li') ?? [],
        ).map((card) => {
          const box = card.getBoundingClientRect();
          const preview = card.querySelector(':scope > div:first-child');
          return {
            left: Math.round(box.left),
            top: Math.round(box.top),
            preview: (preview?.getBoundingClientRect().height ?? 0) > 0,
          };
        });
        const ruleColumns = Array.from(
          document.querySelectorAll('[id$=-rules] > ol'),
        ).map(
          (list) =>
            new Set(
              Array.from(list.children).map((rule) =>
                Math.round(rule.getBoundingClientRect().left),
              ),
            ).size,
        );
        const strip = document.querySelector('#text-colors > div:has(+ table)');
        const shown = Array.from(strip?.querySelectorAll('span') ?? []).filter(
          (span) => span.getClientRects().length > 0,
        );
        return {
          cards,
          ruleColumns,
          swatches: shown.filter((span) => !span.textContent?.trim()).length,
          names: shown.filter((span) => span.textContent?.trim()).length,
        };
      }, MAP_LABEL);

    await page.setViewportSize({
      width: WIDTHS.phone,
      height: VIEWPORT_HEIGHT,
    });
    await openDesign(page);
    await expect(
      page.getByRole('navigation', { name: MAP_LABEL }),
    ).toBeVisible();
    const phone = await layout();
    expect(phone.cards.length, 'map cards').toBeGreaterThan(0);
    expect(
      new Set(phone.cards.map((card) => card.left)).size,
      'map in one column',
    ).toBe(1);
    expect(
      phone.cards.every(
        (card, index) => index === 0 || card.top > phone.cards[index - 1].top,
      ),
      'map cards stacked',
    ).toBe(true);
    expect(
      phone.cards.every((card) => card.preview),
      'every card keeps its preview',
    ).toBe(true);
    expect(phone.ruleColumns.length, 'rule lists').toBeGreaterThan(0);
    expect(
      phone.ruleColumns.every((columns) => columns === 1),
      'rules in one column',
    ).toBe(true);
    expect(phone.swatches, 'colour chips').toBeGreaterThan(0);
    expect(phone.names, 'no colour names under the chips').toBe(0);

    // From lg the same parts keep the desktop layout.
    await page.setViewportSize({
      width: WIDTHS.desktop,
      height: VIEWPORT_HEIGHT,
    });
    const desktop = await layout();
    expect(
      desktop.ruleColumns.every((columns) => columns === 2),
      'rules in two columns',
    ).toBe(true);
    expect(desktop.names, 'a name under each colour').toBe(desktop.swatches);
  });

  test('12b. at phone width every control is a 44px tap target: the trigger, the toggle, the menu items, the map cards and their part links', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      hasTouch: true,
      viewport: { width: WIDTHS.phone, height: VIEWPORT_HEIGHT },
    });
    const page = await context.newPage();
    await openDesign(page);
    const sizeOf = async (control: Locator) => {
      const box = await control.boundingBox();
      return { width: box?.width ?? 0, height: box?.height ?? 0 };
    };
    const trigger = page.getByRole('button', { name: MENU_TRIGGER_NAME });
    for (const [name, control] of [
      ['trigger', trigger],
      ['light', modeButton(page, 'light')],
      ['dark', modeButton(page, 'dark')],
    ] as const) {
      const size = await sizeOf(control);
      expect(size.width, `${name} width`).toBeGreaterThanOrEqual(TAP_TARGET_PX);
      expect(size.height, `${name} height`).toBeGreaterThanOrEqual(
        TAP_TARGET_PX,
      );
    }

    await waitForHydration(trigger);
    await trigger.tap();
    const items = indexLocator(page).getByRole('link');
    await expect(items.first()).toBeVisible();
    for (const height of await items.evaluateAll((links) =>
      links.map((link) => link.getBoundingClientRect().height),
    )) {
      expect(height, 'menu item height').toBeGreaterThanOrEqual(TAP_TARGET_PX);
    }
    await page.keyboard.press('Escape');

    const map = await page
      .getByRole('navigation', { name: MAP_LABEL })
      .evaluate((nav) => {
        const cards = Array.from(nav.querySelectorAll('li')).filter((card) =>
          card.querySelector(':scope > a'),
        );
        return {
          // A tap in the card's top padding, clear of the preview, the parts
          // and the site's cookie banner along the bottom, lands on the card's
          // own link.
          cards: cards.map((card) => {
            card.scrollIntoView({ block: 'center', behavior: 'instant' });
            const box = card.getBoundingClientRect();
            const inset = parseFloat(getComputedStyle(card).paddingTop) / 2;
            const hit = document.elementFromPoint(
              box.left + box.width / 2,
              box.top + inset,
            );
            return {
              href: card.querySelector(':scope > a')?.getAttribute('href'),
              hit: hit?.closest('a')?.getAttribute('href') ?? null,
              width: box.width,
              height: box.height,
            };
          }),
          parts: Array.from(nav.querySelectorAll('li p a')).map((link) => {
            const box = link.getBoundingClientRect();
            return {
              name: link.textContent?.trim(),
              width: box.width,
              height: box.height,
            };
          }),
        };
      });
    for (const card of map.cards) {
      expect(card.hit, `a tap on the ${card.href} card`).toBe(card.href);
      expect(
        Math.min(card.width, card.height),
        `${card.href} card`,
      ).toBeGreaterThanOrEqual(TAP_TARGET_PX);
    }
    expect(map.parts.length, 'part links').toBeGreaterThan(0);
    for (const part of map.parts) {
      expect(part.width, `${part.name} width`).toBeGreaterThanOrEqual(
        TAP_TARGET_PX,
      );
      expect(part.height, `${part.name} height`).toBeGreaterThanOrEqual(
        TAP_TARGET_PX,
      );
    }
    await context.close();
  });
});
