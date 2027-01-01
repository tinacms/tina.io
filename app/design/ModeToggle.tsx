'use client';

import { Moon, Sun } from 'lucide-react';
import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react';
import { SegmentedToggle } from '@/component/ui/SegmentedToggle';
import {
  applyMode,
  chooseMode,
  clearMode,
  currentMode,
  type Mode,
  subscribeToMode,
} from './mode';

/** useLayoutEffect in the browser, so the mode lands before paint; no SSR warning. */
const useBrowserLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** The server can't know the visitor's mode; the head script already set it. */
const serverMode = (): Mode | null => null;

/** The sidebar and phone menu share the same stored or system theme. */
export const ModeToggle = () => {
  const mode = useSyncExternalStore(subscribeToMode, currentMode, serverMode);

  useBrowserLayoutEffect(() => {
    if (mode) {
      applyMode(mode);
    }
  }, [mode]);

  // Leaving /design leaves nothing dark: only /design has a mode.
  useBrowserLayoutEffect(() => clearMode, []);

  return (
    <div className="min-w-0 max-w-48 flex-1 lg:mx-3 lg:max-w-none lg:flex-none">
      <SegmentedToggle<Mode>
        label="Color theme"
        options={[
          { value: 'light', label: 'Light', icon: <Sun className="size-4" /> },
          { value: 'dark', label: 'Dark', icon: <Moon className="size-4" /> },
        ]}
        value={mode}
        onChange={chooseMode}
        fill
      />
    </div>
  );
};
