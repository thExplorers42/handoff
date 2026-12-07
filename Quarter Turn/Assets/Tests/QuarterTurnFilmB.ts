import { findInteractableByName } from "Leaf.lspkg/Interactors/InteractableUtils";
import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { sleep } from "Leaf.lspkg/Utils/common/Utils";
import { Take, text, until } from "./QuarterTurnFilm";

// Take B: an expert records the four steps once, saves, and the ghost teaches the recording back
// through Trace, Follow (fading, with one stall) and From memory (one slip), ending on the finale.
@component
export class QuarterTurnFilmB extends Scenario {
  async run(): Promise<void> {
    const t = new Take();
    const status = () => text("Round Status");
    await until(() => !!findInteractableByName("Record Lesson", undefined, true), 12000);
    await sleep(2500);

    // Record a lesson.
    await t.press("Record Lesson", 1800);
    await t.move("Isolator Grip", 4, 0, () => status().endsWith("1 step"), 1600);
    await sleep(900);
    await t.move("Plug Grip", 4, 0, () => status().endsWith("2 steps"), 1600);
    await sleep(900);
    await t.move("Plug Grip", -4, 0, () => status().endsWith("3 steps"), 1600);
    await sleep(900);
    await t.move("Isolator Grip", 0, 4, () => status().endsWith("4 steps"), 1600);
    await sleep(1800);
    await t.press("Save Lesson", 3500);

    // Trace: the ghost replays the expert's own moves, then hands each one over.
    await t.press("Start Practice", 300);
    const trace = async (name: string, x: number, y: number, done: () => boolean) => {
      await until(t.yourTurn, 12000);
      await sleep(700);
      await t.move(name, x, y, done);
    };
    await trace("Isolator Grip", 4, 0, t.off);
    await trace("Plug Grip", 4, 0, t.out);
    await trace("Plug Grip", -4, 0, t.seated);
    await trace("Isolator Grip", 0, 4, t.on);
    await until(() => status().startsWith("Trace complete"));
    await sleep(2200);

    // Follow: the ghost leads and fades while the learner keeps up; one stall brings it back.
    await t.press("Follow Ghost", 1800);
    await t.move("Isolator Grip", 4, 0, t.off, 1600);
    await sleep(800);
    await t.move("Plug Grip", 4, 0, t.out, 1600);
    await sleep(800);
    await t.move("Plug Grip", -4, 0, t.seated, 1600);
    await sleep(2600); // "The ghost is letting go"
    // Stall: a short nudge, then the learner hesitates and the ghost comes back to show the way.
    const grip = findInteractableByName("Isolator Grip", undefined, true);
    if (grip) await t.hand.drag(grip, new vec3(0, 0.6, 0), 500);
    await sleep(3200);
    await t.move("Isolator Grip", 0, 4, t.on, 1600);
    await until(() => status().startsWith("Follow complete"));
    await sleep(2200);

    // From memory: no ghost; one slip brings a brief whisper, then the learner finishes alone.
    await t.press("Try Without Ghost", 2000);
    await t.press("Plug Grip", 3200);
    await t.move("Isolator Grip", 4, 0, t.off, 1600);
    await sleep(900);
    await t.move("Plug Grip", 4, 0, t.out, 1600);
    await sleep(900);
    await t.move("Plug Grip", -4, 0, t.seated, 1600);
    await sleep(900);
    await t.move("Isolator Grip", 0, 4, t.on, 1600);
    await sleep(7000); // summary and finale
  }
}
