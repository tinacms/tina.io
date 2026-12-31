import { AnimatePresence, motion } from 'framer-motion';
import { type CSSProperties, useMemo, useRef } from 'react';
import { tinaField } from 'tinacms/dist/react';
import { FOCUS_RING } from '@/component/styles/buttons';
import { BAND, DATA } from '@/component/styles/data';
import {
  LABEL,
  ON_DARK,
  SHOUT,
  SUB_HEADING,
  SURFACE,
} from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { formatValue } from '../format';
import { crowdSpots, textUnits } from '../geometry';
import { seeded } from '../herd/formations';
import { useTour } from '../motion/useTour';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import { StepButtons } from '../parts/StepButtons';
import { TourButton } from '../parts/TourButton';
import type { ChorusData, SceneProps } from '../types';

const CROWD = 100;
/** How long each language has the stage. */
const STOP_MS = 2800;
/** The shout runs through the crowd from left to right in this long. */
const WAVE_MS = 700;

const SPRING = { type: 'spring', stiffness: 420, damping: 22 } as const;

const splitWords = (greetings?: string | null) =>
  (greetings ?? '')
    .split(',')
    .map((word) => word.trim())
    .filter(Boolean);

/**
 * 100 editors, one llama each. The ones who speak a language shout hello in it
 * while the rest keep quiet, so its share is a crowd you can see.
 */
export const Chorus = ({ stat, data }: SceneProps<ChorusData>) => {
  const section = useRef<HTMLElement>(null);
  const languages = useMemo(
    () => [
      {
        language: data.mainLanguage,
        count: data.mainCount ?? 0,
        words: splitWords(data.mainGreeting),
        field: tinaField(data as never, 'mainGreeting'),
      },
      ...(data.languages ?? []).map((item) => ({
        language: item.language,
        count: item.count ?? 0,
        words: splitWords(item.greetings),
        field: tinaField(item as never, 'greetings'),
      })),
    ],
    [data],
  );
  const { active, moving, playing, pick, step, toggle } = useTour(
    section,
    languages.length,
    STOP_MS,
  );
  const now = languages[active] ?? languages[0];

  /** Who speaks what, mixed through the crowd, back row first. */
  const crowd = useMemo(() => {
    const speakers = languages.flatMap(({ count, words }, language) =>
      Array.from({ length: count }, (_, i) => ({
        language,
        word: words[i % Math.max(1, words.length)],
      })),
    );
    const mixed = speakers
      .slice(0, CROWD)
      .map((speaker, i) => ({ speaker, at: seeded(i, 21) }))
      .sort((a, b) => a.at - b.at);
    const wide = crowdSpots(CROWD, 20);
    const narrow = crowdSpots(CROWD, 10);
    return mixed.map(({ speaker }, i) => ({
      ...speaker,
      id: `llama-${i}`,
      delay: Math.round((wide[i].x / 100) * WAVE_MS),
      style: {
        '--wide-x': `${wide[i].x}%`,
        '--wide-y': `${wide[i].y}%`,
        '--narrow-x': `${narrow[i].x}%`,
        '--narrow-y': `${narrow[i].y}%`,
        '--grown': wide[i].scale,
      } as CSSProperties,
    }));
  }, [languages]);

  return (
    <section
      ref={section}
      className={cn(
        BAND.blue,
        ON_DARK,
        'relative flex min-h-svh w-full flex-col items-center overflow-hidden pt-24',
      )}
    >
      <SceneHeading data={stat} className="relative z-10 px-4" />
      <div className="relative z-10 flex justify-center pt-2">
        {moving ? (
          <TourButton playing={playing} what="tour" onClick={toggle} />
        ) : (
          <StepButtons what="language" onStep={step} />
        )}
      </div>

      <p
        className={`${SUB_HEADING} relative z-10 px-4 pt-2 text-center`}
        aria-live={playing ? 'off' : 'polite'}
      >
        {now.count} in 100 {now.count === 1 ? 'browses' : 'browse'} in{' '}
        {/^\d/.test(now.language ?? '')
          ? `${now.language} languages`
          : now.language}
      </p>

      <div className="relative flex w-full flex-1 flex-col">
        <div
          aria-hidden="true"
          className="flex h-36 w-full items-end justify-center px-4 [container-type:size] md:h-48 xl:h-56"
          data-tina-field={now.field}
        >
          <AnimatePresence mode="wait" initial={false}>
            <Shout key={`${now.language}-${moving}`} words={now.words} />
          </AnimatePresence>
        </div>

        <ul
          aria-hidden="true"
          className="relative z-10 mx-auto -mt-6 h-96 w-full max-w-[90rem] md:-mt-14 md:h-80"
        >
          {crowd.map(({ id, language, word, delay, style }) => {
            const speaking = language === active;
            return (
              <li
                key={id}
                className="absolute left-(--narrow-x) top-(--narrow-y) -translate-x-1/2 -translate-y-full md:left-(--wide-x) md:top-(--wide-y)"
                style={style}
              >
                {speaking && (
                  <span
                    key={active}
                    className={`${SURFACE.brand} crowd-word`}
                    style={{ animationDelay: `${delay}ms` }}
                  >
                    <span className={LABEL}>{word}</span>
                  </span>
                )}
                <span
                  className={cn(
                    'crowd-llama',
                    speaking ? `${DATA.lead} crowd-hop` : 'text-white/25',
                  )}
                  style={{
                    transitionDelay: `${delay}ms`,
                    animationDelay: `${delay}ms`,
                  }}
                />
              </li>
            );
          })}
        </ul>
      </div>

      <ul className="relative z-10 flex max-w-5xl flex-wrap justify-center gap-2 px-4 pt-8">
        {languages.map(({ language, count }, i) => (
          <li key={language}>
            <button
              type="button"
              aria-pressed={i === active}
              onClick={() => pick(i)}
              className={cn(
                FOCUS_RING,
                'min-h-11 cursor-pointer rounded-full border border-white/40 px-4 py-1 transition-colors',
                i === active ? SURFACE.brand : 'hover:bg-white/10',
              )}
            >
              <span className={LABEL}>
                {language} {formatValue(count, '%')}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <SceneFootnote data={stat} onDark className="py-10" />
    </section>
  );
};

/** The greeting, as wide as the screen, thrown up letter by letter. */
const Shout = ({ words }: { words: string[] }) => {
  // Several greetings share the space over two lines.
  const lines = Math.min(2, Math.max(1, words.length));
  const units = textUnits(words.join(' ')) / lines;
  return (
    <motion.p
      className={`${SHOUT} flex flex-wrap items-end justify-center gap-x-[0.3em]`}
      style={
        { '--units': Math.max(4, units), '--lines': lines } as CSSProperties
      }
      exit={{ opacity: 0, y: '30%', transition: { duration: 0.16 } }}
    >
      {words.map((word) => (
        <span key={word} className="whitespace-nowrap">
          {Array.from(word).map((letter, i) => (
            <motion.span
              // biome-ignore lint/suspicious/noArrayIndexKey: letters repeat and never reorder
              key={`${letter}-${i}`}
              className="inline-block origin-bottom"
              initial={{ y: '90%', scaleY: 0.2, opacity: 0 }}
              animate={{ y: 0, scaleY: 1, opacity: 1 }}
              transition={{ ...SPRING, delay: i * 0.045 }}
            >
              {letter}
            </motion.span>
          ))}
        </span>
      ))}
    </motion.p>
  );
};
