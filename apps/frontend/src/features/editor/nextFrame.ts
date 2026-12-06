/** Waits until the browser has painted, so work after it doesn't hold up the screen. */
export const nextFrame = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve, 0));
  });
