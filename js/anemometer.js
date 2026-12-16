import { pointVsRect } from "./collision.js";

const DECK_Y = 472;

export function createAnemometerSystem() {
  const towers = [
    {
      id: 0,
      name: "Fore Tower",
      x: 256,
      baseY: DECK_Y,
      height: 200,
      rotorAngle: 0,
      rotorSpeed: 1.6,
      vaneAngle: -0.35,
      indicatorAngle: -Math.PI * 0.25,
      hovered: false,
      selected: true
    },
    {
      id: 1,
      name: "Main Tower",
      x: 512,
      baseY: DECK_Y,
      height: 235,
      rotorAngle: 1.1,
      rotorSpeed: 2.1,
      vaneAngle: -0.2,
      indicatorAngle: -Math.PI * 0.3,
      hovered: false,
      selected: false
    },
    {
      id: 2,
      name: "Mizzen Tower",
      x: 768,
      baseY: DECK_Y,
      height: 185,
      rotorAngle: 2.2,
      rotorSpeed: 1.35,
      vaneAngle: -0.45,
      indicatorAngle: -Math.PI * 0.2,
      hovered: false,
      selected: false
    }
  ];

  return {
    getTowers() {
      return towers;
    },

    update(dt, input, controls) {
      const mouse = input.getMouse();
      const ctrlState = controls ? controls.getState() : null;

      for (const t of towers) {
        // Smooth cup rotor rotation
        t.rotorAngle = (t.rotorAngle + t.rotorSpeed * dt) % (Math.PI * 2);

        // Hover check around tower top & mast using reusable pointVsRect
        const topY = t.baseY - t.height;
        t.hovered = pointVsRect(mouse.x, mouse.y, {
          x: t.x - 38,
          y: topY - 32,
          width: 76,
          height: 112
        });

        if (t.hovered && mouse.justPressed) {
          for (const other of towers) {
            other.selected = other.id === t.id;
          }
        }

        // Sync selected tower's angle indicator with player controls visually
        if (t.selected && ctrlState) {
          t.indicatorAngle = ctrlState.angle;
        }
      }
    },

    render(ctx, elapsed) {
      for (const t of towers) {
        drawTower(ctx, t, elapsed);
      }
    }
  };
}

function drawTower(ctx, tower, elapsed) {
  const { x, baseY, height, hovered, selected } = tower;
  const topY = baseY - height;

  ctx.save();

  // Interactive highlight glow
  if (hovered || selected) {
    const glow = ctx.createRadialGradient(x, topY + 12, 8, x, topY + 12, 68);
    glow.addColorStop(
      0,
      selected ? "rgba(110, 231, 216, 0.28)" : "rgba(224, 192, 130, 0.22)"
    );
    glow.addColorStop(1, "rgba(110, 231, 216, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, topY + 12, 68, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rigging guy-ropes to deck
  ctx.strokeStyle = "rgba(168, 138, 96, 0.5)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 8, topY + 42);
  ctx.lineTo(x - 54, baseY);
  ctx.moveTo(x + 8, topY + 42);
  ctx.lineTo(x + 54, baseY);
  ctx.stroke();

  // Wooden mast / tower column
  const mastGrad = ctx.createLinearGradient(x - 10, 0, x + 10, 0);
  mastGrad.addColorStop(0, "#3b2616");
  mastGrad.addColorStop(0.5, "#5c3c24");
  mastGrad.addColorStop(1, "#2a1a0e");
  ctx.fillStyle = mastGrad;
  ctx.fillRect(x - 8, topY + 16, 16, height - 16);

  // Brass collars & rivets
  ctx.fillStyle = "#9c7540";
  ctx.strokeStyle = "#3a2813";
  ctx.lineWidth = 1;
  for (const offset of [28, height * 0.45, height - 18]) {
    const cy = topY + offset;
    ctx.fillRect(x - 10, cy, 20, 7);
    ctx.strokeRect(x - 10, cy, 20, 7);
  }

  // Deck mounting pedestal
  ctx.fillStyle = "#47301d";
  ctx.fillRect(x - 18, baseY - 12, 36, 12);
  ctx.strokeStyle = "#7a5936";
  ctx.strokeRect(x - 18, baseY - 12, 36, 12);

  // Angle indicator arc
  const arcY = topY + 44;
  ctx.strokeStyle = selected ? "#6ee7d8" : "rgba(224, 192, 130, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, arcY, 26, -Math.PI * 0.85, -Math.PI * 0.15);
  ctx.stroke();

  // Angle pointer needle
  const nx = x + Math.cos(tower.indicatorAngle) * 24;
  const ny = arcY + Math.sin(tower.indicatorAngle) * 24;
  ctx.strokeStyle = "#f2d492";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, arcY);
  ctx.lineTo(nx, ny);
  ctx.stroke();

  // Wind direction weathervane
  const vaneY = topY + 14;
  const vaneSway = tower.vaneAngle + Math.sin(elapsed * 1.8 + tower.id) * 0.08;
  ctx.save();
  ctx.translate(x, vaneY);
  ctx.rotate(vaneSway);
  ctx.strokeStyle = "#d9b97e";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(24, 0);
  ctx.stroke();
  // Arrowhead
  ctx.fillStyle = "#d9b97e";
  ctx.beginPath();
  ctx.moveTo(26, 0);
  ctx.lineTo(18, -4);
  ctx.lineTo(18, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Rotating 3-cup anemometer rotor at tower crown
  drawCupRotor(ctx, x, topY, tower.rotorAngle, selected || hovered);

  // Tower label
  ctx.fillStyle = selected ? "#6ee7d8" : "#b8c7d1";
  ctx.font = "11px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(tower.name, x, baseY + 14);

  ctx.restore();
}

function drawCupRotor(ctx, cx, cy, angle, highlighted) {
  const armLen = 24;

  // Center brass hub
  ctx.fillStyle = highlighted ? "#6ee7d8" : "#d9b97e";
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 3; i++) {
    const a = angle + (i * Math.PI * 2) / 3;
    const tipX = cx + Math.cos(a) * armLen;
    const tipY = cy + Math.sin(a) * armLen;

    // Rotor arm
    ctx.strokeStyle = "#c4a062";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    // Hemispherical wind cup
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = "#e0c082";
    ctx.strokeStyle = "#5c4328";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
