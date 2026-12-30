import { Link2 } from 'lucide-react';
import { FOCUS_RING } from '@/component/styles/buttons';
import {
  CARD_TITLE,
  INK,
  SECTION_TITLE,
  TITLE_LINK,
} from '@/component/styles/typography';

type GuideHeadingProps = {
  as: 'h2' | 'h3';
  id: string;
  title: string;
};

/** The surrounding section or group owns the stable fragment and scroll offset. */
export const GuideHeading = ({ as: Heading, id, title }: GuideHeadingProps) => (
  <Heading className={Heading === 'h2' ? SECTION_TITLE : CARD_TITLE}>
    <a
      href={`#${id}`}
      className={`${TITLE_LINK} ${FOCUS_RING} group inline-flex min-h-11 items-center gap-2 rounded-sm`}
    >
      {title}
      <Link2
        aria-hidden
        className={`${INK.subtle} size-5 shrink-0 pointer-fine:opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:transition-opacity`}
      />
    </a>
  </Heading>
);
