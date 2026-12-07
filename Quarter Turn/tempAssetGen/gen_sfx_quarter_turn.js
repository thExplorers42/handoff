const path = require('path');
const fs = require('fs');
const ENGINE = '/Users/saurabh/.codex/plugins/cache/ls-extensions/ls-clad/1.1.0/skills/build-sfx/tools';
const audio = require(ENGINE);
const PROJECT_ASSETS_SFX = '/Users/saurabh/.t3/worktrees/ar-with-specs/specs-training-d5c81b1c6c393fad/Quarter Turn/Assets/GeneratedSFX';
fs.mkdirSync(PROJECT_ASSETS_SFX, { recursive: true });
const p = audio.sfx_presets;
function save(name, buf, gain) {
  audio.mix_bus.masterChain(buf, { normalize: 'peak' });
  if (gain) { const b = buf.left ? [buf.left, buf.right] : [buf]; for (const ch of b) for (let i = 0; i < ch.length; i++) ch[i] *= gain; }
  audio.WavBuilder.write(buf, path.join(PROJECT_ASSETS_SFX, name + '.wav'));
}
// Soft mechanical tick as the ghost's move lands on its mark.
save('qt_tick', p.uiClick({ character: 'soft', pitch: -3, seed: 4101 }), 0.7);
// Confirm chime when the learner completes a step.
save('qt_confirm', p.uiBlip({ pitch: 2, seed: 4102 }), 0.75);
// Low, soft thud for an out-of-order block (firm, not alarming).
save('qt_block', p.impact({ material: 'soft', size: 0.7, seed: 4103 }), 0.8);
// Completion phrase for the summary.
save('qt_complete', p.uiSuccess({ seed: 4104 }), 0.8);
