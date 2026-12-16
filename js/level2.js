import { pointVsRect } from "./collision.js";
import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from "./canvas.js";
import { createConveyorSystem } from "./conveyor.js";

export function createLevel2() {
  const conveyor = createConveyorSystem();
  const INITIAL_TENSIONS = [0.25, 0.85];

  const state = {
    id: 2,
    title: "LEVEL 2 – GALLEON FINALE",
    subtitle: "The Final Wind Challenge",
    story: "Shifting cannon ballast disturbs the galleon's wind balance.",
    status: "intro", // "intro" | "countdown" | "playing" | "paused" | "failed" | "completed"
    balancedCount: 0,
    totalTowers: 3,
    conveyorActivations: 0,
    elapsedTime: 0,
    timeLimit: 60,
    holdTimer: 0,
    holdRequired: 5.0,
    resultTriggered: false,
    finalSpeeds: [0, 0, 0],
    countdownTimer: 3.0,
    feedbackMsg: "",
    feedbackTimer: 0,
    prevBalanced: [false, false, false]
  };

  const startBtn = { x: LOGICAL_WIDTH / 2 - 80, y: 396, width: 160, height: 38 };
  const replayBtn = { x: LOGICAL_WIDTH / 2 - 75, y: 406, width: 150, height: 36 };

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

    reset(rigging, ballast) {
      state.status = "countdown";
      state.elapsedTime = 0;
      state.holdTimer = 0;
      state.resultTriggered = false;
      state.finalSpeeds = [0, 0, 0];
      state.countdownTimer = 3.0;
      state.conveyorActivations = 0;
      state.balancedCount = 0;
      state.feedbackMsg = "";
      state.feedbackTimer = 0;
      state.prevBalanced = [false, false, false];
      conveyor.reset();
      if (ballast) ballast.resetPosition();
      if (rigging) {
        const links = rigging.getLinks();
        links.forEach((link, idx) => {
          const t = INITIAL_TENSIONS[idx] ?? 0.5;
          link.tension = t;
          link.targetTension = t;
        });
      }
    },

    update(dt, input, rigging, windGauges, ballast) {
      const mouse = input.getMouse();

      if (state.feedbackTimer > 0) {
        state.feedbackTimer = Math.max(0, state.feedbackTimer - dt);
      }

      if (state.status === "intro") {
        if (ballast) ballast.setAutoMode(true, true);
        if (
          (mouse.justPressed && pointVsRect(mouse.x, mouse.y, startBtn)) ||
          input.wasKeyPressed("Enter") ||
          input.wasKeyPressed("Space")
        ) {
          this.reset(rigging, ballast);
        }
        return;
      }

      if (state.status === "completed" || state.status === "failed") {
        if (ballast) ballast.setAutoMode(true, true);
        if (
          (mouse.justPressed && pointVsRect(mouse.x, mouse.y, replayBtn)) ||
          input.wasKeyPressed("Enter") ||
          input.wasKeyPressed("KeyR")
        ) {
          this.reset(rigging, ballast);
        }
        return;
      }

      if (input.wasKeyPressed("KeyP") && (state.status === "playing" || state.status === "paused")) {
        this.pause();
      }
      if (input.wasKeyPressed("KeyR")) {
        this.reset(rigging, ballast);
        return;
      }

      if (state.status === "countdown") {
        if (ballast) ballast.setAutoMode(true, true);
        state.countdownTimer -= dt;
        if (state.countdownTimer <= 0) {
          state.countdownTimer = 0;
          state.status = "playing";
        }
        return;
      }

      if (state.status !== "playing") {
        if (ballast) ballast.setAutoMode(true, true);
        return;
      }

      if (ballast) ballast.setAutoMode(true, false);
      state.elapsedTime += dt;

      conveyor.update(dt, ballast);
      const cState = conveyor.getState();
      state.conveyorActivations = cState.activationCount;

      if (rigging && windGauges) {
        const links = rigging.getLinks();
        const t0 = links[0] ? links[0].tension : 0.5;
        const t1 = links[1] ? links[1].tension : 0.5;
        const norm = ballast ? ballast.getState().normalizedPos : 0;

        // Ballast + conveyor direction influence wind speeds fairly and predictably
        const foreSpeed = Math.max(
          0,
          Math.min(100, 45 + t0 * 60 + Math.max(0, -norm) * 8 + cState.leftDir * 3)
        );
        const mainSpeed = Math.max(
          0,
          Math.min(100, 35 + t0 * 40 + t1 * 40 + (1 - Math.abs(norm)) * 5)
        );
        const mizzenSpeed = Math.max(
          0,
          Math.min(100, 45 + t1 * 60 + Math.max(0, norm) * 8 + cState.rightDir * 3)
        );

        windGauges.setTargetSpeed(0, foreSpeed);
        windGauges.setTargetSpeed(1, mainSpeed);
        windGauges.setTargetSpeed(2, mizzenSpeed);

        const gauges = windGauges.getGauges();
        state.totalTowers = gauges.length;
        let balanced = 0;
        gauges.forEach((g, idx) => {
          const isBal = g.displaySpeed >= 73 && g.displaySpeed <= 77;
          if (isBal) balanced += 1;
          if (isBal !== state.prevBalanced[idx]) {
            state.feedbackMsg = isBal
              ? `${g.towerName} BALANCED!`
              : `${g.towerName} left target`;
            state.feedbackTimer = 1.8;
            state.prevBalanced[idx] = isBal;
          }
        });
        state.balancedCount = balanced;

        if (state.balancedCount === state.totalTowers && !state.resultTriggered) {
          state.holdTimer += dt;
          if (state.holdTimer >= state.holdRequired) {
            state.status = "completed";
            state.resultTriggered = true;
            state.finalSpeeds = gauges.map((g) => Math.round(g.displaySpeed));
          }
        } else {
          state.holdTimer = 0;
        }

        if (state.elapsedTime >= state.timeLimit && !state.resultTriggered) {
          state.status = "failed";
          state.resultTriggered = true;
          state.finalSpeeds = gauges.map((g) => Math.round(g.displaySpeed));
        }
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
        ctx.fillText("⏸ PAUSED (Press P)", panelX + 10, panelY + 216);
      } else if (state.status === "playing" && state.balancedCount === state.totalTowers) {
        ctx.fillStyle = "#4ee0b5";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.fillText(
          `Hold: ${state.holdTimer.toFixed(1)}s / ${state.holdRequired.toFixed(0)}s`,
          panelX + 10,
          panelY + 216
        );
      } else if (state.feedbackTimer > 0 && state.feedbackMsg) {
        ctx.fillStyle = "#4ee0b5";
        ctx.font = "bold 10px Segoe UI, sans-serif";
        ctx.fillText(state.feedbackMsg, panelX + 10, panelY + 216);
      }

      // Countdown overlay
      if (state.status === "countdown") {
        const num = Math.ceil(state.countdownTimer);
        const label = num > 0 ? String(num) : "GO!";
        ctx.fillStyle = "#e0c082";
        ctx.font = "bold 64px Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 20);
      }

      // Results modal for Victory or Failure
      if (state.status === "completed" || state.status === "failed") {
        const isWin = state.status === "completed";
        const mx = LOGICAL_WIDTH / 2 - 190;
        const my = 188;
        const mw = 380;
        const mh = 274;

        ctx.fillStyle = "rgba(6, 14, 22, 0.95)";
        ctx.fillRect(mx, my, mw, mh);
        ctx.strokeStyle = isWin ? "#4ee0b5" : "#e06c75";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(mx, my, mw, mh);

        ctx.textAlign = "center";
        ctx.fillStyle = "#e0c082";
        ctx.font = "bold 14px Georgia, serif";
        ctx.fillText(state.title, LOGICAL_WIDTH / 2, my + 24);

        ctx.fillStyle = isWin ? "#4ee0b5" : "#e06c75";
        ctx.font = "bold 20px Georgia, serif";
        ctx.fillText(isWin ? "VICTORY!" : "TIME EXPIRED – FAILED", LOGICAL_WIDTH / 2, my + 54);

        const rating = isWin
          ? state.elapsedTime < 25
            ? "★★★ ADMIRAL OF THE WINDS"
            : state.elapsedTime < 45
            ? "★★☆ MASTER HELMSMAN"
            : "★☆☆ SURVIVOR"
          : "TRY AGAIN";

        ctx.fillStyle = "#e0c082";
        ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.fillText(rating, LOGICAL_WIDTH / 2, my + 84);

        ctx.fillStyle = "#d9e6ee";
        ctx.font = "13px Segoe UI, sans-serif";
        ctx.fillText(
          `Time: ${state.elapsedTime.toFixed(1)}s / ${state.timeLimit}s`,
          LOGICAL_WIDTH / 2,
          my + 114
        );
        ctx.fillText(
          `Final Speeds: Fore ${state.finalSpeeds[0]} kt | Main ${state.finalSpeeds[1]} kt | Mizzen ${state.finalSpeeds[2]} kt`,
          LOGICAL_WIDTH / 2,
          my + 140
        );

        // Replay button
        ctx.fillStyle = "rgba(14, 34, 51, 0.95)";
        ctx.fillRect(replayBtn.x, replayBtn.y, replayBtn.width, replayBtn.height);
        ctx.strokeStyle = "#4ee0b5";
        ctx.lineWidth = 2;
        ctx.strokeRect(replayBtn.x, replayBtn.y, replayBtn.width, replayBtn.height);

        ctx.fillStyle = "#4ee0b5";
        ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.textBaseline = "middle";
        ctx.fillText("REPLAY LEVEL", LOGICAL_WIDTH / 2, replayBtn.y + replayBtn.height / 2);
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
