import { pointVsRect } from "./collision.js";
import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from "./canvas.js";
import { createConveyorSystem } from "./conveyor.js";

export function createLevel2() {
  const conveyor = createConveyorSystem();
  const state = {
    id: 2,
    title: "LEVEL 2 – GALLEON FINALE",
    subtitle: "The Final Wind Challenge",
    story: "Shifting cannon ballast disturbs the galleon's wind balance.",
    status: "intro", // "intro" | "ready" | "playing" | "paused"
    balancedCount: 0,
    totalTowers: 3,
    conveyorActivations: 0,
    elapsedTime: 0
  };

  const startBtn = { x: LOGICAL_WIDTH / 2 - 80, y: 396, width: 160, height: 38 };

  return {
    getState() {
      return state;
    },

    startIntro() {
      state.status = "intro";
      state.elapsedTime = 0;
      state.conveyorActivations = 0;
      conveyor.reset();
    },

    start() {
      state.status = "playing";
    },

    pause() {
      if (state.status === "playing") {
        state.status = "paused";
      } else if (state.status === "paused") {
        state.status = "playing";
      }
    },

    reset() {
      state.status = "ready";
      state.elapsedTime = 0;
      state.conveyorActivations = 0;
      state.balancedCount = 0;
      conveyor.reset();
    },

    update(dt, input, rigging, windGauges, ballast) {
      const mouse = input.getMouse();

      if (state.status === "intro") {
        if (ballast) ballast.setAutoMode(true, true);
        if (
          (mouse.justPressed && pointVsRect(mouse.x, mouse.y, startBtn)) ||
          input.wasKeyPressed("Enter") ||
          input.wasKeyPressed("Space")
        ) {
          state.status = "playing";
        }
        return;
      }

      if (input.wasKeyPressed("KeyP")) {
        this.pause();
      }
      if (input.wasKeyPressed("KeyR")) {
        this.reset();
        if (ballast) ballast.resetPosition();
        return;
      }

      if (state.status === "ready") {
        state.status = "playing";
      }

      if (state.status !== "playing") {
        if (ballast) ballast.setAutoMode(true, true);
        return;
      }

      if (ballast) ballast.setAutoMode(true, false);
      state.elapsedTime += dt;

      conveyor.update(dt, ballast);
      state.conveyorActivations = conveyor.getState().activationCount;

      if (rigging && windGauges) {
        const links = rigging.getLinks();
        const t0 = links[0] ? links[0].tension : 0.5;
        const t1 = links[1] ? links[1].tension : 0.5;
        const norm = ballast ? ballast.getState().normalizedPos : 0;

        // Shifting ballast influences Fore (left), Main (center), and Mizzen (right)
        const foreSpeed = Math.max(0, Math.min(100, 45 + t0 * 60 + Math.max(0, -norm) * 10));
        const mainSpeed = Math.max(0, Math.min(100, 35 + t0 * 40 + t1 * 40 + (1 - Math.abs(norm)) * 6));
        const mizzenSpeed = Math.max(0, Math.min(100, 45 + t1 * 60 + Math.max(0, norm) * 10));

        windGauges.setTargetSpeed(0, foreSpeed);
        windGauges.setTargetSpeed(1, mainSpeed);
        windGauges.setTargetSpeed(2, mizzenSpeed);

        const gauges = windGauges.getGauges();
        state.totalTowers = gauges.length;
        state.balancedCount = gauges.filter(
          (g) => g.displaySpeed >= 73 && g.displaySpeed <= 77
        ).length;
      }
    },

    render(ctx, ballast) {
      ctx.save();

      // Darker underwater atmosphere & dramatic crimson-brass vignette for Level 2
      ctx.fillStyle = "rgba(3, 8, 14, 0.28)";
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

      // Conveyor sections connecting mechanical areas on the deck
      conveyor.render(ctx);

      // Left-side Level 2 objective & progress panel
      const panelX = 16;
      const panelY = 168;
      const panelW = 196;
      const panelH = 228;

      ctx.fillStyle = "rgba(12, 16, 24, 0.9)";
      ctx.fillRect(panelX, panelY, panelW, panelH);
      ctx.strokeStyle = "#b84a39";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(panelX, panelY, panelW, panelH);

      ctx.fillStyle = "#e0c082";
      ctx.font = "bold 11px Georgia, serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(state.title, panelX + 10, panelY + 10);

      ctx.fillStyle = "#e06c75";
      ctx.font = "11px Segoe UI, sans-serif";
      ctx.fillText(
        `Time: ${state.elapsedTime.toFixed(1)}s  |  ${state.status.toUpperCase()}`,
        panelX + 10,
        panelY + 28
      );

      ctx.fillStyle = "#4ee0b5";
      ctx.font = "bold 10px Segoe UI, sans-serif";
      ctx.fillText("OBJECTIVE:", panelX + 10, panelY + 48);

      ctx.fillStyle = "#d9e6ee";
      ctx.font = "11px Segoe UI, sans-serif";
      ctx.fillText("Keep all 3 gauges in 73–77 kt", panelX + 10, panelY + 62);
      ctx.fillText("while managing shifting ballast.", panelX + 10, panelY + 76);

      const bState = ballast ? ballast.getState() : null;
      const ballastStatus = bState ? bState.status : "Centered";
      const dirLabel = bState
        ? bState.pauseTimer > 0
          ? "⏸ TURN"
          : bState.direction > 0
          ? "→ RIGHT"
          : "← LEFT"
        : "→ RIGHT";
      const warnLabel = bState && bState.atLimit ? "⚠ TRACK LIMIT" : "NORMAL";

      ctx.fillStyle = "#e0c082";
      ctx.font = "bold 10px Segoe UI, sans-serif";
      ctx.fillText("STATUS:", panelX + 10, panelY + 102);

      ctx.fillStyle = "#b8c7d1";
      ctx.font = "11px Segoe UI, sans-serif";
      ctx.fillText(`Balanced: ${state.balancedCount} / ${state.totalTowers}`, panelX + 10, panelY + 118);
      ctx.fillText(`Ballast: ${ballastStatus}`, panelX + 10, panelY + 136);
      ctx.fillText(`Direction: ${dirLabel}`, panelX + 10, panelY + 154);
      ctx.fillStyle = bState && bState.atLimit ? "#e06c75" : "#b8c7d1";
      ctx.fillText(`Warning: ${warnLabel}`, panelX + 10, panelY + 172);
      const cState = conveyor.getState();
      const leftArrow = cState.leftDir > 0 ? "→" : "←";
      const rightArrow = cState.rightDir > 0 ? "→" : "←";
      ctx.fillStyle = cState.reversing ? "#6ee7d8" : cState.warningActive ? "#e0c082" : "#b8c7d1";
      ctx.fillText(
        `Conveyors: ${cState.activationCount} (Next: ${cState.untilReversal})`,
        panelX + 10,
        panelY + 190
      );
      ctx.fillText(
        `Belts: L ${leftArrow} | R ${rightArrow}` + (cState.warningActive ? " ⚠" : ""),
        panelX + 10,
        panelY + 206
      );

      if (state.status === "paused") {
        ctx.fillStyle = "#e06c75";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.fillText("⏸ PAUSED (Press P)", panelX + 10, panelY + 196);
      }

      // Introduction modal
      if (state.status === "intro") {
        const mx = LOGICAL_WIDTH / 2 - 210;
        const my = 190;
        const mw = 420;
        const mh = 260;

        ctx.fillStyle = "rgba(6, 12, 20, 0.95)";
        ctx.fillRect(mx, my, mw, mh);
        ctx.strokeStyle = "#b84a39";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(mx, my, mw, mh);

        ctx.textAlign = "center";
        ctx.fillStyle = "#e0c082";
        ctx.font = "bold 20px Georgia, serif";
        ctx.fillText(state.title, LOGICAL_WIDTH / 2, my + 26);

        ctx.fillStyle = "#e06c75";
        ctx.font = "bold 13px Segoe UI, sans-serif";
        ctx.fillText(state.subtitle, LOGICAL_WIDTH / 2, my + 56);

        ctx.fillStyle = "#d9e6ee";
        ctx.font = "13px Segoe UI, sans-serif";
        ctx.fillText(state.story, LOGICAL_WIDTH / 2, my + 98);
        ctx.fillText(
          "Balance all three wind gauges (73–77 kt) to survive the finale.",
          LOGICAL_WIDTH / 2,
          my + 122
        );

        // Start button
        ctx.fillStyle = "rgba(18, 30, 42, 0.95)";
        ctx.fillRect(startBtn.x, startBtn.y, startBtn.width, startBtn.height);
        ctx.strokeStyle = "#4ee0b5";
        ctx.lineWidth = 2;
        ctx.strokeRect(startBtn.x, startBtn.y, startBtn.width, startBtn.height);

        ctx.fillStyle = "#4ee0b5";
        ctx.font = "bold 13px Segoe UI, sans-serif";
        ctx.textBaseline = "middle";
        ctx.fillText("START LEVEL 2", LOGICAL_WIDTH / 2, startBtn.y + startBtn.height / 2);
      }

      ctx.restore();
    }
  };
}
