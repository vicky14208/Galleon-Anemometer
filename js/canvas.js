export const LOGICAL_WIDTH = 1024;
export const LOGICAL_HEIGHT = 640;

export function setupResponsiveCanvas(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable.");
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const padding = 24;
    const availW = Math.max(320, window.innerWidth - padding);
    const availH = Math.max(200, window.innerHeight - padding);

    const scale = Math.min(availW / LOGICAL_WIDTH, availH / LOGICAL_HEIGHT);
    const displayW = Math.floor(LOGICAL_WIDTH * scale);
    const displayH = Math.floor(LOGICAL_HEIGHT * scale);

    canvas.style.width = `${displayW}px`;
    canvas.style.height = `${displayH}px`;

    canvas.width = Math.floor(LOGICAL_WIDTH * dpr);
    canvas.height = Math.floor(LOGICAL_HEIGHT * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener("resize", resize);

  return {
    ctx,
    destroy() {
      window.removeEventListener("resize", resize);
    }
  };
}
