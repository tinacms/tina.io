import { MotionGlobalConfig } from 'framer-motion';
import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

/**
 * Whether things on the page may move. It follows the reader's system setting,
 * live. A page with a motion control (`takeMotionControl`) lets them choose
 * for themselves, and everything that reads this obeys.
 *
 * CSS gets the same answer from the `moving:` and `still:` variants in
 * styles/tailwind.css, which read `data-motion` on the root element.
 */

type Change = () => void;

const REDUCE = '(prefers-reduced-motion: reduce)';
const REMEMBERED = 'motion-choice';

const listeners = new Set<Change>();
let system: MediaQueryList | undefined;
/** What the reader asked for, or null to follow their system. */
let choice: boolean | null = null;
let switched = false;
/** Set while a page has a motion control. Runs a change that moves the page. */
let around: ((change: Change) => void) | undefined;

/** For event handlers. Components use the hook, so they notice a change. */
export const motionAllowed = () => choice ?? !window.matchMedia(REDUCE).matches;

/** True once motion has been turned on or off since the page loaded. */
export const motionSwitched = () => switched;

const notify = () => {
  listeners.forEach((listener) => {
    listener();
  });
};

const paint = () => {
  if (around) {
    document.documentElement.dataset.motion = motionAllowed() ? 'on' : 'off';
    MotionGlobalConfig.skipAnimations = !motionAllowed();
  }
};

/** Private windows can refuse storage. Then the choice lasts for the page. */
const remember = (value: boolean | null) => {
  try {
    if (value === null) {
      sessionStorage.removeItem(REMEMBERED);
    } else {
      sessionStorage.setItem(REMEMBERED, value ? 'on' : 'off');
    }
  } catch {}
};

const recall = () => {
  try {
    const value = sessionStorage.getItem(REMEMBERED);
    return value ? value === 'on' : null;
  } catch {
    return null;
  }
};

const change = (next: boolean | null) => {
  choice = next;
  switched = true;
  const run = around ?? ((apply: Change) => apply());
  // CSS first, then React, so components measure the new layout.
  run(paint);
  run(() => flushSync(notify));
};

/** The latest word wins, so a new system setting replaces an older choice. */
const followSystem = () => {
  remember(null);
  change(null);
};

const subscribe = (listener: Change) => {
  if (!system) {
    system = window.matchMedia(REDUCE);
    system.addEventListener('change', followSystem);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The reader's own choice, kept for the rest of their visit. */
export const allowMotion = (allowed: boolean) => {
  remember(allowed);
  change(allowed);
};

/**
 * For the one motion control on a page. `keepPlace` runs a change that can
 * move the page. Returns the clean-up, after which the system setting rules
 * again.
 */
export const takeMotionControl = (keepPlace: (change: Change) => void) => {
  around = keepPlace;
  switched = false;
  choice = recall();
  keepPlace(paint);
  notify();
  return () => {
    around = undefined;
    choice = null;
    switched = false;
    delete document.documentElement.dataset.motion;
    MotionGlobalConfig.skipAnimations = false;
    notify();
  };
};

/** False on the server and until the page is ready, so nothing moves early. */
export const useMotionAllowed = () =>
  useSyncExternalStore(subscribe, motionAllowed, () => false);
