import { useRef, type TouchEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { swipeDirection } from './workbench';

export const name = 'Krisna Adji Syahputra';
export const role = 'Software Engineer';

export function Logo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 94 36" fill="#141517">
      <path d="M7 2h9l-2 12L27 2h12L21 18l6 9-5 8-11-15-2 14H0z" />
      <path d="M24 34 44 2h10l7 32H51l-4-21-13 21z" />
      <path fill="#ff530b" d="m38 34 5-8h6l1 8z" />
      <path d="M94 2 89 10H73l-1 4h11l6 6-2 8-7 6H63l-2-8h17l1-4H68l-6-6 2-8 7-6z" />
    </svg>
  );
}

export function GithubLink() {
  return (
    <a className="github" href="https://github.com/krisnaadji" target="_blank" rel="noopener noreferrer">
      GitHub <ArrowUpRight size={17} aria-hidden />
    </a>
  );
}

export function useSwipe(move: (direction: number) => void) {
  const start = useRef<{ clientX: number; clientY: number } | null>(null);
  return {
    onTouchStart(e: TouchEvent) {
      start.current = e.touches.length === 1 ? e.touches[0] : null;
    },
    onTouchCancel() {
      start.current = null;
    },
    onTouchEnd(e: TouchEvent) {
      if (!start.current) return;
      const { clientX, clientY } = e.changedTouches[0];
      const direction = swipeDirection(clientX - start.current.clientX, clientY - start.current.clientY);
      start.current = null;
      if (direction) move(direction);
    },
  };
}
