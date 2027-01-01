import type { ReactNode } from 'react';
import { BODY_SMALL, LINE } from '@/component/styles/typography';
import { GuideHeading } from './GuideHeading';

/** The groups on /design that each show one component, by their anchor. */
export const COMPONENT_BLOCK_IDS = new Set([
  'text-links',
  'social-links',
  'section-navigation',
  'pagination',
  'neutral-outline',
  'command-field',
  'menus',
  'segmented-toggles',
  'tabs',
  'button-groups',
  'button-states',
  'icon-buttons',
]);

export type ComponentBlockProps = {
  /** The anchor the index jumps to. */
  id: string;
  title: string;
  intro?: string;
  /** The component's live examples. */
  children: ReactNode;
};

/** The heading and description introduce the live examples below them. */
export const ComponentBlock = ({
  id,
  title,
  intro,
  children,
}: ComponentBlockProps) => (
  <div id={id} className="grid min-w-0 scroll-mt-24 gap-5">
    <div>
      <GuideHeading as="h3" id={id} title={title} />
      {intro && <p className={`${BODY_SMALL} mt-1 max-w-3xl`}>{intro}</p>}
    </div>
    <div
      className={`grid w-full min-w-0 justify-items-center gap-4 rounded-xl border ${LINE.subtle} p-8`}
    >
      {children}
    </div>
  </div>
);
