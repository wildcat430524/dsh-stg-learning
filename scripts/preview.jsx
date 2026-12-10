import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LearningJourney } from '../src/workbench/LearningJourney.jsx';
import { RichEditor } from '../src/editor/RichEditor.jsx';
import { createWorkbenchApi } from '../src/api.js';
import { LearningLibrary } from '../src/workbench/LearningLibrary.jsx';
import { buildMentorDraft } from '../src/native-protocol.js';
import { TeacherFrame, TeacherWelcome } from '../src/workbench/TeacherFrame.jsx';
import { TeacherSessionSwitcher, teacherSessionsCSS } from '../src/workbench/TeacherSessions.jsx';
import { TeachingVisualCard, teachingVisualsCSS, visualBookmarkPayload } from '../src/workbench/TeachingVisuals.jsx';
import { InquiryMap } from '../src/workbench/InquiryMap.jsx';
import { BlindRetellModal } from '../src/workbench/BlindRetellModal.jsx';
import { ancestorsOf, TREE_COLORS } from '../src/session-tree.js';
import 'katex/dist/katex.css';

const api = createWorkbenchApi({ base: './api/stg-learning' });

const DEMO_WALKTHROUGH = {
  version: 1,
  type: 'walkthrough',
  title: '为什么 fruits[1:3] 只拿到两个水果？',
  summary: '把切片想象成两把插在格子“缝隙刻度”里的剪刀：从 1 号缝下刀，在 3 号缝前停下。',
  alt: '三步边讲边画：展示 Python 列表切片左闭右开的缝隙刻度模型',
  takeaway: '所以，如果把右边界改成 4（fruits[1:4]），剪刀才会越过 3 号缝，把葡萄也收进来。',
  steps: [
    { label: '标好缝隙刻度', say: '先看 4 个水果之间有 5 条缝隙（0 ~ 4），切片数字刻在缝隙上，而不是格子正中。' },
    { label: '落起点刀', say: '起点 1 表示从 1 号缝下刀——左闭，紧贴缝隙右侧的香蕉落在刀内。' },
    { label: '落终点栅栏', say: '终点 3 表示在 3 号缝前停下——右开，所以只拿到 [1] 和 [2]，长度正好 3 − 1 = 2。' },
  ],
  svg: `<svg viewBox="0 0 520 258" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="wt-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1 1.5L9 5L1 8.5z" fill="var(--accent)"/>
      </marker>
      <marker id="wt-dot" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="5" markerHeight="5">
        <circle cx="4" cy="4" r="3" fill="var(--accent)"/>
      </marker>
    </defs>
    <g data-step="1">
      <text data-say="1" x="260" y="20" font-size="13" font-weight="600" fill="var(--accent)" text-anchor="middle" dominant-baseline="central">① 4 个格子之间有 5 条「缝隙刻度」：0 ~ 4</text>
      <g font-size="11.5" fill="var(--ink-3)" text-anchor="middle" dominant-baseline="central">
        <text x="46" y="45">0</text><line x1="46" y1="54" x2="46" y2="61" stroke="var(--rule)" stroke-width="1.2"/>
        <text x="152" y="45">1</text><line x1="152" y1="54" x2="152" y2="61" stroke="var(--rule)" stroke-width="1.2"/>
        <text x="258" y="45">2</text><line x1="258" y1="54" x2="258" y2="61" stroke="var(--rule)" stroke-width="1.2"/>
        <text x="364" y="45">3</text><line x1="364" y1="54" x2="364" y2="61" stroke="var(--rule)" stroke-width="1.2"/>
        <text x="470" y="45">4</text><line x1="470" y1="54" x2="470" y2="61" stroke="var(--rule)" stroke-width="1.2"/>
      </g>
      <rect x="53" y="66" width="92" height="60" rx="10" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.3"/>
      <text x="64" y="81" font-size="11" fill="var(--ink-3)">[0]</text>
      <text x="99" y="103" font-size="15" font-weight="600" text-anchor="middle" dominant-baseline="central">苹果</text>

      <rect x="159" y="66" width="92" height="60" rx="10" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.3"/>
      <text x="170" y="81" font-size="11" fill="var(--ink-3)">[1]</text>
      <text x="205" y="103" font-size="15" font-weight="600" text-anchor="middle" dominant-baseline="central">香蕉</text>

      <rect x="265" y="66" width="92" height="60" rx="10" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.3"/>
      <text x="276" y="81" font-size="11" fill="var(--ink-3)">[2]</text>
      <text x="311" y="103" font-size="15" font-weight="600" text-anchor="middle" dominant-baseline="central">橙子</text>

      <rect x="371" y="66" width="92" height="60" rx="10" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.3"/>
      <text x="382" y="81" font-size="11" fill="var(--ink-3)">[3]</text>
      <text x="417" y="103" font-size="15" font-weight="600" text-anchor="middle" dominant-baseline="central">葡萄</text>
    </g>
    <g data-step="2-2">
      <circle cx="152" cy="45" r="11" fill="none" stroke="var(--marker)" stroke-width="2.2"/>
      <rect x="155" y="62" width="100" height="68" rx="12" fill="none" stroke="var(--marker)" stroke-width="1.8" stroke-dasharray="4 3"/>
    </g>
    <g data-step="2">
      <line x1="152" y1="57" x2="152" y2="144" stroke="var(--accent)" stroke-width="2.5" stroke-dasharray="5 3"/>
      <circle cx="152" cy="57" r="4.5" fill="var(--accent)"/>
      <rect x="159" y="66" width="92" height="60" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
      <text x="170" y="81" font-size="11" font-weight="600" fill="var(--accent)">[1]</text>
      <text x="205" y="103" font-size="15" font-weight="600" text-anchor="middle" dominant-baseline="central">香蕉</text>
      <text data-say="2" x="260" y="170" font-size="13" font-weight="600" fill="var(--accent)" text-anchor="middle" dominant-baseline="central">② 起点 1：从 1 号缝下刀，香蕉落在刀内（左闭）</text>
    </g>
    <g data-step="3-3">
      <circle cx="364" cy="45" r="11" fill="none" stroke="var(--marker)" stroke-width="2.2"/>
    </g>
    <g data-step="3">
      <line x1="364" y1="57" x2="364" y2="144" stroke="var(--r-causes)" stroke-width="2.6"/>
      <rect x="359.5" y="52.5" width="9" height="9" rx="2" fill="var(--marker)" stroke="var(--r-causes)" stroke-width="1.5"/>
      <rect x="265" y="66" width="92" height="60" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
      <text x="276" y="81" font-size="11" font-weight="600" fill="var(--accent)">[2]</text>
      <text x="311" y="103" font-size="15" font-weight="600" text-anchor="middle" dominant-baseline="central">橙子</text>
      <rect x="371" y="66" width="92" height="60" rx="10" fill="var(--sheet)" fill-opacity="0.56"/>
      <text x="417" y="143" font-size="11.5" font-weight="600" fill="var(--r-causes)" text-anchor="middle" dominant-baseline="central">刀外 · 不含</text>
      <text data-say="3" x="260" y="170" font-size="13" font-weight="600" fill="var(--r-causes)" text-anchor="middle" dominant-baseline="central">③ 终点 3：停在 3 号缝前（右开），葡萄不在刀内</text>
      <path d="M156 196 H358" fill="none" stroke="var(--accent)" stroke-width="1.8" marker-start="url(#wt-dot)" marker-end="url(#wt-arr)"/>
      <rect x="156" y="212" width="208" height="30" rx="15" fill="var(--accent-soft)"/>
      <text x="260" y="227" font-size="12.5" font-weight="600" fill="var(--accent)" text-anchor="middle" dominant-baseline="central">选中 2 项：长度 = 3 − 1 = 2</text>
    </g>
  </svg>`,
};

const DEMO_RETELL = {
  version: 1,
  type: 'retell',
  title: '闭卷复述诊断：fruits[1:3] 的右边界',
  summary: '起点判断完全正确，但你把右边界 3 当成了“最后一个被拿走的元素”而不是“停下栅栏”。',
  verdict: 'misconception',
  takeaway: '记住“边界是缝隙不是格子”：只要看到 a:b，就在 a 号缝进、在 b 号缝停，永远不含 b。',
  highlights: [
    '你讲对了：索引从 0 开始，切片起点 1 指向香蕉。',
    '偏差处：你把 3 当成闭区间终点，误把葡萄也圈了进来。',
    '修正后：右边界 3 是停下栅栏，只保留索引 1 和 2。',
  ],
  yours: {
    title: '你讲的模型（误把 3 含入）',
    alt: '学习者原话模型：将索引 1、2、3 全部框选并标红错处',
    svg: `<svg viewBox="0 0 360 176" xmlns="http://www.w3.org/2000/svg">
      <g font-size="11" fill="var(--ink-3)" text-anchor="middle" dominant-baseline="central">
        <text x="18" y="26">0</text><text x="99" y="26">1</text><text x="180" y="26">2</text><text x="261" y="26">3</text><text x="342" y="26">4</text>
      </g>
      <rect x="23" y="44" width="71" height="50" rx="8" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.2"/>
      <text x="58.5" y="69" font-size="13" text-anchor="middle" dominant-baseline="central">0 苹果</text>
      <rect x="104" y="44" width="71" height="50" rx="8" fill="var(--accent-soft)" stroke="var(--ok)" stroke-width="1.6"/>
      <text x="139.5" y="69" font-size="13" font-weight="600" text-anchor="middle" dominant-baseline="central">1 香蕉</text>
      <rect x="185" y="44" width="71" height="50" rx="8" fill="var(--accent-soft)" stroke="var(--ok)" stroke-width="1.6"/>
      <text x="220.5" y="69" font-size="13" font-weight="600" text-anchor="middle" dominant-baseline="central">2 橙子</text>
      <rect x="266" y="44" width="71" height="50" rx="8" fill="none" stroke="var(--r-contrast)" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="301.5" y="62" font-size="12.5" font-weight="600" fill="var(--r-contrast)" text-anchor="middle" dominant-baseline="central">3 葡萄</text>
      <text x="301.5" y="80" font-size="11" fill="var(--r-contrast)" text-anchor="middle" dominant-baseline="central">误含 ✗</text>
      <path d="M99 110 V118 H342 V110" fill="none" stroke="var(--r-contrast)" stroke-width="1.8" stroke-dasharray="4 3"/>
      <text x="180" y="146" font-size="12" font-weight="600" fill="var(--r-contrast)" text-anchor="middle" dominant-baseline="central">误判：把右边界 3 也包含进去（拿了 3 项）</text>
    </svg>`,
  },
  corrected: {
    title: '修正后的模型（左闭右开）',
    alt: '修正后的半开区间模型：在索引 3 左边画出绿色停下栅栏',
    svg: `<svg viewBox="0 0 360 176" xmlns="http://www.w3.org/2000/svg">
      <g font-size="11" fill="var(--ink-3)" text-anchor="middle" dominant-baseline="central">
        <text x="18" y="26">0</text><text x="99" y="26">1</text><text x="180" y="26">2</text><text x="261" y="26" font-weight="600" fill="var(--ok)">3</text><text x="342" y="26">4</text>
      </g>
      <rect x="23" y="44" width="71" height="50" rx="8" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.2"/>
      <text x="58.5" y="69" font-size="13" text-anchor="middle" dominant-baseline="central">0 苹果</text>
      <rect x="104" y="44" width="71" height="50" rx="8" fill="var(--accent-soft)" stroke="var(--ok)" stroke-width="1.8"/>
      <text x="139.5" y="69" font-size="13" font-weight="600" text-anchor="middle" dominant-baseline="central">1 香蕉</text>
      <rect x="185" y="44" width="71" height="50" rx="8" fill="var(--accent-soft)" stroke="var(--ok)" stroke-width="1.8"/>
      <text x="220.5" y="69" font-size="13" font-weight="600" text-anchor="middle" dominant-baseline="central">2 橙子</text>
      <line x1="261" y1="36" x2="261" y2="104" stroke="var(--ok)" stroke-width="2.8"/>
      <rect x="266" y="44" width="71" height="50" rx="8" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.2" opacity="0.46"/>
      <text x="301.5" y="69" font-size="13" opacity="0.52" text-anchor="middle" dominant-baseline="central">3 葡萄</text>
      <path d="M99 110 V118 H261 V110" fill="none" stroke="var(--ok)" stroke-width="2"/>
      <text x="180" y="146" font-size="12" font-weight="600" fill="var(--ok)" text-anchor="middle" dominant-baseline="central">修正：停在 3 号缝前，恰得 3 − 1 = 2 项</text>
    </svg>`,
  },
};

const DEMO_DRAW = {
  version: 1,
  type: 'draw',
  title: '正负索引双标尺心智模型',
  summary: '负索引不是新列表，而是从列表末尾倒着贴上的第二把尺子：-1 永远指向最后一个元素。',
  alt: '正索引 0..3 与负索引 -4..-1 上下对齐的对照心智图',
  takeaway: '所以，如果列表增删了元素，fruits[-1] 依然稳稳指向最后一个，而不用先算 len(fruits) - 1。',
  svg: `<svg viewBox="0 0 520 214" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="dr-arr-m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1 1.5L9 5L1 8.5z" fill="var(--ink-3)"/>
      </marker>
      <marker id="dr-arr-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1 1.5L9 5L1 8.5z" fill="var(--accent)"/>
      </marker>
    </defs>
    <text x="56" y="36" font-size="12" font-weight="600" fill="var(--ink-2)" text-anchor="middle" dominant-baseline="central">正索引</text>
    <line x1="112" y1="36" x2="486" y2="36" stroke="var(--ink-3)" stroke-width="1.4" marker-end="url(#dr-arr-m)"/>
    <g font-size="12" fill="var(--ink-2)" text-anchor="middle" dominant-baseline="central">
      <text x="159" y="21">0</text><line x1="159" y1="36" x2="159" y2="58" stroke="var(--rule)" stroke-width="1.2"/>
      <text x="251" y="21">1</text><line x1="251" y1="36" x2="251" y2="58" stroke="var(--rule)" stroke-width="1.2"/>
      <text x="343" y="21">2</text><line x1="343" y1="36" x2="343" y2="58" stroke="var(--rule)" stroke-width="1.2"/>
      <text x="435" y="21">3</text><line x1="435" y1="36" x2="435" y2="58" stroke="var(--rule)" stroke-width="1.2"/>
    </g>

    <rect x="118" y="64" width="82" height="54" rx="9" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.3"/>
    <text x="159" y="91" font-size="15" font-weight="600" text-anchor="middle" dominant-baseline="central">苹果</text>
    <rect x="210" y="64" width="82" height="54" rx="9" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.3"/>
    <text x="251" y="91" font-size="15" font-weight="600" text-anchor="middle" dominant-baseline="central">香蕉</text>
    <rect x="302" y="64" width="82" height="54" rx="9" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.3"/>
    <text x="343" y="91" font-size="15" font-weight="600" text-anchor="middle" dominant-baseline="central">橙子</text>
    <rect x="394" y="64" width="82" height="54" rx="9" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.9"/>
    <text x="435" y="91" font-size="15" font-weight="600" text-anchor="middle" dominant-baseline="central">葡萄</text>

    <text x="56" y="150" font-size="12" font-weight="600" fill="var(--accent)" text-anchor="middle" dominant-baseline="central">负索引</text>
    <line x1="486" y1="150" x2="112" y2="150" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#dr-arr-a)"/>
    <g font-size="12.5" font-weight="600" fill="var(--accent)" text-anchor="middle" dominant-baseline="central">
      <line x1="159" y1="124" x2="159" y2="150" stroke="var(--accent)" stroke-opacity="0.4" stroke-width="1.2"/>
      <text x="159" y="168">-4</text>
      <line x1="251" y1="124" x2="251" y2="150" stroke="var(--accent)" stroke-opacity="0.4" stroke-width="1.2"/>
      <text x="251" y="168">-3</text>
      <line x1="343" y1="124" x2="343" y2="150" stroke="var(--accent)" stroke-opacity="0.4" stroke-width="1.2"/>
      <text x="343" y="168">-2</text>
      <line x1="435" y1="124" x2="435" y2="150" stroke="var(--accent)" stroke-width="1.6"/>
      <text x="435" y="168">-1</text>
    </g>
    <text x="435" y="194" font-size="11.5" fill="var(--ink-2)" text-anchor="middle" dominant-baseline="central">永远指向末尾</text>
  </svg>`,
};

const INITIAL_SESSIONS = [
  { id: 'sess-root', label: 'Python · 列表与切片（主线）', hint: '正在学习 · 第一轮', blank: false },
  { id: 'sess-branch-1', label: '支线：切片为何左闭右开？', hint: '刚刚 · 含边讲边画', blank: false },
  { id: 'sess-retell-1', label: '复述：fruits[1:3] 边界', hint: '2 分钟前 · 双图纠偏', blank: false },
  { id: 'sess-branch-2', label: '支线：负索引 -1 的直觉', hint: '5 分钟前 · 概念模型', blank: false },
];

const INITIAL_TREE = {
  'sess-branch-1': { parentId: 'sess-root', anchorText: '切片为什么是左闭右开？', kind: 'branch', color: 'sage' },
  'sess-retell-1': { parentId: 'sess-branch-1', anchorText: '闭卷复述：fruits[1:3] 边界', kind: 'retell', color: 'amber' },
  'sess-branch-2': { parentId: 'sess-root', anchorText: '负索引 -1 永远指向末尾', kind: 'branch', color: 'blue' },
};

function Preview() {
  const params = new URLSearchParams(location.search);
  const showcase = params.get('showcase') === '1';
  const [workspaceId, setWorkspace] = useState('demo');
  const [startedSpaces, setStartedSpaces] = useState(() => new Set());
  const [visible, setVisible] = useState(showcase);
  const [full, setFull] = useState(false);
  const [draft, setDraft] = useState('');
  const [sample, setSample] = useState(showcase);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [sessionTree, setSessionTree] = useState(INITIAL_TREE);
  const [currentSessionId, setCurrentSessionId] = useState(showcase ? 'sess-branch-1' : 'sess-root');
  const [mapOpen, setMapOpen] = useState(false);
  const [retellTarget, setRetellTarget] = useState(null);
  const [modelsRevision, setModelsRevision] = useState(0);
  const [savedIds, setSavedIds] = useState({});
  const [items, setItems] = useState([{ workspaceId: 'demo', title: 'Python 学习', path: '示例学习工作区' }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function reload() {
    setLoading(true); setError('');
    try { setItems((await api.library()).items); } catch (e) { setError(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { void reload(); }, []);

  async function toggleVisualBookmark(data, key) {
    const payload = visualBookmarkPayload(data);
    if (!payload) return;
    if (savedIds[key]) {
      await api.deleteModel({ workspaceId, id: savedIds[key] });
      setSavedIds(prev => { const next = { ...prev }; delete next[key]; return next; });
    } else {
      const res = await api.saveModel({
        workspaceId,
        model: { ...payload, courseId: '我的学习/学科/Python/01-列表与切片', courseTitle: 'Python · 列表与切片', sourcePath: '我的学习/学科/Python/01-列表与切片/01_教学引导.md' },
      });
      setSavedIds(prev => ({ ...prev, [key]: res?.item?.id || 'saved' }));
    }
    setModelsRevision(v => v + 1);
  }

  function openDemoBranch(context, kind = 'branch') {
    const id = `sess-${kind}-${Date.now()}`;
    const anchor = (context.topic || context.selection || '深入概念').trim().slice(0, 60);
    const parentId = currentSessionId || 'sess-root';
    setSessions(prev => [...prev, { id, label: `${kind === 'retell' ? '复述' : '支线'}：${anchor.slice(0, 18)}`, hint: '刚刚创建', blank: false }]);
    setSessionTree(prev => ({ ...prev, [id]: { parentId, anchorText: anchor, kind, color: kind === 'retell' ? 'amber' : 'sage' } }));
    setCurrentSessionId(id);
    setDraft(buildMentorDraft({ ...context, intent: kind }));
    setVisible(true);
    setSample(true);
  }

  const mentor = {
    visible,
    isStarted: () => startedSpaces.has(workspaceId),
    onConnect: async () => setVisible(true),
    onAsk: async context => {
      if (params.get('acceptance') === 'interaction' && globalThis.__stgAskProbe) {
        const probe = globalThis.__stgAskProbe; probe.calls++;
        await new Promise(resolve => { probe.release = resolve; });
        if (probe.fail) throw new Error('测试夹具：暂时无法准备提问，请重试。');
      }
      setDraft(previous => previous ? `${previous}\n\n${buildMentorDraft(context)}` : buildMentorDraft(context));
      if (['initialize', 'assess'].includes(context.intent)) setFull(true);
      else setVisible(true);
    },
    onBranch: async context => { openDemoBranch(context, 'branch'); },
    onOpenRetell: context => {
      setRetellTarget({
        context,
        topic: context?.round || context?.course?.title || 'Python 列表切片（左闭右开）',
        peekExcerpt: (context?.document?.content || '切片 fruits[start:end] 从索引 start 开始，在索引 end 之前停下；右边界本身不包含在结果里。').slice(0, 600),
      });
    },
  };

  if (full) {
    return <section className="fixture-native" style={{ height: '100%', boxSizing: 'border-box', padding: 40, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <p>完整原生会话的隔离预览，不是模型回复。</p>
      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={() => { localStorage.setItem(`stg-learning.pane.v1:${workspaceId}`, 'documents'); setFull(false); }}>学习内容</button>
        <button onClick={() => { setStartedSpaces(prev => new Set([...prev, workspaceId])); localStorage.setItem(`stg-learning.pane.v1:${workspaceId}`, 'documents'); setFull(false); }}>发出第一句并进入工作台</button>
      </div>
      <textarea aria-label="隔离夹具原生草稿" style={{ flex: 1, width: '100%' }} value={draft} onChange={e => setDraft(e.target.value)} />
    </section>;
  }
  if (!workspaceId) {
    return <LearningLibrary api={api} items={items} loading={loading} error={error} onReload={reload} onOpen={setWorkspace} onReady={workspace => { setItems(previous => [...previous.filter(w => w.workspaceId !== workspace.workspaceId), workspace]); setWorkspace(workspace.workspaceId); }} />;
  }

  const rowsById = Object.fromEntries(sessions.map(s => [s.id, s]));
  const currentNode = sessionTree[currentSessionId] || null;
  const ancestors = ancestorsOf(currentSessionId, sessionTree, rowsById);
  const parentAncestor = ancestors.at(-1) || null;
  const setBranchColor = (sid, color) => {
    setSessionTree(prev => {
      const existing = prev[sid] || { kind: 'branch' };
      const next = { ...existing };
      if (color) next.color = color; else delete next.color;
      return { ...prev, [sid]: next };
    });
  };
  const branchBanner = currentNode ? {
    kind: currentNode.kind,
    anchorText: currentNode.anchorText,
    parentLabel: parentAncestor?.row?.label || '',
    backLabel: ancestors.length > 1 ? '回到上一级' : '回到主干',
    dotColor: TREE_COLORS.find(c => c.id === currentNode.color)?.dot || '',
    onBack: parentAncestor ? () => setCurrentSessionId(parentAncestor.id) : null,
    onCycleColor: () => {
      const ids = ['', ...TREE_COLORS.map(c => c.id)];
      const cur = currentNode.color || '';
      setBranchColor(currentSessionId, ids[(ids.indexOf(cur) + 1) % ids.length]);
    },
  } : null;

  const sessionControl = <TeacherSessionSwitcher
    sessions={sessions}
    sessionTree={sessionTree}
    currentId={currentSessionId}
    onSelect={id => { setCurrentSessionId(id); setSample(true); }}
    onNew={() => { const id = `sess-new-${Date.now()}`; setSessions(p => [...p, { id, label: '新对话', hint: '空白会话', blank: true }]); setCurrentSessionId(id); setSample(false); }}
    onOpenMap={() => setMapOpen(true)}
  />;

  const activeVisual = currentSessionId === 'sess-retell-1' ? DEMO_RETELL : currentSessionId === 'sess-branch-2' ? DEMO_DRAW : DEMO_WALKTHROUGH;
  const activeVisualKey = currentSessionId === 'sess-retell-1' ? 'retell' : currentSessionId === 'sess-branch-2' ? 'draw' : 'walkthrough';

  const teacher = <div className="stgt-preview-chat">
    <style>{teachingVisualsCSS}{teacherSessionsCSS}</style>
    {sample ? <div className="stgt-example">
      <div className="stgt-example-label">可视化教学与心智模型示例 · 预设交互展示（非模型实时回复）</div>
      <p className="stgt-example-user">
        {currentSessionId === 'sess-retell-1'
          ? '闭卷复述：我觉得 fruits[1:3] 是从索引 1 开始拿，一直拿到索引 3（包含香蕉、橙子、葡萄）'
          : currentSessionId === 'sess-branch-2'
            ? '支线深挖：负索引 -1 为什么永远指向最后一个元素？'
            : '为什么 fruits[1:3] 只拿到两个水果？'}
      </p>
      <p className="stgt-example-answer">
        {currentSessionId === 'sess-retell-1'
          ? <>起点找得很准，唯一偏差是把右边界 <code>3</code> 当成了<strong>包含在内的终点</strong>。看下面两张对照图，一眼就能看出边界差异：</>
          : currentSessionId === 'sess-branch-2'
            ? <>把负索引看成贴在列表底部的<strong>倒数标尺</strong>（<code>-1</code> 对齐最后一项），无论列表多长都不用先算 <code>len(fruits)-1</code>。</>
            : <>因为切片采用<strong>半开区间（左闭右开）</strong>：从索引 <code>1</code> 左侧进刀，在索引 <code>3</code> 左侧停下。点下方按钮逐拍看过程：</>}
      </p>
      <TeachingVisualCard
        data={activeVisual}
        identity={`preview-${activeVisualKey}:`}
        saved={Boolean(savedIds[activeVisualKey])}
        onBookmark={item => void toggleVisualBookmark(item, activeVisualKey)}
      />
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
        <button type="button" className="stgt-sample-toggle" style={{ padding: '4px 8px', border: '1px solid var(--teacher-line)', borderRadius: 7 }} onClick={() => setCurrentSessionId('sess-branch-1')}>看边讲边画</button>
        <button type="button" className="stgt-sample-toggle" style={{ padding: '4px 8px', border: '1px solid var(--teacher-line)', borderRadius: 7 }} onClick={() => setCurrentSessionId('sess-retell-1')}>看复述双图纠偏</button>
        <button type="button" className="stgt-sample-toggle" style={{ padding: '4px 8px', border: '1px solid var(--teacher-line)', borderRadius: 7 }} onClick={() => setCurrentSessionId('sess-branch-2')}>看概念心智图</button>
      </div>
    </div> : <TeacherWelcome />}
    <button className="stgt-sample-toggle" onClick={() => setSample(value => !value)}>{sample ? '回到提问' : '看看可视化教学示例'}</button>
    <div className="stgt-composer">
      <textarea aria-label="隔离夹具原生草稿" placeholder="直接说说，你卡在哪一步？" value={draft} onChange={e => setDraft(e.target.value)} />
      <div className="stgt-composer-tools"><span>草稿保留在这里</span><button className="stgt-send-preview" disabled aria-label="预览未连接模型，无法发送" title="预览未连接模型">↑</button></div>
    </div>
  </div>;

  return <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
    <div style={{ padding: '7px 18px', fontSize: 11, color: 'var(--dsw-alias-label-secondary)', borderBottom: '1px solid var(--dsw-alias-border-l3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
      <span>身边的老师 · 交互预览（示例课程）</span>
      <div style={{ display: 'flex', gap: 12 }}>
        <button style={{ background: 'transparent', color: 'inherit', border: 0, cursor: 'pointer' }} onClick={() => setMapOpen(true)}>理解地图</button>
        <button style={{ background: 'transparent', color: 'inherit', border: 0, cursor: 'pointer' }} onClick={() => mentor.onOpenRetell({})}>闭卷复述</button>
        <button style={{ background: 'transparent', color: 'inherit', border: 0, cursor: 'pointer' }} onClick={() => { document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; }}>切换明暗</button>
      </div>
    </div>
    <div style={{ flex: 1, minHeight: 0 }}>
      <TeacherFrame
        demo
        open={visible}
        teacher={teacher}
        sessionControl={sessionControl}
        branchBanner={branchBanner}
        onOpenMap={() => setMapOpen(true)}
        onOpenRetell={() => mentor.onOpenRetell({})}
        onClose={() => setVisible(false)}
        onExpand={() => setFull(true)}
      >
        <LearningJourney
          key={workspaceId}
          api={api}
          workspace={items.find(w => w.workspaceId === workspaceId)}
          workspaces={items}
          modelsRevision={modelsRevision}
          onOpenLibrary={() => { setVisible(false); setWorkspace(''); void reload(); }}
          mentor={mentor}
          renderDocumentEditor={props => <RichEditor {...props} />}
        />
      </TeacherFrame>
    </div>
    <InquiryMap
      open={mapOpen}
      sessions={sessions}
      sessionTree={sessionTree}
      currentId={currentSessionId}
      onSelect={id => { setMapOpen(false); setCurrentSessionId(id); setVisible(true); setSample(true); }}
      onColor={setBranchColor}
      onClose={() => setMapOpen(false)}
    />
    <BlindRetellModal
      open={Boolean(retellTarget)}
      defaultTopic={retellTarget?.topic || ''}
      peekExcerpt={retellTarget?.peekExcerpt || ''}
      onSubmit={({ topic, retellText, asBranch }) => {
        if (asBranch) openDemoBranch({ ...(retellTarget?.context || {}), topic, retellText }, 'retell');
        else { setDraft(buildMentorDraft({ ...(retellTarget?.context || {}), intent: 'retell', topic, retellText })); setVisible(true); setSample(true); }
        return true;
      }}
      onClose={() => setRetellTarget(null)}
    />
  </div>;
}

createRoot(document.getElementById('root')).render(<Preview />);
