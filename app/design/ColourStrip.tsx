import { CODE } from '@/component/styles/typography';
import { TEXT_COLOURS } from '@/component/styles/typography.guide';

/** On smaller screens the table below the swatches supplies the names. */
export const ColourStrip = () => (
  <div className="flex w-full">
    {TEXT_COLOURS.map((c) => (
      <div key={c.token} className="grid min-w-0 flex-1 gap-2">
        <span className={`${c.swatch} block h-16`} />
        <span className={`${CODE} hidden truncate lg:block`}>{c.token}</span>
      </div>
    ))}
  </div>
);
