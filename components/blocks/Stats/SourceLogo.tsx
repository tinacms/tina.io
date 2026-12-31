import Image from 'next/image';
import type { StatSource } from 'utils/stats/types';
import { CAPTION } from '@/component/styles/typography';

/** Each source's own logo and logotype, sized to sit on one caption line. */
const LOGOS: Record<
  StatSource,
  { src: string; width: number; height: number; href: string }
> = {
  PostHog: {
    src: '/svg/logos/posthog.svg',
    width: 91,
    height: 16,
    href: 'https://posthog.com',
  },
  GitHub: {
    src: '/svg/logos/github.svg',
    width: 71,
    height: 16,
    href: 'https://github.com/tinacms/tinacms',
  },
  npm: {
    src: '/svg/logos/npm.svg',
    width: 37,
    height: 12,
    href: 'https://www.npmjs.com/package/tinacms',
  },
};

export function SourceLogo({
  source,
  scale = 1,
}: {
  source: StatSource;
  scale?: number;
}) {
  const logo = LOGOS[source];
  return (
    <Image
      src={logo.src}
      alt={source}
      width={Math.round(logo.width * scale)}
      height={Math.round(logo.height * scale)}
      unoptimized
      className="inline-block"
    />
  );
}

/** "Source: [logo]" at the foot of a card. The logo links to the source. */
export function SourceLine({
  source,
  href,
}: {
  source: StatSource;
  href?: string;
}) {
  return (
    <span className={`mt-auto flex items-center gap-2 pt-4 ${CAPTION}`}>
      Source
      <a
        href={href ?? LOGOS[source].href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center rounded-sm opacity-90 transition-opacity hover:opacity-100"
      >
        <SourceLogo source={source} />
      </a>
    </span>
  );
}
