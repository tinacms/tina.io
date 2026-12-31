import { type MotionStyle, motion } from 'framer-motion';
import { tinaField } from 'tinacms/dist/react';
import { BODY, CARD_TITLE, STAT } from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import type { StatText } from '../types';
import { withEditButtons } from './EditButton';
import { RollingNumber } from './RollingNumber';

type SceneHeadingProps = {
  data: StatText;
  /** `beside` is for a heading with a picture on its left. */
  align?: 'center' | 'left' | 'right' | 'beside';
  className?: string;
  /** For scenes that bring the number or the detail in themselves. */
  statStyle?: MotionStyle;
  detailStyle?: MotionStyle;
};

const ALIGN = {
  center: 'items-center text-center',
  left: 'items-start text-left',
  beside: 'items-center text-center md:items-start md:text-left',
  right: 'items-start text-left xl:items-end xl:text-right',
};

/** The number, the sentence it finishes and a line of detail. */
export const SceneHeading = ({
  data,
  align = 'center',
  className,
  statStyle,
  detailStyle,
}: SceneHeadingProps) => (
  <div className={cn('flex flex-col gap-3', ALIGN[align], className)}>
    <h2 className={cn('flex flex-col gap-2', ALIGN[align])}>
      <motion.span
        className={STAT}
        style={statStyle}
        data-tina-field={tinaField(data, 'stat')}
      >
        <RollingNumber>{data.stat}</RollingNumber>
      </motion.span>{' '}
      <span
        className={`${CARD_TITLE} max-w-2xl`}
        data-tina-field={tinaField(data, 'meaning')}
      >
        {withEditButtons(data.meaning)}
      </span>
    </h2>
    {data.detail && (
      <motion.p
        className={`${BODY} max-w-xl`}
        style={detailStyle}
        data-tina-field={tinaField(data, 'detail')}
      >
        {data.detail}
      </motion.p>
    )}
  </div>
);
