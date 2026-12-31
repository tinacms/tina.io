import { ChevronDown } from 'lucide-react';
import { FOCUS_RING } from '@/component/styles/buttons';
import { CAPTION, LABEL, LINK } from '@/component/styles/typography';
import { formatValue } from '../format';

export type Table = {
  name?: string;
  unit?: string;
  headings: string[];
  rows: (string | number)[][];
};

/** The picture's data as a table, for screen readers and anyone checking. */
export const NumbersTable = ({
  table: { name, unit, headings, rows },
}: {
  table: Table;
}) => (
  <details className="group/numbers w-full">
    <summary
      className={`${FOCUS_RING} mx-auto flex w-fit cursor-pointer list-none items-center gap-1 rounded px-2 py-1 [&::-webkit-details-marker]:hidden`}
    >
      <span className={`${CAPTION} ${LINK}`}>
        <span className="group-open/numbers:hidden">Show the numbers</span>
        <span className="hidden group-open/numbers:inline">
          Hide the numbers
        </span>
      </span>
      {/* Points where the table will go: down to open, up to close. */}
      <ChevronDown
        aria-hidden="true"
        className="size-4 group-open/numbers:rotate-180 moving:transition-transform"
      />
    </summary>
    <div className="mx-auto max-h-72 w-fit max-w-full overflow-auto pt-3">
      <table className="text-left">
        <caption className="sr-only">{name}</caption>
        <thead>
          <tr>
            {headings.map((heading) => (
              <th key={heading} scope="col" className="py-1 pr-8">
                <span className={LABEL}>{heading}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, ...cells]) => (
            <tr key={label}>
              <th scope="row" className="py-1 pr-8">
                <span className={CAPTION}>{label}</span>
              </th>
              {cells.map((cell, i) => (
                <td key={headings[i + 1]} className="py-1 pr-8">
                  <span className={CAPTION}>
                    {typeof cell === 'number' ? formatValue(cell, unit) : cell}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </details>
);
