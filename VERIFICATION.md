# Quarter Turn verification

**Build:** the [Lens Studio project](Quarter%20Turn/Quarter%20Turn.esproj) was made in Lens Studio 5.25.1 with the Spectacles target, SIK (InteractionKit 4.0.0), UI Kit and LEAF. Its sources are mirrored in [lens-source/](lens-source/).

**Preview:** SPECS Interactive Preview ("Preview 1"), using the built-in evening street environment.

**Date:** 7 Dec 2026 (IST).

Every criterion below comes from [devpost/design-brief.md](devpost/design-brief.md). Each was checked three ways:
- **LEAF:** the `quarter_turn_lesson` scenario in [QuarterTurnScenario.ts](lens-source/QuarterTurnScenario.ts).
- **MCP:** Preview screenshots of each state, captured with the SIK hand-simulation tool.
- **Mouse:** a raw screen recording of a real-mouse run, recorded with macOS screencapture while I drove the cursor with synthetic mouse events.

## Criterion map

| # | Criterion | LEAF (automated) | Interactive Preview (visual) | Result |
|---|---|---|---|---|
| 1 | Start state and labeled stand-in | Fixture label, fixture note, status, onboarding line, and Start practice enabled | [intro](evidence/rig/shots/final-01-intro.png); stays in place from both sides: [right](evidence/rig/shots/final-11-side-view.png), [left](evidence/rig/shots/final-12-left-view.png) | Pass. World-locking and readability from the side are visual only. |
| 2 | Signature moment: ghost demo and handover | Ghost hand enabled, isolator turned more than 47° mid-demo, ghost disabled at handover, isolator back at ON, "Your turn", step dot on the isolator | [ghost at the isolator](evidence/rig/shots/final-02-ghost-step1.png), [your turn](evidence/rig/shots/final-03-your-turn.png) | Pass |
| 3 | Wrong-order block and partial-move hint | Exact reason text, coral ring on the plug, plug offset < 0.01 after the shake, partial turn held with the hint text | [block](evidence/rig/shots/final-04-guided-block.png); hint in the [mouse recording](evidence/rig/recording/mouse-run-contact-sheet.png) | Pass |
| 4 | Show me again | Ghost re-enabled, then handover again | Mouse recording at about 11 s | Pass |
| 5 | Guided round, four steps | OFF (quarter turn), OUT (+8 cm), IN, ON in order, status "Guided round complete · 4 / 4", pip 4 lit | [step 3](evidence/rig/shots/final-05-step3-done.png), [guided complete](evidence/rig/shots/final-06-guided-done.png) | Pass |
| 6 | Memory round, whisper after a slip only | No ghost or step dot at start; slip shows the block, ghost whisper and hint dot; no ghost on later steps | [memory start](evidence/rig/shots/final-07-memory-start.png), [slip and whisper](evidence/rig/shots/final-08-memory-block.png) | Pass. The faint rehearsal motion is visual only. |
| 7 | Summary and Start over | "Memory round complete", "4 / 4 steps · 1 retry", "Retry at step 1 · Turn the isolator OFF", amber pip 1, then a full reset | [summary](evidence/rig/shots/final-09-summary.png), [start over](evidence/rig/shots/final-10-start-over.png) | Pass |

**Visual or device-only checks**
- **Checked visually in Preview:** text and markings stay readable at the default 1 m pose. Nothing important relies on dark content. Feedback sits in a strip below the parts, so it never covers the part in use. The ghost stays readable against the evening room.
- **Device-only, untested:** real hand-tracking grab and drag, comfort at the low-arm working height, legibility on the additive display in bright rooms, and the 32°×37° field of view on glasses.

## LEAF runs

All 15 scenario runs on 7 Dec are recorded: results in `evidence/rig/leaf-run-N.json`, log excerpts in [leaf-runs.log](evidence/rig/leaf-runs.log) and [leaf-final-runs-13-15.log](evidence/rig/leaf-final-runs-13-15.log).

| Runs | Outcome | Cause and fix |
|---|---|---|
| 1 | Failed | The test's partial drag was too small to cross SIK's drag threshold. Retuned. |
| 2 | Failed | The test read the plug's position during the deliberate "no" shake. The test now waits 600 ms. |
| 3 | Passed | |
| 4 | Failed | My MCP client timed out after 45 s, and I moved the Preview camera while the scenario was still dragging. This was my interference. The client timeout is now 180 s. |
| 5 | Passed | |
| 6 | Failed | One simulated drag stopped short. Instrumentation showed LEAF delivering 2 to 11 drag updates per identical call. |
| 7–9 | Passed | Runs 8 and 9 were on an instrumented build with a temporary log line, since removed. |
| 10 | Failed | The partial drag produced zero updates. The test now repeats short drags, up to 3 times, until the part moves or reaches its mark, the way a learner keeps dragging. |
| 11–15 | Passed | Runs 13–15 passed back to back on the final Lens and final scenario code, in about 40 s each. |

The Lens itself didn't change between the run-5 pass and the final runs, apart from removing the temporary log line. The changes were to the test's drag calibration.

## Real-mouse run (raw recording)

- [quarter-turn-mouse-raw.mov](evidence/rig/recording/quarter-turn-mouse-raw.mov), 78 s, no edits, plus a [contact sheet](evidence/rig/recording/mouse-run-contact-sheet.png).
- The run went: Start, ghost demo, wrong-part block, partial-turn hint, Show me again, four guided steps, memory round with a slip and whisper, the summary "4 / 4 steps · 1 retry", then Start over.
- On the first attempt, a click on **Try without the ghost** didn't register. The helper had jumped the cursor and clicked within 30 ms, before the Preview's hand ray settled on the button. I slowed the helper to 350 ms of hover and a 140 ms press, then re-recorded the whole run cleanly. The Lens didn't change.

## Tool notes

- Lens Studio ran as my own instance, pid 85171, on MCP port 50041. Every write first checked through MCP that the open project path was inside this worktree.
- The shared GUI lock was held only during mouse work and released straight after.
- The ls-clad 1.1.0 plugin wasn't loaded in this Claude session. I followed its skill files directly from the installed 1.1.0 cache.
- The first build, a single dial with a slider, has its evidence in the top level of [evidence/](evidence/) and its notes in [prototype/VERIFICATION.md](prototype/VERIFICATION.md).
- An unfinished two-part draft with side sliders, written by the earlier Codex run and never verified, is kept in [evidence/rig/v1-slider/](evidence/rig/v1-slider/).
