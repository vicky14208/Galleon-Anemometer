import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from "./canvas.js";

export function renderFoundationScene(ctx, state) {
  // 1. Dark ocean-themed background gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
  oceanGrad.addColorStop(0, "#07131d");
  oceanGrad.addColorStop(0.55, "#0b2030");
  oceanGrad.addColorStop(1, "#050f17");
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Subtle nautical grid lines
  ctx.strokeStyle = "rgba(120, 175, 205, 0.05)";
  ctx.lineWidth = 1;
  for (let x = 64; x < LOGICAL_WIDTH; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, LOGICAL_HEIGHT);
    ctx.stroke();
  }
  for (let y = 64; y < LOGICAL_HEIGHT; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(LOGICAL_WIDTH, y);
    ctx.stroke();
  }

  // 2. Basic game screen layout: Top HUD bar
  ctx.fillStyle = "rgba(10, 22, 33, 0.85)";
  ctx.fillRect(16, 14, LOGICAL_WIDTH - 32, 54);
  ctx.strokeStyle = "#5c4328";
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 14, LOGICAL_WIDTH - 32, 54);

  ctx.fillStyle = "#d9b97e";
  ctx.font = "bold 20px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("GALLEON ANEMOMETER", 32, 41);

  ctx.fillStyle = "#8fa8ba";
  ctx.font = "13px Segoe UI, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`FPS: ${state.fps}  |  dt: ${(state.dt * 1000).toFixed(1)}ms`, LOGICAL_WIDTH - 32, 41);

  // 3. Main deck / playfield frame
  const deckX = 16;
  const deckY = 82;
  const deckW = LOGICAL_WIDTH - 32;
  const deckH = LOGICAL_HEIGHT - 142;

  ctx.fillStyle = "rgba(8, 20, 30, 0.55)";
  ctx.fillRect(deckX, deckY, deckW, deckH);
  ctx.strokeStyle = "rgba(143, 168, 186, 0.22)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(deckX, deckY, deckW, deckH);

  // Center placeholder label
  ctx.fillStyle = "rgba(217, 185, 126, 0.85)";
  ctx.font = "bold 22px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("Sunken Galleon Playfield", LOGICAL_WIDTH / 2, deckY + deckH / 2 - 12);

  ctx.fillStyle = "#7c98ab";
  ctx.font = "14px Segoe UI, sans-serif";
  ctx.fillText(
    `Mouse: (${Math.round(state.mouse.x)}, ${Math.round(state.mouse.y)})` +
      (state.mouse.isDown ? " [DOWN]" : ""),
    LOGICAL_WIDTH / 2,
    deckY + deckH / 2 + 18
  );

  // 4. Footer / controls hint bar
  ctx.fillStyle = "rgba(10, 22, 33, 0.85)";
  ctx.fillRect(16, LOGICAL_HEIGHT - 48, LOGICAL_WIDTH - 32, 34);
  ctx.strokeStyle = "#5c4328";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(16, LOGICAL_HEIGHT - 48, LOGICAL_WIDTH - 32, 34);

  ctx.fillStyle = "#8fa8ba";
  ctx.font = "13px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    "Phase 2: Responsive Canvas Foundation — Keyboard & Mouse Ready",
    LOGICAL_WIDTH / 2,
    LOGICAL_HEIGHT - 31
  );
}
