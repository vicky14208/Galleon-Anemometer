export function createLevel1() {
  const state = {
    id: 1,
    title: "LEVEL 1 – FIRST WIND",
    objective: "Balance all three tower wind gauges within 73–77 kt.",
    status: "active", // "active" | "paused" | "reset"
    balancedCount: 1,
    totalTowers: 3
  };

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

    reset() {
      state.status = "active";
      state.balancedCount = 0;
    },

    update(windGauges) {
      if (state.status !== "active" || !windGauges) return;
      const gauges = windGauges.getGauges();
      state.totalTowers = gauges.length;
      state.balancedCount = gauges.filter(
        (g) => g.displaySpeed >= 73 && g.displaySpeed <= 77
      ).length;
    },

    render(ctx) {
      const panelX = 16;
      const panelY = 168;
      const panelW = 196;
      const panelH = 196;

      ctx.save();

      // Panel background
      ctx.fillStyle = "rgba(8, 19, 29, 0.86)";
      ctx.fillRect(panelX, panelY, panelW, panelH);
      ctx.strokeStyle = "#6c4e31";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(panelX, panelY, panelW, panelH);

      // Level title
      ctx.fillStyle = "#e0c082";
      ctx.font = "bold 12px Georgia, serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(state.title, panelX + 10, panelY + 10);

      // Objective
      ctx.fillStyle = "#4ee0b5";
      ctx.font = "bold 10px Segoe UI, sans-serif";
      ctx.fillText("OBJECTIVE:", panelX + 10, panelY + 32);

      ctx.fillStyle = "#d9e6ee";
      ctx.font = "11px Segoe UI, sans-serif";
      ctx.fillText("Balance all three tower", panelX + 10, panelY + 46);
      ctx.fillText("wind gauges within 73–77 kt.", panelX + 10, panelY + 60);

      // Tutorial steps
      ctx.fillStyle = "#e0c082";
      ctx.font = "bold 10px Segoe UI, sans-serif";
      ctx.fillText("TUTORIAL:", panelX + 10, panelY + 84);

      const steps = [
        "1. Select an anemometer.",
        "2. Adjust rigging links.",
        "3. Observe wind gauges.",
        "4. Hold all in 73–77 kt."
      ];
      ctx.fillStyle = "#b8c7d1";
      ctx.font = "11px Segoe UI, sans-serif";
      steps.forEach((step, idx) => {
        ctx.fillText(step, panelX + 10, panelY + 100 + idx * 16);
      });

      // Progress indicator
      ctx.fillStyle = "#4ee0b5";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.fillText(
        `Progress: ${state.balancedCount} / ${state.totalTowers} Balanced`,
        panelX + 10,
        panelY + 172
      );

      ctx.restore();
    }
  };
}
