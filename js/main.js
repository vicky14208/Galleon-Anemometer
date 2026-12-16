const canvas = document.getElementById("gameCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;

function init() {
  if (!canvas || !ctx) {
    console.error("Galleon Anemometer: Canvas 2D context unavailable.");
    return;
  }

  ctx.fillStyle = "#0e1e2b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#d9b97e";
  ctx.font = "bold 28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("GALLEON ANEMOMETER", canvas.width / 2, canvas.height / 2 - 10);

  ctx.fillStyle = "#8fa8ba";
  ctx.font = "16px Segoe UI, sans-serif";
  ctx.fillText("Phase 1: Project Structure Initialized", canvas.width / 2, canvas.height / 2 + 24);
}

init();
