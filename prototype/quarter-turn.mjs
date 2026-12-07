// Timing and interaction reference for CLAD. This module uses no Lens Studio APIs.
const SETTLE_MS = 350;
const TURN_MS = 1250;
const FADE_MS = 450;
const STOP_DEGREES = 90;

export function startLesson() {
  return { phase: "ready", elapsedMs: 0, dialDegrees: 0, hint: "" };
}

export function updateLesson(state, event) {
  switch (event.type) {
    case "show":
    case "replay":
      if ((event.type === "show" && state.phase === "ready") ||
          (event.type === "replay" && state.phase === "rehearsal")) {
        return { ...startLesson(), phase: "demonstration" };
      }
      break;

    case "tick": {
      if (state.phase !== "demonstration" ||
          !Number.isFinite(event.deltaMs) || event.deltaMs <= 0) {
        break;
      }
      const elapsedMs = state.elapsedMs + event.deltaMs;
      if (elapsedMs >= SETTLE_MS + TURN_MS + FADE_MS) {
        return { ...startLesson(), phase: "rehearsal" };
      }
      const progress = Math.max(0, Math.min(1, (elapsedMs - SETTLE_MS) / TURN_MS));
      const eased = progress * progress * (3 - 2 * progress);
      return { ...state, elapsedMs, dialDegrees: eased * STOP_DEGREES };
    }

    case "drag":
    case "release": {
      if (state.phase !== "rehearsal" || !Number.isFinite(event.sliderValue)) {
        break;
      }
      const dialDegrees = Math.max(0, Math.min(1, event.sliderValue)) * STOP_DEGREES;
      if (event.type === "drag") {
        return { ...state, dialDegrees, hint: "" };
      }
      if (dialDegrees === STOP_DEGREES) {
        return { ...state, phase: "complete", dialDegrees, hint: "" };
      }
      return { ...state, dialDegrees, hint: "Line up the two marks." };
    }

    case "reset":
      return startLesson();
  }
  return state;
}

export function lessonView(state) {
  const { phase, elapsedMs, dialDegrees, hint } = state;
  const fadeProgress = Math.max(0, (elapsedMs - SETTLE_MS - TURN_MS) / FADE_MS);
  return {
    fixtureLabel: "Simulated practice prop",
    dialDegrees,
    guideOpacity: phase === "demonstration" ? 1 - fadeProgress : 0,
    sliderValue: dialDegrees / STOP_DEGREES,
    showSlider: phase === "rehearsal",
    buttons: {
      ready: ["Show me"],
      demonstration: [],
      rehearsal: ["Replay"],
      complete: ["Start over"],
    }[phase],
    status: phase === "complete" ? "Marks aligned" : hint,
  };
}
