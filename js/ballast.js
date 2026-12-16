import { pointVsRect } from "./collision.js";

const TRACK_MIN_X = 270;
const TRACK_MAX_X = 754;
const TRACK_CENTER_X = (TRACK_MIN_X + TRACK_MAX_X) / 2;
const TRACK_Y = 536;

export function createBallastSystem() {
  const state = {
    x: TRACK_CENTER_X,
    targetX: TRACK_CENTER_X,
    y: TRACK_Y,
    weightLbs: 1200,
    hovered: false,
    dragging: false,
    autoMode: false,
    autoPaused: false,
    autoSpeed: 85,
    direction: 1,
    pauseDuration: 0.8,
    pauseTimer: 0,
    justReversed: false,
    reversalFlashTimer: 0
  };

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function getNormalizedPos() {
    return (state.x - TRACK_CENTER_X) / ((TRACK_MAX_X - TRACK_MIN_X) / 2);
  }

  function getStatusLabel() {
    const norm = getNormalizedPos();
    if (norm < -0.15) return "Shifted Left";
    if (norm > 0.15) return "Shifted Right";
    return "Centered";
  }

  function isAtTrackLimit() {
    return state.x <= TRACK_MIN_X + 6 || state.x >= TRACK_MAX_X - 6;
  }

  return {
    getState() {
      return {
        ...state,
        normalizedPos: getNormalizedPos(),
        status: getStatusLabel(),
        atLimit: isAtTrackLimit()
      };
    },

    setAutoMode(enabled, paused = false) {
      state.autoMode = enabled;
      state.autoPaused = paused;
    },

    resetPosition() {
      state.x = TRACK_CENTER_X;
      state.targetX = TRACK_CENTER_X;
      state.direction = 1;
      state.pauseTimer = 0;
      state.justReversed = false;
      state.reversalFlashTimer = 0;
    },

    update(dt, input) {
      const mouse = input.getMouse();
      const moveSpeed = 240;
      state.justReversed = false;
      if (state.reversalFlashTimer > 0) {
        state.reversalFlashTimer = Math.max(0, state.reversalFlashTimer - dt);
      }

      if (state.autoMode) {
        if (!state.autoPaused) {
          if (state.pauseTimer > 0) {
            state.pauseTimer -= dt;
            if (state.pauseTimer <= 0) {
              state.pauseTimer = 0;
              state.direction *= -1;
              state.justReversed = true;
              state.reversalFlashTimer = 0.5;
            }
          } else {
            state.targetX += state.direction * state.autoSpeed * dt;
            if (state.targetX >= TRACK_MAX_X) {
              state.targetX = TRACK_MAX_X;
              state.pauseTimer = state.pauseDuration;
            } else if (state.targetX <= TRACK_MIN_X) {
              state.targetX = TRACK_MIN_X;
              state.pauseTimer = state.pauseDuration;
            }
          }
        }
        state.x += (state.targetX - state.x) * Math.min(1, dt * 10);
        return;
      }

      // Keyboard controls: Z / C or BracketLeft / BracketRight
      if (input.isKeyDown("KeyZ") || input.isKeyDown("BracketLeft")) {
        state.targetX = clamp(state.targetX - moveSpeed * dt, TRACK_MIN_X, TRACK_MAX_X);
      }
      if (input.isKeyDown("KeyC") || input.isKeyDown("BracketRight")) {
        state.targetX = clamp(state.targetX + moveSpeed * dt, TRACK_MIN_X, TRACK_MAX_X);
      }

      // Mouse hover & drag on cannon carriage using reusable pointVsRect
      state.hovered = pointVsRect(mouse.x, mouse.y, {
        x: state.x - 44,
        y: state.y - 40,
        width: 88,
        height: 56
      });

      if (state.hovered && mouse.justPressed) {
        state.dragging = true;
      }
      if (mouse.justReleased) {
        state.dragging = false;
      }

      if (state.dragging) {
        state.targetX = clamp(mouse.x, TRACK_MIN_X, TRACK_MAX_X);
      }

      // Smooth horizontal interpolation
      state.x += (state.targetX - state.x) * Math.min(1, dt * 10);
    },

    render(ctx, elapsed) {
      const atLimit = isAtTrackLimit();
      const status = getStatusLabel();
      const normPct = Math.round(getNormalizedPos() * 100);

      ctx.save();

      // Ballast track rail
      ctx.fillStyle = "#1a110b";
      ctx.fillRect(TRACK_MIN_X - 18, TRACK_Y + 8, TRACK_MAX_X - TRACK_MIN_X + 36, 8);
      ctx.strokeStyle = "#6c4e31";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(TRACK_MIN_X - 18, TRACK_Y + 8, TRACK_MAX_X - TRACK_MIN_X + 36, 8);

      // End-stop bumpers
      for (const endX of [TRACK_MIN_X - 18, TRACK_MAX_X + 12]) {
        ctx.fillStyle = atLimit ? "#e06c75" : "#8c673a";
        ctx.fillRect(endX, TRACK_Y - 2, 6, 18);
      }

      // Left / Right movement indicators
      ctx.fillStyle = state.targetX < state.x - 2 ? "#6ee7d8" : "rgba(143, 168, 186, 0.45)";
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("◀", TRACK_MIN_X - 26, TRACK_Y + 6);

      ctx.fillStyle = state.targetX > state.x + 2 ? "#6ee7d8" : "rgba(143, 168, 186, 0.45)";
      ctx.textAlign = "left";
      ctx.fillText("▶", TRACK_MAX_X + 26, TRACK_Y + 6);

      // Cannon carriage platform
      const cx = state.x;
      const cy = state.y;

      ctx.fillStyle = state.dragging || state.hovered ? "#6c492b" : "#4d3420";
      ctx.strokeStyle = atLimit ? "#e06c75" : "#d9b97e";
      ctx.lineWidth = atLimit ? 2.2 : 1.5;
      ctx.fillRect(cx - 32, cy - 6, 64, 14);
      ctx.strokeRect(cx - 32, cy - 6, 64, 14);

      // Carriage wheels
      for (const wx of [cx - 20, cx + 20]) {
        ctx.fillStyle = "#2b2b2b";
        ctx.strokeStyle = "#9c7540";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(wx, cy + 10, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Cannon barrel
      const barrelGrad = ctx.createLinearGradient(cx - 28, cy - 26, cx + 34, cy - 10);
      barrelGrad.addColorStop(0, "#3a4046");
      barrelGrad.addColorStop(0.5, "#5c646d");
      barrelGrad.addColorStop(1, "#25292e");
      ctx.fillStyle = barrelGrad;
      ctx.beginPath();
      ctx.roundRect(cx - 26, cy - 24, 56, 16, 6);
      ctx.fill();
      ctx.strokeStyle = "#9c7540";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Status & weight readout
      ctx.fillStyle = atLimit ? "#e06c75" : "#e0c082";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        `Ballast: ${status} (${normPct > 0 ? "+" : ""}${normPct}%)  |  ${state.weightLbs} lb`,
        TRACK_CENTER_X,
        TRACK_Y + 34
      );

      // Track limit / direction reversal warning pulse
      if (atLimit || state.reversalFlashTimer > 0) {
        const pulse = 0.6 + 0.4 * Math.sin(elapsed * 6);
        ctx.fillStyle = `rgba(224, 108, 117, ${pulse})`;
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.fillText(
          state.reversalFlashTimer > 0 ? "↺ REVERSING" : "⚠ TRACK LIMIT",
          cx,
          cy - 34
        );
      }

      ctx.restore();
    }
  };
}
