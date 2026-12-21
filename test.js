import test from 'node:test';
import assert from 'node:assert/strict';
import { portrait, AVATAR_HAIRSTYLES, AVATAR_GLASSES, AVATAR_BEARDS, AVATAR_FRAME_IDS, AVATAR_FRIENDLY_FACES, AVATAR_SILLY_FACES } from './index.js';
import style from './style.json' with {type:'json'};
import { examples } from './examples.js';

test('every advertised part exists and renders', () => {
  for (const [option, key, values, count] of [
    ['hairstyle','head',AVATAR_HAIRSTYLES,102],
    ['glasses','accessories',AVATAR_GLASSES,37],
    ['beard','facialHair',AVATAR_BEARDS,36],
    ['face','expression',[...AVATAR_FRIENDLY_FACES,...AVATAR_SILLY_FACES],16]
  ]) {
    assert.equal(new Set(values).size, count);
    const outputs = new Set();
    for (const part of values) {
      if (part !== 'none') assert.ok(Object.hasOwn(style.components[key].variants,part), part);
      const svg = portrait({[option]:part});
      assert.doesNotMatch(svg,/NaN|Infinity|undefined/);
      outputs.add(svg);
    }
    assert.equal(outputs.size, count);
  }
});
test('all frames work with both shapes', () => {
  const renders = new Set();
  for (const shape of ['circle','square']) for (const frame of AVATAR_FRAME_IDS) {
    const svg = portrait({frame,shape});
    assert.match(svg,/^<svg.*<\/svg>$/s);
    assert.doesNotMatch(svg,/NaN|Infinity|undefined/);
    renders.add(svg);
  }
  assert.equal(renders.size,22);
});
test('examples are stable and unsafe attributes never enter SVG', () => {
  for (const options of examples) assert.equal(portrait(options), portrait(options));
  assert.throws(()=>portrait({ring:'" onload="'}));
  assert.throws(()=>portrait({size:Infinity}));
  assert.throws(()=>portrait({frame:'constructor'}));
  assert.equal(portrait({hairstyle:'<script>'}),portrait());
});
