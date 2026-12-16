const MIN_SPEED = 0;
const MAX_SPEED = 100;
const TARGET_MIN = 73;
const TARGET_MAX = 77;

export function createWindGaugeSystem(towers) {
  const demoTargets = [34, 75, 88];

  const gauges = towers.map((tower, idx) => ({
    towerId: tower.id,
    towerName: tower.name,
    x: 48 + idx * 320,
    y: 80,
    width: 288,
    height: 76,
    targetSpeed: demoTargets[idx] ?? 50,
    displaySpeed: demoTargets[idx] ?? 50
  }));

  function getSpeedZone(speed) {
    if (speed < 40) {
      return { label: "LOW", color: "#5fa8d3" };
    }
    if (speed > 80) {
      return { label: "HIGH", color: "#e06c75" };
    }
    return { label: "NORMAL", color: "#e0c082" };
  }

  function isInTargetRange(speed) {
    return speed >= TARGET_MIN && speed <= TARGET_MAX;
  }

  return {
    getGauges() {
      return gauges;
    },

    setTargetSpeed(towerId, speed) {
      const g = gauges.find((item) => item.towerId === towerId);
      if (g) {
        g.targetSpeed = Math.max(MIN_SPEED, Math.min(MAX_SPEED, speed));
      }
    },

    update(dt, elapsed) {
      // Temporary demo oscillation for testing smooth gauge animation
      const demoOffsets = [
        Math.sin(elapsed * 0.9) * 8,
        Math.sin(elapsed * 0.7) * 2.5,
        Math.cos(elapsed * 0.8) * 6
      ];

      gauges.forEach((g, idx) => {
        const desired = Math.max(
          MIN_SPEED,
          Math.min(MAX_SPEED, (demoTargets[idx] ?? 50) + demoOffsets[idx])
        );
        g.targetSpeed = desired;
        const lerpFactor = Math.min(1, dt * 6);
        g.displaySpeed += (g.targetSpeed - g.displaySpeed) * lerpFactor;
      });
    },

    render(ctx) {
      for (const g of gauges) {
        drawGaugePanel(ctx, g, getSpeedZone(g.displaySpeed), isInTargetRange(g.displaySpeed));
      }
    }
  };
}

function drawGaugePanel(ctx, gauge, zone, inTarget) {
  const { x, y, width, height, towerName, displaySpeed } = gauge;

  ctx.save();

  // Panel background
  ctx.fillStyle = "rgba(8, 19, 29, 0.86)";
  ctx.fillRect(x, y, width, height);

  // Border (glowing seafoam when in target range)
  ctx.strokeStyle = inTarget ? "#4ee0b5" : "#6c4e31";
  ctx.lineWidth = inTarget ? 2.2 : 1.5;
  ctx.strokeRect(x, y, width, height);

  // Tower name
  ctx.fillStyle = "#e0c082";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(towerName, x + 12, y + 10);

  // Current wind speed in knots
  const speedText = `${Math.round(displaySpeed)} kt`;
  ctx.fillStyle = inTarget ? "#4ee0b5" : zone.color;
  ctx.font = "bold 14px Segoe UI, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(speedText, x + width - 12, y + 9);

  // Target badge or zone label
  ctx.font = "bold 10px Segoe UI, sans-serif";
  ctx.fillStyle = inTarget ? "#4ee0b5" : "#8fa8ba";
  ctx.fillText(inTarget ? "TARGET 73-77 kt" : `${zone.label} WIND`, x + width - 12, y + 27);

  // Meter bar background
  const barX = x + 12;
  const barY = y + 43;
  const barW = width - 24;
  const barH = 12;

  ctx.fillStyle = "#0e2233";
  ctx.fillRect(barX, barY, barW, barH);

  // Target range highlight band (73-77 kt)
  const targetStartX = barX + (TARGET_MIN / MAX_SPEED) * barW;
  const targetBandW = ((TARGET_MAX - TARGET_MIN) / MAX_SPEED) * barW;
  ctx.fillStyle = "rgba(78, 224, 181, 0.28)";
  ctx.fillRect(targetStartX, barY, targetBandW, barH);

  // Filled wind speed bar
  const fillW = (Math.max(MIN_SPEED, Math.min(MAX_SPEED, displaySpeed)) / MAX_SPEED) * barW;
  ctx.fillStyle = inTarget ? "#4ee0b5" : zone.color;
  ctx.fillRect(barX, barY, fillW, barH);

  // Meter border
  ctx.strokeStyle = "rgba(143, 168, 186, 0.45)";
  ctx.lineWidth = 1;
  ctx.strokeRect(barX, barY, barW, barH);

  // Min / Max / Target range labels
  ctx.fillStyle = "#7c98ab";
  ctx.font = "10px Segoe UI, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`${MIN_SPEED} kt`, barX, barY + 16);

  ctx.textAlign = "center";
  ctx.fillStyle = "#4ee0b5";
  ctx.fillText("73-77", targetStartX + targetBandW / 2, barY + 16);

  ctx.textAlign = "right";
  ctx.fillStyle = "#7c98ab";
  ctx.fillText(`${MAX_SPEED} kt`, barX + barW, barY + 16);

  ctx.restore();
}
