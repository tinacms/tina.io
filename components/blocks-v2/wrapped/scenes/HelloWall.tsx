import { useState } from 'react';
import { tinaField } from 'tinacms/dist/react';
import { FOCUS_RING } from '@/component/styles/buttons';
import { BAND } from '@/component/styles/data';
import {
  CARD_TITLE,
  LABEL,
  ON_DARK,
  SURFACE,
} from '@/component/styles/typography';
import { TinaClip } from '@/component/ui/tina/TinaClip';
import { cn } from '@/lib/utils';
import { formatValue } from '../format';
import { useReveal } from '../motion/useReveal';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import type { HelloWallData, SceneProps } from '../types';

const FLIP_STAGGER_MS = 70;

/** One person: who they are, and what they say. */
const peopleOf = (languages: HelloWallData['languages']) =>
  (languages ?? []).flatMap(({ language, count, greetings }) => {
    const words = (greetings ?? '').split(',').map((word) => word.trim());
    return Array.from({ length: count ?? 0 }, (_, i) => ({
      id: `${language}-${i}`,
      language,
      word: words[i % words.length],
    }));
  });

/**
 * 100 editors say hello. They all start in the main language, then everyone
 * who works in another one flips to theirs.
 */
export const HelloWall = ({ stat, data }: SceneProps<HelloWallData>) => {
  const { ref, revealed } = useReveal<HTMLUListElement>(0.2);
  const [chosen, setChosen] = useState<string | null>(null);
  const others = peopleOf(data.languages);
  const english = Array.from(
    { length: data.mainCount ?? 0 },
    (_, i) => `main-${i}`,
  );

  return (
    <section
      className={cn(
        BAND.blue,
        ON_DARK,
        'relative flex w-full flex-col items-center gap-10 overflow-hidden py-16 lg:gap-14 lg:py-24',
      )}
    >
      <ul
        aria-hidden="true"
        className="flex max-w-[90rem] flex-wrap justify-center gap-x-4 gap-y-1 px-4 lg:gap-x-6 lg:gap-y-2"
        data-tina-field={tinaField(data as never, 'mainGreeting')}
      >
        {english.map((id) => (
          <li
            key={id}
            className={cn(
              CARD_TITLE,
              'transition-opacity duration-300',
              chosen && 'opacity-30',
            )}
          >
            {data.mainGreeting}
          </li>
        ))}
      </ul>

      <div className="flex flex-col items-center gap-4 px-4 md:flex-row md:gap-10">
        <TinaClip clip="wave" className="h-40 w-36 shrink-0 lg:h-64 lg:w-60" />
        <SceneHeading data={stat} align="beside" />
      </div>

      <ul
        ref={ref}
        aria-hidden="true"
        className="flex max-w-[80rem] flex-wrap justify-center gap-2 px-4 lg:gap-3"
      >
        {others.map(({ id, language, word }, i) => (
          <li
            key={id}
            className={cn(
              'grid transition-opacity duration-300 [perspective:40rem]',
              chosen && chosen !== language && 'opacity-30',
            )}
          >
            <span
              className={cn(
                CARD_TITLE,
                'col-start-1 row-start-1 place-self-center transition duration-500 [backface-visibility:hidden]',
                revealed && '[transform:rotateX(180deg)]',
              )}
              style={{ transitionDelay: `${i * FLIP_STAGGER_MS}ms` }}
            >
              {data.mainGreeting}
            </span>
            <span
              className={cn(
                SURFACE.brand,
                'col-start-1 row-start-1 rounded-xl px-4 py-1 transition duration-500 [backface-visibility:hidden]',
                !revealed && '[transform:rotateX(-180deg)]',
              )}
              style={{ transitionDelay: `${i * FLIP_STAGGER_MS}ms` }}
            >
              <span className={CARD_TITLE}>{word}</span>
            </span>
          </li>
        ))}
      </ul>

      <ul className="flex flex-wrap justify-center gap-2 px-4">
        {data.languages?.map((item) => (
          <li key={item.language}>
            <button
              type="button"
              aria-pressed={chosen === item.language}
              onClick={() =>
                setChosen(chosen === item.language ? null : item.language)
              }
              data-tina-field={tinaField(item as never, 'language')}
              className={cn(
                FOCUS_RING,
                'min-h-11 rounded-full border border-white/40 px-4 py-1 transition-colors',
                chosen === item.language ? SURFACE.brand : 'hover:bg-white/10',
              )}
            >
              <span className={LABEL}>
                {item.language} {formatValue(item.count ?? 0, '%')}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <SceneFootnote data={stat} />
    </section>
  );
};
