import type { ReactNode } from 'react';
import { BODY, EYEBROW, LINE } from '@/component/styles/typography';
import { GuideHeading } from './GuideHeading';
import { SectionOpener } from './SectionOpener';

export type SectionProps = {
  /** The anchor the index and the section links jump to. */
  id: string;
  title: string;
  intro: string;
  /** The group the section opens, such as Foundations, shown above its heading. */
  label?: string;
  children: ReactNode;
};

/**
 * A section's rules (its group with an id ending in -rules) set at full
 * width, in two columns from lg and one below it, each rule kept whole.
 */
const RULES_IN_TWO_COLUMNS =
  '[&>[id$=-rules]>ol]:block [&>[id$=-rules]>ol]:max-w-none lg:[&>[id$=-rules]>ol]:columns-2 [&>[id$=-rules]>ol]:gap-x-12 [&>[id$=-rules]>ol>li]:mb-2 [&>[id$=-rules]>ol>li]:break-inside-avoid';

/** Split the space between groups evenly across each divider. */
const GROUP_DIVIDERS =
  'divide-y *:line-subtle gap-8 *:not-last:pb-8 lg:gap-10 lg:*:not-last:pb-10';

/** One top-level section, with a divider above its heading and intro. */
export const Section = ({
  id,
  title,
  intro,
  label,
  children,
}: SectionProps) => (
  <section
    id={id}
    className={`grid scroll-mt-24 border-t ${LINE.subtle} pt-20 lg:pt-24 ${GROUP_DIVIDERS} ${RULES_IN_TWO_COLUMNS}`}
  >
    <div>
      {label && <p className={`${EYEBROW} mb-3`}>{label}</p>}
      <GuideHeading as="h2" id={id} title={title} />
      <p className={`${BODY} mt-3 max-w-3xl`}>{intro}</p>
      <SectionOpener id={id} />
    </div>
    {children}
  </section>
);
