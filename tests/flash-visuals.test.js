import test from 'node:test';
import assert from 'node:assert/strict';
import { FLASH_VISUAL_CORPUS } from './fixtures/flash-visual-corpus.mjs';
import {
  VISUAL_PENDING_TEXT,
  extractTeachingVisuals,
  fenceLooksLikeVisual,
  maskTeachingVisualText,
  resolveFenceVisual,
  splitTeachingVisuals,
  validateTeachingVisual,
} from '../src/teaching-visual.js';
import { compileDiagramSvg, normalizeDiagramSpec, normalizeDiagramSteps } from '../src/diagram-compiler.js';
import { validateSafeSvg } from '../src/svg-sanitize.js';
import { finalizeTextNode, maskStreamingTextNode } from '../src/workbench/visual-text-mask.js';

const marker = json => `<!--stg-visual\n${typeof json === 'string' ? json : JSON.stringify(json)}\n-->`;
const flow = { version: 1, type: 'diagram', layout: 'flow', title: '三步', summary: '依次发生', nodes: [{ id: 'a', label: '甲' }, { id: 'b', label: '乙' }, { id: 'c', label: '丙' }], edges: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }] };
const viewBox = svg => /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg).slice(1).map(Number);

test('near-miss replies from a fast tutor model render instead of showing raw JSON', () => {
  for (const sample of FLASH_VISUAL_CORPUS) {
    const visuals = extractTeachingVisuals(sample.text, { chat: true, final: true, tutor: true });
    assert.equal(visuals.length, sample.expect, `${sample.id}: ${sample.note}`);
    if (sample.types) assert.deepEqual(visuals.map(v => v.type), sample.types, sample.id);
    for (const visual of visuals) {
      if (visual.svg) assert.ok(validateSafeSvg(visual.svg, visual.steps ? { maxSteps: visual.steps.length } : {}).ok, sample.id);
    }
    // Whatever renders as a card no longer appears as marker text in the answer.
    if (sample.expect) {
      const shown = maskTeachingVisualText(sample.text, { final: true }).replace(/```[\s\S]*?```/g, '');
      assert.doesNotMatch(shown, /stg[-_ ]?visual/i, sample.id);
    }
  }
});

test('documents keep the strict own-line, outside-fence rule while accepting loose syntax', () => {
  const loose = '<!-- stg-visual {"type":"flow","title":"注册","nodes":["填表","校验","完成",],"edges":[["填表","校验"],["校验","完成"]]} -->';
  assert.equal(extractTeachingVisuals(loose).length, 1);
  assert.equal(extractTeachingVisuals(`说明 ${loose}`).length, 0, 'inline markers only count in chat');
  assert.equal(extractTeachingVisuals(`说明 ${loose}`, { chat: true }).length, 1);
  assert.equal(extractTeachingVisuals('```html\n' + marker(flow) + '\n```').length, 0, 'fenced examples stay code in documents');
  const parts = splitTeachingVisuals(`前文\n\n${loose}\n\n后文`);
  assert.deepEqual(parts.map(part => part.kind), ['markdown', 'visual', 'markdown']);
  // A marker that only lacks its `-->` counts once the answer is final, never while streaming.
  const open = `讲解\n<!--stg-visual\n${JSON.stringify(flow)}\n后文`;
  assert.equal(extractTeachingVisuals(open, { chat: true }).length, 0);
  assert.equal(extractTeachingVisuals(open, { chat: true, final: true }).length, 1);
  assert.equal(maskTeachingVisualText(open, { final: true }), '讲解\n\n后文');
});

test('fenced visuals: tutor-only json and mermaid, unambiguous wrappers everywhere', () => {
  const mermaid = 'graph LR\n  A[输入] --> B[处理] --> C[输出]';
  assert.equal(resolveFenceVisual('mermaid', mermaid), null, 'ordinary chats keep their mermaid source');
  assert.equal(resolveFenceVisual('mermaid', mermaid, { tutor: true }).type, 'draw');
  assert.equal(resolveFenceVisual('json', JSON.stringify(flow)), null);
  assert.equal(resolveFenceVisual('JSON', JSON.stringify(flow), { tutor: true }).type, 'draw');
  assert.equal(resolveFenceVisual('json', '{"name":"Alice","type":"student"}', { tutor: true }), null);
  assert.equal(resolveFenceVisual('html', marker(flow)).type, 'draw');
  assert.equal(resolveFenceVisual('html', `<p>示例</p>\n${marker(flow)}`), null, 'html that is more than one marker stays code');
  assert.equal(resolveFenceVisual('python', marker(flow)), null);
  assert.equal(fenceLooksLikeVisual('stg-visual', '{"ver'), true);
  assert.equal(fenceLooksLikeVisual('html', '<!-- 注释'), false);
  assert.equal(fenceLooksLikeVisual('mermaid', 'graph'), false);
  assert.equal(fenceLooksLikeVisual('mermaid', 'graph', { tutor: true }), true);
});

test('blocks that cannot be drawn become readable text cards, and nothing unsafe gets through', () => {
  const broken = marker('{"type":"diagram","layout":"flow","title":"细胞分裂","summary":"间期复制，分裂期平分。","nodes":[],"edges":[],"notes":[{"label":"间期 DNA 复制"},{"label":"前期 染色体出现"}],"takeaway":"所以子细胞遗传物质相同。"}');
  const [card] = extractTeachingVisuals(broken, { chat: true, final: true });
  assert.equal(card.type, 'fallback');
  assert.equal(card.title, '细胞分裂');
  assert.deepEqual(card.points, ['间期 DNA 复制', '前期 染色体出现']);
  assert.equal(card.takeaway, '所以子细胞遗传物质相同。');
  // A reply cut off mid-marker still yields what was written so far.
  const cut = `讲解\n<!--stg-visual\n${JSON.stringify(flow).slice(0, -30)}`;
  assert.equal(extractTeachingVisuals(cut, { chat: true, final: true }).length, 1);
  // Unsafe hand-drawn SVG is refused outright, not repaired, and leaves the text alone.
  const evil = marker({ version: 1, type: 'draw', title: 'x', summary: 'y', svg: '<svg viewBox="0 0 10 10"><rect onclick="alert(1)" width="5" height="5"/></svg>' });
  const [shown] = extractTeachingVisuals(evil, { chat: true, final: true });
  assert.ok(!shown || shown.type === 'fallback');
  assert.doesNotMatch(JSON.stringify(shown || {}), /onclick|alert/);
  assert.equal(validateTeachingVisual({ title: 'x', type: 'html', html: '<b>x</b>' }), null);
});

test('streaming placeholders: unfinished markers hide, finished answers settle on cards or readable text', () => {
  assert.equal(maskTeachingVisualText('讲解\n<!--stg-vi'), `讲解\n${VISUAL_PENDING_TEXT}`);
  assert.equal(maskTeachingVisualText('讲解\n<!-- stg-visual {"title":'), `讲解\n${VISUAL_PENDING_TEXT}`);
  assert.equal(maskTeachingVisualText('讲解\n<!--stg-vi', { final: true }), '讲解\n<!--stg-vi');
  // A text node remembers what it really said, so the finished-turn pass can redo the mask.
  const node = { nodeType: 3, data: `讲解\n${marker(flow).slice(0, 40)}`, parentElement: null };
  maskStreamingTextNode(node);
  assert.equal(node.data, `讲解\n${VISUAL_PENDING_TEXT}`);
  node.data = `讲解\n${marker(flow)}\n后文`;
  maskStreamingTextNode(node);
  assert.equal(node.data, '讲解\n\n后文');
  const unfinished = { nodeType: 3, data: `讲解\n<!--stg-visual\n${JSON.stringify(flow)}`, parentElement: null };
  maskStreamingTextNode(unfinished);
  assert.equal(unfinished.data, `讲解\n${VISUAL_PENDING_TEXT}`);
  const undo = finalizeTextNode(unfinished);
  assert.equal(unfinished.data, '讲解\n');
  undo();
  assert.equal(unfinished.data, `讲解\n${VISUAL_PENDING_TEXT}`);
  const code = { nodeType: 3, data: marker(flow), parentElement: { closest: selector => (selector.includes('code') ? {} : null) } };
  maskStreamingTextNode(code);
  assert.equal(code.data, marker(flow), 'code blocks are never rewritten');
});

test('diagram specs are normalized: string nodes, aliases, label references, inferred layouts', () => {
  const spec = normalizeDiagramSpec({ nodes: ['输入', '编码器', '输出'], edges: [{ source: '输入', target: '编码器', text: '向量' }, '编码器 -> 输出'] });
  assert.equal(spec.layout, 'flow');
  assert.deepEqual(spec.edges.map(e => [e.from, e.to, e.label || '']), [['输入', '编码器', '向量'], ['编码器', '输出', '']]);
  assert.equal(normalizeDiagramSpec({ layout: 'mindmap', nodes: ['甲'] }).layout, 'concept');
  assert.equal(normalizeDiagramSpec({ layout: 'onion', layers: ['外', '内'] }).variant, 'nested');
  assert.equal(normalizeDiagramSpec({ participants: ['A', 'B'], messages: ['A -> B: 你好'] }).layout, 'sequence');
  const seq = normalizeDiagramSpec({ layout: 'sequence', actors: ['客户端'], messages: ['客户端 -> 网关: 登录', '网关 -> 认证: 校验'] });
  assert.deepEqual(seq.actors.map(a => a.label), ['客户端', '网关', '认证'], 'undeclared participants are added');
  assert.deepEqual(normalizeDiagramSpec({ layout: 'array', items: 'abc' }).items.map(i => i.label), ['a', 'b', 'c']);
  assert.deepEqual(normalizeDiagramSteps(['1. 先加热', 'Step 2: 再冷却', '3.14 是近似值', '', null]).map(s => s.say), ['先加热', '再冷却', '3.14 是近似值']);
  assert.equal(normalizeDiagramSteps(Array.from({ length: 15 }, (_, i) => `第${i}`)).length, 12);
});

test('compiled layouts stay readable for crowded or wordy input', () => {
  // Nine spokes around a hub never overlap.
  const hub = compileDiagramSvg({ layout: 'concept', nodes: [{ label: '操作系统', emphasis: true }, '进程管理', '内存管理', '文件系统', '设备驱动', '网络协议栈', '安全机制', '系统调用', '调度器', '虚拟化'] });
  const rects = [...hub.matchAll(/<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="9"/g)].map(m => m.slice(1).map(Number));
  assert.equal(rects.length, 10);
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const [ax, ay, aw, ah] = rects[i];
      const [bx, by, bw, bh] = rects[j];
      assert.ok(ax + aw <= bx || bx + bw <= ax || ay + ah <= by || by + bh <= ay, `cards ${i} and ${j} overlap`);
    }
  }
  // A chain written as a concept map is laid out as a flow, not a fake hub.
  const [w, h] = viewBox(compileDiagramSvg({ layout: 'concept', nodes: ['A', 'B', 'C', 'D'], edges: [['A', 'B'], ['B', 'C'], ['C', 'D']] }));
  assert.ok(w > h * 2, `expected a left-to-right flow, got ${w}x${h}`);
  // Sentence-long labels stack vertically with room for every line.
  const long = compileDiagramSvg({ layout: 'flow', nodes: ['计算哈希值，确定数据应该放在哪个桶里面', '如果桶为空就直接放入，否则遍历链表比较键', '链表过长时转换成红黑树以保证查询效率'] });
  const cards = [...long.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="10"/g)].map(m => m.slice(1).map(Number));
  assert.equal(cards.length, 3);
  assert.ok(cards.every((card, i) => i === 0 || card[1] >= cards[i - 1][1] + cards[i - 1][3]), 'cards are stacked top to bottom');
  assert.ok(viewBox(long)[0] <= 420, 'the stack stays narrow enough for the chat column');
  assert.doesNotMatch(long, /…/, 'no label was cut off');
  // Five lanes and wrapped message labels fit; step marks never exceed the step list.
  const seq = compileDiagramSvg({
    layout: 'sequence', actors: ['浏览器', '网关', '认证服务', '数据库', '缓存'],
    messages: ['浏览器 -> 网关: 提交账号和密码请求登录', '网关 -> 认证服务: 校验', '认证服务 -> 数据库: 查询用户记录', '认证服务 -> 缓存: 写入会话', '网关 -> 浏览器: 登录成功'],
    steps: ['提交', '校验'],
  });
  assert.ok(validateSafeSvg(seq, { maxSteps: 2 }).ok);
  assert.doesNotMatch(seq, /data-step="[3-9]/);
  assert.ok(viewBox(seq)[0] <= 760);
  // Without a walkthrough no step marks are left behind.
  assert.doesNotMatch(compileDiagramSvg({ ...flow, nodes: flow.nodes.map((n, i) => ({ ...n, step: i + 1 })) }), /data-step/);
});

test('radial concept outer-ring edges keep every card and pill separated inside viewBox', () => {
  const rectBoxes = svg => [...svg.matchAll(/<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="(?:9|10|10\.5)"/g)]
    .map(m => m.slice(1).map(Number));
  const assertCleanGeometry = (svg, expectedRects, label) => {
    assert.ok(validateSafeSvg(svg).ok, `${label}: valid SVG`);
    const [w, h] = viewBox(svg);
    const rects = rectBoxes(svg);
    assert.equal(rects.length, expectedRects, `${label}: rect count`);
    for (let i = 0; i < rects.length; i++) {
      const [ax, ay, aw, ah] = rects[i];
      assert.ok(ax >= 0 && ay >= 0 && ax + aw <= w && ay + ah <= h, `${label}: rect ${i} within viewBox ${w}x${h}`);
      for (let j = i + 1; j < rects.length; j++) {
        const [bx, by, bw, bh] = rects[j];
        assert.ok(ax + aw <= bx || bx + bw <= ax || ay + ah <= by || by + bh <= ay, `${label}: rects ${i} and ${j} overlap`);
      }
    }
  };

  // 1. Original corpus case: 7 outer nodes with inh -> ovr ("子类改写") outer edge.
  const hubSample = FLASH_VISUAL_CORPUS.find(item => item.id === 'hub-seven-spokes');
  const [hubVisual] = extractTeachingVisuals(hubSample.text, { chat: true, final: true, tutor: true });
  assertCleanGeometry(hubVisual.svg, 8 + 7, 'hub-seven-spokes');

  // 2. Top outer-ring adjacent edges + cross-ring chord over 12 o'clock card.
  const topChord = compileDiagramSvg({
    layout: 'concept',
    nodes: [
      { id: 'cls', label: '类 Class', emphasis: true },
      { id: 'enc', label: '封装' },
      { id: 'inh', label: '继承' },
      { id: 'poly', label: '多态' },
      { id: 'abs', label: '抽象' },
      { id: 'obj', label: '对象实例' },
      { id: 'itf', label: '接口' },
    ],
    edges: [
      { from: 'cls', to: 'enc', label: '隐藏细节' },
      { from: 'cls', to: 'inh', label: '复用代码' },
      { from: 'cls', to: 'poly', label: '同名不同行为' },
      { from: 'cls', to: 'abs', label: '提取共性' },
      { from: 'cls', to: 'obj', label: '实例化' },
      { from: 'cls', to: 'itf', label: '实现' },
      { from: 'enc', to: 'inh', label: '开放扩展' },
      { from: 'itf', to: 'enc', label: '暴露契约' },
      { from: 'inh', to: 'itf', label: '顶部跨连' },
    ],
  });
  assertCleanGeometry(topChord, 7 + 9, 'top-triangle-chord');

  // 3. Bidirectional spoke and outer-to-outer edges.
  const bidirectional = compileDiagramSvg({
    layout: 'concept',
    nodes: [
      { id: 'hub', label: '核心模型', emphasis: true },
      { id: 'a', label: '观察' },
      { id: 'b', label: '假设' },
      { id: 'c', label: '实验' },
      { id: 'd', label: '修正' },
    ],
    edges: [
      { from: 'hub', to: 'a', label: '提出问题' },
      { from: 'a', to: 'hub', label: '反馈现象' },
      { from: 'hub', to: 'b', label: '推演' },
      { from: 'hub', to: 'c', label: '设计对照' },
      { from: 'hub', to: 'd', label: '更新认知' },
      { from: 'b', to: 'c', label: '验证假设' },
      { from: 'c', to: 'b', label: '证伪推翻' },
    ],
  });
  assertCleanGeometry(bidirectional, 5 + 7, 'bidirectional-hub-and-outer');
});
