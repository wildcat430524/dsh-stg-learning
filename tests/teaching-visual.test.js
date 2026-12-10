import test from 'node:test';
import assert from 'node:assert/strict';
import { validateTeachingVisual, extractTeachingVisuals, splitTeachingVisuals } from '../src/teaching-visual.js';
const data = { version: 1, type: 'steps', title: '过程', summary: '示意', items: [{ label: '输入', detail: '原始内容' }, { label: '输出', detail: '处理结果' }] };
const wrap = value => `<!--stg-visual\n${JSON.stringify(value)}\n-->`;
test('complete diagrams survive serialization; incomplete and invalid markers leave text alone', () => {
  assert.deepEqual(extractTeachingVisuals(wrap(data)), [data]);
  for (let i = 0; i < wrap(data).length; i++) assert.deepEqual(extractTeachingVisuals(wrap(data).slice(0, i)), []);
  assert.deepEqual(extractTeachingVisuals('<!--stg-visual\n{bad}\n-->'), []);
  assert.deepEqual(extractTeachingVisuals(`prefix ${wrap(data)}`), []);
  assert.deepEqual(extractTeachingVisuals('```html\n' + wrap(data) + '\n```'), []);
  assert.equal(extractTeachingVisuals('```html\nexample\n```\n' + wrap(data)).length, 1);
});
test('diagram schema rejects missing explanations, invalid numeric scales and unbounded payloads', () => {
  assert.equal(validateTeachingVisual({ ...data, type: 'html' }), null);
  assert.equal(validateTeachingVisual({ ...data, items: Array(13).fill(data.items[0]) }), null);
  for (const value of [-1, Infinity, NaN, '1']) assert.equal(validateTeachingVisual({ ...data, type: 'bars', unit: '个', source: '示意数据', items: data.items.map(item => ({ ...item, value })) }), null);
  // A missing summary no longer throws the picture away; the card simply omits it.
  assert.equal(validateTeachingVisual({ ...data, summary: '' }).summary, '');
  assert.deepEqual(extractTeachingVisuals('x'.repeat(200001) + wrap(data)), []);
});
test('unrecognized executable fields are discarded; numbers and labels remain plain data', () => {
  const input = { ...data, onClick: 'fetch("https://invalid.example")', items: data.items.map(item => ({ ...item, html: '<script>alert(1)</script>' })) };
  assert.deepEqual(validateTeachingVisual(input), data);
  assert.equal(extractTeachingVisuals(Array(5).fill(wrap(data)).join('\n')).length, 3);
});

const safeDrawSvg = '<svg viewBox="0 0 600 220" xmlns="http://www.w3.org/2000/svg"><rect x="20" y="30" width="140" height="60" rx="8" fill="none" stroke="currentColor"/><text x="90" y="65" text-anchor="middle">索引 0</text></svg>';
const safeWalkthroughSvg = '<svg viewBox="0 0 640 240" xmlns="http://www.w3.org/2000/svg"><g data-step="1"><rect x="20" y="30" width="120" height="54" rx="8"/><text x="80" y="62">起点 1</text><text data-say="1" x="80" y="108">先定位起点</text></g><g data-step="2"><rect x="180" y="30" width="120" height="54" rx="8"/><text x="240" y="62">终点 3</text><text data-say="2" x="240" y="108">在 3 之前停下</text></g></svg>';

test('draw, walkthrough and retell visual types validate safely and strip unsafe SVG payloads', () => {
  const draw = validateTeachingVisual({
    version: 1, type: 'draw', title: '切片半开区间', summary: '右边界标记停下的位置',
    alt: '展示切片起止位置的示意图', svg: safeDrawSvg, takeaway: '长度等于 end - start',
  });
  assert.equal(draw.type, 'draw');
  assert.equal(draw.takeaway, '长度等于 end - start');

  const walkthrough = validateTeachingVisual({
    version: 1, type: 'walkthrough', title: '一步步看切片', summary: '逐拍拆解 fruits[1:3]',
    alt: '两步动态演示切片过程',
    steps: [{ label: '起点', say: '先定位起点 1' }, { label: '停下', say: '在 3 之前停下' }],
    svg: safeWalkthroughSvg,
  });
  assert.equal(walkthrough.type, 'walkthrough');
  assert.equal(walkthrough.steps.length, 2);

  // Step marks beyond the step list are clamped to the last step instead of losing the picture.
  const clamped = validateTeachingVisual({
    version: 1, type: 'walkthrough', title: '越界步骤', summary: '非法步骤', alt: '测试',
    steps: [{ say: '一' }, { say: '二' }], svg: '<svg viewBox="0 0 300 100"><g data-step="5"><rect width="10" height="10"/></g></svg>',
  });
  assert.equal(clamped.type, 'walkthrough');
  assert.match(clamped.svg, /data-step="2"/);
  assert.doesNotMatch(clamped.svg, /data-step="5"/);
  // Without any step marks the walkthrough still plays: one picture, captions step by step.
  const captionsOnly = validateTeachingVisual({
    version: 1, type: 'walkthrough', title: '无步骤标记', summary: '缺少 data-step', alt: '测试',
    steps: [{ say: '一' }, { say: '二' }], svg: safeDrawSvg,
  });
  assert.equal(captionsOnly.type, 'walkthrough');
  assert.equal(captionsOnly.steps.length, 2);

  // Retell supports two-diagram refutation (yours + corrected) or single-diagram mastery confirmation.
  const retell = validateTeachingVisual({
    version: 1, type: 'retell', title: '切片边界复述诊断', summary: '你把右边界算进去了',
    verdict: 'misconception',
    yours: { title: '你讲的模型', svg: safeDrawSvg },
    corrected: { title: '修正后的模型', svg: safeDrawSvg },
    highlights: ['起点判断准确', '右边界 3 不包含'],
  });
  assert.equal(retell.type, 'retell');
  assert.equal(retell.verdict, 'misconception');
  assert.equal(retell.highlights.length, 2);
  assert.equal(validateTeachingVisual({
    version: 1, type: 'retell', title: '完全准确', summary: '核心机制和边界都对了',
    verdict: 'exact', yours: { title: '你讲的模型', svg: safeDrawSvg },
  }).verdict, 'exact');

  // Malicious SVGs are rejected before reaching the UI.
  for (const evil of [
    '<svg viewBox="0 0 100 100"><script>alert(1)</script></svg>',
    '<svg viewBox="0 0 100 100"><foreignObject><div>xss</div></foreignObject></svg>',
    '<svg viewBox="0 0 100 100"><rect onload="alert(1)" width="10" height="10"/></svg>',
    '<svg viewBox="0 0 100 100"><a href="javascript:alert(1)"><text>x</text></a></svg>',
    '<svg viewBox="0 0 100 100"><image href="https://evil.example/a.png"/></svg>',
    '<svg viewBox="0 0 100 100"><rect fill="url(https://evil.example/x)" width="10" height="10"/></svg>',
  ]) {
    assert.equal(validateTeachingVisual({ version: 1, type: 'draw', title: 't', summary: 's', alt: 'a', svg: evil }), null);
  }
});

test('splitTeachingVisuals interleaves markdown and valid teaching visuals in reading order while skipping fenced code', () => {
  const drawBlock = wrap({ version: 1, type: 'draw', title: '模型图', summary: '一句话机制', alt: '结构图', svg: safeDrawSvg });
  const doc = `# 标题\n\n前文说明。\n\n${drawBlock}\n\n\`\`\`markdown\n${drawBlock}\n\`\`\`\n\n后文练习。`;
  const parts = splitTeachingVisuals(doc);
  assert.equal(parts.length, 3);
  assert.equal(parts[0].kind, 'markdown');
  assert.match(parts[0].text, /前文说明/);
  assert.equal(parts[1].kind, 'visual');
  assert.equal(parts[1].data.title, '模型图');
  assert.equal(parts[2].kind, 'markdown');
  assert.match(parts[2].text, /后文练习/);
  assert.match(parts[2].text, /```markdown/);
});

test('CRLF line endings parse cleanly in extractTeachingVisuals and splitTeachingVisuals', () => {
  const crlfDoc = `前文说明\r\n\r\n<!--stg-visual\r\n${JSON.stringify(data)}\r\n-->\r\n\r\n后文说明`;
  assert.equal(extractTeachingVisuals(crlfDoc).length, 1);
  const parts = splitTeachingVisuals(crlfDoc);
  assert.equal(parts.length, 3);
  assert.equal(parts[1].kind, 'visual');
  assert.equal(parts[1].data.title, '过程');
});

test('declarative type:"diagram" compiles all 5 layouts, auto-distributes steps, and supports compare & declarative retell', () => {
  // 1. Flow with cycle back-edge + steps (auto-distributed!)
  const flowWalk = validateTeachingVisual({
    version: 1, type: 'diagram', layout: 'flow', title: '血糖稳态', summary: '负反馈闭环',
    nodes: [{ id: 'a', label: '血糖升高', tone: 'warn' }, { id: 'b', label: '胰岛素', tone: 'accent' }, { id: 'c', label: '回落稳态', tone: 'ok' }],
    edges: [{ from: 'a', to: 'b', label: '刺激' }, { from: 'b', to: 'c', label: '促进' }, { from: 'c', to: 'b', label: '负反馈', dashed: true }],
    steps: [{ label: '触发', text: '血糖升高' }, { label: '调节', text: '分泌胰岛素并负反馈' }],
  });
  assert.equal(flowWalk.type, 'walkthrough');
  assert.equal(flowWalk.steps[0].say, '血糖升高');
  assert.match(flowWalk.svg, /data-step="1"/);
  assert.match(flowWalk.svg, /负反馈/);

  // 2. Slots with value alias, gap indexMode, cuts, ranges, altAxis
  const slots = validateTeachingVisual({
    version: 1, type: 'diagram', layout: 'slots', title: '切片', summary: '缝隙编号',
    indexMode: 'gap',
    items: [{ value: 'a' }, { value: 'b', tone: 'accent' }, { value: 'c' }],
    altAxis: ['-3', '-2', '-1'],
    cuts: [{ at: 1, label: 'start=1' }],
    ranges: [{ from: 1, to: 2, label: '长度 1', tone: 'ok' }],
  });
  assert.equal(slots.type, 'draw');
  assert.match(slots.svg, />a</);
  assert.match(slots.svg, />b</);
  assert.match(slots.svg, /start=1/);

  // 3. Sequence with notes -> walkthrough with data-say
  const seq = validateTeachingVisual({
    version: 1, type: 'diagram', layout: 'sequence', title: '握手', summary: '时序',
    actors: [{ id: 'c', label: '客户端' }, { id: 's', label: '服务端' }],
    messages: [
      { from: 'c', to: 's', label: 'SYN', note: '试探去程', step: 1 },
      { from: 's', to: 'c', label: 'SYN+ACK', note: '回应序号', step: 2 },
    ],
    steps: ['第一步', '第二步'],
  });
  assert.equal(seq.type, 'walkthrough');
  assert.match(seq.svg, /data-say="1"/);
  assert.match(seq.svg, /paint-order="stroke"/);

  // 4. Layers (stack with accent part + nested)
  const stack = validateTeachingVisual({
    version: 1, type: 'diagram', layout: 'layers', variant: 'stack', title: '封装', summary: '逐层加头',
    layers: [{ label: '传输层', tone: 'info', parts: [{ label: 'TCP 头', accent: true }, { label: '载荷', weight: 3 }] }],
  });
  assert.equal(stack.type, 'draw');
  assert.match(stack.svg, /TCP 头/);

  const nested = validateTeachingVisual({
    version: 1, type: 'diagram', layout: 'layers', variant: 'nested', title: '作用域', summary: '由内向外查找',
    layers: [{ label: 'Global', sub: '全局常量区很长的说明文字测试换行' }, { label: 'Inner', sub: '局部变量' }],
  });
  assert.equal(nested.type, 'draw');
  assert.match(nested.svg, /Global/);

  // 5. Concept (groups using items alias + hub mode)
  const conceptGroups = validateTeachingVisual({
    version: 1, type: 'diagram', layout: 'concept', title: '闭包', summary: '栈与堆',
    groups: [
      { id: 's', label: '栈', items: [{ id: 'fn', label: 'inc' }] },
      { id: 'h', label: '堆', items: [{ id: 'env', label: '环境对象', tone: 'ok' }] },
    ],
    edges: [{ from: 'fn', to: 'env', label: '引用' }],
  });
  assert.equal(conceptGroups.type, 'draw');
  assert.match(conceptGroups.svg, /环境对象/);

  // 6. Compare (both object rows and 2D matrix rows)
  const cmpMatrix = validateTeachingVisual({
    version: 1, type: 'compare', title: '传参方式', summary: '值与引用',
    columns: [{ label: '维度' }, { label: '值传递', tone: 'info' }, { label: '引用共享', tone: 'accent' }],
    rows: [['传递内容', '副本', '地址'], ['内部修改', '不影响外部', '直接改动原对象']],
    takeaway: '记住区分副本和地址',
  });
  assert.equal(cmpMatrix.type, 'compare');
  assert.equal(cmpMatrix.aspectHeader, '维度');
  assert.equal(cmpMatrix.columns.length, 2);
  assert.equal(cmpMatrix.rows.length, 2);

  const cmpObj = validateTeachingVisual({
    version: 1, type: 'compare', title: '协议对比', summary: 'TCP vs UDP',
    columns: ['TCP', 'UDP'],
    rows: [{ aspect: '可靠性', values: ['保证顺序', '尽力而为'] }, { aspect: '延迟', values: ['略高', '极低'] }],
  });
  assert.equal(cmpObj.type, 'compare');
  assert.equal(cmpObj.columns.length, 2);

  // 7. Declarative retell panels (no raw SVG needed!)
  const declRetell = validateTeachingVisual({
    version: 1, type: 'retell', title: '链表删除', summary: '先搭桥再拆桥', verdict: 'misconception',
    yours: { title: '你的模型', layout: 'slots', items: [{ value: 'A' }, { value: 'B', tone: 'danger' }], links: [{ from: 0, to: 1, dashed: true }] },
    corrected: { title: '修正模型', layout: 'slots', items: [{ value: 'A', tone: 'ok' }, { value: 'C', tone: 'ok' }], links: [{ from: 0, to: 1, curve: 'arc', tone: 'ok' }] },
  });
  assert.equal(declRetell.type, 'retell');
  assert.match(declRetell.yours.svg, /^<svg /);
  assert.match(declRetell.corrected.svg, /^<svg /);
});

test('diagram compiler handles real-world Flash patterns: 7-node S-flow, DFS cycle vs late source, 10-msg sequence, vertical retell', () => {
  // 7-node linear chain wraps cleanly into a 2-row S-flow without extreme horizontal width.
  const chain7 = validateTeachingVisual({
    version: 1, type: 'diagram', layout: 'flow', title: 'HashMap 链', summary: '7 步定位',
    nodes: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7'].map(id => ({ id, label: `步骤 ${id}` })),
    edges: [['n1', 'n2'], ['n2', 'n3'], ['n3', 'n4'], ['n4', 'n5'], ['n5', 'n6'], ['n6', 'n7']].map(([from, to]) => ({ from, to, label: '流转' })),
  });
  const vb7 = /viewBox="0 0 (\d+) (\d+)"/.exec(chain7.svg);
  assert.ok(vb7 && Number(vb7[1]) < 920 && Number(vb7[2]) > 150, `Expected 2-row S-flow viewBox, got ${vb7?.[0]}`);

  // Late-listed source node (CO2 after Calvin) is NOT treated as a dashed back-edge; only true cycle is dashed.
  const cycleDag = validateTeachingVisual({
    version: 1, type: 'diagram', layout: 'flow', title: '光合作用', summary: '耦合回路',
    nodes: [
      { id: 'h2o', label: 'H2O' }, { id: 'light', label: '光反应' },
      { id: 'atp', label: 'ATP' }, { id: 'calvin', label: '卡尔文循环' },
      { id: 'co2', label: 'CO2' }, { id: 'empty', label: 'ADP' },
    ],
    edges: [
      { from: 'h2o', to: 'light', label: '供氢' },
      { from: 'light', to: 'atp', label: '充电' },
      { from: 'atp', to: 'calvin', label: '供能' },
      { from: 'co2', to: 'calvin', label: '羧化' },
      { from: 'calvin', to: 'empty', label: '放电' },
      { from: 'empty', to: 'light', label: '回充' },
    ],
  });
  const dashedCount = (cycleDag.svg.match(/stroke-dasharray="5 3\.5"/g) || []).length;
  assert.equal(dashedCount, 1, 'Only the true cycle back-edge should be dashed');

  // 10-message sequence retains all messages instead of silently dropping after 8.
  const seq10 = validateTeachingVisual({
    version: 1, type: 'diagram', layout: 'sequence', title: '长时序', summary: '10 步消息',
    actors: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }],
    messages: Array.from({ length: 10 }, (_, i) => ({ from: i % 2 ? 'b' : 'a', to: i % 2 ? 'a' : 'b', label: `M${i + 1}` })),
  });
  assert.match(seq10.svg, />M10</);

  // Declarative flow inside retell auto-pivots to compact vertical orientation for narrow 2-col panels.
  const retellFlow = validateTeachingVisual({
    version: 1, type: 'retell', title: '递归', summary: '栈帧对照', verdict: 'misconception',
    yours: {
      title: '你的模型', layout: 'flow',
      nodes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }, { id: 'd', label: 'D' }],
      edges: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'd' }],
    },
    corrected: {
      title: '修正模型', layout: 'flow',
      nodes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }, { id: 'd', label: 'D' }],
      edges: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'd' }],
    },
  });
  const vbRetell = /viewBox="0 0 (\d+) (\d+)"/.exec(retellFlow.yours.svg);
  assert.ok(vbRetell && Number(vbRetell[2]) > Number(vbRetell[1]), `Expected vertical retell flow, got ${vbRetell?.[0]}`);

  // Concept layout with steps auto-distributes into a walkthrough without requiring manual step attrs on each node.
  const conceptWalk = validateTeachingVisual({
    version: 1, type: 'diagram', layout: 'concept', title: '闭包分步', summary: '栈到堆引用',
    groups: [
      { id: 's', label: '栈', items: [{ id: 'ref', label: 'counter' }] },
      { id: 'h', label: '堆', items: [{ id: 'fn', label: 'inc()' }, { id: 'env', label: 'count=0', tone: 'ok' }] },
    ],
    edges: [{ from: 'ref', to: 'fn', label: '指向' }, { from: 'fn', to: 'env', label: '闭包引用' }],
    steps: [{ label: '创建引用', say: '栈上保存函数引用' }, { label: '堆上留存', say: '函数持有词法环境指针' }],
  });
  assert.equal(conceptWalk.type, 'walkthrough');
  assert.match(conceptWalk.svg, /data-step="1"/);
  assert.match(conceptWalk.svg, /data-step="2"/);
});
