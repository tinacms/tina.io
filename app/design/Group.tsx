import type { ReactNode } from 'react';
import { BODY_SMALL } from '@/component/styles/typography';
import { COMPONENT_BLOCK_IDS, ComponentBlock } from './ComponentBlock';
import { GuideHeading } from './GuideHeading';

export type GroupProps = {
  /** The anchor the index jumps to. */
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
};

/** Each group opens with a heading and optional intro. ComponentBlock frames live examples. */
export const Group = ({ id, title, intro, children }: GroupProps) => {
  if (COMPONENT_BLOCK_IDS.has(id)) {
    return (
      <ComponentBlock id={id} title={title} intro={intro}>
        {children}
      </ComponentBlock>
    );
  }
  return (
    <div id={id} className="grid min-w-0 scroll-mt-24 gap-4">
      <div>
        <GuideHeading as="h3" id={id} title={title} />
        {intro && <p className={`${BODY_SMALL} mt-1 max-w-3xl`}>{intro}</p>}
      </div>
      {children}
    </div>
  );
};
