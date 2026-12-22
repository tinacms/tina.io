'use client';

import { useState } from 'react';
import { SegmentedToggle } from '@/component/ui/SegmentedToggle';

/** A live SegmentedToggle for the style guide; `fill` stretches it to its container. */
export const SegmentedToggleExample = ({
  fill = false,
}: {
  fill?: boolean;
}) => {
  const [period, setPeriod] = useState<'monthly' | 'annually'>('monthly');
  return (
    <div className={fill ? 'w-full' : 'w-full max-w-xs'}>
      <SegmentedToggle
        label="Billing period"
        options={[
          { value: 'monthly', label: 'Monthly' },
          { value: 'annually', label: 'Annually' },
        ]}
        value={period}
        onChange={setPeriod}
        fill
      />
    </div>
  );
};
