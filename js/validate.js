/**
 * Lightweight gameplay & state-transition validation suite.
 * Can be imported in browser console or run in Node with mocked DOM/input.
 */

export function runValidationChecks({ level1, level2, windGauges, rigging, ballast }) {
  const results = [];

  function assert(name, condition) {
    results.push({ name, passed: Boolean(condition) });
  }

  // 1. Wind gauges target range check (73-77 kt)
  windGauges.setTargetSpeed(0, 75);
  windGauges.setTargetSpeed(1, 75);
  windGauges.setTargetSpeed(2, 75);
  windGauges.update(1.0);
  const allBalanced = windGauges
    .getGauges()
    .every((g) => g.displaySpeed >= 73 && g.displaySpeed <= 77);
  assert("Wind gauges reach 73-77 kt target range", allBalanced);

  // 2. Rigging links exist
  assert("Rigging has 2 tower links", rigging.getLinks().length === 2);

  // 3. Ballast boundaries
  const bState = ballast.getState();
  assert("Ballast normalizedPos within [-1, 1]", bState.normalizedPos >= -1 && bState.normalizedPos <= 1);

  // 4. Level 1 & Level 2 state APIs
  assert("Level 1 exposes getState/reset", typeof level1.getState === "function" && typeof level1.reset === "function");
  assert("Level 2 exposes getState/reset", typeof level2.getState === "function" && typeof level2.reset === "function");

  // 5. Overall pass summary
  const allPassed = results.every((r) => r.passed);
  return { allPassed, results };
}
