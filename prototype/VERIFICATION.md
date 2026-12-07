> **Superseded.** These notes cover the first single-dial build (v1). The current four-step rig is verified in [../VERIFICATION.md](../VERIFICATION.md). The `quarter-turn.mjs` reference model here also models v1 only.

# Quarter Turn verification

Lens Studio 5.25.1 saved the [SPECS project](../Quarter%20Turn/Quarter%20Turn.esproj) from the Base Template. The project compiled after attaching the lesson and again after adding the LEAF scenario. Verification used SPECS 27 Stereo Interactive Preview and LEAF 4.0.0.

| Draft criterion | Interactive Preview | LEAF |
| --- | --- | --- |
| 1. Bench and prop share a fixed location | Passed. A sideways camera move changed the angle while the prop, bench and controls stayed together in the room. The fixture label remained readable. [Opening](../evidence/opening.png), [side view](../evidence/side-view.png) | The scenario checks the fixture text. Camera movement, framing and legibility were checked visually. |
| 2. Show me demonstrates the turn | Passed. The translucent hand traveled with the dial, faded, and the dial reset for rehearsal. [Guide at the dial](../evidence/guide-turn.png), [rehearsal](../evidence/rehearsal.png) | Passed. Checked the guide's visibility, rotation during the demonstration, and the reset position. |
| 3. Rehearse the turn | Passed. Dragging partway rotated the dial and displayed the hint. A second drag to the end displayed “Marks aligned.” [Partial](../evidence/partial.png), [complete](../evidence/complete.png) | Passed. Checked the partial release, the stop angle, and the completion state. |
| 4. Replay and Start over | Passed. Replay discarded a partial turn and returned to rehearsal. Start over restored Show me and the initial dial. [Replay](../evidence/replay.png), [reset](../evidence/reset.png) | Passed. Checked replay followed by completion and a clean reset. |

LEAF recorded `PASSED: quarter_turn_lesson` in 6.432 seconds. The initial scenario failed on a runtime Text lookup, which was fixed. A retry during editor reload timed out. The subsequent run passed. [LEAF result](../evidence/leaf-run.json), [log excerpt](../evidence/leaf.log)

T3 returned `capability_denied` when registering the isolated project's MCP server. The project's own authenticated loopback MCP endpoint worked after saving. Each editor mutation checked the open project path against this worktree first. The LEAF plugin was available without a Trust and Load prompt. The startup log included a depth-buffer fallback warning and no script startup errors. [Preview startup](../evidence/preview-start.json)

The engine-independent reference model also passed all five tests with `node --test prototype/quarter-turn.test.mjs`. Comfort, tracking, and legibility on physical glasses remain untested.
