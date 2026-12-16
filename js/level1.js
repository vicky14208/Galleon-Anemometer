import { pointVsRect } from "./collision.js";
import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from "./canvas.js";

export function createLevel1() {
  const INITIAL_TENSIONS = [0.25, 0.85];
  const DEFAULT_ROTOR_SPEEDS = [1.6, 2.1, 1.35];

  const state = {
    id: 1,
    title: "LEVEL 1 – FIRST WIND",
    objective: "Balance all three tower wind gauges within 73–77 kt.",
    status: "active", // "active" | "paused"
    balancedCount: 0,
    totalTowers: 3,
    elapsedTime: 0,
    holdTimer: 0,
    holdRequired: 3.0,
    completed: false,
    completionTriggered: false,
    showLevel2Intro: false,
    finalSpeeds: [0, 0, 0],
    celebrationTimer: 0
  };

  const sparkles = Array.from({ length: 24 }, (_, i) => ({
    x: 260 + ((i * 47) % 504),
    y: 220 + ((i * 31) % 200),
    r: 2 + (i % 3),
    vy: 18 + (i % 4) * 6,
    phase: i * 0.7
  }));

  const replayBtn = { x: LOGICAL_WIDTH / 2 - 150, y: 406, width: 140, height: 36 };
  const continueBtn = { x: LOGICAL_WIDTH / 2 + 10, y: 406, width: 140, height: 36 };

  function clampSpeed(val) {
    return Math.max(0, Math.min(100, val));
  }

  function getRating(seconds) {
    if (seconds < 12) return "★★★ MASTER NAVIGATOR";
    if (seconds < 25) return "★★☆ SKILLED SAILOR";
    return "★☆☆ STEADY HAND";
  }

  return {
    getState() {
      return state;
    },

    start() {
      state.status = "active";
    },

    pause() {
      state.status = "paused";
    },

    reset(rigging, anemometers) {
      state.status = "active";
      state.elapsedTime = 0;
      state.holdTimer = 0;
      state.completed = false;
      state.completionTriggered = false;
      state.showLevel2Intro = false;
      state.balancedCount = 0;
      state.celebrationTimer = 0;

      if (rigging) {
        const links = rigging.getLinks();
        links.forEach((link, idx) => {
          const t = INITIAL_TENSIONS[idx] ?? 0.5;
          link.tension = t;
          link.targetTension = t;
        });
      }

      if (anemometers) {
        anemometers.getTowers().forEach((t, idx) => {
          t.rotorSpeed = DEFAULT_ROTOR_SPEEDS[idx] ?? 1.6;
        });
      }
    },

    update(dt, input, rigging, windGauges, anemometers) {
      const mouse = input.getMouse();

      // Handle completion / Level 2 intro buttons
      if (state.completed && mouse.justPressed) {
        if (state.showLevel2Intro) {
          if (pointVsRect(mouse.x, mouse.y, replayBtn)) {
            this.reset(rigging, anemometers);
            return;
          }
        } else {
          if (pointVsRect(mouse.x, mouse.y, replayBtn)) {
            this.reset(rigging, anemometers);
            return;
          }
          if (pointVsRect(mouse.x, mouse.y, continueBtn)) {
            state.showLevel2Intro = true;
            return;
          }
        }
      }

      if (state.completed && !state.showLevel2Intro && input.wasKeyPressed("Enter")) {
        state.showLevel2Intro = true;
        return;
      }

      if (input.wasKeyPressed("KeyP") && !state.completed) {
        state.status = state.status === "paused" ? "active" : "paused";
      }
      if (input.wasKeyPressed("KeyR")) {
        this.reset(rigging, anemometers);
        return;
      }

      if (state.status !== "active" || !rigging || !windGauges) return;

      // Celebration animation after completion
      if (state.completed) {
        state.celebrationTimer += dt;
        if (anemometers) {
          anemometers.getTowers().forEach((t) => {
            t.rotorSpeed += (0.35 - t.rotorSpeed) * Math.min(1, dt * 2.5);
          });
        }
        for (const s of sparkles) {
          s.y -= s.vy * dt;
          if (s.y < 160) s.y = 420;
        }
        return;
      }

      const links = rigging.getLinks();
      const t0 = links[0] ? links[0].tension : 0.5;
      const t1 = links[1] ? links[1].tension : 0.5;

      const foreSpeed = clampSpeed(45 + t0 * 60);
      const mainSpeed = clampSpeed(35 + t0 * 40 + t1 * 40);
      const mizzenSpeed = clampSpeed(45 + t1 * 60);

      windGauges.setTargetSpeed(0, foreSpeed);
      windGauges.setTargetSpeed(1, mainSpeed);
      windGauges.setTargetSpeed(2, mizzenSpeed);

      const gauges = windGauges.getGauges();
      state.totalTowers = gauges.length;
      state.balancedCount = gauges.filter(
        (g) => g.displaySpeed >= 73 && g.displaySpeed <= 77
      ).length;

      if (state.balancedCount === state.totalTowers && !state.completionTriggered) {
        state.holdTimer += dt;
        state.elapsedTime += dt;
        if (state.holdTimer >= state.holdRequired) {
          state.completed = true;
          state.completionTriggered = true;
          state.finalSpeeds = gauges.map((g) => Math.round(g.displaySpeed));
        }
      } else if (!state.completed) {
        state.holdTimer = 0;
        state.elapsedTime += dt;
      }
    },

    render(ctx) {
      // Left-side tutorial & objective panel
      const panelX = 16;
      const panelY = 168;
      const panelW = 196;
      const panelH = 228;

      ctx.save();
      ctx.fillStyle = "rgba(8, 19, 29, 0.86)";
      ctx.fillRect(panelX, panelY, panelW, panelH);
      ctx.strokeStyle = state.completed ? "#e0c082" : "#6c4e31";
      ctx.lineWidth = state.completed ? 2 : 1.5;
      ctx.strokeRect(panelX, panelY, panelW, panelH);

      ctx.fillStyle = "#e0c082";
      ctx.font = "bold 12px Georgia, serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(state.title, panelX + 10, panelY + 10);

      ctx.fillStyle = "#8fa8ba";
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
      ctx.fillText("Balance all three tower", panelX + 10, panelY + 62);
      ctx.fillText("wind gauges within 73–77 kt.", panelX + 10, panelY + 76);

      ctx.fillStyle = "#e0c082";
      ctx.font = "bold 10px Segoe UI, sans-serif";
      ctx.fillText("CONTROLS:", panelX + 10, panelY + 98);

      const steps = [
        "• Drag rigging or Q/E",
        "• Tab / 1-2: Switch link",
        "• P: Pause / Resume",
        "• R: Reset Level 1"
      ];
      ctx.fillStyle = "#b8c7d1";
      ctx.font = "11px Segoe UI, sans-serif";
      steps.forEach((step, idx) => {
        ctx.fillText(step, panelX + 10, panelY + 114 + idx * 16);
      });

      ctx.fillStyle = state.completed ? "#4ee0b5" : "#e0c082";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.fillText(
        `Progress: ${state.balancedCount} / ${state.totalTowers} Balanced`,
        panelX + 10,
        panelY + 184
      );

      if (state.status === "paused" && !state.completed) {
        ctx.fillStyle = "#e06c75";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.fillText("⏸ PAUSED (Press P)", panelX + 10, panelY + 204);
      } else if (!state.completed && state.balancedCount === state.totalTowers) {
        ctx.fillStyle = "#4ee0b5";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.fillText(
          `Hold: ${state.holdTimer.toFixed(1)}s / ${state.holdRequired.toFixed(0)}s`,
          panelX + 10,
          panelY + 204
        );
      }

      // Completion celebration & results modal
      if (state.completed) {
        // Golden glow around all 3 gauges
        for (let i = 0; i < 3; i++) {
          ctx.strokeStyle = "rgba(224, 192, 130, 0.75)";
          ctx.lineWidth = 3;
          ctx.strokeRect(48 + i * 320, 80, 288, 76);
        }

        // Celebration particles
        for (const s of sparkles) {
          const alpha = 0.45 + 0.35 * Math.sin(state.celebrationTimer * 4 + s.phase);
          ctx.fillStyle = `rgba(224, 192, 130, ${alpha})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Results panel
        const mx = LOGICAL_WIDTH / 2 - 190;
        const my = 188;
        const mw = 380;
        const mh = 274;

        ctx.fillStyle = "rgba(6, 16, 25, 0.94)";
        ctx.fillRect(mx, my, mw, mh);
        ctx.strokeStyle = "#e0c082";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(mx, my, mw, mh);

        ctx.textAlign = "center";
        if (state.showLevel2Intro) {
          ctx.fillStyle = "#e0c082";
          ctx.font = "bold 20px Georgia, serif";
          ctx.fillText("LEVEL 2 – COMING SOON", LOGICAL_WIDTH / 2, my + 32);

          ctx.fillStyle = "#b8c7d1";
          ctx.font = "13px Segoe UI, sans-serif";
          ctx.fillText(
            "Prepare for shifting cannon ballast and",
            LOGICAL_WIDTH / 2,
            my + 92
          );
          ctx.fillText(
            "reversing deck conveyors in the next phase.",
            LOGICAL_WIDTH / 2,
            my + 114
          );

          drawButton(ctx, replayBtn, "REPLAY LEVEL", "#4ee0b5");
        } else {
          ctx.fillStyle = "#e0c082";
          ctx.font = "bold 20px Georgia, serif";
          ctx.fillText("LEVEL 1 COMPLETED", LOGICAL_WIDTH / 2, my + 24);

          ctx.fillStyle = "#4ee0b5";
          ctx.font = "bold 13px Segoe UI, sans-serif";
          ctx.fillText(getRating(state.elapsedTime), LOGICAL_WIDTH / 2, my + 56);

          ctx.fillStyle = "#d9e6ee";
          ctx.font = "13px Segoe UI, sans-serif";
          ctx.fillText(
            `Completion Time: ${state.elapsedTime.toFixed(1)}s`,
            LOGICAL_WIDTH / 2,
            my + 88
          );
          ctx.fillText(
            `Balanced Towers: ${state.balancedCount} / ${state.totalTowers}`,
            LOGICAL_WIDTH / 2,
            my + 112
          );
          ctx.fillText(
            `Final Speeds: Fore ${state.finalSpeeds[0]} kt | Main ${state.finalSpeeds[1]} kt | Mizzen ${state.finalSpeeds[2]} kt`,
            LOGICAL_WIDTH / 2,
            my + 138
          );

          drawButton(ctx, replayBtn, "REPLAY LEVEL", "#5fa8d3");
          drawButton(ctx, continueBtn, "CONTINUE", "#4ee0b5");
        }
      }

      ctx.restore();
    }
  };
}

function drawButton(ctx, rect, label, accentColor) {
  ctx.fillStyle = "rgba(14, 34, 51, 0.95)";
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(rect.x, rect.y, rect.width, rect.height);

  ctx.fillStyle = accentColor;
  ctx.font = "bold 12px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, rect.x + rect.width / 2, rect.y + rect.height / 2);
}
