import { Monitor, Smartphone } from 'lucide-react';
import { tinaField } from 'tinacms/dist/react';
import { DATA, type DataColour } from '@/component/styles/data';
import { BODY_SMALL, CARD_TITLE } from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import type { OutOfHundredData } from './types';

const Mark = ({ icon }: { icon?: string }) => {
  if (icon === 'desktop') {
    return <Monitor className="size-full" />;
  }
  if (icon === 'phone') {
    return <Smartphone className="size-full" />;
  }
  return <span className="block size-full rounded-full bg-current" />;
};

/** A percentage drawn as 100 things, so the reader can see the share. */
export const OutOfHundred = ({ data }: { data: OutOfHundredData }) => {
  const groups = data.groups ?? [];
  const colourOf = (colour?: string) =>
    DATA[(colour as DataColour) ?? 'context'] ?? DATA.context;
  const marks = groups.flatMap((group) =>
    Array.from({ length: Math.round(group.value ?? 0) }, (_, i) => ({
      id: `${group.label}-${i}`,
      group,
    })),
  );

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
      <div
        aria-hidden="true"
        className="grid w-full max-w-72 shrink-0 grid-cols-10 gap-1.5"
      >
        {marks.map(({ id, group }) => (
          <span
            key={id}
            className={cn(colourOf(group.colour), 'aspect-square')}
          >
            <Mark icon={group.icon} />
          </span>
        ))}
      </div>
      <ul className="flex flex-col gap-4">
        {groups.map((group) => (
          <li
            key={group.label}
            className="flex items-start gap-3"
            data-tina-field={tinaField(group as never, 'label')}
          >
            <span
              aria-hidden="true"
              className={cn(colourOf(group.colour), 'mt-2 size-4 shrink-0')}
            >
              <Mark icon={group.icon} />
            </span>
            <span className="flex flex-col">
              <span className={CARD_TITLE}>{group.value}</span>
              <span className={BODY_SMALL}>{group.label}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
