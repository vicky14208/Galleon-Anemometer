export function createLevel1() {
  const INITIAL_TENSIONS = [0.25, 0.85];

  const state = {
    id: 1,
    title: "LEVEL 1 – FIRST WIND",
    objective: "Balance all three tower wind gauges within 73–77 kt.",
    status: "active", // "active" | "paused"
    balancedCount: 0,
    totalTowers: 3,
    elapsedTime: 0,
    completed: false
  };

  function clampSpeed(val) {
    return Math.max(0, Math.min(100, val));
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

    reset(rigging) {
      state.status = "active";
      state.elapsedTime = 0;
      state.completed = false;
      state.balancedCount = 0;
      if (rigging) {
        const links = rigging.getLinks();
        links.forEach((link, idx) => {
          const t = INITIAL_TENSIONS[idx] ?? 0.5;
          link.tension = t;
          link.targetTension = t;
        });
      }
    },

    update(dt, input, rigging, windGauges) {
      if (input.wasKeyPressed("KeyP")) {
        state.status = state.status === "paused" ? "active" : "paused";
      }
      if (input.wasKeyPressed("KeyR")) {
        this.reset(rigging);
        return;
      }

      if (state.status !== "active" || !rigging || !windGauges) return;

      const links = rigging.getLinks();
      const t0 = links[0] ? links[0].tension : 0.5;
      const t1 = links[1] ? links[1].tension : 0.5;

      // Deterministic wind-balancing equations (all 3 hit 75 kt at t0=0.5, t1=0.5)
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

      if (state.balancedCount === state.totalTowers) {
        state.completed = true;
      } else {
        state.completed = false;
        state.elapsedTime += dt;
      }
    },

    render(ctx) {
      const panelX = 16;
      const panelY = 168;
      const panelW = 196;
      const panelH = 228;

      ctx.save();

      // Panel background
      ctx.fillStyle = "rgba(8, 19, 29, 0.86)";
      ctx.fillRect(panelX, panelY, panelW, panelH);
      ctx.strokeStyle = state.completed ? "#4ee0b5" : "#6c4e31";
      ctx.lineWidth = state.completed ? 2 : 1.5;
      ctx.strokeRect(panelX, panelY, panelW, panelH);

      // Level title
      ctx.fillStyle = "#e0c082";
      ctx.font = "bold 12px Georgia, serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(state.title, panelX + 10, panelY + 10);

      // Timer & Status
      ctx.fillStyle = "#8fa8ba";
      ctx.font = "11px Segoe UI, sans-serif";
      ctx.fillText(
        `Time: ${state.elapsedTime.toFixed(1)}s  |  ${state.status.toUpperCase()}`,
        panelX + 10,
        panelY + 28
      );

      // Objective
      ctx.fillStyle = "#4ee0b5";
      ctx.font = "bold 10px Segoe UI, sans-serif";
      ctx.fillText("OBJECTIVE:", panelX + 10, panelY + 48);

      ctx.fillStyle = "#d9e6ee";
      ctx.font = "11px Segoe UI, sans-serif";
      ctx.fillText("Balance all three tower", panelX + 10, panelY + 62);
      ctx.fillText("wind gauges within 73–77 kt.", panelX + 10, panelY + 76);

      // Tutorial steps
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

      // Progress indicator
      ctx.fillStyle = state.completed ? "#4ee0b5" : "#e0c082";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.fillText(
        `Progress: ${state.balancedCount} / ${state.totalTowers} Balanced`,
        panelX + 10,
        panelY + 184
      );

      if (state.completed) {
        ctx.fillStyle = "#4ee0b5";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.fillText("✓ ALL TOWERS BALANCED!", panelX + 10, panelY + 204);
      } else if (state.status === "paused") {
        ctx.fillStyle = "#e06c75";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.fillText("⏸ PAUSED (Press P)", panelX + 10, panelY + 204);
      }

      ctx.restore();
    }
  };
}
