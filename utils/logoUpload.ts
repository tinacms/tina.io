// Shared by the partner form (fast feedback) and /api/contact (the real
// check), so both sides accept and reject the same files with the same words.

// Vercel caps a function's request body at 4.5 MB; 2 MB leaves room for the
// rest of the form.
export const MAX_LOGO_BYTES = 2 * 1024 * 1024;

export type LogoType = 'svg' | 'png' | 'webp';

export const LOGO_MIME_TYPES: Record<LogoType, string> = {
  svg: 'image/svg+xml',
  png: 'image/png',
  webp: 'image/webp',
};

export const LOGO_ACCEPT = '.svg,.png,.webp,image/svg+xml,image/png,image/webp';

export type LogoErrorReason =
  | 'too-large'
  | 'unsupported-type'
  | 'unsafe-svg'
  | 'unreadable-svg';

export const LOGO_ERROR_MESSAGES: Record<LogoErrorReason, string> = {
  'too-large': 'That file is over 2 MB. Please upload a smaller logo.',
  'unsupported-type': 'Please upload an SVG, PNG or WebP file.',
  'unsafe-svg':
    "This SVG contains scripts or links to outside content, so we can't accept it. Please export a plain SVG or send a PNG.",
  'unreadable-svg':
    "We couldn't read this SVG. Please export it again or send a PNG.",
};

export const isLogoErrorReason = (value: unknown): value is LogoErrorReason =>
  typeof value === 'string' && Object.hasOwn(LOGO_ERROR_MESSAGES, value);

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const RIFF = [0x52, 0x49, 0x46, 0x46];
const WEBP = [0x57, 0x45, 0x42, 0x50];

const startsWithBytes = (bytes: Uint8Array, expected: number[], offset = 0) =>
  expected.every((byte, i) => bytes[offset + i] === byte);

// Editors put an XML declaration, a DOCTYPE (sometimes with an internal
// subset) and comments before the root element. Strip them so we can check
// the file really starts with <svg>.
const SVG_PREAMBLE =
  /^(?:\s+|<\?xml[\s\S]*?\?>|<!DOCTYPE[^[>]*(?:\[[\s\S]*?\])?\s*>|<!--[\s\S]*?-->)/i;

export const stripSvgPreamble = (source: string): string => {
  let rest = source.replace(/^\uFEFF/, '');
  let match = SVG_PREAMBLE.exec(rest);
  while (match) {
    rest = rest.slice(match[0].length);
    match = SVG_PREAMBLE.exec(rest);
  }
  return rest;
};

/**
 * The logo's type from its content, never its name or declared MIME type, so
 * a renamed file can't pass for an image.
 */
export const detectLogoType = (bytes: Uint8Array): LogoType | null => {
  if (startsWithBytes(bytes, PNG_SIGNATURE)) {
    return 'png';
  }
  if (startsWithBytes(bytes, RIFF) && startsWithBytes(bytes, WEBP, 8)) {
    return 'webp';
  }
  const text = new TextDecoder('utf-8').decode(bytes);
  if (/^<svg[\s>/]/i.test(stripSvgPreamble(text))) {
    return 'svg';
  }
  return null;
};

const MAX_SLUG_LENGTH = 50;

/**
 * A safe attachment name built from the applicant, e.g. `acme-studio-logo.svg`.
 * The uploaded file's own name is never used.
 */
export const logoFileName = (name: string, type: LogoType): string => {
  const slug = (name || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/^-+|-+$/g, '');
  return `${slug || 'partner'}-logo.${type}`;
};
