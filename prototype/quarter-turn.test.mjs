import assert from "node:assert/strict";
import { test } from "node:test";
import { lessonView, startLesson, updateLesson } from "./quarter-turn.mjs";

function show(state = startLesson()) {
  return updateLesson(state, { type: "show" });
}

function tick(state, deltaMs) {
  return updateLesson(state, { type: "tick", deltaMs });
}

test("the opening view labels the fixture and offers Show me", () => {
  const view = lessonView(startLesson());
  assert.equal(view.fixtureLabel, "Simulated practice prop");
  assert.deepEqual(view.buttons, ["Show me"]);
  assert.equal(view.guideOpacity, 0);
  assert.equal(view.showSlider, false);
});

test("the guide settles, turns to the stop, and fades before rehearsal", () => {
  const settling = tick(show(), 350);
  assert.equal(lessonView(settling).guideOpacity, 1);
  assert.equal(lessonView(settling).dialDegrees, 0);
  const turning = tick(settling, 625);
  assert.equal(lessonView(turning).dialDegrees, 45);
  assert.equal(lessonView(turning).showSlider, false);
  const fading = tick(turning, 850);
  assert.equal(lessonView(fading).dialDegrees, 90);
  assert.equal(lessonView(fading).guideOpacity, 0.5);
  const rehearsal = lessonView(tick(fading, 225));
  assert.equal(rehearsal.guideOpacity, 0);
  assert.equal(rehearsal.dialDegrees, 0);
  assert.equal(rehearsal.showSlider, true);
});

test("the dial follows the slider and only completes on release at the stop", () => {
  const rehearsal = tick(show(), 2050);
  const halfway = updateLesson(rehearsal, { type: "drag", sliderValue: 0.5 });
  assert.equal(lessonView(halfway).dialDegrees, 45);
  const short = updateLesson(halfway, { type: "release", sliderValue: 0.5 });
  assert.equal(lessonView(short).dialDegrees, 45);
  assert.equal(lessonView(short).status, "Line up the two marks.");
  const atStop = updateLesson(short, { type: "drag", sliderValue: 1 });
  assert.equal(atStop.phase, "rehearsal");
  assert.equal(lessonView(atStop).status, "");
  const complete = updateLesson(atStop, { type: "release", sliderValue: 1 });
  assert.equal(lessonView(complete).status, "Marks aligned");
  assert.equal(lessonView(complete).showSlider, false);
});

test("replay clears a partial attempt and reset restores the opening view", () => {
  const rehearsal = tick(show(), 2050);
  const partial = updateLesson(rehearsal, { type: "release", sliderValue: 0.4 });
  const replay = updateLesson(partial, { type: "replay" });
  assert.deepEqual(replay, show());
  const complete = updateLesson(tick(replay, 2050), { type: "release", sliderValue: 1 });
  assert.deepEqual(lessonView(complete).buttons, ["Start over"]);
  assert.deepEqual(updateLesson(complete, { type: "reset" }), startLesson());
});

test("inactive controls and invalid values leave the current phase intact", () => {
  const demonstration = show();
  assert.equal(updateLesson(demonstration, { type: "release", sliderValue: 1 }), demonstration);
  assert.equal(updateLesson(demonstration, { type: "show" }), demonstration);
  assert.equal(tick(demonstration, -1), demonstration);
  const rehearsal = tick(demonstration, 5000);
  assert.equal(rehearsal.phase, "rehearsal");
  assert.equal(updateLesson(rehearsal, { type: "release", sliderValue: NaN }), rehearsal);
});
