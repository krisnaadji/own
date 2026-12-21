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

export function curtainPosition(y: number, projectHeight: number, viewport: number) {
  const start = Math.max(0, projectHeight - viewport);
  return {
    progress: Math.max(0, Math.min(1, (y - start) / viewport)),
    offset: Math.min(0, start + viewport - y),
  };
}

export function enableSmoothScroll(reduced: boolean, paused: boolean) {
  const site = document.getElementById('projects')!;
  const about = document.getElementById('about')!;
  const runway = document.getElementById('runway')!;
  const curtain = document.getElementById('curtain')!;
  const shade = document.getElementById('shade')!;
  let height = 0,
    viewport = 0;
  const scroll =
    reduced || paused
      ? null
      : new Lenis({
          autoRaf: true,
          lerp: 0.065,
          syncTouch: true,
          syncTouchLerp: 0.065,
          virtualScroll: ({ event, deltaX, deltaY }) => smoothGesture(event, deltaX, deltaY),
        });

  function reveal() {
    const { progress, offset } = curtainPosition(window.scrollY, height, viewport);
    curtain.style.transform = 'translate3d(0,' + (progress - 1) * 100 + '%,0)';
    about.style.transform = 'translateY(' + offset + 'px)';
    shade.style.opacity = String(progress * 0.32);
    curtain.inert = !reduced && progress === 0;
    site.inert = !reduced && progress === 1;
  }

  function measure() {
    height = site.offsetHeight;
    viewport = window.innerHeight;
    site.style.top = Math.min(0, viewport - height) + 'px';
    runway.style.height = about.offsetHeight + 'px';
    scroll?.resize();
    reveal();
  }

  function go(toAbout: boolean, immediate = false) {
    const top = toAbout ? height : 0;
    const target = toAbout ? about : site;
    const focus = () => {
      reveal();
      target.focus({ preventScroll: true });
    };
    if (!scroll) {
      window.scrollTo({ top, behavior: 'instant' });
      focus();
    } else {
      scroll.scrollTo(top, {
        immediate,
        duration: 1.1,
        easing: (t) => t * t * (3 - 2 * t),
        onComplete: focus,
      });
    }
  }

  // Sticky and transformed sections don't have useful native anchor offsets.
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
    if (link.hash !== '#projects' && link.hash !== '#about') return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(history.state, '', link.hash);
    go(link.hash === '#about');
  }

  function cancelInertia() {
    scroll?.stop();
    scroll?.start();
  }

  function onFocus(event: FocusEvent) {
    if (!scroll || !(event.target instanceof HTMLElement) || !event.target.matches(':focus-visible')) return;
    const bounds = event.target.getBoundingClientRect();
    if (event.target === about) return;
    if (about.contains(event.target)) {
      const delta = bounds.bottom > viewport ? bounds.bottom - viewport + 12 : Math.min(0, bounds.top - 12);
      if (delta || window.scrollY < height)
        scroll.scrollTo(Math.max(height, window.scrollY + delta), { immediate: true });
    } else if (site.contains(event.target) && window.scrollY > height - viewport) {
      scroll.scrollTo(0, { immediate: true });
    }
  }

  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(site);
  observer.observe(about);
  window.addEventListener('resize', measure);
  window.addEventListener('scroll', reveal, { passive: true });
  document.addEventListener('focusin', onFocus);
  document.addEventListener('click', navigate);
  window.addEventListener('popstate', cancelInertia);
  return {
    go,
    destroy() {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', reveal);
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('click', navigate);
      window.removeEventListener('popstate', cancelInertia);
      scroll?.destroy();
    },
  };
}
