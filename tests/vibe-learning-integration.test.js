import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { validateSafeSvg, sanitizeVisualSvg, SVG_ADD_ATTR, parseStepRange, isStepVisible } from '../src/svg-sanitize.js';
import { validateSessionTreePatch, mergeSessionTree, ancestorsOf, buildSessionForest, flattenSessionTree, layoutInquiryMap } from '../src/session-tree.js';
import { readMentalModels, saveMentalModel, deleteMentalModel } from '../src/host/mental-models.js';
import { writeState, readState } from '../src/host/state.js';
import { buildMentorDraft } from '../src/native-protocol.js';

const SAMPLE_SVG = '<svg viewBox="0 0 560 200" xmlns="http://www.w3.org/2000/svg"><defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs><line x1="40" y1="100" x2="220" y2="100" stroke="currentColor" marker-end="url(#arr)"/><text x="130" y="88" text-anchor="middle">索引流向</text></svg>';

test('svg-sanitize validates safe geometry, allows local url(#id), and parses step ranges', () => {
  assert.equal(validateSafeSvg(SAMPLE_SVG).ok, true);
  assert.equal(validateSafeSvg('<svg viewBox="0 0 200 100"><rect style="background:url(http://bad.example)" width="10" height="10"/></svg>').ok, false);
  assert.deepEqual(parseStepRange('2'), { start: 2, end: null });
  assert.deepEqual(parseStepRange('2-3'), { start: 2, end: 3 });
  assert.equal(parseStepRange('3-1'), null);
  assert.equal(isStepVisible('2-3', 0), false);
  assert.equal(isStepVisible('2-3', 1), true);
  assert.equal(isStepVisible('2-3', 2), true);
  assert.equal(isStepVisible('2-3', 3), false);
  assert.equal(isStepVisible('2', 3), true);
  assert.equal(isStepVisible('2-2', 0), false);
  assert.equal(isStepVisible('2-2', 1), true);
  assert.equal(isStepVisible('2-2', 2), false);

  // Whitelist preserves multi-line <tspan dy>, transforms, markers, paint-order, patterns, and strikethrough typography.
  for (const attr of ['dx', 'dy', 'stroke-width', 'transform', 'text-decoration', 'shape-rendering', 'paint-order', 'baseline-shift', 'patternUnits', 'gradientUnits']) {
    assert.ok(SVG_ADD_ATTR.includes(attr), `SVG_ADD_ATTR missing ${attr}`);
  }
  const richSvg = '<svg viewBox="0 0 520 220" xmlns="http://www.w3.org/2000/svg"><defs><marker id="m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs><g data-step="2-2" transform="translate(8,4)"><text x="100" y="60" text-decoration="line-through" paint-order="stroke" stroke="var(--sheet)" stroke-width="4"><tspan x="100" dy="0">误含</tspan><tspan x="100" dy="16">葡萄</tspan></text><line x1="20" y1="100" x2="180" y2="100" stroke="var(--accent)" stroke-width="2" marker-end="url(#m)"/></g></svg>';
  const cleaned = sanitizeVisualSvg(richSvg, 't1-');
  const cleaned2 = sanitizeVisualSvg(richSvg, 't2-');
  assert.match(cleaned, /id="t1-m"/);
  assert.match(cleaned, /url\(#t1-m\)/);
  assert.match(cleaned, /dy="16"/);
  assert.match(cleaned, /data-step="2-2"/);
  assert.match(cleaned, /paint-order="stroke"/);
  // Cached sanitization still scopes unique prefixes independently per mount.
  assert.match(cleaned2, /id="t2-m"/);
  assert.match(cleaned2, /url\(#t2-m\)/);
});

test('session-tree validates patches, guards cycles, flattens hierarchy, and computes InquiryMap layout', () => {
  const patch = validateSessionTreePatch({
    'branch-1': { parentId: 'root-1', anchorText: '切片为什么左闭右开？', kind: 'branch', color: 'sage' },
    'retell-1': { parentId: 'branch-1', anchorText: '闭卷复述：半开区间', kind: 'retell', color: 'amber' },
  });
  assert.ok(patch);
  assert.equal(validateSessionTreePatch({ self: { parentId: 'self' } }), null);
  assert.equal(validateSessionTreePatch({ bad: { parentId: 'root', extra: true } }), null);
  assert.equal(validateSessionTreePatch({ bad: { color: 'neon-pink' } }), null);

  const merged = mergeSessionTree({}, patch);
  const sessions = [
    { id: 'root-1', label: 'Python 切片主线', hint: '刚刚' },
    { id: 'branch-1', label: '支线：左闭右开', hint: '1 分钟前' },
    { id: 'retell-1', label: '复述：半开区间', hint: '2 分钟前' },
  ];
  const byId = Object.fromEntries(sessions.map(s => [s.id, s]));
  assert.deepEqual(ancestorsOf('retell-1', merged, byId).map(a => a.id), ['root-1', 'branch-1']);

  const flat = flattenSessionTree(sessions, merged);
  assert.deepEqual(flat.map(r => [r.id, r.depth]), [['root-1', 0], ['branch-1', 1], ['retell-1', 2]]);

  // Cyclic metadata degrades cleanly to roots without dropping any session or looping infinitely.
  const cyclicTree = { a: { parentId: 'b', kind: 'branch' }, b: { parentId: 'a', kind: 'branch' } };
  const cyclicForest = buildSessionForest([{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }], cyclicTree);
  assert.equal(cyclicForest.length, 2);

  const map = layoutInquiryMap(sessions, merged);
  assert.equal(map.cards.length, 3);
  assert.equal(map.paths.filter(p => p.id.startsWith('edge:')).length, 2);
  assert.ok(map.cards.find(c => c.id === 'branch-1').x > map.cards.find(c => c.id === 'root-1').x);

  const removed = mergeSessionTree(merged, { 'retell-1': null });
  assert.equal(removed['retell-1'], undefined);
});

test('mental-models persists, deduplicates, deletes, and rejects unsafe SVG inside .stg-desk/mental-models.json', async () => {
  const dir = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'stg-models-test-')));
  try {
    assert.deepEqual((await readMentalModels(dir)).items, []);
    const first = await saveMentalModel(dir, {
      title: '半开区间边界图',
      summary: '右边界表示停下的位置',
      alt: '切片示意图',
      kind: 'draw',
      svg: SAMPLE_SVG,
      takeaway: '切片长度 = end - start',
      courseId: 'python-01',
      courseTitle: 'Python 列表与切片',
    });
    assert.ok(first.item.id);
    assert.equal(first.items.length, 1);

    // Saving same title + kind updates in place instead of creating duplicates.
    const updated = await saveMentalModel(dir, {
      title: '半开区间边界图',
      summary: '右边界表示停下的位置（更新）',
      alt: '切片示意图',
      kind: 'draw',
      svg: SAMPLE_SVG,
    });
    assert.equal(updated.item.id, first.item.id);
    assert.equal(updated.items.length, 1);

    // Unsafe SVG is rejected cleanly.
    await assert.rejects(
      saveMentalModel(dir, { title: 'xss', summary: 'bad', alt: 'bad', kind: 'draw', svg: '<svg viewBox="0 0 10 10"><script>x()</script></svg>' }),
      { code: 'INVALID_MODEL' },
    );

    const deleted = await deleteMentalModel(dir, first.item.id);
    assert.equal(deleted.removed, true);
    assert.equal(deleted.items.length, 0);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test('workbench state persists and merges sessionTree alongside courseSessions', async () => {
  const dir = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'stg-state-tree-')));
  try {
    await writeState(dir, {
      sessionTree: {
        'child-a': { parentId: 'root-a', anchorText: '负索引含义', kind: 'branch', color: 'blue' },
      },
    });
    await writeState(dir, {
      sessionTree: {
        'child-b': { parentId: 'root-a', anchorText: '切片复述', kind: 'retell', color: 'amber' },
      },
    });
    const read = await readState(dir);
    assert.equal(read.state.sessionTree['child-a'].color, 'blue');
    assert.equal(read.state.sessionTree['child-b'].kind, 'retell');
    await writeState(dir, { sessionTree: { 'child-a': null } });
    const afterDelete = await readState(dir);
    assert.equal(afterDelete.state.sessionTree['child-a'], undefined);
    assert.equal(afterDelete.state.sessionTree['child-b'].kind, 'retell');
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

test('buildMentorDraft formats branch deep-dive and blind-retell requests with non-grading boundaries', () => {
  const branchDraft = buildMentorDraft({
    intent: 'branch',
    course: { title: 'Python 列表与切片' },
    round: '第一轮',
    selection: '右边界本身不包含在结果里',
  });
  assert.match(branchDraft, /开一条支线/);
  assert.match(branchDraft, /右边界本身不包含在结果里/);
  assert.match(branchDraft, /不修改学习档案或推进课程/);

  const retellDraft = buildMentorDraft({
    intent: 'retell',
    course: { title: 'Python 列表与切片' },
    topic: '列表切片边界',
    retellText: '我觉得 fruits[1:3] 是从 1 拿 3 个元素',
  });
  assert.match(retellDraft, /列表切片边界/);
  assert.match(retellDraft, /我觉得 fruits\[1:3\] 是从 1 拿 3 个元素/);
  assert.match(retellDraft, /闭卷复述/);
  assert.match(retellDraft, /你讲的模型/);
  assert.match(retellDraft, /修正后的模型/);
  assert.match(retellDraft, /不修改学习档案或推进课程/);
});

test('workbench service saveModel accepts model payload and state returns top-level sessionTree', async () => {
  const { createWorkbenchService } = await import('../src/host/service.js');
  const { workbenchCSS } = await import('../src/workbench/style.js');
  const { experienceCSS } = await import('../src/workbench/experience-style.js');
  const { STG_PERSONA } = await import('../src/native-protocol.js');
  assert.ok(STG_PERSONA.length < 1300, `STG_PERSONA length ${STG_PERSONA.length} must stay < 1300`);
  assert.match(workbenchCSS, /\.stgt-diagram \*/);
  assert.match(experienceCSS, /\.stgt-diagram \*/);

  const dir = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'stg-svc-vibe-')));
  try {
    const svc = createWorkbenchService({ resolveWorkspace: async id => ({ workspaceId: id, path: dir, title: 'T' }) });
    const saved = await svc.saveModel({
      workspaceId: 'w1',
      model: { title: '内联图解模型', summary: '测试收藏', alt: '示意图', kind: 'draw', svg: SAMPLE_SVG, courseId: 'c1' },
    });
    assert.ok(saved.item.id);
    assert.equal(saved.item.courseId, 'c1');
    // Backwards-compatible fallback when caller supplies `item`
    const savedAlias = await svc.saveModel({
      workspaceId: 'w1',
      item: { title: '兼容字段模型', summary: '兼容测试', alt: '示意图', kind: 'draw', svg: SAMPLE_SVG },
    });
    assert.ok(savedAlias.item.id);
    assert.equal((await svc.models({ workspaceId: 'w1' })).items.length, 2);

    await svc.updateState({ workspaceId: 'w1', patch: { sessionTree: { 'b-1': { parentId: 'r-1', kind: 'branch', color: 'sage' } } } });
    const loadedState = await svc.state({ workspaceId: 'w1' });
    assert.equal(loadedState.sessionTree?.['b-1']?.color, 'sage');
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
