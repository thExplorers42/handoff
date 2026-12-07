import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { findInteractableByName } from "Leaf.lspkg/Interactors/InteractableUtils";
import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";

// Full Quarter Turn loop:
// arrival -> lesson library (reskin) -> Trace (ghost demo, handover, block, hint, Show me again) ->
// Follow (adaptive ghost) -> From memory with a slip and whisper -> summary and finale -> Start over ->
// Record a lesson (2 moves) -> the ghost teaches the recording back.

function object(name: string): SceneObject {
  const target = findSceneObjectByName(name);
  if (!target) throw new Error("Missing scene object: " + name);
  return target;
}

function text(name: string): string {
  const target = object(name).getComponent("Component.Text") as Text;
  if (!target) throw new Error("Missing text component: " + name);
  return target.text;
}

function control(name: string) {
  const target = findInteractableByName(name, undefined, true);
  if (!target) throw new Error("Missing enabled control: " + name);
  return target;
}

// 0 = ON (index at 12 o'clock), ~0.707 = OFF (quarter turn clockwise).
function isolatorTurn(): number {
  return Math.abs(object("Isolator Grip").getTransform().getLocalRotation().z);
}

// The plug grip rests at x = 6 when seated and travels 8 cm out.
function plugOffset(): number {
  return object("Plug Grip").getTransform().getLocalPosition().x - 6;
}

async function until(label: string, check: () => boolean, limitMs = 6000): Promise<void> {
  for (let waited = 0; waited < limitMs; waited += 100) {
    if (check()) return;
    await sleep(100);
  }
  throw new Error("Timed out waiting for " + label);
}

const OFF = Math.SQRT1_2;

@component
export class QuarterTurnScenario extends Scenario {
  async run(): Promise<void> {
    const hand = new DefaultLeafInteractor();
    const press = async (name: string) => {
      await until(name + " enabled", () => !!findInteractableByName(name, undefined, true), 8000);
      await hand.trigger(control(name));
    };
    const drag = async (name: string, x: number, y: number, ms = 700) => {
      await hand.drag(control(name), new vec3(x, y, 0), ms);
    };
    // LEAF's simulated drag delivers a variable number of updates per call (2-11 observed), so a single
    // call can stop short. Like a learner, keep dragging (max 3 tries) until the part reaches its mark.
    const dragUntil = async (name: string, x: number, y: number, label: string, done: () => boolean) => {
      for (let attempt = 1; attempt <= 3; attempt++) {
        await drag(name, x, y);
        for (let waited = 0; waited < 600 && !done(); waited += 100) await sleep(100);
        if (done()) {
          if (attempt > 1) print("[QuarterTurnScenario] " + label + " needed " + attempt + " drags");
          return;
        }
      }
      throw new Error("Drag never completed: " + label);
    };
    const yourTurn = () => text("Your Turn") === "Your turn";
    const status = () => text("Round Status");

    // C1 Arrival and onboarding, with the stand-in labeled on the rig.
    expect(text("Fixture Label")).toBe("SIMULATED PRACTICE RIG");
    expect(text("Fixture Note")).toBe("Generic steps · not for real equipment");
    await until("arrival finished", () => !!findInteractableByName("Start Practice", undefined, true), 9000);
    expect(status()).toBe("Lesson 1 of 2  ·  Isolate & reseat");
    expect(text("Task Prompt")).toBe("Isolate, unplug, reseat, restore");
    expect(text("Isolator Name")).toBe("ISOLATOR");
    expect(text("ON Text")).toBe("ON");

    // C2 Lesson library: the next lesson reskins the same rig from data, then back.
    await press("Next Lesson");
    await until("lesson 2", () => status() === "Lesson 2 of 2  ·  Pump valve & hose");
    expect(text("Isolator Name")).toBe("VALVE");
    expect(text("Coupler Name")).toBe("HOSE");
    expect(text("OFF Text")).toBe("SHUT");
    await press("Next Lesson");
    await until("lesson 1 again", () => status() === "Lesson 1 of 2  ·  Isolate & reseat");

    // C3 Trace: the ghost hand turns the real part, fades, and hands the move over.
    await press("Start Practice");
    await sleep(200);
    expect(object("Isolator Ghost Hand").enabled, "ghost appears at the isolator").toBeTruthy();
    expect(text("Task Prompt")).toBe("Watch: Turn the isolator OFF");
    await sleep(1300);
    expect(isolatorTurn(), "ghost turns the isolator").toBeGreaterThan(0.4);
    await until("handover", yourTurn);
    expect(object("Isolator Ghost Hand").enabled, "ghost gone after handover").toBeFalsy();
    expect(isolatorTurn(), "isolator back at ON for the learner").toBeLessThan(0.01);
    expect(object("isolator step dot").enabled, "step dot sits on the isolator").toBeTruthy();

    // C4 Out-of-order move is blocked in place, with the reason, and nothing moves.
    await press("Plug Grip");
    expect(text("In-place Feedback")).toBe("Isolator is still ON.\nTurn it OFF before the plug.");
    expect(object("plug block ring").enabled, "block ring on the plug").toBeTruthy();
    await sleep(600);
    expect(Math.abs(plugOffset()), "plug stays seated").toBeLessThan(0.01);

    // C5 Partial move: the isolator follows the hand, stays put, and a hint appears.
    for (let attempt = 0; attempt < 3 && isolatorTurn() < 0.03; attempt++) {
      await drag("Isolator Grip", 0.5, 0, 300);
    }
    expect(isolatorTurn(), "partial turn (sin of half-angle)").toBeWithinRange(0.03, 0.6);
    expect(text("In-place Feedback")).toBe("Keep turning: line it up with OFF");

    // C6 Show me again replays the ghost, then hands back.
    await press("Show Me Again");
    await sleep(200);
    expect(object("Isolator Ghost Hand").enabled, "ghost replays").toBeTruthy();
    await until("handover after replay", yourTurn);

    // C7 Complete Trace: OFF, OUT, IN, ON.
    await dragUntil("Isolator Grip", 4, 0, "trace OFF", () => Math.abs(isolatorTurn() - OFF) < 0.01);
    await until("ghost on plug", () => object("Plug Ghost Hand").enabled);
    await until("plug handover", yourTurn);
    await dragUntil("Plug Grip", 4, 0, "trace OUT", () => Math.abs(plugOffset() - 8) < 0.05);
    await until("plug handover 2", yourTurn);
    await dragUntil("Plug Grip", -4, 0, "trace IN", () => plugOffset() < 0.05 && status().endsWith("step 4 of 4"));
    await until("isolator handover", yourTurn);
    await dragUntil("Isolator Grip", 0, 4, "trace ON", () => status() === "Trace complete  ·  4 / 4");
    expect(object("Pip lit 4").enabled).toBeTruthy();

    // C8 Follow: the ghost leads on the right part while the learner moves; a slip is blocked.
    await press("Follow Ghost");
    await until("follow starts", () => status() === "Follow  ·  step 1 of 4");
    await until("ghost leads", () => object("Isolator Ghost Hand").enabled);
    await press("Plug Grip");
    expect(text("In-place Feedback")).toBe("Isolator is still ON.\nTurn it OFF before the plug.");
    await dragUntil("Isolator Grip", 4, 0, "follow OFF", () => status() === "Follow  ·  step 2 of 4");
    await dragUntil("Plug Grip", 4, 0, "follow OUT", () => status() === "Follow  ·  step 3 of 4");
    await dragUntil("Plug Grip", -4, 0, "follow IN", () => status() === "Follow  ·  step 4 of 4");
    await dragUntil("Isolator Grip", 0, 4, "follow ON", () => status() === "Follow complete  ·  4 / 4");

    // C9 From memory: no ghost unless the learner slips; the slip is blocked and whispered.
    await press("Try Without Ghost");
    expect(status()).toBe("From memory  ·  no ghost  ·  0 / 4");
    expect(object("Isolator Ghost Hand").enabled, "no ghost from memory").toBeFalsy();
    expect(object("isolator step dot").enabled, "no step dot until a slip").toBeFalsy();
    await press("Plug Grip");
    expect(text("In-place Feedback")).toBe("Isolator is still ON.\nTurn it OFF before the plug.");
    expect(object("Isolator Ghost Hand").enabled, "ghost whispers on the right part").toBeTruthy();
    await until("whisper ends", () => !object("Isolator Ghost Hand").enabled, 3000);
    await dragUntil("Isolator Grip", 4, 0, "memory OFF", () => status().endsWith("1 / 4"));
    expect(object("Plug Ghost Hand").enabled, "no ghost for the next step").toBeFalsy();
    await dragUntil("Plug Grip", 4, 0, "memory OUT", () => status().endsWith("2 / 4"));
    await dragUntil("Plug Grip", -4, 0, "memory IN", () => status().endsWith("3 / 4"));
    await dragUntil("Isolator Grip", 0, 4, "memory ON", () => status() === "From memory complete");

    // C10 Summary at the rig with the finale, then Start over returns to the lesson intro.
    expect(text("Task Prompt")).toBe("4 / 4 steps  ·  1 retry");
    expect(text("Step Praise")).toBe("Retry at step 1 · Turn the isolator OFF");
    expect(object("Pip slip 1").enabled, "slipped step marked amber").toBeTruthy();
    expect(object("Finale ring").enabled, "finale burst").toBeTruthy();
    await press("Start Over");
    await until("intro", () => status() === "Lesson 1 of 2  ·  Isolate & reseat");
    expect(isolatorTurn()).toBeLessThan(0.01);
    expect(Math.abs(plugOffset())).toBeLessThan(0.01);
    expect(object("Pip lit 1").enabled).toBeFalsy();

    // C11 Record a lesson: the expert performs two moves once, then saves.
    await press("Record Lesson");
    await until("recording", () => status() === "Recording  ·  0 steps");
    expect(object("Isolator Ghost Hand").enabled, "no ghost while recording").toBeFalsy();
    await dragUntil("Isolator Grip", 4, 0, "record OFF", () => status() === "Recording  ·  1 step");
    expect(object("Pip lit 1").enabled, "recorded step lights a pip").toBeTruthy();
    await dragUntil("Plug Grip", 4, 0, "record OUT", () => status() === "Recording  ·  2 steps");
    await press("Save Lesson");
    await until("recorded lesson selected", () => status() === "Lesson 3 of 3  ·  Your lesson · 2 steps");

    // C12 The ghost teaches the recording back, with the expert's own motion.
    await press("Start Practice");
    await sleep(200);
    expect(object("Isolator Ghost Hand").enabled, "ghost replays the recorded move").toBeTruthy();
    expect(text("Task Prompt")).toBe("Watch: Turn the isolator OFF");
    await until("recorded handover", yourTurn, 8000);
    await press("Plug Grip");
    expect(text("In-place Feedback")).toBe("Recorded order:\nstep 1 is the isolator.");
    await dragUntil("Isolator Grip", 4, 0, "recorded OFF", () => status() === "Trace  ·  step 2 of 2");
    await until("recorded plug handover", yourTurn, 8000);
    await dragUntil("Plug Grip", 4, 0, "recorded OUT", () => status() === "Trace complete  ·  2 / 2");
  }
}
