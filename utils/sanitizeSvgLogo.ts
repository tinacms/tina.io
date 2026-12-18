import createDOMPurify, { type WindowLike } from 'dompurify';
import { stripSvgPreamble } from './logoUpload';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const XLINK_NAMESPACE = 'http://www.w3.org/1999/xlink';

// Elements that run code or embed another document. DOMPurify drops them
// anyway; we look for them so the upload is refused rather than quietly
// changed, since a logo has no reason to carry them.
const ACTIVE_ELEMENTS = new Set([
  'script',
  'foreignobject',
  'iframe',
  'embed',
  'object',
  'handler',
  'listener',
]);

const URL_ATTRIBUTES = new Set(['href', 'xlink:href', 'src']);

// An animation can rewrite a link to javascript: after the file is checked.
const ANIMATION_ELEMENTS = new Set([
  'animate',
  'animatecolor',
  'animatemotion',
  'animatetransform',
  'set',
]);

const animatesLink = (node: Node): boolean => {
  const element = node as Element;
  const target =
    element.getAttribute?.('attributeName') ??
    element.getAttribute?.('attributename');
  return /href/i.test(target ?? '');
};

// A logo may point at its own parts (#gradient) or embed a raster image.
// Anything else (http, relative paths, javascript:, data:image/svg+xml)
// reaches outside the file.
const SAFE_REFERENCE = /^(?:#|data:image\/(?:png|jpe?g|gif|webp);base64,)/i;

const CSS_URL = /url\(\s*['"]?[^'")]*/gi;
const CSS_URL_OPENING = /^url\(\s*['"]?/i;

const hasExternalCssReference = (css: string): boolean => {
  if (/@import/i.test(css)) {
    return true;
  }
  const references: string[] = css.match(CSS_URL) ?? [];
  return references.some(
    (match) => !SAFE_REFERENCE.test(match.replace(CSS_URL_OPENING, '').trim()),
  );
};

export type SvgLogoResult =
  | { ok: true; svg: string }
  | { ok: false; reason: 'unsafe-svg' | 'unreadable-svg' };

/**
 * Cleans an uploaded SVG logo with DOMPurify and refuses it outright if it
 * carried scripts, event handlers, embedded documents or references to
 * anything outside the file. `window` is a DOM to parse in: jsdom on the
 * server.
 */
export const sanitizeSvgLogo = (
  source: string,
  window: WindowLike,
): SvgLogoResult => {
  const purify = createDOMPurify(window);
  let hasActiveContent = false;

  purify.addHook('uponSanitizeElement', (node, data) => {
    const tagName = data.tagName?.toLowerCase();
    if (ACTIVE_ELEMENTS.has(tagName)) {
      hasActiveContent = true;
    }
    if (ANIMATION_ELEMENTS.has(tagName) && animatesLink(node)) {
      hasActiveContent = true;
    }
    if (tagName === 'style' && hasExternalCssReference(node.textContent)) {
      hasActiveContent = true;
    }
  });

  purify.addHook('uponSanitizeAttribute', (_node, data) => {
    const name = data.attrName.toLowerCase();
    const value = data.attrValue.trim();
    if (name.startsWith('on')) {
      hasActiveContent = true;
    }
    if (URL_ATTRIBUTES.has(name) && !SAFE_REFERENCE.test(value)) {
      hasActiveContent = true;
    }
    // Presentation attributes (fill, filter, mask…) and style take url().
    if (hasExternalCssReference(value)) {
      hasActiveContent = true;
    }
  });

  const fragment = purify.sanitize(stripSvgPreamble(source), {
    USE_PROFILES: { svg: true, svgFilters: true },
    // DOMPurify drops <use> by default because it can pull in other files.
    // Exported logos use it a lot, and the hook above only lets it point
    // inside the file.
    ADD_TAGS: ['use'],
    RETURN_DOM_FRAGMENT: true,
  });

  if (hasActiveContent) {
    return { ok: false, reason: 'unsafe-svg' };
  }

  const root = fragment.firstElementChild;
  if (
    fragment.childElementCount !== 1 ||
    root?.tagName.toLowerCase() !== 'svg'
  ) {
    return { ok: false, reason: 'unreadable-svg' };
  }

  // The file is saved on its own, where an <svg> without its namespace
  // doesn't render. Editors that declare it through DTD entities leave a
  // broken value here too.
  root.setAttribute('xmlns', SVG_NAMESPACE);
  if (root.outerHTML.includes('xlink:')) {
    root.setAttribute('xmlns:xlink', XLINK_NAMESPACE);
  }

  return { ok: true, svg: root.outerHTML };
};
