import test from 'node:test';
import assert from 'node:assert/strict';
import { MODELS, plan, largest, usable } from './planner.js';

const mac = (chip, ram) => ({ chip, ram });
const model = (id) => MODELS.find((m) => m.id === id);

test('no plan puts more on a Mac than it can hold', () => {
  const macs = [mac('M3 Ultra', 256), mac('M4 Max', 128), mac('M4 Pro', 48)];
  for (const m of MODELS) for (const p of plan(macs, m)) {
    p.memory.forEach((gb, i) => assert.ok(gb <= usable(macs[i]) + 1e-6, `${m.id} ${p.mode} ${i}`));
  }
});

test('resident splits hold the whole model', () => {
  const macs = [mac('M3 Ultra', 256), mac('M4 Max', 128)];
  for (const p of plan(macs, model('glm53'))) {
    if (p.mode === 'Tensor' || p.mode === 'Pipeline') {
      assert.ok(Math.abs(p.memory.reduce((a, b) => a + b, 0) - 173) < 1e-6);
    }
  }
});

test('a model too big for memory streams or is refused', () => {
  assert.equal(plan([mac('M4 Max', 128)], model('dsv41'))[0].mode, 'SSD streaming');
  assert.equal(plan([mac('M4', 16)], model('ergo')).length, 0);
});

test('adding Macs never shrinks the largest model that fits', () => {
  const one = largest([mac('M4 Max', 128)]);
  const two = largest([mac('M4 Max', 128), mac('M3 Ultra', 256)]);
  assert.ok(two.model.total >= one.model.total);
  assert.equal(largest([]), null);
});
