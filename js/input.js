import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from "./canvas.js";

export function createInputManager(canvas) {
  const keysDown = new Set();
  const keysPressed = new Set();

  const mouse = {
    x: LOGICAL_WIDTH / 2,
    y: LOGICAL_HEIGHT / 2,
    isDown: false,
    justPressed: false,
    justReleased: false
  };

  function toLogicalCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = LOGICAL_WIDTH / rect.width;
    const scaleY = LOGICAL_HEIGHT / rect.height;
    return {
      x: Math.max(0, Math.min(LOGICAL_WIDTH, (clientX - rect.left) * scaleX)),
      y: Math.max(0, Math.min(LOGICAL_HEIGHT, (clientY - rect.top) * scaleY))
    };
  }

  function onKeyDown(e) {
    if (
      e.code === "Tab" ||
      e.code === "Space" ||
      e.code === "ArrowUp" ||
      e.code === "ArrowDown" ||
      e.code === "ArrowLeft" ||
      e.code === "ArrowRight"
    ) {
      e.preventDefault();
    }
    if (!keysDown.has(e.code)) {
      keysPressed.add(e.code);
    }
    keysDown.add(e.code);
  }

  function onKeyUp(e) {
    keysDown.delete(e.code);
  }

  function onMouseMove(e) {
    const pos = toLogicalCoords(e.clientX, e.clientY);
    mouse.x = pos.x;
    mouse.y = pos.y;
  }

  function onMouseDown(e) {
    if (e.button !== 0) return;
    const pos = toLogicalCoords(e.clientX, e.clientY);
    mouse.x = pos.x;
    mouse.y = pos.y;
    mouse.isDown = true;
    mouse.justPressed = true;
  }

  function onMouseUp(e) {
    if (e.button !== 0) return;
    const pos = toLogicalCoords(e.clientX, e.clientY);
    mouse.x = pos.x;
    mouse.y = pos.y;
    mouse.isDown = false;
    mouse.justReleased = true;
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  canvas.addEventListener("mousemove", onMouseMove);
  canvas.addEventListener("mousedown", onMouseDown);
  window.addEventListener("mouseup", onMouseUp);

  return {
    isKeyDown(code) {
      return keysDown.has(code);
    },
    wasKeyPressed(code) {
      return keysPressed.has(code);
    },
    getMouse() {
      return mouse;
    },
    endFrame() {
      keysPressed.clear();
      mouse.justPressed = false;
      mouse.justReleased = false;
    },
    destroy() {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
    }
  };
}
