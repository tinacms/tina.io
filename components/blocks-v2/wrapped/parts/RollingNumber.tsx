import { cn } from '@/lib/utils';
import { useReveal } from '../motion/useReveal';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const STAGGER_MS = 90;

/** A figure whose digits roll into place, like a counter, when it's reached. */
export const RollingNumber = ({ children }: { children: string }) => {
  const { ref, revealed } = useReveal<HTMLSpanElement>(0.5);
  const characters = Array.from(children ?? '').map((character, position) => ({
    character,
    position,
  }));

  return (
    <span ref={ref}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" data-nosnippet className="whitespace-pre">
        {characters.map(({ character, position }) =>
          DIGITS.includes(character) ? (
            <span key={position} className="digit-window">
              <span
                className={cn('digit-reel', !revealed && 'transition-none')}
                style={{
                  transform: `translateY(-${(revealed ? Number(character) : 0) * 10}%)`,
                  transitionDelay: `${position * STAGGER_MS}ms`,
                }}
              >
                {DIGITS.map((digit) => (
                  <span key={digit} className="digit">
                    {digit}
                  </span>
                ))}
              </span>
            </span>
          ) : (
            <span key={position}>{character}</span>
          ),
        )}
      </span>
    </span>
  );
};
