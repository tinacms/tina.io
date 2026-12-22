'use client';

import { MoonStar, Sun } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useLayoutEffect, useRef } from 'react';
import { ICON_BUTTON } from '@/component/styles/buttons';
import { DECOR } from '@/component/styles/typography';

const useHomeTheme = () => {
  const params = useSearchParams();
  return {
    dark: params.get('theme') === 'dark',
    // Embedded preview browsers can request reduced motion for every page.
    previewMotion:
      process.env.NODE_ENV === 'development' &&
      params.get('previewMotion') === '1',
  };
};

/** Keep the experiment in the URL so a reviewer can share either version. */
const togglePreview = () => {
  const url = new URL(window.location.href);
  if (url.searchParams.get('theme') === 'dark') {
    url.searchParams.delete('theme');
  } else {
    url.searchParams.set('theme', 'dark');
  }
  window.history.replaceState(null, '', url);
};

export const HomeThemeButton = () => {
  const { dark } = useHomeTheme();
  const action = dark ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <button
      type="button"
      aria-label={action}
      title={action}
      className={`${ICON_BUTTON} relative`}
      onClick={togglePreview}
    >
      <MoonStar
        aria-hidden="true"
        className={dark ? 'opacity-0' : 'opacity-100'}
      />
      <Sun
        aria-hidden="true"
        className={`absolute ${dark ? 'opacity-100' : 'opacity-0'}`}
      />
    </button>
  );
};

/** One backdrop for both navigation layouts, independent of the guide preference. */
export const HomeSky = () => {
  const { dark, previewMotion } = useHomeTheme();
  const sky = useRef<HTMLDivElement>(null);
  const previous = useRef(dark);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', dark);
    const changed = previous.current !== dark;
    previous.current = dark;
    if (
      !changed ||
      (!previewMotion &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }
    // Apply both changes before the next paint so reversing the switch
    // continues from the current colors. Restore normal hover timing after.
    root.setAttribute('data-home-fade', '');
    const animations = sky.current.getAnimations({ subtree: true });
    let active = true;
    Promise.allSettled(animations.map((animation) => animation.finished)).then(
      () => {
        if (active) {
          root.removeAttribute('data-home-fade');
        }
      },
    );
    return () => {
      active = false;
      root.removeAttribute('data-home-fade');
    };
  }, [dark, previewMotion]);

  useLayoutEffect(
    () => () => {
      document.documentElement.classList.remove('dark');
    },
    [],
  );

  return (
    <div
      ref={sky}
      aria-hidden="true"
      className={DECOR.homeSky}
      data-night={dark}
      data-preview-motion={previewMotion || undefined}
    >
      <div data-stars="" />
    </div>
  );
};
