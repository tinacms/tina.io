import { FOCUS_RING } from '@/component/styles/buttons';
import { CAPTION, LABEL, LINK } from '@/component/styles/typography';
import { formatValue } from '../format';

export type Table = { headings: string[]; rows: (string | number)[][] };

/** The chart's data as a table, for screen readers and anyone checking. */
export const NumbersTable = ({
  table,
  unit,
  name,
}: {
  table: Table;
  unit?: string;
  name?: string;
}) => (
  <details>
    <summary className={`${FOCUS_RING} w-fit cursor-pointer rounded`}>
      <span className={`${CAPTION} ${LINK}`}>Show the numbers</span>
    </summary>
    <div className="overflow-x-auto pt-3">
      <table className="w-full text-left">
        <caption className="sr-only">{name}</caption>
        <thead>
          <tr className="border-b border-slate-200">
            {table.headings.map((heading) => (
              <th key={heading} scope="col" className="py-1 pr-4">
                <span className={LABEL}>{heading}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map(([label, ...cells]) => (
            <tr key={label} className="border-b border-slate-100">
              <th scope="row" className="py-1 pr-4">
                <span className={CAPTION}>{label}</span>
              </th>
              {cells.map((cell, i) => (
                <td key={table.headings[i + 1]} className="py-1 pr-4">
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
