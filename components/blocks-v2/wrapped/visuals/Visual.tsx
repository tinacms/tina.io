import { tinaField } from 'tinacms/dist/react';
import { SUB_HEADING } from '@/component/styles/typography';
import { BeforeAfter } from './BeforeAfter';
import { Columns } from './Columns';
import { GlobeRanking } from './GlobeRanking';
import { NumbersTable, type Table } from './NumbersTable';
import { OutOfHundred } from './OutOfHundred';
import { Ranking } from './Ranking';
import { Trend } from './Trend';
import type {
  BeforeAfterData,
  ColumnsData,
  GlobeData,
  OutOfHundredData,
  RankingData,
  TrendData,
} from './types';

/** Tina names each template's type after the path to it. */
const PREFIX = 'PageBlocksWrappedStatVisuals';

type VisualData = { __typename?: string; takeaway?: string; unit?: string };

const draw = (
  visual: VisualData,
): { chart: React.ReactNode; table?: Table } | null => {
  switch (visual.__typename?.replace(PREFIX, '')) {
    case 'Columns': {
      const data = visual as ColumnsData;
      return {
        chart: <Columns data={data} />,
        table: {
          headings: ['When', 'Value'],
          rows: (data.columns ?? []).map((c) => [c.label, c.value]),
        },
      };
    }
    case 'Trend': {
      const data = visual as TrendData;
      const two = Boolean(data.compareName);
      return {
        chart: <Trend data={data} />,
        table: {
          headings: [
            'When',
            data.leadName || 'Value',
            ...(two ? [data.compareName] : []),
          ],
          rows: (data.points ?? []).map((p) => [
            p.label,
            p.value,
            ...(two ? [p.compareValue] : []),
          ]),
        },
      };
    }
    case 'BeforeAfter': {
      const data = visual as BeforeAfterData;
      return {
        chart: <BeforeAfter data={data} />,
        table: {
          headings: ['What', data.beforeName, data.afterName],
          rows: (data.rows ?? []).map((r) => [r.label, r.before, r.after]),
        },
      };
    }
    // The last three already print every value beside its label.
    case 'Ranking':
      return { chart: <Ranking data={visual as RankingData} /> };
    case 'OutOfHundred':
      return { chart: <OutOfHundred data={visual as OutOfHundredData} /> };
    case 'Globe':
      return { chart: <GlobeRanking data={visual as GlobeData} /> };
    default:
      return null;
  }
};

/** A chart under the sentence it proves. */
export const Visual = ({ data }: { data: VisualData }) => {
  const drawn = draw(data);
  if (!drawn) {
    return null;
  }
  return (
    <figure className="flex flex-col gap-6">
      {data.takeaway && (
        <figcaption
          className={SUB_HEADING}
          data-tina-field={tinaField(data as never, 'takeaway')}
        >
          {data.takeaway}
        </figcaption>
      )}
      {drawn.chart}
      {drawn.table && (
        <NumbersTable
          table={drawn.table}
          unit={data.unit}
          name={data.takeaway}
        />
      )}
    </figure>
  );
};
