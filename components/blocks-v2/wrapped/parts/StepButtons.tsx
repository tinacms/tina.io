import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ICON_BUTTON } from '@/component/styles/buttons';

/** What a tour has instead of a TourButton when nothing may move. */
export const StepButtons = ({
  what,
  onStep,
}: {
  /** One stop on the tour, like “country”. */
  what: string;
  onStep: (by: 1 | -1) => void;
}) => (
  <>
    <button
      type="button"
      aria-label={`Previous ${what}`}
      onClick={() => onStep(-1)}
      className={`${ICON_BUTTON} pointer-events-auto`}
    >
      <ChevronLeft aria-hidden="true" />
    </button>
    <button
      type="button"
      aria-label={`Next ${what}`}
      onClick={() => onStep(1)}
      className={`${ICON_BUTTON} pointer-events-auto`}
    >
      <ChevronRight aria-hidden="true" />
    </button>
  </>
);
