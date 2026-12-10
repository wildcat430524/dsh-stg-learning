import assert from 'node:assert/strict';
import test from 'node:test';
import { readingMemory, roundStart } from '../src/workbench/reading-position.js';

test('a round file built from the template opens at its teaching, not at the practice heading', () => {
  const headings = ['Python · 列表｜第 1 轮教学引导', '要解决的问题', '心智模型（先看结构）', '方法与例子', '容易弄错的地方', '本轮练习', '第 1 轮'];
  assert.deepEqual(roundStart(headings, '第一轮'), { kind: 'top', index: 0 });
});

test('a single-file lesson keeps the explanation above 「第一轮」 in view', () => {
  const headings = ['Python · 列表与切片', '先看一个列表', '切片：从哪开始，到哪之前停', '索引对照', '第一轮', '问题 1：右边界'];
  assert.equal(roundStart(headings, '第一轮').kind, 'top');
});

test('round sections in a shared file and a round heading after plain text are still the start', () => {
  const shared = ['多轮定位课', '第一轮', '问题 1', '第二轮', '问题 1', '第三轮', '问题 1'];
  assert.deepEqual(roundStart(shared, '第一轮'), { kind: 'heading', index: 1 });
  assert.deepEqual(roundStart(shared, '第三轮'), { kind: 'heading', index: 5 });
  assert.deepEqual(roundStart(['第2轮教学', '第2轮', '问题 1'], '第2轮'), { kind: 'heading', index: 1 });
  assert.deepEqual(roundStart(['第二轮教学', '第二轮', '问题 1'], '第二轮教学'), { kind: 'top', index: 0 });
  // A later round in a template-style shared file starts at its own title.
  const rounds = ['X｜第 1 轮教学引导', '要解决的问题', '本轮练习', '第 1 轮', 'X｜第 2 轮教学引导', '要解决的问题', '本轮练习', '第 2 轮'];
  assert.deepEqual(roundStart(rounds, '第二轮'), { kind: 'heading', index: 4 });
});

test('preserved blocks are not teaching sections, and unrendered headings are reported as missing', () => {
  const headings = [{ text: '多轮定位课' }, { text: '<!-- 注释 -->', section: false }, { text: '第一轮' }];
  assert.deepEqual(roundStart(headings, '第一轮'), { kind: 'heading', index: 2 });
  assert.deepEqual(roundStart([], '第一轮'), { kind: 'missing', index: -1 });
  assert.deepEqual(roundStart(['多轮定位课'], ''), { kind: 'missing', index: -1 });
  assert.deepEqual(roundStart(['多轮定位课', '第一轮'], '多轮定位课'), { kind: 'top', index: 0 });
});

test('reading positions survive a remount per learning space and stay bounded', () => {
  const memory = readingMemory('space-a');
  memory.set('k', 320);
  assert.equal(readingMemory('space-a').get('k'), 320);
  assert.equal(readingMemory('space-b').has('k'), false);
  memory.set('bad', Number.NaN); memory.set(42, 10);
  assert.equal(memory.has('bad'), false); assert.equal(memory.has(42), false);
  memory.set('negative', -5); assert.equal(memory.get('negative'), 0);
  for (let i = 0; i < 300; i++) memory.set(`p${i}`, i);
  assert.equal(memory.has('k'), false);
  assert.equal(memory.get('p299'), 299);
});
