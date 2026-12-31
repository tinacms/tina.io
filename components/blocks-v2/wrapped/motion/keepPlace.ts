/**
 * Runs a change to the page's layout, then scrolls back to what was being read.
 * Pinned scenes are much taller with motion than without, so turning it on or
 * off would otherwise leave the reader in a different section. Someone inside a
 * pinned scene lands at its start, where all of it is on screen or about to be.
 */
export const keepPlace = (change: () => void) => {
  const middle = window.innerHeight / 2;
  const isRead = (element: Element) => {
    const { top, bottom } = element.getBoundingClientRect();
    return top <= middle && bottom > middle;
  };
  const tracks = Array.from(document.querySelectorAll('.pin-track'));
  const track = tracks.find(isRead);
  const read =
    track ??
    Array.from(document.querySelectorAll('section, footer')).find(isRead);
  if (!read) {
    change();
    return;
  }

  // Under a pinned scene in the same section, only the bottom edge stays true.
  const isUnderTrack = tracks.some(
    (other) =>
      read !== other &&
      read.contains(other) &&
      other.getBoundingClientRect().bottom <= middle,
  );
  const edge = isUnderTrack ? 'bottom' : 'top';
  const before = read.getBoundingClientRect()[edge];
  change();
  const place = track ? Math.max(0, before) : before;
  window.scrollBy({
    top: read.getBoundingClientRect()[edge] - place,
    behavior: 'instant',
  });
};
