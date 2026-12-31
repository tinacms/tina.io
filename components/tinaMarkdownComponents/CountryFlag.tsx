import type { FLAG_COUNTRIES } from './countryFlag.template';

type Country = (typeof FLAG_COUNTRIES)[number];

export type CountryFlagProps = { country?: Country };

/** A five-pointed star of radius 1, with one point up. */
const STAR = Array.from({ length: 10 }, (_, i) => {
  const radius = i % 2 ? 0.382 : 1;
  const angle = (i * Math.PI) / 5;
  return `${(radius * Math.sin(angle)).toFixed(3)},${(-radius * Math.cos(angle)).toFixed(3)}`;
}).join(' ');

const BIG_STAR = { x: 5, y: 5 };

/** Where the flag's four small stars sit. Each points at the big one. */
const SMALL_STARS = [
  { x: 10, y: 2 },
  { x: 12, y: 4 },
  { x: 12, y: 7 },
  { x: 10, y: 9 },
];

const turnToBigStar = ({ x, y }: { x: number; y: number }) =>
  (Math.atan2(BIG_STAR.y - y, BIG_STAR.x - x) * 180) / Math.PI + 90;

const FLAGS: Record<Country, JSX.Element> = {
  China: (
    <>
      <path fill="#ee1c25" d="M0 0h30v20H0z" />
      <g fill="#ff0">
        <polygon points={STAR} transform="translate(5 5) scale(3)" />
        {SMALL_STARS.map(({ x, y }) => (
          <polygon
            key={`${x} ${y}`}
            points={STAR}
            transform={`translate(${x} ${y}) rotate(${turnToBigStar({ x, y }).toFixed(1)})`}
          />
        ))}
      </g>
    </>
  ),
};

/**
 * A flag beside a country's name. It's drawn because Windows has no flag
 * emoji and shows the letters CN instead. The name next to it says the same
 * thing, so screen readers skip it.
 */
export const CountryFlag = ({ country }: CountryFlagProps) => {
  const flag = country && FLAGS[country];
  if (!flag) {
    return null;
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 30 20"
      className="inline-block h-[0.8em] w-[1.2em] rounded-xs align-[-0.05em]"
    >
      {flag}
    </svg>
  );
};
