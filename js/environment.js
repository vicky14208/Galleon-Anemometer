import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from "./canvas.js";

const BUBBLE_COUNT = 28;
const MOTE_COUNT = 36;

export function createEnvironment() {
  const bubbles = Array.from({ length: BUBBLE_COUNT }, (_, i) => ({
    x: (i * 37.3) % LOGICAL_WIDTH,
    y: (i * 53.7) % LOGICAL_HEIGHT,
    r: 1.5 + (i % 4) * 1.1,
    speed: 18 + (i % 5) * 8,
    wobblePhase: i * 0.9,
    alpha: 0.16 + (i % 3) * 0.08
  }));

  const motes = Array.from({ length: MOTE_COUNT }, (_, i) => ({
    x: (i * 71.1) % LOGICAL_WIDTH,
    y: (i * 41.9) % LOGICAL_HEIGHT,
    r: 0.9 + (i % 3) * 0.6,
    vx: 6 + (i % 4) * 3,
    vy: -3 + (i % 3) * 2,
    phase: i * 1.3,
    alpha: 0.18 + (i % 4) * 0.07
  }));

  return {
    update(dt) {
      for (const b of bubbles) {
        b.y -= b.speed * dt;
        b.wobblePhase += dt * 2.2;
        if (b.y < -12) {
          b.y = LOGICAL_HEIGHT + 12;
        }
      }
      for (const m of motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.phase += dt * 1.5;
        if (m.x > LOGICAL_WIDTH + 10) m.x = -10;
        if (m.y < -10) m.y = LOGICAL_HEIGHT + 10;
        if (m.y > LOGICAL_HEIGHT + 10) m.y = -10;
      }
    },

    render(ctx, elapsed) {
      drawOceanBackdrop(ctx);
      drawLightRays(ctx, elapsed);
      drawDistantSunkenShips(ctx);
      drawShipDeck(ctx);
      drawRailingsAndRopes(ctx, elapsed);
      drawUnderwaterParticles(ctx, elapsed, bubbles, motes);
    }
  };
}

function drawOceanBackdrop(ctx) {
  if (!drawOceanBackdrop.cachedGrad) {
    const grad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    grad.addColorStop(0, "#082032");
    grad.addColorStop(0.45, "#061826");
    grad.addColorStop(1, "#030b13");
    drawOceanBackdrop.cachedGrad = grad;

    const glow = ctx.createRadialGradient(
      LOGICAL_WIDTH * 0.5,
      40,
      20,
      LOGICAL_WIDTH * 0.5,
      180,
      480
    );
    glow.addColorStop(0, "rgba(72, 178, 204, 0.16)");
    glow.addColorStop(1, "rgba(72, 178, 204, 0)");
    drawOceanBackdrop.cachedGlow = glow;
  }

  ctx.fillStyle = drawOceanBackdrop.cachedGrad;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  ctx.fillStyle = drawOceanBackdrop.cachedGlow;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
}

function drawLightRays(ctx, elapsed) {
  ctx.save();
  const rayCount = 5;
  for (let i = 0; i < rayCount; i++) {
    const baseX = 130 + i * 195 + Math.sin(elapsed * 0.35 + i) * 24;
    const widthTop = 42 + (i % 2) * 18;
    const widthBot = 130 + (i % 3) * 30;

    const rayGrad = ctx.createLinearGradient(baseX, 0, baseX + 55, LOGICAL_HEIGHT * 0.85);
    rayGrad.addColorStop(0, "rgba(125, 220, 235, 0.08)");
    rayGrad.addColorStop(0.6, "rgba(85, 185, 210, 0.03)");
    rayGrad.addColorStop(1, "rgba(85, 185, 210, 0)");

    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(baseX - widthTop / 2, 0);
    ctx.lineTo(baseX + widthTop / 2, 0);
    ctx.lineTo(baseX + 70 + widthBot / 2, LOGICAL_HEIGHT * 0.88);
    ctx.lineTo(baseX + 70 - widthBot / 2, LOGICAL_HEIGHT * 0.88);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawDistantSunkenShips(ctx) {
  ctx.save();
  ctx.fillStyle = "rgba(8, 28, 42, 0.65)";

  // Left distant wreck silhouette
  ctx.beginPath();
  ctx.moveTo(60, 440);
  ctx.lineTo(130, 395);
  ctx.lineTo(250, 405);
  ctx.lineTo(295, 440);
  ctx.closePath();
  ctx.fill();

  // Broken mast & yardarm
  ctx.strokeStyle = "rgba(10, 34, 50, 0.7)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(175, 402);
  ctx.lineTo(188, 225);
  ctx.moveTo(140, 275);
  ctx.lineTo(232, 262);
  ctx.stroke();

  // Right distant wreck silhouette
  ctx.fillStyle = "rgba(7, 24, 37, 0.6)";
  ctx.beginPath();
  ctx.moveTo(740, 450);
  ctx.lineTo(790, 385);
  ctx.lineTo(940, 398);
  ctx.lineTo(975, 450);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(10, 34, 50, 0.65)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(855, 392);
  ctx.lineTo(842, 210);
  ctx.moveTo(800, 255);
  ctx.lineTo(892, 268);
  ctx.stroke();

  ctx.restore();
}

function drawShipDeck(ctx) {
  const deckX = 24;
  const deckY = 472;
  const deckW = LOGICAL_WIDTH - 48;
  const deckH = 124;

  // Main weathered oak deck base
  const deckGrad = ctx.createLinearGradient(0, deckY, 0, deckY + deckH);
  deckGrad.addColorStop(0, "#3b281a");
  deckGrad.addColorStop(0.5, "#2d1e13");
  deckGrad.addColorStop(1, "#1e130c");
  ctx.fillStyle = deckGrad;
  ctx.fillRect(deckX, deckY, deckW, deckH);

  // Horizontal wooden planks
  const plankCount = 5;
  const plankH = deckH / plankCount;
  ctx.strokeStyle = "rgba(15, 9, 5, 0.65)";
  ctx.lineWidth = 1.5;

  for (let i = 0; i <= plankCount; i++) {
    const y = deckY + i * plankH;
    ctx.beginPath();
    ctx.moveTo(deckX, y);
    ctx.lineTo(deckX + deckW, y);
    ctx.stroke();
  }

  // Vertical plank joints & brass/iron nails
  for (let row = 0; row < plankCount; row++) {
    const yTop = deckY + row * plankH;
    const offset = (row % 2) * 64;
    for (let x = deckX + 96 + offset; x < deckX + deckW - 32; x += 128) {
      ctx.strokeStyle = "rgba(15, 9, 5, 0.55)";
      ctx.beginPath();
      ctx.moveTo(x, yTop);
      ctx.lineTo(x, yTop + plankH);
      ctx.stroke();

      // Nail heads
      ctx.fillStyle = "rgba(130, 108, 78, 0.45)";
      ctx.beginPath();
      ctx.arc(x - 6, yTop + 7, 1.6, 0, Math.PI * 2);
      ctx.arc(x - 6, yTop + plankH - 7, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Deck trim border
  ctx.strokeStyle = "#6c4e31";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(deckX, deckY, deckW, deckH);
}

function drawRailingsAndRopes(ctx, elapsed) {
  const railY = 448;
  const deckY = 472;
  const startX = 32;
  const endX = LOGICAL_WIDTH - 32;

  // Wooden railing posts
  ctx.fillStyle = "#4d3420";
  ctx.strokeStyle = "#26180d";
  ctx.lineWidth = 1.2;
  for (let x = startX; x <= endX; x += 72) {
    ctx.fillRect(x - 4, railY, 8, deckY - railY + 4);
    ctx.strokeRect(x - 4, railY, 8, deckY - railY + 4);
  }

  // Top handrail
  ctx.fillStyle = "#5f4128";
  ctx.fillRect(startX - 6, railY - 4, endX - startX + 12, 8);
  ctx.strokeRect(startX - 6, railY - 4, endX - startX + 12, 8);

  // Draped rigging ropes along top-left and top-right corners
  ctx.save();
  ctx.strokeStyle = "rgba(168, 138, 96, 0.45)";
  ctx.lineWidth = 2.2;
  const sway = Math.sin(elapsed * 1.1) * 4;

  ctx.beginPath();
  ctx.moveTo(20, 92);
  ctx.quadraticCurveTo(140, 150 + sway, 250, 86);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(LOGICAL_WIDTH - 20, 92);
  ctx.quadraticCurveTo(LOGICAL_WIDTH - 140, 155 - sway, LOGICAL_WIDTH - 250, 86);
  ctx.stroke();
  ctx.restore();
}

function drawUnderwaterParticles(ctx, elapsed, bubbles, motes) {
  ctx.save();

  // Rising bubbles
  for (const b of bubbles) {
    const x = b.x + Math.sin(b.wobblePhase) * 4;
    ctx.strokeStyle = `rgba(175, 232, 245, ${b.alpha})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(x, b.y, b.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Drifting marine motes
  for (const m of motes) {
    const pulse = 0.65 + 0.35 * Math.sin(elapsed * 2 + m.phase);
    ctx.fillStyle = `rgba(130, 225, 210, ${m.alpha * pulse})`;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
