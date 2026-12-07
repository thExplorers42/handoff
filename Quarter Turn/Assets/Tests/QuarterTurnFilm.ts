import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { findInteractableByName } from "Leaf.lspkg/Interactors/InteractableUtils";
import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";

// Film takes for the demo video. The same flow as QuarterTurnScenario, paced for a viewer:
// slower drags and holds on each payoff. The input is LEAF's simulated hand in Lens Studio Preview
// (disclosed in devpost/film/AUDIT.md). No assertions here; QuarterTurnScenario is the test.

export function text(name: string): string {
  const target = findSceneObjectByName(name);
  const component = target ? (target.getComponent("Component.Text") as Text) : null;
  return component ? component.text : "";
}

function isolatorTurn(): number {
  const grip = findSceneObjectByName("Isolator Grip");
  return grip ? Math.abs(grip.getTransform().getLocalRotation().z) : 0;
}

function plugOffset(): number {
  const grip = findSceneObjectByName("Plug Grip");
  return grip ? grip.getTransform().getLocalPosition().x - 6 : 0;
}

export async function until(check: () => boolean, limitMs = 10000): Promise<void> {
  for (let waited = 0; waited < limitMs && !check(); waited += 100) await sleep(100);
}

export class Take {
  hand = new DefaultLeafInteractor();

  async press(name: string, holdAfter = 1200): Promise<void> {
    await until(() => !!findInteractableByName(name, undefined, true));
    const target = findInteractableByName(name, undefined, true);
    if (target) await this.hand.trigger(target);
    await sleep(holdAfter);
  }

  // A viewer-paced move: repeat slow drags until the part reaches its mark (LEAF drag updates vary).
  async move(name: string, x: number, y: number, done: () => boolean, ms = 1300): Promise<void> {
    for (let attempt = 0; attempt < 4 && !done(); attempt++) {
      const target = findInteractableByName(name, undefined, true);
      if (!target) return;
      await this.hand.drag(target, new vec3(x, y, 0), ms);
      await until(done, 700);
    }
  }

  off = () => isolatorTurn() > 0.69;
  on = () => isolatorTurn() < 0.02;
  out = () => plugOffset() > 7.9;
  seated = () => plugOffset() < 0.1;
  yourTurn = () => text("Your Turn") === "Your turn";
}

// Take A: arrival, Lesson 1, the ghost's first demonstration, an out-of-order block, the learner's first move.
@component
export class QuarterTurnFilmA extends Scenario {
  async run(): Promise<void> {
    const t = new Take();
    await until(() => !!findInteractableByName("Start Practice", undefined, true), 12000);
    await sleep(2500);
    await t.press("Start Practice", 300);
    await until(t.yourTurn, 10000);
    await sleep(1500);
    await t.press("Plug Grip", 3500);
    await t.move("Isolator Grip", 4, 0, t.off);
    await sleep(3000);
  }
}

