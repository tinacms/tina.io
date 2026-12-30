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
  <details className="w-full">
    <summary
      className={`${FOCUS_RING} mx-auto w-fit cursor-pointer list-none rounded px-2 py-1`}
    >
      <span className={`${CAPTION} ${LINK}`}>Show the numbers</span>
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
