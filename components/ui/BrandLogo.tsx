import { cn } from '@/lib/utils';

const FOLDER = '/svg/logos/brands';

/**
 * Official logos, from each brand's own press kit. `onDark` says which files
 * have a version for dark backgrounds.
 */
const BRANDS: Record<string, { file: string; onDark?: true }> = {
  antigravity: { file: 'antigravity' },
  astro: { file: 'astro', onDark: true },
  claude: { file: 'claude' },
  cloudflare: { file: 'cloudflare', onDark: true },
  codex: { file: 'codex' },
  cursor: { file: 'cursor' },
  github: { file: 'github', onDark: true },
  netlify: { file: 'netlify', onDark: true },
  'next.js': { file: 'nextjs', onDark: true },
  posthog: { file: 'posthog', onDark: true },
  vercel: { file: 'vercel', onDark: true },
};

/** Marks that look right on any background, so they have one file. */
const ONE_MARK = ['cloudflare', 'nextjs'];

export const hasLogo = (name?: string | null) =>
  Boolean(name && BRANDS[name.toLowerCase()]);

/** The file with a brand's symbol, for drawing it on a canvas. */
export const brandMark = (name?: string | null) => {
  const brand = BRANDS[name?.toLowerCase() ?? ''];
  return brand && `${FOLDER}/${brand.file}-mark.svg`;
};

type BrandLogoProps = {
  /** The brand's name, as an editor would type it. */
  name: string;
  /** The symbol alone, or the logotype. */
  kind?: 'mark' | 'wordmark';
  onDark?: boolean;
  /** For a logo with its name written beside it. */
  decorative?: boolean;
  /** Set a height. The width follows. */
  className?: string;
};

/** A brand's own logo. Falls back to its name when there's no file for it. */
export const BrandLogo = ({
  name,
  kind = 'wordmark',
  onDark = false,
  decorative = false,
  className,
}: BrandLogoProps) => {
  const brand = BRANDS[name.toLowerCase()];
  if (!brand) {
    return decorative ? null : <span>{name}</span>;
  }
  const dark =
    onDark &&
    brand.onDark &&
    !(kind === 'mark' && ONE_MARK.includes(brand.file));
  return (
    // biome-ignore lint/performance/noImgElement: a small SVG, nothing to optimise
    <img
      src={`${FOLDER}/${brand.file}-${kind}${dark ? '-dark' : ''}.svg`}
      alt={decorative ? '' : name}
      className={cn('w-auto max-w-none object-contain', className)}
    />
  );
};
