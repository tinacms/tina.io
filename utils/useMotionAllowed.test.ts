const mockConfig = { skipAnimations: false };
// Framer Motion doesn't load in this version of jsdom. `doMock`, because
// hoisting `mock` breaks ts-jest with our version of TypeScript.
jest.doMock('framer-motion', () => ({ MotionGlobalConfig: mockConfig }));

type Store = typeof import('./useMotionAllowed');

const root = document.documentElement;

/** A fresh page load, with a system setting the test can change. */
const load = (reduce: boolean) => {
  const system = {
    matches: reduce,
    listener: undefined as (() => void) | undefined,
    addEventListener: (_: string, listener: () => void) => {
      system.listener = listener;
    },
  };
  window.matchMedia = (() => system) as any;
  jest.resetModules();
  const store: Store = require('./useMotionAllowed');
  // Stands in for a mounted component, which is what listens to the system.
  const { act, createElement } = require('react');
  const { createRoot } = require('react-dom/client');
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  const seen: boolean[] = [];
  const Scene = () => {
    seen.push(store.useMotionAllowed());
    return null;
  };
  act(() =>
    createRoot(document.createElement('div')).render(createElement(Scene)),
  );
  return {
    store,
    seen: () => seen[seen.length - 1],
    act,
    setSystem: (matches: boolean) =>
      act(() => {
        system.matches = matches;
        system.listener?.();
      }),
  };
};

const inPlace = (change: () => void) => change();

beforeEach(() => {
  sessionStorage.clear();
  delete root.dataset.motion;
});

describe('useMotionAllowed', () => {
  it('follows the system setting, live, on a page with no control', () => {
    const page = load(true);
    expect(page.seen()).toBe(false);
    page.setSystem(false);
    expect(page.seen()).toBe(true);
    expect(root.dataset.motion).toBeUndefined();
  });

  it('lets the reader turn motion on, and remembers it for the visit', () => {
    const page = load(true);
    page.act(() => {
      page.store.takeMotionControl(inPlace);
    });
    expect(root.dataset.motion).toBe('off');
    page.act(() => page.store.allowMotion(true));
    expect(page.seen()).toBe(true);
    expect(root.dataset.motion).toBe('on');

    const reloaded = load(true);
    reloaded.act(() => {
      reloaded.store.takeMotionControl(inPlace);
    });
    expect(reloaded.seen()).toBe(true);
    expect(reloaded.store.motionSwitched()).toBe(false);
  });

  it('drops an older choice when the system setting changes', () => {
    const page = load(false);
    page.act(() => {
      page.store.takeMotionControl(inPlace);
    });
    page.act(() => page.store.allowMotion(true));
    page.setSystem(true);
    expect(page.seen()).toBe(false);
    expect(root.dataset.motion).toBe('off');
    expect(sessionStorage.length).toBe(0);
  });

  it('goes back to the system setting when the control leaves', () => {
    const page = load(false);
    let leave: () => void;
    page.act(() => {
      leave = page.store.takeMotionControl(inPlace);
    });
    page.act(() => page.store.allowMotion(false));
    expect(page.seen()).toBe(false);
    expect(mockConfig.skipAnimations).toBe(true);
    page.act(() => leave());
    expect(page.seen()).toBe(true);
    expect(root.dataset.motion).toBeUndefined();
    expect(mockConfig.skipAnimations).toBe(false);
  });
});
