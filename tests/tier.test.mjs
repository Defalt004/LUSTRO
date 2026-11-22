import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickTier } from '../src/lib/tier.js';

test('sem WebGL -> estatico', () => {
  assert.equal(pickTier({ webgl: false, reduceMotion: false, cores: 8, memory: 8, fps: 60 }), 'estatico');
});
test('movimento reduzido -> estatico', () => {
  assert.equal(pickTier({ webgl: true, reduceMotion: true, cores: 8, memory: 8, fps: 60 }), 'estatico');
});
test('cores 4 -> leve', () => {
  assert.equal(pickTier({ webgl: true, reduceMotion: false, cores: 4, memory: 8, fps: 60 }), 'leve');
});
test('memory 4 -> leve', () => {
  assert.equal(pickTier({ webgl: true, reduceMotion: false, cores: 8, memory: 4, fps: 60 }), 'leve');
});
test('fps 39 -> leve', () => {
  assert.equal(pickTier({ webgl: true, reduceMotion: false, cores: 8, memory: 8, fps: 39 }), 'leve');
});
test('fps 23 com cores 4 -> estatico', () => {
  assert.equal(pickTier({ webgl: true, reduceMotion: false, cores: 4, memory: 8, fps: 23 }), 'estatico');
});
test('fps 23 com aparelho forte -> estatico', () => {
  assert.equal(pickTier({ webgl: true, reduceMotion: false, cores: 8, memory: 8, fps: 23 }), 'estatico');
});
test('computador comum -> completo', () => {
  assert.equal(pickTier({ webgl: true, reduceMotion: false, cores: 8, memory: 8, fps: 60 }), 'completo');
});
test('campos ausentes não penalizam', () => {
  assert.equal(pickTier({ webgl: true, reduceMotion: false }), 'completo');
});
