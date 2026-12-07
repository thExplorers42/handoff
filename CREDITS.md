# Credits

Every third-party asset and package in Quarter Turn. Licences were checked on each source page on 7 Dec 2026.

## Textures (CC0)

All five texture sets are 1K PBR maps (colour, normal, roughness, and metalness where given). They live in `tools/blender/textures/`. `tools/blender/build_rig.py` uses them as material inputs, then bakes the result into one texture per asset. The baked textures ship inside the three GLBs in `Quarter Turn/Assets/Rig/`.

| Asset | Source | Author | Licence | How it's used | Date |
|---|---|---|---|---|---|
| Wood Table 001 | https://polyhaven.com/a/wood_table_001 | Poly Haven (photography: Dimitrios Savva; processing: Rico Cilliers) | CC0 1.0 ([Poly Haven licence](https://polyhaven.com/license)) | Bench top | 7 Dec 2026 |
| PaintedMetal004 | https://ambientcg.com/a/PaintedMetal004 | ambientCG (Lennart Demes) | CC0 1.0 ([ambientCG licence](https://docs.ambientcg.com/license/)) | Panel, apron and isolator plate (painted surfaces) | 7 Dec 2026 |
| Metal009 | https://ambientcg.com/a/Metal009 | ambientCG (Lennart Demes) | CC0 1.0 ([ambientCG licence](https://docs.ambientcg.com/license/)) | Steel parts and brass pins | 7 Dec 2026 |
| Rubber004 | https://ambientcg.com/a/Rubber004 | ambientCG (Lennart Demes) | CC0 1.0 ([ambientCG licence](https://docs.ambientcg.com/license/)) | Knurled knob, cable and conduit | 7 Dec 2026 |
| Plastic006 | https://ambientcg.com/a/Plastic006 | ambientCG (Lennart Demes) | CC0 1.0 ([ambientCG licence](https://docs.ambientcg.com/license/)) | Coloured plastic parts: handles, plug body, labels | 7 Dec 2026 |

The mapping comes from the material table in `tools/blender/build_rig.py` (lines 161–174).

## Snap packages and Lens Studio content

These came with the Lens Studio Spectacles template or from the Lens Studio Asset Library. They aren't redistributed outside the Lens Studio project.

| Asset | Source | Author | Licence | How it's used | Date |
|---|---|---|---|---|---|
| InteractionKit (SIK) 4.0.0 | Lens Studio Asset Library · [docs](https://developers.snap.com/spectacles/spectacles-frameworks/spectacles-interaction-kit/get-started) | Snap Inc. / Specs Inc. | [Lens Studio License Agreement](https://snap.com/en-US/terms/lens-studio-license-agreement) and [Specs Developer Terms](https://snap.com/en-US/terms/developer) | Grab and drag on the two parts (Interactables). Its skinned hand mesh is the ghost hand. | 7 Dec 2026 |
| UI Kit (TODO(lead): version) | Lens Studio Asset Library | Snap Inc. / Specs Inc. | Lens Studio License Agreement and Specs Developer Terms | The buttons: Start practice, Show me again, Follow the ghost, Try from memory, Start over, and the lesson and Record controls | 7 Dec 2026 |
| LEAF (TODO(lead): version) | Lens Studio Asset Library | Snap Inc. / Specs Inc. | Lens Studio License Agreement and Specs Developer Terms | Automated test scenarios with a simulated hand. Test-only. | 7 Dec 2026 |
| Other template packages (Motion, Icons, AiPreviewAgentInspect, AiPreviewAgentInteract, Bitmoji 3D) | Spectacles project template | Snap Inc. / Specs Inc. | Lens Studio License Agreement and Specs Developer Terms | Installed with the template. TODO(lead): confirm none is used in the Lens's own flow, or remove them. | 7 Dec 2026 |
| "Evening Room" Preview scene | Built into Lens Studio 5.25.1 | Snap Inc. / Specs Inc. | Lens Studio License Agreement | Simulated room for the Lens Studio Preview only. It isn't part of the Lens. | 7 Dec 2026 |

Snap's own sample repo ([Snapchat/Spectacles-Sample](https://github.com/Snapchat/Spectacles-Sample/blob/main/LICENSE.md)) puts its samples under MIT plus the Specs Developer Terms and the Lens Studio License Agreement. The packages above were installed through Lens Studio, so we list them under Snap's terms.

## Our own work, made during the hackathon

| Asset | Made with | Notes |
|---|---|---|
| `tools/blender/build_rig.py` and the 3 GLBs (static rig, isolator knob, plug) | Blender 5.2, fresh script | Bevels, smooth-by-angle, Cycles bake of light and AO. Drawn unlit in the Lens. |
| Procedural fallback rig | Lens Studio MeshBuilder, in `QuarterTurn.ts` | Used when the GLBs aren't present |
| Sounds in `Quarter Turn/Assets/GeneratedSFX/` (arrive, hum, tick, lock, block, confirm, complete, finale, record start and stop) | CLAD `build-sfx`, offline synthesis | No samples or third-party audio |
| Lesson data (Lesson 1 "Isolate & reseat", Lesson 2 "Pump valve & hose") | Written by us | Generic and fictional |

## Ideas and techniques credited (no code or assets reused)

- **Ink and Ivory** (github.com/shiwani42/ink-and-ivory), Saurabh's earlier team project. The ghost-hand teaching concept, the Trace → Follow → From memory stages, the adaptive fade and the lock-in cue come from it as ideas. No code, scripts or assets were reused.
- **The adaptive-fade idea** traces back to "Skill-Adaptive Ghost Instructors" (CHI 2026, arXiv 2603.06253), which Ink and Ivory built on.
- **The Blender technique** (bevels, PBR textures, baked AO) follows the approach in Ink and Ivory's asset build. `build_rig.py` is a new script.

No third-party models, music, voices, fonts beyond Lens Studio defaults, or trademarks are used.
