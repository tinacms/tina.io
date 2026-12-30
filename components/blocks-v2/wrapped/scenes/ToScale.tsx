import { type MotionValue, motion, useTransform } from 'framer-motion';
import { MapPin, MousePointer2 } from 'lucide-react';
import { useMemo, useRef } from 'react';
import { tinaField } from 'tinacms/dist/react';
import { BAND, DATA } from '@/component/styles/data';
import {
  BODY,
  CAPTION,
  CARD_TITLE,
  LABEL,
  SHOUT,
  SURFACE,
} from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { useMotionAllowed } from '@/utils/useMotionAllowed';
import { formatValue } from '../format';
import { DESKTOP_SHAPE, PHONE_SHAPE, phoneWidth } from '../geometry';
import { useReveal } from '../motion/useReveal';
import { PINNED, useSceneProgress } from '../motion/useSceneProgress';
import { useSelfPlay } from '../motion/useSelfPlay';
import { useZoomInto } from '../motion/useZoomInto';
import { NextCue, type Rest } from '../parts/NextCue';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import type { SceneProps, ToScaleData } from '../types';

/** The share of the hold that zooms in. Before it, both screens stand still. */
const ZOOM = [0.12, 0.55];
/** The notification drops once the phone is up close. */
const NOTIFIES = 0.56;
const NOTIFY_SECONDS = 1.4;

/**
 * Two screens whose areas are the two numbers. Scrolling moves in on the
 * phone, and then it gets a notification.
 */
export const ToScale = ({ stat, data }: SceneProps<ToScaleData>) => {
  const { desktop = 0, phone = 0 } = data;
  const { ref: picture, revealed } = useReveal<HTMLDivElement>(0.4);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLDivElement>(null);
  const closeUp = useRef<HTMLDivElement>(null);
  const moving = useMotionAllowed();

  const held = useSceneProgress(track, PINNED);
  const zoom = useTransform(held, ZOOM, [0, 1]);
  const notified = useSelfPlay(track, NOTIFY_SECONDS, {
    from: NOTIFIES,
    replays: true,
  });
  const { pictureTransform, closeUpTransform } = useZoomInto(
    { stage, picture, detail, closeUp },
    zoom,
    moving,
  );
  const leaving = useTransform(zoom, [0.3, 0.8], [1, 0]);
  const rests = useMemo<Rest[]>(
    () => [
      { from: 0, to: ZOOM[0] },
      { from: NOTIFIES, to: 1, played: notified },
    ],
    [notified],
  );
  const share = phoneWidth(desktop, phone);

  return (
    <section className={cn(BAND.dawn, 'relative w-full')}>
      <div ref={track} className="pin-track [--hold:220svh]">
        <div
          ref={stage}
          className="pin-stage flex flex-col items-center justify-center gap-12"
        >
          <motion.div
            ref={picture}
            className="relative grid w-[min(92%,76rem,max(30rem,calc((100svh-17rem)*1.85)))] origin-top-left items-end gap-x-2 md:gap-x-6"
            style={{
              gridTemplateColumns: `minmax(0, 100fr) minmax(0, ${share}fr)`,
              transform: moving ? pictureTransform : undefined,
              opacity: moving ? leaving : undefined,
            }}
          >
            <Desktop stat={stat} revealed={revealed} />
            <div ref={detail} style={{ aspectRatio: PHONE_SHAPE }}>
              {/* With motion off the big phone stays below, so this one fills the gap. */}
              <div
                className={cn(
                  SURFACE.brandSolid,
                  'hidden size-full items-center rounded-md border-2 border-slate-900 [container-type:size] md:rounded-2xl md:border-4 still:flex',
                )}
              >
                <Figure value={phone} />
              </div>
            </div>
            <span
              aria-hidden="true"
              className="h-6 w-1/6 justify-self-center bg-slate-900 md:h-12"
            />
          </motion.div>
          <div className="pointer-events-none flex items-center justify-center moving:absolute moving:inset-x-0 moving:bottom-20 moving:top-24">
            <motion.div
              ref={closeUp}
              className="h-full max-h-[36rem] origin-top-left md:max-h-[44rem] still:h-[36rem]"
              style={{
                aspectRatio: PHONE_SHAPE,
                transform: moving ? closeUpTransform : undefined,
              }}
            >
              <Phone
                data={data}
                zoom={zoom}
                notified={notified}
                revealed={revealed}
              />
            </motion.div>
          </div>
          <NextCue track={track} rests={rests} />
        </div>
      </div>
      <SceneFootnote data={stat} className="py-12" />
    </section>
  );
};

const Desktop = ({
  stat,
  revealed,
}: Pick<SceneProps<ToScaleData>, 'stat'> & { revealed: boolean }) => (
  <div
    className={cn(
      'relative w-full transition duration-1000 ease-out',
      !revealed && 'translate-y-24 scale-90 opacity-0 transition-none',
    )}
    style={{ aspectRatio: DESKTOP_SHAPE }}
  >
    <div className="flex size-full flex-col overflow-hidden rounded-xl border-8 border-slate-900 bg-white md:rounded-3xl md:border-[1rem]">
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-1 md:px-6 md:py-3">
        <span aria-hidden="true" className={cn(DATA.context, 'flex gap-1.5')}>
          <span className="size-2 rounded-full bg-current md:size-3" />
          <span className="size-2 rounded-full bg-current md:size-3" />
          <span className="size-2 rounded-full bg-current md:size-3" />
        </span>
        <span
          aria-hidden="true"
          className={cn(
            'relative rounded-md px-3 py-0.5 transition-colors delay-[2600ms] duration-300 md:px-5 md:py-1.5',
            revealed
              ? SURFACE.success
              : `${SURFACE.brandSolid} transition-none`,
          )}
        >
          <span className={LABEL}>{revealed ? 'Saved' : 'Save'}</span>
        </span>
      </div>
      <div className="flex flex-1 items-center justify-center px-4">
        <SceneHeading data={stat} />
      </div>
    </div>
    <MousePointer2
      aria-hidden="true"
      className={cn(
        'absolute size-6 fill-slate-900 stroke-white transition-all delay-1000 duration-[1500ms] ease-in-out md:size-10',
        revealed ? 'right-[4%] top-[8%]' : 'right-1/2 top-3/4 transition-none',
      )}
    />
  </div>
);

/** The number, as big as the phone is wide. */
const Figure = ({ value }: { value: number }) => {
  const text = formatValue(value, '%');
  return (
    <span
      className={`${SHOUT} w-full text-center`}
      style={{ '--units': text.length + 1 } as React.CSSProperties}
    >
      {text}
    </span>
  );
};

const Phone = ({
  data,
  zoom,
  notified,
  revealed,
}: {
  data: ToScaleData;
  zoom: MotionValue<number>;
  notified: MotionValue<number>;
  revealed: boolean;
}) => {
  // The number sits mid-screen until there's room for the words under it.
  const lowered = useTransform(zoom, [0.35, 0.8], ['55%', '0%']);
  const words = useTransform(zoom, [0.7, 1], [0, 1]);
  const drop = useTransform(notified, (value) => {
    const landed = Math.min(1, value / 0.45);
    return `${-160 * (1 - landed) ** 3}%`;
  });
  // A short buzz as it lands.
  const buzz = useTransform(notified, (value) => {
    const left = value > 0.2 && value < 0.8 ? (0.8 - value) / 0.6 : 0;
    return Math.sin(value * 70) * left * 1.2;
  });

  return (
    <motion.div className="size-full" style={{ rotate: buzz }}>
      <div
        className={cn(
          SURFACE.brandSolid,
          'relative flex size-full flex-col items-center justify-center overflow-hidden rounded-[2.75rem] border-[0.75rem] border-slate-900 px-4 transition duration-1000 ease-out [transition-delay:900ms]',
          !revealed && 'translate-x-[250%] transition-none',
        )}
      >
        <span
          aria-hidden="true"
          className="absolute top-2 h-6 w-24 rounded-full bg-slate-900"
        />
        <motion.span
          className="flex h-40 w-full items-center [container-type:size]"
          style={{ y: lowered }}
        >
          <Figure value={data.phone ?? 0} />
        </motion.span>
        <motion.span
          className="flex flex-col gap-3 text-center"
          style={{ opacity: words }}
        >
          <span
            className={CARD_TITLE}
            data-tina-field={tinaField(data as never, 'phoneLabel')}
          >
            {data.phoneLabel}
          </span>
          <span
            className={BODY}
            data-tina-field={tinaField(data as never, 'phoneNote')}
          >
            {data.phoneNote}
          </span>
        </motion.span>
        {data.notification && (
          <motion.span
            className={`${SURFACE.neutral} absolute inset-x-2 top-10 flex items-center gap-3 rounded-2xl p-3 shadow-xl`}
            style={{ y: drop }}
          >
            <span
              className={`${SURFACE.success} flex size-10 shrink-0 items-center justify-center rounded-xl`}
            >
              <MapPin aria-hidden="true" className="size-6" />
            </span>
            <span className="flex flex-col">
              <span className={CAPTION}>Maps · now</span>
              <span
                className={LABEL}
                data-tina-field={tinaField(data as never, 'notification')}
              >
                {data.notification}
              </span>
            </span>
          </motion.span>
        )}
      </div>
    </motion.div>
  );
};
