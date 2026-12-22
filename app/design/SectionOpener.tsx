import type { ReactNode } from 'react';
import { BUTTON_LEVEL_GUIDE } from '@/component/styles/buttons.guide';
import {
  BODY,
  CAPTION,
  CARD_TITLE,
  CODE,
  PAGE_TITLE,
  SECTION_TITLE,
  SUB_HEADING,
} from '@/component/styles/typography';
import { Button } from '@/component/ui/Button';

/** The heading and body roles the type scale shows, largest first. */
const SCALE = [
  { name: 'PAGE_TITLE', role: PAGE_TITLE },
  { name: 'SECTION_TITLE', role: SECTION_TITLE },
  { name: 'CARD_TITLE', role: CARD_TITLE },
  { name: 'SUB_HEADING', role: SUB_HEADING },
  { name: 'BODY', role: BODY },
  { name: 'CAPTION', role: CAPTION },
];

/** “Aa” in each role, its name underneath. */
const TypeScale = () => (
  <div className="flex flex-wrap items-baseline gap-8">
    {SCALE.map(({ name, role }) => (
      <div key={name} className="grid justify-items-start gap-2">
        <span className={role}>Aa</span>
        <span className={CODE}>{name}</span>
      </div>
    ))}
  </div>
);

/** The three button levels, side by side. */
const ButtonLevels = () => (
  <div className="flex flex-wrap items-center gap-4">
    {BUTTON_LEVEL_GUIDE.map((g) => (
      <Button key={g.level} level={g.level}>
        {g.example}
      </Button>
    ))}
  </div>
);

/** Each section's graphic, keyed by the section's id. */
const GRAPHICS: Record<string, () => ReactNode> = {
  typography: TypeScale,
  buttons: ButtonLevels,
};

export type SectionOpenerProps = {
  /** The section's id; a section without a graphic opens on its intro alone. */
  id: string;
};

/** Show the type scale or button levels below the section intro. */
export const SectionOpener = ({ id }: SectionOpenerProps) => {
  const Graphic = GRAPHICS[id];
  if (!Graphic) {
    return null;
  }
  return (
    <div className="mt-8">
      <Graphic />
    </div>
  );
};
