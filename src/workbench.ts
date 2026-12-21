import type { Project } from './projects';

export function projectIndex(index: number, step: number, count: number) {
  return (index + step + count) % count;
}

export const takes = [
  { title: 'Cold boot', duration: 4500, boot: 0.405, exit: 0.67 },
  { title: 'Rover run', duration: 4250, boot: 0.65, exit: 0.72 },
  { title: 'Disk drive', duration: 4750, boot: 0.59, exit: 0.7 },
];
export const nextTake = (take: number) => (take + 1) % takes.length;
export const framePaths = Array.from({ length: 32 }, (_, index) => '/orbit/' + index + '.webp');

const disks: Record<string, [string, number]> = {
  sehati: ['#347aef', 9.1],
  loop: ['#218c62', 7.68],
  garasi: ['#38599c', 9.1],
  hunter: ['#db6633', 5],
  gold: ['#cf9524', 5.85],
  rapi: ['#688074', 9.15],
  dashboard: ['#92664f', 4.7],
  bot: ['#2c715c', 6.24],
  stocks: ['#716abc', 3.74],
  own: ['#286595', 9.15],
  garage: ['#de4d2f', 5.1],
  daily: ['#8c5ed1', 6],
};

export function diskStyle(project: Project) {
  const [color, size] = disks[project.id];
  return { '--disk': color, '--s': size + 'cqw' };
}

export const numberLabel = (index: number) => String(index + 1).padStart(2, '0');

export function swipeDirection(dx: number, dy: number) {
  return Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.3) ? (dx > 0 ? -1 : 1) : 0;
}

export function diskGesture(dx: number, dy: number, pointer: string) {
  if (Math.hypot(dx, dy) < 7) return 'pending';
  if (pointer === 'touch') return 'scroll';
  return 'drag';
}

export function overDrive(slot: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>, x: number, y: number) {
  const dx = x - (slot.left + slot.width / 2);
  const dy = y - (slot.top + slot.height / 2);
  // Keep the upper edge below the screen even when the computer scales down.
  const above = slot.width * 0.3;
  return Math.abs(dx) <= slot.width / 2 + 16 && dy >= -above && dy <= Math.max(44 - above, slot.width * 0.34);
}
