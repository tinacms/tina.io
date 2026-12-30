import { type MotionValue, useMotionValue, useTransform } from 'framer-motion';
import { type RefObject, useEffect } from 'react';

type Box = { x: number; y: number; width: number };
type Boxes = { picture: Box; detail: Box; closeUp: Box };

/** Where an element sits in its stage, before any transform. */
const boxIn = (element: HTMLElement, stage: HTMLElement): Box => {
  let x = 0;
  let y = 0;
  let at: HTMLElement | null = element;
  while (at && at !== stage) {
    x += at.offsetLeft;
    y += at.offsetTop;
    at = at.offsetParent as HTMLElement | null;
  }
  return { x, y, width: element.offsetWidth };
};

/**
 * Moves a camera from a whole picture into one detail of it. `closeUp` is the
 * detail at its final size. It starts shrunk into the gap left for it
 * (`detail`), and both grow together as `zoom` goes from 0 to 1.
 *
 * Without `zoom` to follow (`enabled` off) nothing is transformed.
 */
export const useZoomInto = (
  refs: Record<'stage' | keyof Boxes, RefObject<HTMLElement>>,
  zoom: MotionValue<number>,
  enabled: boolean,
) => {
  const { stage, picture, detail, closeUp } = refs;
  const boxes = useMotionValue<Boxes | null>(null);

  useEffect(() => {
    const frame = stage.current;
    if (!enabled || !frame) {
      boxes.set(null);
      return;
    }
    const measure = () => {
      if (picture.current && detail.current && closeUp.current) {
        boxes.set({
          picture: boxIn(picture.current, frame),
          detail: boxIn(detail.current, frame),
          closeUp: boxIn(closeUp.current, frame),
        });
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    [stage, picture, detail, closeUp].forEach(({ current }) => {
      if (current) {
        observer.observe(current);
      }
    });
    return () => observer.disconnect();
  }, [stage, picture, detail, closeUp, enabled, boxes]);

  const view = useTransform(() => {
    const box = boxes.get();
    const share = zoom.get();
    if (!box) {
      return null;
    }
    const full = box.closeUp.width / box.detail.width;
    // Equal scrolling multiplies the size by an equal amount.
    const scale = full ** share;
    const moved = (scale - 1) / (full - 1);
    const x = box.detail.x + (box.closeUp.x - box.detail.x) * moved;
    const y = box.detail.y + (box.closeUp.y - box.detail.y) * moved;
    return { box, full, scale, x, y };
  });

  // Both need `origin-top-left`.
  const pictureTransform = useTransform(view, (now) => {
    if (!now) {
      return 'none';
    }
    const { box, scale, x, y } = now;
    const left = x - box.picture.x - (box.detail.x - box.picture.x) * scale;
    const top = y - box.picture.y - (box.detail.y - box.picture.y) * scale;
    return `translate(${left}px, ${top}px) scale(${scale})`;
  });
  const closeUpTransform = useTransform(view, (now) =>
    now
      ? `translate(${now.x - now.box.closeUp.x}px, ${now.y - now.box.closeUp.y}px) scale(${now.scale / now.full})`
      : 'none',
  );

  return { pictureTransform, closeUpTransform };
};
