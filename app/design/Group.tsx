import type { ReactNode } from 'react';
import { BODY_SMALL, CARD_TITLE } from '@/component/styles/typography';
import { COMPONENT_BLOCK_IDS, ComponentBlock } from './ComponentBlock';

export type GroupProps = {
  /** The anchor the index jumps to, when the group has one. */
  id?: string;
  title: string;
  intro?: string;
  children: ReactNode;
};

/** Each group opens with a heading and optional intro. ComponentBlock frames live examples. */
export const Group = ({ id, title, intro, children }: GroupProps) => {
  if (id && COMPONENT_BLOCK_IDS.has(id)) {
    return (
      <ComponentBlock id={id} title={title} intro={intro}>
        {children}
      </ComponentBlock>
    );
  }
  return (
    <div id={id} className="grid min-w-0 scroll-mt-24 gap-4">
      <div>
        <h3 className={CARD_TITLE}>{title}</h3>
        {intro && <p className={`${BODY_SMALL} mt-1 max-w-3xl`}>{intro}</p>}
      </div>
      {children}
    </div>
  );
};
