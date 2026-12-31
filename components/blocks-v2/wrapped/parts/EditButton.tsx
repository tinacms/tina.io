import { Fragment } from 'react';
import { SURFACE } from '@/component/styles/typography';

/** TinaCMS's own edit icon, from the `tinacms` package. */
const EDIT_ICON =
  'M24.3324 8.96875C24.754 9.42578 25 9.95312 25 10.5859C25 11.2188 24.754 11.7461 24.3324 12.168L11.9634 24.543L7.85212 25C7.57101 25 7.36018 24.9297 7.21962 24.7188C7.04392 24.543 6.97365 24.332 7.00878 24.0508L7.46559 20.043L19.8346 7.66797C20.2562 7.24609 20.7833 7 21.4158 7C22.0483 7 22.5754 7.24609 23.0322 7.66797L24.3324 8.96875ZM11.1903 22.9258L20.3968 13.7148L18.2884 11.6055L9.08199 20.8164L8.80088 23.207L11.1903 22.9258ZM23.1376 10.9727C23.243 10.8672 23.3133 10.7266 23.3133 10.5859C23.3133 10.4453 23.243 10.3047 23.1376 10.1641L21.8375 8.86328C21.6969 8.75781 21.5564 8.6875 21.4158 8.6875C21.2753 8.6875 21.1347 8.75781 21.0293 8.86328L19.4832 10.4102L21.5915 12.5195L23.1376 10.9727Z';

/** `someone hit [Edit]`: the words in brackets are drawn as buttons. */
const BRACKETS = /\[([^\]]+)\]/;

/** For places that can't draw a button, like screen reader text. */
export const withoutButtons = (text?: string | null) =>
  (text ?? '').replace(new RegExp(BRACKETS, 'g'), '$1');

/** The TinaCMS edit button, as a picture of one inside a sentence. */
const EditButton = ({ children }: { children: string }) => (
  <span
    className={`${SURFACE.brandSolid} inline-block whitespace-nowrap rounded-lg pl-1.5 pr-3 shadow-md`}
  >
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className="inline-block size-[1.3em] fill-current align-[-0.3em]"
    >
      <path d={EDIT_ICON} />
    </svg>
    {children}
  </span>
);

export const withEditButtons = (text?: string | null) =>
  // Splitting on a group keeps it, so every second part was in brackets.
  (text ?? '')
    .split(BRACKETS)
    .map((part, i) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: the parts never reorder
      <Fragment key={i}>
        {i % 2 ? <EditButton>{part}</EditButton> : part}
      </Fragment>
    ));
