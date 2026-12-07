import { scenariosIndex } from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator";
import { ScenarioMetadata } from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata";
import { QuarterTurnScenario } from "./QuarterTurnScenario";

@component
export class QuarterTurnLeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    { id: "quarter_turn_lesson", typename: QuarterTurnScenario.getTypeName() },
  ];
}
