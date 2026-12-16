export function createConveyorSystem() {
  const belts = [
    { id: "left", label: "Left", x: 290, y: 484, width: 190, direction: 1, speed: 48, offset: 0 },
    { id: "right", label: "Right", x: 544, y: 484, width: 190, direction: 1, speed: 48, offset: 0 }
  ];

  const state = {
    activationCount: 0,
    lastReversedAtCount: 0,
    reversalFlashTimer: 0
  };

  return {
    getState() {
      const mod = state.activationCount % 3;
      return {
        activationCount: state.activationCount,
        leftDir: belts[0].direction,
        rightDir: belts[1].direction,
        untilReversal: mod === 0 ? 3 : 3 - mod,
        warningActive: mod === 2,
        reversing: state.reversalFlashTimer > 0
      };
    },

    reset() {
      state.activationCount = 0;
      state.lastReversedAtCount = 0;
      state.reversalFlashTimer = 0;
      belts.forEach((b) => {
        b.direction = 1;
        b.offset = 0;
      });
    },

    update(dt, ballast) {
      if (state.reversalFlashTimer > 0) {
        state.reversalFlashTimer = Math.max(0, state.reversalFlashTimer - dt);
      }

      if (ballast && ballast.getState().justReversed) {
        state.activationCount += 1;
        if (
          state.activationCount % 3 === 0 &&
          state.lastReversedAtCount !== state.activationCount
        ) {
          state.lastReversedAtCount = state.activationCount;
          state.reversalFlashTimer = 0.7;
          belts.forEach((b) => {
            b.direction *= -1;
          });
        }
      }

      for (const b of belts) {
        b.offset = (b.offset + b.direction * b.speed * dt + 36) % 36;
      }
    },

    render(ctx) {
      const mod = state.activationCount % 3;
      const warning = mod === 2;
      const reversing = state.reversalFlashTimer > 0;

      ctx.save();
      for (const b of belts) {
        ctx.fillStyle = reversing ? "#3b1c1c" : "#1c1815";
        ctx.fillRect(b.x, b.y, b.width, 16);

        ctx.strokeStyle = reversing ? "#e06c75" : warning ? "#e0c082" : "#9c7540";
        ctx.lineWidth = reversing || warning ? 2 : 1.5;
        ctx.strokeRect(b.x, b.y, b.width, 16);

        const arrow = b.direction > 0 ? "→" : "←";
        ctx.fillStyle = reversing ? "#6ee7d8" : b.direction > 0 ? "#e0c082" : "#e06c75";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        for (let cx = b.x + 12 + b.offset; cx < b.x + b.width - 8; cx += 36) {
          ctx.fillText(arrow, cx, b.y + 8);
        }
      }
      ctx.restore();
    }
  };
}
