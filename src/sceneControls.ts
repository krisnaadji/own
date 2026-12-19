import type { Category } from './projects';

export const categoryColors = {
  'Play & explore': '--lilac',
  'Everyday tools': '--accent',
  Finance: '--peach',
  Experiments: '--art-blue',
} as const satisfies Record<Category, `--${string}`>;

export const MIN_ZOOM = .8;
export const MAX_ZOOM = 1.2;

export function adjustZoom(zoom: number, amount: number) {
  const next = zoom + amount;
  if (next <= MIN_ZOOM + 1e-8) return MIN_ZOOM;
  if (next >= MAX_ZOOM - 1e-8) return MAX_ZOOM;
  return next;
}

export function dampingFactor(seconds: number) {
  return -Math.expm1(Math.log1p(-.08) * 60 * seconds);
}

export function nearestYaw(current: number, target: number) {
  const delta = target - current;
  return current + Math.atan2(Math.sin(delta), Math.cos(delta));
}

export function traversalStep(key: string) {
  if (key === 'ArrowRight' || key === 'ArrowDown') return 1;
  if (key === 'ArrowLeft' || key === 'ArrowUp') return -1;
  return 0;
}

export function cancelsSelection(dx: number, dy: number, alreadyCanceled: boolean) {
  return alreadyCanceled || Math.hypot(dx, dy) > 3;
}

export function orbitDelta(dx: number, dy: number, moved: boolean) {
  if (!moved && Math.hypot(dx, dy) <= 5) return;
  return { pitch: dy * .004, yaw: dx * .008 };
}
