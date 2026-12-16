import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from "./canvas.js";

const ORIGIN_X = 160;
const ORIGIN_Y = 442;
const MIN_ANGLE = -Math.PI * 0.45;
const MAX_ANGLE = -Math.PI * 0.05;

export function createPlayerControls() {
  const state = {
    angle: -Math.PI * 0.25,
    power: 0.65,
    isDragging: false,
    actionTriggered: false,
    lastInputMode: "keyboard"
  };

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  return {
    getState() {
      return state;
    },

    update(dt, input) {
      state.actionTriggered = false;
      const mouse = input.getMouse();

      // Keyboard angle & power adjustments
      const angleSpeed = 1.4;
      const powerSpeed = 0.55;

      if (input.isKeyDown("ArrowLeft") || input.isKeyDown("KeyA")) {
        state.angle = clamp(state.angle - angleSpeed * dt, MIN_ANGLE, MAX_ANGLE);
        state.lastInputMode = "keyboard";
      }
      if (input.isKeyDown("ArrowRight") || input.isKeyDown("KeyD")) {
        state.angle = clamp(state.angle + angleSpeed * dt, MIN_ANGLE, MAX_ANGLE);
        state.lastInputMode = "keyboard";
      }
      if (input.isKeyDown("ArrowUp") || input.isKeyDown("KeyW")) {
        state.power = clamp(state.power + powerSpeed * dt, 0.15, 1.0);
        state.lastInputMode = "keyboard";
      }
      if (input.isKeyDown("ArrowDown") || input.isKeyDown("KeyS")) {
        state.power = clamp(state.power - powerSpeed * dt, 0.15, 1.0);
        state.lastInputMode = "keyboard";
      }

      // Mouse aiming & drag
      if (mouse.justPressed) {
        state.isDragging = true;
        state.lastInputMode = "mouse";
      }
      if (mouse.justReleased) {
        if (state.isDragging) {
          state.actionTriggered = true;
        }
        state.isDragging = false;
      }

      if (state.isDragging) {
        const dx = Math.max(12, mouse.x - ORIGIN_X);
        const dy = Math.min(-8, mouse.y - ORIGIN_Y);
        const rawAngle = Math.atan2(dy, dx);
        state.angle = clamp(rawAngle, MIN_ANGLE, MAX_ANGLE);

        const dist = Math.hypot(mouse.x - ORIGIN_X, mouse.y - ORIGIN_Y);
        state.power = clamp(dist / 240, 0.15, 1.0);
      }

      // Primary action trigger via keyboard
      if (input.wasKeyPressed("Space") || input.wasKeyPressed("Enter")) {
        state.actionTriggered = true;
        state.lastInputMode = "keyboard";
      }

      // Quick reset of controls
      if (input.wasKeyPressed("KeyR")) {
        state.angle = -Math.PI * 0.25;
        state.power = 0.65;
      }
    },

    render(ctx) {
      ctx.save();

      // Brass aiming arc
      ctx.strokeStyle = "rgba(224, 192, 130, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ORIGIN_X, ORIGIN_Y, 64, MIN_ANGLE, MAX_ANGLE);
      ctx.stroke();

      // Aiming vector line
      const len = 64 + state.power * 90;
      const tipX = ORIGIN_X + Math.cos(state.angle) * len;
      const tipY = ORIGIN_Y + Math.sin(state.angle) * len;

      ctx.strokeStyle = state.isDragging ? "#6ee7d8" : "#e0c082";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(ORIGIN_X, ORIGIN_Y);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Reticle at tip
      ctx.fillStyle = state.isDragging ? "#6ee7d8" : "#e0c082";
      ctx.beginPath();
      ctx.arc(tipX, tipY, 5, 0, Math.PI * 2);
      ctx.fill();

      // Brass pivot base
      ctx.fillStyle = "#8c673a";
      ctx.strokeStyle = "#e0c082";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ORIGIN_X, ORIGIN_Y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Angle & power readout near pivot
      const deg = Math.round((-state.angle * 180) / Math.PI);
      const pct = Math.round(state.power * 100);
      ctx.fillStyle = "#d9e6ee";
      ctx.font = "12px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`Angle: ${deg}°  |  Power: ${pct}%`, ORIGIN_X + 20, ORIGIN_Y + 22);

      ctx.restore();
    }
  };
}
