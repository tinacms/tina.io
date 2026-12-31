import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { type PointerEvent, type RefObject, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { PageBlocksWrappedCards } from 'tina/__generated__/types';
import { tinaField } from 'tinacms/dist/react';
import { FOCUS_RING } from '@/component/styles/buttons';
import { BAND } from '@/component/styles/data';
import {
  BODY,
  BODY_SMALL,
  CAPTION,
  CARD_TITLE,
  LABEL,
  LINK,
  ON_DARK,
  SECTION_TITLE,
} from '@/component/styles/typography';
import { TinaClip, type TinaClipId } from '@/component/ui/tina/TinaClip';
import { cn } from '@/lib/utils';
import { useMotionAllowed } from '@/utils/useMotionAllowed';
import { useReveal } from './motion/useReveal';

type Card = NonNullable<PageBlocksWrappedCards['cards']>[number];

/** Each card's picture gets the next background. */
const PICTURES = [BAND.sky, BAND.dawn, BAND.blue, BAND.ground, BAND.night];
/** The hand of cards: how far each leans and drops from the middle one. */
const LEAN_DEGREES = 3.5;
const DROP_REM = 0.9;
const DEAL_STAGGER = 0.12;
const TILT_DEGREES = 9;
const TILT_SPRING = { stiffness: 260, damping: 22 };
const DEALT = { x: 0, y: 0, rotate: 0, opacity: 1 };
/** The same place, written differently so Framer Motion drops a deal halfway. */
const PUT_DOWN = { x: [0], y: [0], rotate: [0], opacity: [1] };
const DEAL_SPRING = { type: 'spring', stiffness: 120, damping: 17 } as const;

/** Baseball cards. The front has the number, the back has the maths. */
export const WrappedCards = ({ data }: { data: PageBlocksWrappedCards }) => {
  const { ref, revealed } = useReveal<HTMLUListElement>(0.25);
  const moving = useMotionAllowed();
  const cards = data.cards ?? [];
  const middle = (cards.length - 1) / 2;

  return (
    <section
      className={cn(
        BAND.night,
        'relative w-full overflow-hidden py-20 lg:py-28',
      )}
    >
      <div
        className={`${ON_DARK} flex flex-col items-center gap-3 px-4 text-center`}
      >
        <h2
          className={SECTION_TITLE}
          data-tina-field={tinaField(data, 'title')}
        >
          {data.title}
        </h2>
        <p
          className={`${BODY} max-w-xl`}
          data-tina-field={tinaField(data, 'opening')}
        >
          {data.opening}
        </p>
      </div>
      <ul
        ref={ref}
        className="mx-auto flex max-w-[100rem] snap-x snap-mandatory gap-5 overflow-x-auto px-[calc(50%-8.5rem)] pb-10 pt-12 xl:snap-none xl:justify-center xl:gap-4 xl:overflow-visible xl:px-8 xl:pb-20 xl:pt-16"
      >
        {cards.map((card, i) => {
          const fromMiddle = i - middle;
          return (
            <motion.li
              key={card.stat}
              className="w-[17rem] shrink-0 snap-center xl:w-auto xl:max-w-[17rem] xl:flex-1"
              initial={false}
              animate={
                revealed
                  ? moving
                    ? DEALT
                    : PUT_DOWN
                  : {
                      x: `${fromMiddle * -100}%`,
                      y: 220,
                      rotate: fromMiddle * -14,
                      opacity: 0,
                    }
              }
              transition={
                revealed
                  ? { ...DEAL_SPRING, delay: i * DEAL_STAGGER }
                  : { duration: 0 }
              }
            >
              <div
                className="xl:translate-y-(--drop) xl:rotate-(--lean)"
                style={
                  {
                    '--lean': `${fromMiddle * LEAN_DEGREES}deg`,
                    '--drop': `${fromMiddle ** 2 * DROP_REM}rem`,
                  } as React.CSSProperties
                }
              >
                <TradingCard
                  card={card}
                  number={i + 1}
                  of={cards.length}
                  picture={PICTURES[i % PICTURES.length]}
                />
              </div>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
};

const FACE =
  'col-start-1 row-start-1 flex aspect-[5/7] min-w-0 xl:max-[86rem]:aspect-[9/16] flex-col overflow-hidden rounded-2xl border-8 border-white bg-white shadow-2xl transition-transform duration-700 [backface-visibility:hidden]';

/** Keeps the side facing away out of reach of the keyboard. */
const away = (hidden: boolean) =>
  ({ inert: hidden ? '' : undefined, 'aria-hidden': hidden }) as object;

const TradingCard = ({
  card,
  number,
  of,
  picture,
}: {
  card: Card;
  number: number;
  of: number;
  picture: string;
}) => {
  const [flipped, setFlipped] = useState(false);
  const front = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const moving = useMotionAllowed();
  const across = useMotionValue(0.5);
  const down = useMotionValue(0.5);
  const rotateY = useSpring(
    useTransform(across, [0, 1], [-TILT_DEGREES, TILT_DEGREES]),
    TILT_SPRING,
  );
  const rotateX = useSpring(
    useTransform(down, [0, 1], [TILT_DEGREES, -TILT_DEGREES]),
    TILT_SPRING,
  );
  const foil = useTransform(across, (value) => `${value * 100}% 50%`);

  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (moving && event.pointerType === 'mouse') {
      const box = event.currentTarget.getBoundingClientRect();
      across.set((event.clientX - box.left) / box.width);
      down.set((event.clientY - box.top) / box.height);
    }
  };
  const settle = () => {
    across.set(0.5);
    down.set(0.5);
  };

  /** The side turned away can't keep the keyboard's place, so it's handed on. */
  const turnOver = () => {
    flushSync(() => setFlipped(!flipped));
    (flipped ? front : back).current?.focus({ preventScroll: true });
  };

  const flip = (label: string, ref: RefObject<HTMLButtonElement>) => (
    <button
      ref={ref}
      type="button"
      onClick={turnOver}
      // Covers the card, so a click anywhere on it turns it over.
      className={`${FOCUS_RING} mt-auto w-fit cursor-pointer rounded text-left after:absolute after:inset-0`}
    >
      <span className={`${CAPTION} ${LINK}`}>{label}</span>
      <span className="sr-only"> for {card.stat}</span>
    </button>
  );

  return (
    <div
      className="[perspective:70rem]"
      onPointerMove={tilt}
      onPointerLeave={settle}
    >
      <motion.div
        style={{ rotateX, rotateY }}
        className="grid [transform-style:preserve-3d] still:!transform-none"
      >
        <div
          {...away(flipped)}
          className={cn(FACE, flipped && '[transform:rotateY(180deg)]')}
        >
          <div
            className={cn(
              picture,
              'relative flex h-[46%] shrink-0 items-end justify-center overflow-hidden rounded-lg',
            )}
          >
            <TinaClip
              clip={(card.clip as TinaClipId) || 'wave'}
              className="h-[88%] w-[88%]"
            />
            <motion.span
              aria-hidden="true"
              className="card-foil"
              style={{ backgroundPosition: foil }}
            />
            <span className="absolute left-2 top-2 rounded-full bg-white px-2">
              <span className={CAPTION}>
                {number} of {of}
              </span>
            </span>
          </div>
          <div className="relative flex flex-1 flex-col gap-1 px-2 pb-1 pt-3">
            <h3
              className={CARD_TITLE}
              data-tina-field={tinaField(card, 'stat')}
            >
              {card.stat}
            </h3>
            <p
              className={BODY_SMALL}
              data-tina-field={tinaField(card, 'meaning')}
            >
              {card.meaning}
            </p>
            {flip('Read more', front)}
          </div>
        </div>

        <div
          {...away(!flipped)}
          className={cn(
            FACE,
            'gap-2 px-3 py-3',
            !flipped && '[transform:rotateY(-180deg)]',
          )}
        >
          <h3 className={LABEL}>{card.stat}</h3>
          <dl className="flex flex-col">
            {card.workings?.map((line) => (
              <div
                key={line.label}
                className="flex items-baseline justify-between gap-3 border-t border-slate-200 py-1.5"
                data-tina-field={tinaField(line, 'label')}
              >
                <dt className={CAPTION}>{line.label}</dt>
                <dd className={`${LABEL} shrink-0 text-right`}>{line.value}</dd>
              </div>
            ))}
          </dl>
          {/* Above the flip button, so the link can be clicked. */}
          <p className="relative z-10 w-fit">
            {card.linkUrl && (
              <a
                href={card.linkUrl}
                className={`${CAPTION} ${LINK} inline-block py-1`}
                data-tina-field={tinaField(card, 'linkText')}
              >
                {card.linkText}
              </a>
            )}
          </p>
          {flip('Turn it back over', back)}
        </div>
      </motion.div>
    </div>
  );
};
