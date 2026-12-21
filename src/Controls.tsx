import { useRef, type TouchEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { swipeDirection } from './workbench';

export const name = 'Krisna Adji Syahputra';
export const role = 'Software Engineer';

export function Logo() {
  return (
    <svg className="fold" aria-hidden="true" viewBox="0 0 102 108" fill="currentColor">
      <g transform="matrix(1 .55 0 1.1 0 28.5)">
        <path d="M0 0H14V17L30 0H48L26 23L48 48H30L14 30V48H0Z" />
      </g>
      <g transform="matrix(1 .55 -1 .55 51 0)">
        <path d="M0 48V0H48V48H34V34H14V48Z M14 12V22H34V12Z" fillRule="evenodd" />
      </g>
      <g transform="matrix(1 -.55 0 1.1 54 55)">
        <path d="M48 0V12H14V18H48V48H0V36H34V30H0V0Z" />
      </g>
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
