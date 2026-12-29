import { MousePointer2 } from 'lucide-react';
import { tinaField } from 'tinacms/dist/react';
import { BAND, DATA } from '@/component/styles/data';
import {
  CAPTION,
  LABEL,
  SUB_HEADING,
  SURFACE,
} from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { formatValue } from '../format';
import { DESKTOP_SHAPE, PHONE_SHAPE, phoneWidth } from '../geometry';
import { useReveal } from '../motion/useReveal';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import type { SceneProps, ToScaleData } from '../types';

/** Two screens whose areas are the two numbers. */
export const ToScale = ({ stat, data }: SceneProps<ToScaleData>) => {
  const { ref, revealed } = useReveal<HTMLDivElement>(0.4);
  const { desktop = 0, phone = 0 } = data;

  return (
    <section
      className={cn(
        BAND.dawn,
        'relative w-full overflow-hidden pt-16 lg:pt-24',
      )}
    >
      <div
        ref={ref}
        className="ml-[4%] w-[80%] max-w-5xl xl:mx-auto xl:w-[70%]"
      >
        <div className="relative">
          <div
            className={cn(
              'relative w-full transition duration-1000 ease-out',
              !revealed && 'translate-y-24 scale-90 opacity-0 transition-none',
            )}
            style={{ aspectRatio: DESKTOP_SHAPE }}
          >
            <div className="flex size-full flex-col overflow-hidden rounded-xl border-8 border-slate-900 bg-white md:rounded-3xl md:border-[1rem]">
              <div className="flex items-center justify-between border-b border-slate-200 px-3 py-1 md:px-6 md:py-3">
                <span
                  aria-hidden="true"
                  className={cn(DATA.context, 'flex gap-1.5')}
                >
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
                revealed
                  ? 'right-[4%] top-[8%]'
                  : 'right-1/2 top-3/4 transition-none',
              )}
            />
          </div>
          <div
            className={cn(
              'absolute bottom-0 left-full ml-2 transition duration-1000 ease-out [transition-delay:900ms] md:ml-6',
              !revealed && 'translate-x-40 transition-none',
            )}
            style={{ width: `${phoneWidth(desktop, phone)}%` }}
          >
            <div
              className={cn(
                SURFACE.brandSolid,
                'flex w-full items-center justify-center rounded-md border-2 border-slate-900 md:rounded-2xl md:border-4',
              )}
              style={{ aspectRatio: PHONE_SHAPE }}
            >
              <span className={`${LABEL} md:hidden`}>
                {formatValue(phone, '%')}
              </span>
              <span className={`${SUB_HEADING} hidden md:block`}>
                {formatValue(phone, '%')}
              </span>
            </div>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="mx-auto h-10 w-1/6 bg-slate-900 md:h-20"
        />
      </div>
      <div className="bg-white/60 pt-6">
        <p className={`${LABEL} text-center`}>
          <span data-tina-field={tinaField(data as never, 'phoneLabel')}>
            {data.phoneLabel}
          </span>
        </p>
        <p
          className={`${CAPTION} px-4 text-center`}
          data-tina-field={tinaField(data as never, 'scaleNote')}
        >
          {data.scaleNote}
        </p>
        <SceneFootnote data={stat} className="py-10" />
      </div>
    </section>
  );
};
