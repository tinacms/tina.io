import { sanitizeSvgLogo } from './sanitizeSvgLogo';

// Jest 25 can't load jsdom 31 (it imports `node:` builtins), so these run on
// the jsdom window Jest's own test environment provides. The policy under
// test is ours and DOMPurify's either way.
const sanitize = (svg: string) => sanitizeSvgLogo(svg, window);

const SVG_OPEN =
  '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 10 10">';

describe('sanitizeSvgLogo', () => {
  describe('accepts ordinary logos', () => {
    it('keeps shapes, viewBox, gradients and local references', () => {
      const result = sanitize(
        `<?xml version="1.0"?>${SVG_OPEN}<defs><linearGradient id="g"><stop offset="0" stop-color="#000"/></linearGradient><path id="p" d="M0 0h10v10z"/></defs><use xlink:href="#p" fill="url(#g)"/></svg>`,
      );
      expect(result.ok).toBe(true);
      const svg = result.ok && result.svg;
      expect(svg).toContain('viewBox="0 0 10 10"');
      expect(svg).toContain('<linearGradient id="g">');
      expect(svg).toContain('<use xlink:href="#p" fill="url(#g)">');
      expect(svg).not.toContain('<?xml');
    });

    it('keeps an embedded PNG', () => {
      const result = sanitize(
        `${SVG_OPEN}<image href="data:image/png;base64,iVBORw0KGgo="/></svg>`,
      );
      expect(result.ok).toBe(true);
    });

    it('keeps local styles', () => {
      const result = sanitize(
        `${SVG_OPEN}<style>.a{fill:url(#g)}</style><rect class="a"/></svg>`,
      );
      expect(result.ok).toBe(true);
    });

    it('drops editor metadata without refusing the file', () => {
      const result = sanitize(
        `${SVG_OPEN}<metadata><rdf:RDF/></metadata><sodipodi:namedview/><rect/></svg>`,
      );
      expect(result.ok).toBe(true);
    });

    it('adds the SVG namespace when it is missing or broken', () => {
      const missing = sanitize('<svg viewBox="0 0 1 1"><rect/></svg>');
      expect(missing.ok && missing.svg).toContain(
        'xmlns="http://www.w3.org/2000/svg"',
      );
      const entity = sanitize('<svg xmlns="&ns_svg;"><rect/></svg>');
      expect(entity.ok && entity.svg).toContain(
        'xmlns="http://www.w3.org/2000/svg"',
      );
    });
  });

  describe('refuses active content', () => {
    it.each([
      ['a script element', `${SVG_OPEN}<script>alert(1)</script></svg>`],
      [
        'a CDATA script',
        `${SVG_OPEN}<script><![CDATA[alert(1)]]></script></svg>`,
      ],
      [
        'an event handler',
        '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>',
      ],
      ['an upper-case event handler', `${SVG_OPEN}<rect ONCLICK="x()"/></svg>`],
      [
        'a javascript: link',
        `${SVG_OPEN}<a xlink:href="javascript:alert(1)"><rect/></a></svg>`,
      ],
      [
        'a javascript: link hidden with whitespace',
        `${SVG_OPEN}<a href="java&#x09;script:alert(1)"><rect/></a></svg>`,
      ],
      [
        'a foreignObject',
        `${SVG_OPEN}<foreignObject><img src="x" onerror="alert(1)"/></foreignObject></svg>`,
      ],
      ['an iframe', `${SVG_OPEN}<iframe src="https://evil.example"/></svg>`],
      [
        'an animation that rewrites a link',
        `${SVG_OPEN}<a><animate attributeName="href" to="javascript:alert(1)"/><rect/></a></svg>`,
      ],
    ])('%s', (_label, svg) => {
      expect(sanitize(svg)).toEqual({ ok: false, reason: 'unsafe-svg' });
    });
  });

  describe('refuses references outside the file', () => {
    it.each([
      [
        'an external image',
        `${SVG_OPEN}<image href="https://evil.example/x.png"/></svg>`,
      ],
      [
        'an external <use>',
        `${SVG_OPEN}<use xlink:href="https://evil.example/x.svg#a"/></svg>`,
      ],
      [
        'a nested SVG data URI',
        `${SVG_OPEN}<image href="data:image/svg+xml;base64,PHN2Zz4="/></svg>`,
      ],
      [
        'an external fill',
        `${SVG_OPEN}<rect fill="url(https://evil.example/p.svg#p)"/></svg>`,
      ],
      [
        'an external style attribute',
        `${SVG_OPEN}<rect style="fill:url('//evil.example/p.svg#p')"/></svg>`,
      ],
      [
        'a stylesheet import',
        `${SVG_OPEN}<style>@import url(https://evil.example/a.css);</style></svg>`,
      ],
    ])('%s', (_label, svg) => {
      expect(sanitize(svg)).toEqual({ ok: false, reason: 'unsafe-svg' });
    });
  });

  describe('refuses files that are not a single SVG', () => {
    it.each([
      ['plain text', 'just some text'],
      ['two root elements', '<svg></svg><svg></svg>'],
      ['an HTML page', '<p>hello</p>'],
    ])('%s', (_label, source) => {
      expect(sanitize(source)).toEqual({ ok: false, reason: 'unreadable-svg' });
    });
  });
});
