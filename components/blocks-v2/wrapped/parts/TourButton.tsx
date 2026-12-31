import { Pause, Play } from 'lucide-react';
import { FOCUS_RING } from '@/component/styles/buttons';
import { LABEL } from '@/component/styles/typography';

/** Anything that moves by itself for more than five seconds needs one. */
export const TourButton = ({
  playing,
  what,
  onClick,
}: {
  playing: boolean;
  /** The corner button is too wide for phones, so there “animations” is hidden. */
  what: 'tour' | 'animations';
  onClick: () => void;
}) => {
  const Icon = playing ? Pause : Play;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${FOCUS_RING} flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 py-1 transition-colors hover:bg-white/10`}
    >
      <Icon aria-hidden="true" className="size-4 fill-current" />
      <span className={LABEL}>
        {playing ? 'Pause' : 'Play'}
        <span className={what === 'animations' ? 'max-sm:sr-only' : ''}>
          {' '}
          {what}
        </span>
      </span>
    </button>
  );
};
