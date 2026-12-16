import { pointVsCircle } from "./collision.js";

export function createRiggingSystem(towers) {
  const links = [
    {
      id: 0,
      label: "Fore–Main Rigging",
      fromTower: towers[0],
      toTower: towers[1],
      tension: 0.5, // 0 = Loose, 0.5 = Balanced, 1 = Tight
      targetTension: 0.5,
      selected: true,
      hovered: false,
      dragging: false
    },
    {
      id: 1,
      label: "Main–Mizzen Rigging",
      fromTower: towers[1],
      toTower: towers[2],
      tension: 0.3,
      targetTension: 0.3,
      selected: false,
      hovered: false,
      dragging: false
    }
  ];

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function getTensionState(tension) {
    if (tension < 0.35) {
      return { label: "Loose", color: "#5fa8d3" };
    }
    if (tension > 0.72) {
      return { label: "Tight", color: "#e06c75" };
    }
    return { label: "Balanced", color: "#4ee0b5" };
  }

  function getLinkEndpoints(link) {
    const aY = link.fromTower.baseY - link.fromTower.height * 0.58;
    const bY = link.toTower.baseY - link.toTower.height * 0.58;
    return {
      ax: link.fromTower.x,
      ay: aY,
      bx: link.toTower.x,
      by: bY
    };
  }

  function getHandlePos(link) {
    const { ax, ay, bx, by } = getLinkEndpoints(link);
    const midX = (ax + bx) / 2;
    const sag = (1 - link.tension) * 44;
    const midY = (ay + by) / 2 + sag;
    return { x: midX, y: midY };
  }

  return {
    getLinks() {
      return links;
    },

    update(dt, input) {
      const mouse = input.getMouse();

      // Keyboard: Tab or 1/2 to switch selected rigging link
      if (input.wasKeyPressed("Tab") || input.wasKeyPressed("Digit1") || input.wasKeyPressed("Digit2")) {
        if (input.wasKeyPressed("Digit1")) {
          links[0].selected = true;
          links[1].selected = false;
        } else if (input.wasKeyPressed("Digit2")) {
          links[0].selected = false;
          links[1].selected = true;
        } else {
          const idx = links.findIndex((l) => l.selected);
          const next = (idx + 1) % links.length;
          links.forEach((l, i) => {
            l.selected = i === next;
          });
        }
      }

      // Keyboard: Q / E to adjust selected rigging tension
      const selectedLink = links.find((l) => l.selected);
      if (selectedLink) {
        if (input.isKeyDown("KeyQ")) {
          selectedLink.targetTension = clamp(selectedLink.targetTension - 0.65 * dt, 0.05, 1.0);
        }
        if (input.isKeyDown("KeyE")) {
          selectedLink.targetTension = clamp(selectedLink.targetTension + 0.65 * dt, 0.05, 1.0);
        }
      }

      for (const link of links) {
        const handle = getHandlePos(link);
        link.hovered = pointVsCircle(mouse.x, mouse.y, handle.x, handle.y, 16);

        if (link.hovered && mouse.justPressed) {
          links.forEach((l) => {
            l.selected = l.id === link.id;
          });
          link.dragging = true;
        }

        if (mouse.justReleased) {
          link.dragging = false;
        }

        if (link.dragging) {
          const { ay, by } = getLinkEndpoints(link);
          const baseMidY = (ay + by) / 2;
          const sagFromMouse = clamp(mouse.y - baseMidY, 0, 44);
          link.targetTension = clamp(1 - sagFromMouse / 44, 0.05, 1.0);
        }

        // Smooth tension interpolation
        link.tension += (link.targetTension - link.tension) * Math.min(1, dt * 10);
      }
    },

    render(ctx, elapsed) {
      for (const link of links) {
        drawRiggingLink(ctx, link, elapsed, getLinkEndpoints(link), getHandlePos(link), getTensionState(link.tension));
      }
    }
  };
}

function drawRiggingLink(ctx, link, elapsed, endpoints, handle, tensionState) {
  const { ax, ay, bx, by } = endpoints;
  const sag = (1 - link.tension) * 44;
  const sway = Math.sin(elapsed * 2.2 + link.id) * (1 - link.tension) * 3;
  const ctrlX = (ax + bx) / 2;
  const ctrlY = (ay + by) / 2 + sag * 2 + sway;

  ctx.save();

  // Connecting rope
  ctx.strokeStyle = link.selected ? tensionState.color : "rgba(184, 152, 104, 0.78)";
  ctx.lineWidth = link.selected ? 3.2 : 2.2;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo(ctrlX, ctrlY, bx, by);
  ctx.stroke();

  // Pulley joints at tower anchor points
  for (const [px, py] of [
    [ax, ay],
    [bx, by]
  ]) {
    ctx.fillStyle = "#8c673a";
    ctx.strokeStyle = "#e0c082";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Adjustment handle at midpoint
  ctx.fillStyle = link.dragging || link.hovered ? "#ffffff" : tensionState.color;
  ctx.strokeStyle = "#18242e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(handle.x, handle.y, link.selected ? 8 : 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tension feedback label
  ctx.fillStyle = link.selected ? tensionState.color : "#b8c7d1";
  ctx.font = link.selected ? "bold 11px Segoe UI, sans-serif" : "11px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    `${tensionState.label} (${Math.round(link.tension * 100)}%)`,
    handle.x,
    handle.y - 14
  );

  ctx.restore();
}
