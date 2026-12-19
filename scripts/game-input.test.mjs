import assert from 'node:assert/strict';
import test from 'node:test';
import { PitchKickGame } from '../src/client/game/engine.ts';
import { argentina } from '../src/client/game/teams/argentina.ts';
import { brazil } from '../src/client/game/teams/brazil.ts';

test('switching away clears held movement and a charged shot', () => {
  const previous = {
    window: globalThis.window,
    requestAnimationFrame: globalThis.requestAnimationFrame,
    cancelAnimationFrame: globalThis.cancelAnimationFrame,
  };
  const window = new EventTarget();
  globalThis.window = window;
  globalThis.requestAnimationFrame = () => 1;
  globalThis.cancelAnimationFrame = () => {};
  try {
    const canvas = { getContext: () => ({}) };
    const game = new PitchKickGame(canvas, () => {}, argentina, brazil, { practice: true });
    try {
      game.start();
      for (const code of ['ArrowRight', 'KeyD']) {
        window.dispatchEvent(Object.assign(new Event('keydown'), { code, repeat: false }));
      }
      // Advance the input update with the kickoff possession, not the renderer.
      game.updateControlled(0.016);
      assert.ok(game.keys.has('ArrowRight'));
      assert.equal(game.chargeKey, 'KeyD');

      // The browser loses focus before keyup comes back to this page.
      window.dispatchEvent(new Event('blur'));
      assert.equal(game.keys.size, 0);
      assert.deepEqual(game.justPressed, []);
      assert.deepEqual(game.justReleased, []);
      assert.equal(game.chargeKey, null);
      assert.equal(game.chargeTime, 0);
    } finally {
      game.stop();
    }
  } finally {
    Object.assign(globalThis, previous);
  }
});
