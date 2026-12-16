import { setupResponsiveCanvas } from "./canvas.js";
import { createInputManager } from "./input.js";
import { createEnvironment } from "./environment.js";
import { createPlayerControls } from "./controls.js";
import { createAnemometerSystem } from "./anemometer.js";
import { createWindGaugeSystem } from "./windGauge.js";
import { createRiggingSystem } from "./rigging.js";
import { createBallastSystem } from "./ballast.js";
import { createLevel1 } from "./level1.js";
import { createLevel2 } from "./level2.js";
import { renderFoundationScene } from "./renderer.js";

function bootstrap() {
  const canvas = document.getElementById("gameCanvas");
  if (!canvas) {
    console.error("Galleon Anemometer: #gameCanvas element not found.");
    return;
  }

  const { ctx } = setupResponsiveCanvas(canvas);
  const input = createInputManager(canvas);
  const environment = createEnvironment();
  const controls = createPlayerControls();
  const anemometers = createAnemometerSystem();
  const windGauges = createWindGaugeSystem(anemometers.getTowers());
  const rigging = createRiggingSystem(anemometers.getTowers());
  const ballast = createBallastSystem();
  const level1 = createLevel1();
  const level2 = createLevel2();
  let activeLevel = 1;

  const state = {
    dt: 0,
    elapsed: 0,
    fps: 60
  };

  let lastTime = performance.now();
  let fpsTimer = 0;
  let frameCount = 0;

  function frame(now) {
    const rawDt = (now - lastTime) / 1000;
    lastTime = now;

    // Clamp delta-time to prevent huge jumps when tab is inactive
    state.dt = Math.min(rawDt, 0.1);
    state.elapsed += state.dt;

    frameCount += 1;
    fpsTimer += rawDt;
    if (fpsTimer >= 0.5) {
      state.fps = Math.round(frameCount / fpsTimer);
      frameCount = 0;
      fpsTimer = 0;
    }

    controls.update(state.dt, input);
    anemometers.update(state.dt, input, controls);
    rigging.update(state.dt, input);
    ballast.update(state.dt, input);
    if (activeLevel === 1) {
      ballast.setAutoMode(false);
      level1.update(state.dt, input, rigging, windGauges, anemometers);
      if (level1.getState().showLevel2Intro) {
        activeLevel = 2;
        level2.startIntro();
      }
    } else {
      level2.update(state.dt, input, rigging, windGauges, ballast);
    }
    windGauges.update(state.dt);
    environment.update(state.dt);

    renderFoundationScene(ctx, {
      dt: state.dt,
      elapsed: state.elapsed,
      fps: state.fps,
      mouse: input.getMouse(),
      environment,
      controls,
      anemometers,
      rigging,
      ballast,
      windGauges,
      level1,
      level2,
      activeLevel
    });

    input.endFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

bootstrap();
