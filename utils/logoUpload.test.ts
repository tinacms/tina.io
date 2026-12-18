/**
 * @jest-environment node
 */
// Node, not Jest 25's jsdom, which has no TextEncoder/TextDecoder.
import {
  detectLogoType,
  isLogoErrorReason,
  logoFileName,
  stripSvgPreamble,
} from './logoUpload';

const bytesOf = (text: string) => new TextEncoder().encode(text);

describe('detectLogoType', () => {
  it('recognises a PNG by its signature', () => {
    const png = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00,
    ]);
    expect(detectLogoType(png)).toBe('png');
  });

  it('recognises a WebP by its RIFF header', () => {
    expect(
      detectLogoType(bytesOf('RIFF\u0000\u0000\u0000\u0000WEBPVP8 ')),
    ).toBe('webp');
  });

  it('does not take any RIFF file for a WebP', () => {
    expect(
      detectLogoType(bytesOf('RIFF\u0000\u0000\u0000\u0000WAVEfmt ')),
    ).toBe(null);
  });

  it('recognises an SVG after an XML declaration, DOCTYPE and comment', () => {
    const svg = `\uFEFF<?xml version="1.0" encoding="UTF-8"?>
<!-- Generator: Adobe Illustrator -->
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd" [
  <!ENTITY ns_svg "http://www.w3.org/2000/svg">
]>
<svg xmlns="http://www.w3.org/2000/svg"></svg>`;
    expect(detectLogoType(bytesOf(svg))).toBe('svg');
  });

  it('rejects a renamed executable', () => {
    expect(detectLogoType(bytesOf('MZ\u0090\u0000\u0003'))).toBe(null);
  });

  it('rejects an HTML page that contains an SVG', () => {
    expect(
      detectLogoType(bytesOf('<html><body><svg></svg></body></html>')),
    ).toBe(null);
  });

  it('rejects a JPEG, which the form does not accept', () => {
    expect(detectLogoType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe(null);
  });
});

describe('stripSvgPreamble', () => {
  it('leaves the file from the root element on', () => {
    expect(stripSvgPreamble('<?xml version="1.0"?>\n<svg/>')).toBe('<svg/>');
  });
});

describe('logoFileName', () => {
  it('builds the name from the company', () => {
    expect(logoFileName('Acme Studio Pty Ltd', 'svg')).toBe(
      'acme-studio-pty-ltd-logo.svg',
    );
  });

  it('strips accents, punctuation and path characters', () => {
    expect(logoFileName('../Café  Ünïcode/\\Co.', 'png')).toBe(
      'cafe-unicode-co-logo.png',
    );
  });

  it('falls back to "partner" when nothing usable is left', () => {
    expect(logoFileName('日本語', 'webp')).toBe('partner-logo.webp');
    expect(logoFileName('', 'svg')).toBe('partner-logo.svg');
  });

  it('caps very long names', () => {
    expect(logoFileName('a'.repeat(200), 'svg')).toBe(
      `${'a'.repeat(50)}-logo.svg`,
    );
  });
});

describe('isLogoErrorReason', () => {
  it('accepts known reasons only', () => {
    expect(isLogoErrorReason('too-large')).toBe(true);
    expect(isLogoErrorReason('toString')).toBe(false);
    expect(isLogoErrorReason(undefined)).toBe(false);
  });
});
