import { scenariosIndex } from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator";
import { ScenarioMetadata } from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata";
import { QuarterTurnFilmA } from "./QuarterTurnFilm";
import { QuarterTurnFilmB } from "./QuarterTurnFilmB";
import { QuarterTurnScenario } from "./QuarterTurnScenario";

@component
export class QuarterTurnLeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    { id: "quarter_turn_lesson", typename: QuarterTurnScenario.getTypeName() },
    { id: "quarter_turn_film_a", typename: QuarterTurnFilmA.getTypeName() },
    { id: "quarter_turn_film_b", typename: QuarterTurnFilmB.getTypeName() },
  ];
}
