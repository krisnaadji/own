// Coalesce input events into one frame; stop requesting frames once settled.
export function createRenderLoop(
  render: (time: number) => boolean,
  request: (callback: FrameRequestCallback) => number = requestAnimationFrame,
  cancel: (id: number) => void = cancelAnimationFrame,
) {
  let frame: number | null = null;
  let disposed = false;
  const invalidate = () => {
    if (disposed || frame !== null) return;
    frame = request(time => {
      frame = null;
      if (!disposed && render(time)) invalidate();
    });
  };
  const stop = () => {
    if (frame !== null) cancel(frame);
    frame = null;
  };
  return { invalidate, stop, dispose() { disposed = true; stop(); } };
}
