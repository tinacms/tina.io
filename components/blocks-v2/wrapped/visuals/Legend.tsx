import { DATA, type DataColour } from '@/component/styles/data';
import { LABEL } from '@/component/styles/typography';
import { cn } from '@/lib/utils';

export const Legend = ({
  items,
}: {
  items: { name?: string; colour: DataColour }[];
}) => (
  <ul className="flex flex-wrap gap-x-5 gap-y-1">
    {items.map(({ name, colour }) => (
      <li key={colour} className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={cn(DATA[colour], 'size-3 rounded-sm bg-current')}
        />
        <span className={LABEL}>{name}</span>
      </li>
    ))}
  </ul>
);
