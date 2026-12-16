import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from "./canvas.js";

export function renderFoundationScene(ctx, state) {
  // 1. Sunken galleon environment
  state.environment.render(ctx, state.elapsed);

  // 1a. Anemometer towers
  if (state.anemometers) {
    state.anemometers.render(ctx, state.elapsed);
  }

  // 1a-2. Rigging mechanism between towers
  if (state.rigging) {
    state.rigging.render(ctx, state.elapsed);
  }

  // 1a-3. Cannon ballast system on deck
  if (state.ballast) {
    state.ballast.render(ctx, state.elapsed);
  }

  // 1b. Player interaction controls overlay
  if (state.controls) {
    state.controls.render(ctx);
  }

  // 1c. Wind-speed gauges
  if (state.windGauges) {
    state.windGauges.render(ctx);
  }

  // 1d. Active level overlay (Level 1 or Level 2)
  if (state.activeLevel === 2 && state.level2) {
    state.level2.render(ctx, state.ballast);
  } else if (state.level1) {
    state.level1.render(ctx);
  }

  // 2. Top HUD bar
  ctx.fillStyle = "rgba(8, 19, 29, 0.82)";
  ctx.fillRect(16, 14, LOGICAL_WIDTH - 32, 54);
  ctx.strokeStyle = "#6c4e31";
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 14, LOGICAL_WIDTH - 32, 54);

  ctx.fillStyle = "#e0c082";
  ctx.font = "bold 20px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("GALLEON ANEMOMETER", 32, 41);

  ctx.fillStyle = "#8fa8ba";
  ctx.font = "13px Segoe UI, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`FPS: ${state.fps}  |  dt: ${(state.dt * 1000).toFixed(1)}ms`, LOGICAL_WIDTH - 32, 41);

  // Sound ON/OFF button in HUD
  if (state.soundBtn) {
    const sb = state.soundBtn;
    ctx.fillStyle = state.soundEnabled ? "rgba(78, 224, 181, 0.14)" : "rgba(224, 108, 117, 0.14)";
    ctx.fillRect(sb.x, sb.y, sb.width, sb.height);
    ctx.strokeStyle = state.soundEnabled ? "#4ee0b5" : "#e06c75";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sb.x, sb.y, sb.width, sb.height);

    ctx.fillStyle = state.soundEnabled ? "#4ee0b5" : "#e06c75";
    ctx.font = "bold 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(state.soundEnabled ? "🔊 SOUND: ON" : "🔇 SOUND: OFF", sb.x + sb.width / 2, sb.y + sb.height / 2);
  }

  // 3. Footer / controls hint bar
  ctx.fillStyle = "rgba(8, 19, 29, 0.82)";
  ctx.fillRect(16, LOGICAL_HEIGHT - 44, LOGICAL_WIDTH - 32, 30);
  ctx.strokeStyle = "#6c4e31";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(16, LOGICAL_HEIGHT - 44, LOGICAL_WIDTH - 32, 30);

  ctx.fillStyle = "#8fa8ba";
  ctx.font = "13px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    "LEVEL 1 – FIRST WIND | Select tower, adjust rigging (Q/E or drag), balance gauges to 73–77 kt",
    LOGICAL_WIDTH / 2,
    LOGICAL_HEIGHT - 29
  );
}
