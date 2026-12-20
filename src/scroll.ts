import Lenis from 'lenis';

type Gesture = Pick<WheelEvent, 'defaultPrevented' | 'shiftKey' | 'ctrlKey'> & {
  touches?: Pick<TouchList, 'length'>;
};

export function smoothGesture(event: Gesture, deltaX: number, deltaY: number) {
  return (
    !event.defaultPrevented &&
    !event.shiftKey &&
    !event.ctrlKey &&
    (event.touches?.length ?? 0) < 2 &&
    Math.abs(deltaY) >= Math.abs(deltaX)
  );
}

export function enableSmoothScroll() {
  const scroll = new Lenis({
    autoRaf: true,
    lerp: 0.065,
    syncTouch: true,
    syncTouchLerp: 0.065,
    virtualScroll: ({ event, deltaX, deltaY }) => smoothGesture(event, deltaX, deltaY),
  });

  // Let one animation own the scroll, while preserving fragment history and keyboard focus.
  function navigate(event: MouseEvent) {
    if (
      event.defaultPrevented ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || link.target || !link.hash) return;
    const section = document.getElementById(link.hash.slice(1));
    if (!section) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(history.state, '', link.hash);
    section.focus({ preventScroll: true });
    scroll.scrollTo(section, { duration: 1.1, easing: (t) => t * t * (3 - 2 * t) });
  }

  function cancelInertia() {
    scroll.stop();
    scroll.start();
  }

  document.addEventListener('click', navigate);
  window.addEventListener('popstate', cancelInertia);
  return () => {
    document.removeEventListener('click', navigate);
    window.removeEventListener('popstate', cancelInertia);
    scroll.destroy();
  };
}
