import { useLayoutEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { diskGesture, overDrive } from './workbench';

export function useDiskDrag(insert: (index: number) => void, disabled: boolean) {
  const cancel = useRef<() => void>(undefined);
  const suppressClick = useRef(false);
  useLayoutEffect(() => () => cancel.current?.(), [disabled]);

  function grab(event: ReactPointerEvent<HTMLButtonElement>, index: number) {
    if (disabled || !event.isPrimary || event.button !== 0) return;
    cancel.current?.();
    suppressClick.current = false;
    const source: HTMLButtonElement = event.currentTarget;
    const { clientX: x, clientY: y, pointerId, pointerType } = event;
    const stage = source.closest<HTMLElement>('.opening')!;
    const slot = stage.querySelector<HTMLElement>('.drive')!;
    const listeners = new AbortController();
    const { signal } = listeners;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disk: HTMLElement | undefined;
    let releasing = false;
    const start = source.getBoundingClientRect();
    const origin = stage.getBoundingClientRect();
    const drive = slot.getBoundingClientRect();
    const translate = (left: number, top: number) =>
      `translate3d(${left - origin.left}px, ${top - origin.top}px, 0)`;

    function reset() {
      // A canceled press can still produce a click when the pointer comes up.
      if (!releasing) suppressClick.current = true;
      clearTimeout(hold);
      listeners.abort();
      if (source.hasPointerCapture(pointerId)) source.releasePointerCapture(pointerId);
      disk?.remove();
      source.removeAttribute('data-lifted');
      delete stage.dataset.drag;
      cancel.current = undefined;
    }

    function track(left: number, top: number) {
      if (!disk) {
        clearTimeout(hold);
        // Keep the button in its scrollable row for capture, focus and layout.
        disk = source.cloneNode(true) as HTMLElement;
        disk.inert = true;
        disk.classList.add('in-hand');
        disk.style.width = start.width + 'px';
        stage.append(disk);
        source.setAttribute('data-lifted', '');
      }
      const ready = overDrive(drive, left, top);
      const state = ready ? 'ready' : 'dragging';
      if (stage.dataset.drag !== state) stage.dataset.drag = state;
      disk.style.transform = translate(start.left + left - x, start.top + top - y) +
        (reduced ? '' : ' rotate(-6deg) scale(1.08)');
    }

    function move(e: PointerEvent) {
      if (e.pointerId !== pointerId || releasing) return;
      const intent = diskGesture(e.clientX - x, e.clientY - y, pointerType);
      if (intent === 'pending' && !suppressClick.current) return;
      suppressClick.current = true;
      if (!disk && intent === 'scroll') return reset();
      track(e.clientX, e.clientY);
    }

    function release(e: PointerEvent) {
      if (e.pointerId !== pointerId || releasing) return;
      releasing = true;
      if (!disk || !suppressClick.current) return reset();
      const hit = overDrive(drive, e.clientX, e.clientY);
      const finish = () => {
        if (signal.aborted) return;
        reset();
        if (hit) insert(index);
      };
      if (reduced) return finish();
      const from = { transform: disk.style.transform };
      if (!hit) {
        const home = source.getBoundingClientRect();
        disk.animate([from, { transform: translate(home.left, home.top) }], {
          duration: 200, easing: 'cubic-bezier(.2,.8,.3,1.08)', fill: 'forwards',
        }).onfinish = finish;
        return;
      }
      stage.dataset.drag = 'ready';
      // Match the tilt of the drive in the disk intro, then feed the label into the slit.
      disk.style.transformOrigin = 'center top';
      const dock = translate(drive.left + drive.width / 2 - start.width / 2, drive.top + drive.height / 2)
        + ` rotate(7deg) scale(${drive.width / start.width}) rotateX(69deg) skewX(-17deg)`;
      disk.animate([
        from,
        { transform: dock, clipPath: 'inset(0 -15% -20%)', offset: 0.48 },
        { transform: dock + ' translateY(-100%)', clipPath: 'inset(100% -15% 0)' },
      ], { duration: 340, easing: 'ease-in-out', fill: 'forwards' }).onfinish = finish;
    }

    source.setPointerCapture(pointerId);
    const hold = window.setTimeout(() => track(x, y), 230);
    cancel.current = reset;
    // Only claim touch scrolling once the long press has lifted the disk.
    source.addEventListener('touchmove', (e) => {
      if (disk && e.cancelable && e.touches.length === 1) e.preventDefault();
    }, { passive: false, signal });
    source.addEventListener('pointermove', move, { signal });
    source.addEventListener('pointerup', release, { signal });
    function interrupt(e: PointerEvent) {
      if (e.pointerId === pointerId && !releasing) reset();
    }
    source.addEventListener('pointercancel', interrupt, { signal });
    source.addEventListener('lostpointercapture', interrupt, { signal });
    window.addEventListener('resize', reset, { signal });
    window.addEventListener('scroll', reset, { signal });
    window.addEventListener('blur', reset, { signal });
    window.addEventListener('keydown', reset, { signal });
  }

  return { grab, suppressClick };
}
