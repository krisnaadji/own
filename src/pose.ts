// Angles relative to the parent link. Counter-rotate the wrist to keep the load upright.
export function pose(seconds: number, pickup: number) {
  const shoulder = -0.4 + 0.042 * Math.sin(seconds * 0.82) - 0.07 * pickup;
  const elbow = 2.25 + 0.05 * Math.sin(seconds * 1.24) - 0.16 * pickup;
  return { shoulder, elbow, wrist: -shoulder - elbow };
}
