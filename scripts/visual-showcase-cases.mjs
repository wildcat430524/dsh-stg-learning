/**
 * Multi-subject teaching visual test cases spanning CS, Math, Physics,
 * Economics, Biology, Architecture, and real-world LLM edge cases.
 * Used for both automated visual regression audits and interactive preview.
 */

export const VISUAL_SHOWCASE_CASES = [
  {
    id: 'python-slice-walkthrough',
    subject: 'Python · 空间槽位与同位旁白',
    data: {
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
          <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M1 1.5L9 5L1 8.5z" fill="var(--accent)"/>
          </marker>
          <marker id="dot" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="5" markerHeight="5">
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
          <path d="M156 196 H358" fill="none" stroke="var(--accent)" stroke-width="1.8" marker-start="url(#dot)" marker-end="url(#arrow)"/>
          <rect x="156" y="212" width="208" height="30" rx="15" fill="var(--accent-soft)"/>
          <text x="260" y="227" font-size="12.5" font-weight="600" fill="var(--accent)" text-anchor="middle" dominant-baseline="central">选中 2 项：长度 = 3 − 1 = 2</text>
        </g>
      </svg>`,
    },
  },
  {
    id: 'tcp-handshake-walkthrough',
    subject: '计算机网络 · 时序白板与分位累积旁白',
    data: {
      version: 1,
      type: 'walkthrough',
      title: 'TCP 三次握手：为什么不能只握两次？',
      summary: '双方必须各自完成一次「发得出去 + 收得到」的闭环确认，才能避免旧延迟包误建连接。',
      alt: '三步时序白板图：左侧客户端与服务端生命线，右侧随步累积的旁白讲解',
      takeaway: '所以，如果只有两次握手，服务端发完 SYN+ACK 就分配资源，却永远不知道客户端有没有真的收到。',
      steps: [
        { label: '客户端发 SYN', say: '客户端发出 SYN，向服务端请求建连，并附带初始序号 x。' },
        { label: '服务端回 SYN+ACK', say: '服务端确认收到 x，同时把自己这边的初始序号 y 发回去。' },
        { label: '客户端回 ACK', say: '客户端确认收到 y，双方收发能力都经实测，正式进入已建立状态。' },
      ],
      svg: `<svg viewBox="0 0 560 286" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M1 1.5L9 5L1 8.5z" fill="var(--accent)"/>
          </marker>
          <marker id="arrow-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M1 1.5L9 5L1 8.5z" fill="var(--ok)"/>
          </marker>
        </defs>
        <rect x="24" y="20" width="96" height="34" rx="8" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.3"/>
        <text x="72" y="37" font-size="13.5" font-weight="600" text-anchor="middle" dominant-baseline="central">客户端</text>
        <rect x="208" y="20" width="96" height="34" rx="8" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.3"/>
        <text x="256" y="37" font-size="13.5" font-weight="600" text-anchor="middle" dominant-baseline="central">服务端</text>
        <line x1="72" y1="54" x2="72" y2="262" stroke="var(--rule)" stroke-width="1.6" stroke-dasharray="4 4"/>
        <line x1="256" y1="54" x2="256" y2="262" stroke="var(--rule)" stroke-width="1.6" stroke-dasharray="4 4"/>
        <line x1="326" y1="24" x2="326" y2="262" stroke="var(--rule)" stroke-width="1"/>

        <g data-step="1-1">
          <rect x="64" y="80" width="200" height="44" rx="10" fill="none" stroke="var(--marker)" stroke-width="2" stroke-dasharray="4 3"/>
        </g>
        <g data-step="1">
          <line x1="74" y1="90" x2="248" y2="112" stroke="var(--accent)" stroke-width="2" marker-end="url(#arrow)"/>
          <text x="164" y="92" font-size="12" font-weight="600" fill="var(--accent)" text-anchor="middle" paint-order="stroke" stroke="var(--sheet)" stroke-width="4">SYN (seq=x)</text>
          <g data-say="1">
            <text x="344" y="88" font-size="13" font-weight="600" fill="var(--ink)">1. 试探去程</text>
            <text x="344" y="108" font-size="12" fill="var(--ink-2)"><tspan x="344" dy="0">客户端带序号 x 敲门，</tspan><tspan x="344" dy="17">服务端收到即证明去程通。</tspan></text>
          </g>
        </g>

        <g data-step="2-2">
          <rect x="64" y="142" width="200" height="44" rx="10" fill="none" stroke="var(--marker)" stroke-width="2" stroke-dasharray="4 3"/>
        </g>
        <g data-step="2">
          <line x1="254" y1="152" x2="80" y2="174" stroke="var(--accent)" stroke-width="2" marker-end="url(#arrow)"/>
          <text x="164" y="155" font-size="12" font-weight="600" fill="var(--accent)" text-anchor="middle" paint-order="stroke" stroke="var(--sheet)" stroke-width="4">SYN+ACK (y, x+1)</text>
          <g data-say="2">
            <text x="344" y="152" font-size="13" font-weight="600" fill="var(--ink)">2. 回应并自报序号</text>
            <text x="344" y="172" font-size="12" fill="var(--ink-2)"><tspan x="344" dy="0">确认收到 x，同时把</tspan><tspan x="344" dy="17">自己的序号 y 捎回来。</tspan></text>
          </g>
        </g>

        <g data-step="3-3">
          <rect x="64" y="206" width="200" height="44" rx="10" fill="none" stroke="var(--marker)" stroke-width="2" stroke-dasharray="4 3"/>
        </g>
        <g data-step="3">
          <line x1="74" y1="216" x2="248" y2="238" stroke="var(--ok)" stroke-width="2.2" marker-end="url(#arrow-ok)"/>
          <text x="164" y="218" font-size="12" font-weight="600" fill="var(--ok)" text-anchor="middle" paint-order="stroke" stroke="var(--sheet)" stroke-width="4">ACK (ack=y+1)</text>
          <rect x="206" y="244" width="100" height="24" rx="12" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.2"/>
          <text x="256" y="256" font-size="11.5" font-weight="600" fill="var(--ok)" text-anchor="middle" dominant-baseline="central">ESTABLISHED</text>
          <g data-say="3">
            <text x="344" y="216" font-size="13" font-weight="600" fill="var(--ok)">3. 闭环确认建连</text>
            <text x="344" y="236" font-size="12" fill="var(--ink-2)"><tspan x="344" dy="0">确认回程也畅通，</tspan><tspan x="344" dy="17">服务端才真正进入就绪。</tspan></text>
          </g>
        </g>
      </svg>`,
    },
  },
  {
    id: 'calculus-derivative-walkthrough',
    subject: '高等数学 · 函数曲线、渐变与无内嵌旁白步进',
    data: {
      version: 1,
      type: 'walkthrough',
      title: '导数的几何直觉：割线如何逼近切线',
      summary: '固定点 P，让另一点 Q 沿曲线不断贴近 P，两点连线（割线）的斜率极限就是 P 处的瞬时变化率。',
      alt: '三步几何图：展示平滑抛物线上 Q 点沿曲线逼近 P 点、割线变为切线的过程',
      takeaway: '所以，如果曲线在某处出现尖角（左右逼近斜率不等），这一点的导数就不存在。',
      steps: [
        { label: '固定点 P 与远点 Q₁', say: '先取两个相距 Δx 的点 P 和 Q₁，它们的连线是割线，斜率代表这一段的平均变化率。' },
        { label: '缩小步长 Δx → Q₂', say: '把横距 Δx 缩半到 Q₂，割线立刻顺着曲线弯度贴得更紧。' },
        { label: '极限状态：切线', say: '当 Δx 趋近于 0，割线收敛为只擦过 P 点的切线，斜率记作 f′(x₀)。' },
      ],
      svg: `<svg viewBox="0 0 520 264" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="curve-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--r-contains)" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="var(--r-contains)" stop-opacity="0.01"/>
          </linearGradient>
          <marker id="ax" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M1 1.5L9 5L1 8.5z" fill="var(--ink-3)"/>
          </marker>
        </defs>
        <line x1="48" y1="224" x2="482" y2="224" stroke="var(--ink-3)" stroke-width="1.3" marker-end="url(#ax)"/>
        <line x1="64" y1="238" x2="64" y2="24" stroke="var(--ink-3)" stroke-width="1.3" marker-end="url(#ax)"/>
        <text x="486" y="228" font-size="13" font-style="italic" fill="var(--ink-2)">x</text>
        <text x="50" y="26" font-size="13" font-style="italic" fill="var(--ink-2)">y</text>

        <path d="M 88 212 Q 250 198 430 44 L 430 224 L 88 224 Z" fill="url(#curve-fill)"/>
        <path d="M 88 212 Q 250 198 430 44" fill="none" stroke="var(--r-contains)" stroke-width="2.5"/>
        <text x="438" y="48" font-size="13" font-style="italic" font-weight="600" fill="var(--r-contains)">y = f(x)</text>

        <line x1="176" y1="191" x2="176" y2="224" stroke="var(--rule)" stroke-dasharray="3 3"/>
        <circle cx="176" cy="191" r="5" fill="var(--ink)" stroke="var(--sheet)" stroke-width="1.5"/>
        <text x="160" y="182" font-size="13" font-weight="600">P</text>
        <text x="176" y="242" font-size="12" font-style="italic" text-anchor="middle" fill="var(--ink-2)">x<tspan baseline-shift="sub" font-size="9.5">0</tspan></text>

        <g data-step="1">
          <line x1="126" y1="224" x2="440" y2="20" stroke="var(--ink-3)" stroke-width="1.6" stroke-dasharray="6 4"/>
          <circle cx="388" cy="76" r="5" fill="var(--r-causes)"/>
          <line x1="388" y1="76" x2="388" y2="224" stroke="var(--rule)" stroke-dasharray="3 3"/>
          <text x="398" y="80" font-size="12.5" font-weight="600" fill="var(--r-causes)">Q<tspan baseline-shift="sub" font-size="9.5">1</tspan></text>
          <text x="388" y="242" font-size="11.5" text-anchor="middle" fill="var(--ink-3)">x₀ + Δx</text>
        </g>
        <g data-step="1-1">
          <circle cx="388" cy="76" r="11" fill="none" stroke="var(--marker)" stroke-width="2"/>
        </g>

        <g data-step="2">
          <line x1="118" y1="216" x2="372" y2="108" stroke="var(--r-causes)" stroke-width="1.8" stroke-dasharray="5 3"/>
          <circle cx="294" cy="141" r="5" fill="var(--r-causes)"/>
          <text x="304" y="148" font-size="12.5" font-weight="600" fill="var(--r-causes)">Q<tspan baseline-shift="sub" font-size="9.5">2</tspan></text>
        </g>
        <g data-step="2-2">
          <circle cx="294" cy="141" r="11" fill="none" stroke="var(--marker)" stroke-width="2"/>
        </g>

        <g data-step="3">
          <line x1="94" y1="215" x2="352" y2="140" stroke="var(--accent)" stroke-width="2.6"/>
          <rect x="210" y="64" width="166" height="32" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.3"/>
          <text x="293" y="80" font-size="12.5" font-weight="600" fill="var(--accent)" text-anchor="middle" dominant-baseline="central">切线斜率 = f′(x₀)</text>
        </g>
        <g data-step="3-3">
          <circle cx="176" cy="191" r="12" fill="none" stroke="var(--marker)" stroke-width="2.2"/>
        </g>
      </svg>`,
    },
  },
  {
    id: 'js-closure-draw',
    subject: 'JavaScript · 嵌套作用域与堆引用关系',
    data: {
      version: 1,
      type: 'draw',
      title: '闭包为什么在函数返回后还能记住 count？',
      summary: '外层函数的执行栈帧弹出销毁了，但返回的内层函数手里攥着一条指向堆上词法环境的引用线。',
      alt: '左右两栏模型：左侧调用栈已弹出的外层栈帧，右侧堆内存中存活的词法环境与返回函数',
      takeaway: '所以，如果把返回的 counter 设为 null，引用线断开，堆里的 count 才会被垃圾回收。',
      svg: `<svg viewBox="0 0 520 248" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M1 1.5L9 5L1 8.5z" fill="var(--accent)"/>
          </marker>
        </defs>
        <rect x="20" y="20" width="186" height="208" rx="12" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.2"/>
        <text x="36" y="42" font-size="13" font-weight="600" fill="var(--ink-2)">调用栈（Call Stack）</text>

        <rect x="34" y="60" width="158" height="62" rx="9" fill="none" stroke="var(--ink-3)" stroke-width="1.4" stroke-dasharray="4 3"/>
        <text x="113" y="84" font-size="13" font-weight="600" fill="var(--ink-3)" text-anchor="middle" text-decoration="line-through">makeCounter()</text>
        <text x="113" y="104" font-size="11.5" fill="var(--ink-3)" text-anchor="middle">返回后栈帧已弹出</text>

        <rect x="34" y="140" width="158" height="68" rx="9" fill="var(--sheet)" stroke="var(--r-contains)" stroke-width="1.6"/>
        <text x="113" y="164" font-size="13" font-weight="600" fill="var(--r-contains)" text-anchor="middle">全局作用域</text>
        <text x="113" y="186" font-size="12" fill="var(--ink)" text-anchor="middle">const fn = 指向闭包</text>

        <rect x="242" y="20" width="258" height="208" rx="12" fill="var(--r-isa-soft)" stroke="var(--r-isa)" stroke-width="1.2"/>
        <text x="258" y="42" font-size="13" font-weight="600" fill="var(--r-isa)">堆内存（Heap · 长期存活）</text>

        <rect x="260" y="58" width="222" height="72" rx="10" fill="var(--sheet)" stroke="var(--ok)" stroke-width="1.6"/>
        <text x="274" y="80" font-size="12.5" font-weight="600" fill="var(--ok)">词法环境（Closure 背包）</text>
        <rect x="274" y="92" width="110" height="26" rx="6" fill="var(--ok-soft)"/>
        <text x="329" y="105" font-size="12.5" font-weight="600" fill="var(--ok)" text-anchor="middle" dominant-baseline="central">count = 1</text>
        <text x="434" y="105" font-size="11" fill="var(--ink-2)" text-anchor="middle" dominant-baseline="central">被引用·不回收</text>

        <rect x="260" y="148" width="222" height="60" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7"/>
        <text x="371" y="170" font-size="13" font-weight="600" fill="var(--accent)" text-anchor="middle">内层函数 () =&gt; ++count</text>
        <text x="371" y="191" font-size="11.5" fill="var(--ink-2)" text-anchor="middle">隐藏属性 [[Environment]] 拽着上方背包</text>

        <path d="M 192 178 H 254" fill="none" stroke="var(--accent)" stroke-width="2" marker-end="url(#arrow)"/>
        <path d="M 371 148 V 134" fill="none" stroke="var(--accent)" stroke-width="2" marker-end="url(#arrow)"/>
      </svg>`,
    },
  },
  {
    id: 'physics-incline-draw',
    subject: '高中物理 · 矢量分解、角度弧与斜纹图案',
    data: {
      version: 1,
      type: 'draw',
      title: '光滑斜面上的重力分解：为什么不是随便拆？',
      summary: '沿运动方向（沿斜面）和垂直接触面建立正交轴，就能一眼分清「谁驱动下滑、谁压紧斜面」。',
      alt: '物理受力矢量图：斜面上物块受到竖直向下重力 G、支持力 N，以及 G 沿斜面与垂直斜面的两个分力',
      takeaway: '所以，如果把倾角 θ 增大，sin θ 变大而 cos θ 变小：下滑推力变强，斜面承受的压力反而变小。',
      svg: `<svg viewBox="0 0 520 270" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="var(--rule)" stroke-width="1.6"/>
          </pattern>
          <marker id="arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5L9 5L1 8.5z" fill="var(--r-contrast)"/></marker>
          <marker id="arr-n" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5L9 5L1 8.5z" fill="var(--ok)"/></marker>
          <marker id="arr-x" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5L9 5L1 8.5z" fill="var(--accent)"/></marker>
          <marker id="arr-y" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5L9 5L1 8.5z" fill="var(--r-contains)"/></marker>
        </defs>
        <polygon points="48,230 356,230 356,82" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.5"/>
        <rect x="32" y="230" width="344" height="14" fill="url(#hatch)"/>
        <line x1="32" y1="230" x2="376" y2="230" stroke="var(--ink-3)" stroke-width="1.6"/>
        <path d="M 102 230 A 54 54 0 0 0 96 207" fill="none" stroke="var(--ink-2)" stroke-width="1.4"/>
        <text x="114" y="220" font-size="13" font-style="italic" fill="var(--ink-2)">θ</text>

        <g transform="translate(220,147) rotate(-25.6)">
          <rect x="-28" y="-36" width="56" height="36" rx="6" fill="var(--sheet)" stroke="var(--ink)" stroke-width="1.8"/>
          <text x="0" y="-18" font-size="13.5" font-weight="600" text-anchor="middle" dominant-baseline="central">m</text>
        </g>

        <circle cx="212" cy="131" r="3.5" fill="var(--ink)"/>
        <line x1="212" y1="131" x2="212" y2="226" stroke="var(--r-contrast)" stroke-width="2.4" marker-end="url(#arr-g)"/>
        <text x="196" y="220" font-size="13.5" font-weight="600" fill="var(--r-contrast)">G</text>

        <line x1="212" y1="131" x2="174" y2="52" stroke="var(--ok)" stroke-width="2.2" marker-end="url(#arr-n)"/>
        <text x="158" y="64" font-size="13.5" font-weight="600" fill="var(--ok)">N</text>

        <line x1="212" y1="131" x2="171" y2="151" stroke="var(--accent)" stroke-width="2.2" marker-end="url(#arr-x)"/>
        <text x="118" y="136" font-size="12.5" font-weight="600" fill="var(--accent)">G₁ = mg sinθ</text>

        <line x1="212" y1="131" x2="253" y2="216" stroke="var(--r-contains)" stroke-width="2.1" stroke-dasharray="5 3" marker-end="url(#arr-y)"/>
        <text x="262" y="212" font-size="12.5" font-weight="600" fill="var(--r-contains)">G₂ = mg cosθ</text>
        <line x1="171" y1="151" x2="212" y2="226" stroke="var(--ink-3)" stroke-width="1" stroke-dasharray="3 3"/>
        <line x1="253" y1="216" x2="212" y2="226" stroke="var(--ink-3)" stroke-width="1" stroke-dasharray="3 3"/>

        <rect x="376" y="34" width="128" height="142" rx="10" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.2"/>
        <text x="390" y="58" font-size="12.5" font-weight="600">正交分解结论</text>
        <text x="390" y="84" font-size="11.5" font-weight="600" fill="var(--ok)">垂直方向平衡：</text>
        <text x="390" y="102" font-size="11.5" fill="var(--ink-2)">N = mg cosθ</text>
        <text x="390" y="130" font-size="11.5" font-weight="600" fill="var(--accent)">沿斜面加速：</text>
        <text x="390" y="148" font-size="11.5" fill="var(--ink-2)">a = g sinθ</text>
      </svg>`,
    },
  },
  {
    id: 'economics-supply-demand-draw',
    subject: '经济学 · 二维曲线平移与均衡移动',
    data: {
      version: 1,
      type: 'draw',
      title: '技术进步让供给右移，价格与销量怎么变？',
      summary: '供给曲线整体向右平移（同样价格下愿意生产更多），新交点 E₂ 必然落在右下方：价格下降、成交量上升。',
      alt: '微观经济学供需曲线图：需求曲线 D 不动，供给曲线由 S1 右移至 S2，均衡点由 E1 移向 E2',
      takeaway: '所以，如果看到某商品“越卖越便宜、销量反而暴涨”，往往是供给曲线右移，而不是需求萎缩。',
      svg: `<svg viewBox="0 0 520 256" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="ax" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5L9 5L1 8.5z" fill="var(--ink-3)"/></marker>
          <marker id="shift" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5L9 5L1 8.5z" fill="var(--ok)"/></marker>
        </defs>
        <line x1="62" y1="216" x2="366" y2="216" stroke="var(--ink-3)" stroke-width="1.4" marker-end="url(#ax)"/>
        <line x1="62" y1="216" x2="62" y2="24" stroke="var(--ink-3)" stroke-width="1.4" marker-end="url(#ax)"/>
        <text x="48" y="34" font-size="12.5" font-weight="600" fill="var(--ink-2)" text-anchor="middle">价格 P</text>
        <text x="358" y="236" font-size="12.5" font-weight="600" fill="var(--ink-2)" text-anchor="middle">数量 Q</text>

        <line x1="94" y1="46" x2="328" y2="196" stroke="var(--r-contains)" stroke-width="2.4"/>
        <text x="336" y="196" font-size="13" font-weight="600" fill="var(--r-contains)">需求 D</text>

        <line x1="96" y1="186" x2="262" y2="44" stroke="var(--ink-3)" stroke-width="2" stroke-dasharray="5 4"/>
        <text x="268" y="46" font-size="12.5" font-weight="600" fill="var(--ink-3)">原供给 S₁</text>

        <line x1="160" y1="196" x2="336" y2="48" stroke="var(--ok)" stroke-width="2.6"/>
        <text x="342" y="52" font-size="13" font-weight="600" fill="var(--ok)">新供给 S₂</text>

        <line x1="200" y1="98" x2="264" y2="98" stroke="var(--ok)" stroke-width="1.8" marker-end="url(#shift)"/>
        <text x="232" y="88" font-size="11.5" font-weight="600" fill="var(--ok)" text-anchor="middle">供给右移</text>

        <line x1="62" y1="108" x2="188" y2="108" stroke="var(--rule)" stroke-dasharray="3 3"/>
        <line x1="188" y1="108" x2="188" y2="216" stroke="var(--rule)" stroke-dasharray="3 3"/>
        <circle cx="188" cy="108" r="5" fill="var(--ink-3)"/>
        <text x="174" y="98" font-size="12" font-weight="600" fill="var(--ink-2)">E₁</text>
        <text x="44" y="112" font-size="11.5" fill="var(--ink-3)" text-anchor="middle">P₁</text>
        <text x="188" y="234" font-size="11.5" fill="var(--ink-3)" text-anchor="middle">Q₁</text>

        <line x1="62" y1="138" x2="234" y2="138" stroke="var(--accent)" stroke-dasharray="3 3"/>
        <line x1="234" y1="138" x2="234" y2="216" stroke="var(--accent)" stroke-dasharray="3 3"/>
        <circle cx="234" cy="138" r="5.5" fill="var(--accent)" stroke="var(--sheet)" stroke-width="1.5"/>
        <text x="248" y="142" font-size="12.5" font-weight="600" fill="var(--accent)">E₂</text>
        <text x="44" y="142" font-size="11.5" font-weight="600" fill="var(--accent)" text-anchor="middle">P₂</text>
        <text x="234" y="234" font-size="11.5" font-weight="600" fill="var(--accent)" text-anchor="middle">Q₂</text>

        <rect x="384" y="64" width="120" height="114" rx="10" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.2"/>
        <text x="398" y="88" font-size="12.5" font-weight="600">均衡变化</text>
        <text x="398" y="116" font-size="12.5" font-weight="600" fill="var(--accent)">价格：P₁ → P₂ ↓</text>
        <text x="398" y="144" font-size="12.5" font-weight="600" fill="var(--ok)">销量：Q₁ → Q₂ ↑</text>
      </svg>`,
    },
  },
  {
    id: 'linked-list-retell',
    subject: '数据结构 · 同坐标双图反驳纠偏（Retell）',
    data: {
      version: 1,
      type: 'retell',
      title: '闭卷复述诊断：删除单链表中间节点 B',
      summary: '你知道要把 B 断开，但先断开了 B.next 却忘了把 A.next 提前改接到 C，导致后面整条链表丢失。',
      verdict: 'misconception',
      takeaway: '记住“先搭新桥，再拆旧桥”：只要先让 A.next 指向 C，后面的整条链就绝不会丢。',
      highlights: [
        '讲对处：定位到了待删节点 B 及其前驱 A。',
        '误区：直接清空 B.next，但 A.next 仍指着 B，导致 C 失去唯一入口。',
        '修正：先改写 A.next = B.next，绕过 B 直接连到 C。',
      ],
      yours: {
        title: '你讲的模型（直接断链导致 C 失联）',
        alt: '学习者模型：A 仍指向 B，B 到 C 的指针被直接打叉断开，C 变孤立节点',
        svg: `<svg viewBox="0 0 360 170" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5L9 5L1 8.5z" fill="var(--ink-2)"/></marker>
          </defs>
          <rect x="18" y="54" width="76" height="44" rx="8" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.4"/>
          <text x="56" y="76" font-size="14" font-weight="600" text-anchor="middle" dominant-baseline="central">节点 A</text>

          <rect x="142" y="54" width="76" height="44" rx="8" fill="var(--danger-soft)" stroke="var(--r-contrast)" stroke-width="1.8"/>
          <text x="180" y="76" font-size="14" font-weight="600" fill="var(--r-contrast)" text-anchor="middle" dominant-baseline="central">节点 B</text>

          <rect x="266" y="54" width="76" height="44" rx="8" fill="none" stroke="var(--r-contrast)" stroke-width="1.8" stroke-dasharray="4 3"/>
          <text x="304" y="71" font-size="13.5" font-weight="600" fill="var(--r-contrast)" text-anchor="middle" dominant-baseline="central">节点 C</text>
          <text x="304" y="88" font-size="10.5" fill="var(--r-contrast)" text-anchor="middle" dominant-baseline="central">失联丢失</text>

          <line x1="94" y1="76" x2="136" y2="76" stroke="var(--ink-2)" stroke-width="1.8" marker-end="url(#arrow)"/>
          <line x1="218" y1="76" x2="260" y2="76" stroke="var(--r-contrast)" stroke-width="1.8" stroke-dasharray="3 3"/>
          <text x="239" y="64" font-size="13" font-weight="700" fill="var(--r-contrast)" text-anchor="middle">✕</text>
          <text x="180" y="138" font-size="12" font-weight="600" fill="var(--r-contrast)" text-anchor="middle">只断开 B→C，没把 A 接到 C</text>
        </svg>`,
      },
      corrected: {
        title: '修正后的模型（先让 A 跨过 B 连向 C）',
        alt: '修正模型：A.next 用绿色弧线直接指向 C，B 淡出待回收',
        svg: `<svg viewBox="0 0 360 170" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5L9 5L1 8.5z" fill="var(--ok)"/></marker>
          </defs>
          <rect x="18" y="54" width="76" height="44" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.8"/>
          <text x="56" y="76" font-size="14" font-weight="600" fill="var(--ok)" text-anchor="middle" dominant-baseline="central">节点 A</text>

          <rect x="142" y="54" width="76" height="44" rx="8" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.2" opacity="0.45"/>
          <text x="180" y="76" font-size="14" opacity="0.5" text-anchor="middle" dominant-baseline="central">节点 B</text>

          <rect x="266" y="54" width="76" height="44" rx="8" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.8"/>
          <text x="304" y="76" font-size="14" font-weight="600" fill="var(--ok)" text-anchor="middle" dominant-baseline="central">节点 C</text>

          <path d="M 56 54 C 56 16, 304 16, 304 48" fill="none" stroke="var(--ok)" stroke-width="2.2" marker-end="url(#arrow)"/>
          <text x="180" y="24" font-size="11.5" font-weight="600" fill="var(--ok)" text-anchor="middle" paint-order="stroke" stroke="var(--sheet)" stroke-width="4">A.next = B.next</text>
          <text x="180" y="138" font-size="12" font-weight="600" fill="var(--ok)" text-anchor="middle">先搭桥 A→C，B 自然脱离且链表不断</text>
        </svg>`,
      },
    },
  },
  {
    id: 'osi-layers-tall-draw',
    subject: '系统架构 · 竖长分层封装图（高纵横比测试）',
    data: {
      version: 1,
      type: 'draw',
      title: '数据包下楼打包：网络协议栈四层封装',
      summary: '每往下一层，就把上一层的整包数据塞进信封，在最前面贴上本层邮编（Header），绝不拆改里面的内容。',
      alt: '竖向四层架构图：应用层、传输层、网络层、链路层逐层加装报文头的过程',
      takeaway: '所以，路由器只拆到网络层看 IP 头就转发，根本不需要理解里面装的是网页还是视频。',
      svg: `<svg viewBox="0 0 360 470" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="down" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5L9 5L1 8.5z" fill="var(--ink-3)"/></marker>
        </defs>
        <rect x="24" y="20" width="312" height="82" rx="11" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>
        <text x="40" y="44" font-size="13" font-weight="600" fill="var(--accent)">应用层 · HTTP</text>
        <rect x="40" y="56" width="280" height="32" rx="7" fill="var(--sheet)" stroke="var(--rule)"/>
        <text x="180" y="72" font-size="12.5" font-weight="600" text-anchor="middle" dominant-baseline="central">GET /index.html（业务正文）</text>
        <line x1="180" y1="102" x2="180" y2="128" stroke="var(--ink-3)" stroke-width="1.6" marker-end="url(#down)"/>

        <rect x="24" y="134" width="312" height="82" rx="11" fill="var(--r-contains-soft)" stroke="var(--r-contains)" stroke-width="1.5"/>
        <text x="40" y="158" font-size="13" font-weight="600" fill="var(--r-contains)">传输层 · TCP（贴端口号与序号）</text>
        <rect x="40" y="170" width="76" height="32" rx="7" fill="var(--r-contains)" fill-opacity="0.16" stroke="var(--r-contains)"/>
        <text x="78" y="186" font-size="12" font-weight="600" fill="var(--r-contains)" text-anchor="middle" dominant-baseline="central">TCP 头</text>
        <rect x="122" y="170" width="198" height="32" rx="7" fill="var(--sheet)" stroke="var(--rule)"/>
        <text x="221" y="186" font-size="12" fill="var(--ink-2)" text-anchor="middle" dominant-baseline="central">上层数据（原封不动）</text>
        <line x1="180" y1="216" x2="180" y2="242" stroke="var(--ink-3)" stroke-width="1.6" marker-end="url(#down)"/>

        <rect x="24" y="248" width="312" height="82" rx="11" fill="var(--r-needs-soft)" stroke="var(--r-needs)" stroke-width="1.5"/>
        <text x="40" y="272" font-size="13" font-weight="600" fill="var(--r-needs)">网络层 · IP（贴源/目的 IP 地址）</text>
        <rect x="40" y="284" width="60" height="32" rx="7" fill="var(--r-needs)" fill-opacity="0.18" stroke="var(--r-needs)"/>
        <text x="70" y="300" font-size="12" font-weight="600" fill="var(--r-needs)" text-anchor="middle" dominant-baseline="central">IP 头</text>
        <rect x="106" y="284" width="214" height="32" rx="7" fill="var(--sheet)" stroke="var(--rule)"/>
        <text x="213" y="300" font-size="12" fill="var(--ink-2)" text-anchor="middle" dominant-baseline="central">TCP 头 + 应用正文</text>
        <line x1="180" y1="330" x2="180" y2="356" stroke="var(--ink-3)" stroke-width="1.6" marker-end="url(#down)"/>

        <rect x="24" y="362" width="312" height="86" rx="11" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.5"/>
        <text x="40" y="386" font-size="13" font-weight="600" fill="var(--ok)">链路层 · 以太网帧（贴 MAC 与校验尾）</text>
        <rect x="40" y="398" width="54" height="32" rx="7" fill="var(--ok)" fill-opacity="0.18" stroke="var(--ok)"/>
        <text x="67" y="414" font-size="11.5" font-weight="600" fill="var(--ok)" text-anchor="middle" dominant-baseline="central">帧头</text>
        <rect x="100" y="398" width="160" height="32" rx="7" fill="var(--sheet)" stroke="var(--rule)"/>
        <text x="180" y="414" font-size="11.5" fill="var(--ink-2)" text-anchor="middle" dominant-baseline="central">IP 包完整载荷</text>
        <rect x="266" y="398" width="54" height="32" rx="7" fill="var(--ok)" fill-opacity="0.18" stroke="var(--ok)"/>
        <text x="293" y="414" font-size="11.5" font-weight="600" fill="var(--ok)" text-anchor="middle" dominant-baseline="central">FCS</text>
      </svg>`,
    },
  },
  {
    id: 'transformer-wide-draw',
    subject: 'AI 原理 · 宽幅全景管线图（窄栏可读性测试）',
    data: {
      version: 1,
      type: 'draw',
      title: '大语言模型生成下一个词的五步流水线',
      summary: '文本先变成数字向量，在注意力层互相交换上下文信息，再经前馈网络提炼特征，最后算出词表概率分布。',
      alt: '宽幅五阶段横向管线图：分词、词嵌入、自注意力、前馈网络、输出概率分布',
      takeaway: '所以，模型一次前向传播只产出“下一个 token 的概率”，长回答是把这个流水线循环跑出来的。',
      svg: `<svg viewBox="0 0 820 210" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5L9 5L1 8.5z" fill="var(--ink-3)"/></marker>
        </defs>
        <rect x="20" y="54" width="128" height="92" rx="10" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.4"/>
        <text x="84" y="84" font-size="14" font-weight="600" text-anchor="middle">1. 分词 Token</text>
        <text x="84" y="114" font-size="12" fill="var(--ink-2)" text-anchor="middle">「今天天气」→ ID</text>
        <line x1="148" y1="100" x2="176" y2="100" stroke="var(--ink-3)" stroke-width="1.8" marker-end="url(#arrow)"/>

        <rect x="182" y="54" width="128" height="92" rx="10" fill="var(--r-contains-soft)" stroke="var(--r-contains)" stroke-width="1.5"/>
        <text x="246" y="84" font-size="14" font-weight="600" fill="var(--r-contains)" text-anchor="middle">2. 向量嵌入</text>
        <text x="246" y="114" font-size="12" fill="var(--ink-2)" text-anchor="middle">查表 + 位置编码</text>
        <line x1="310" y1="100" x2="338" y2="100" stroke="var(--ink-3)" stroke-width="1.8" marker-end="url(#arrow)"/>

        <rect x="344" y="34" width="152" height="132" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
        <text x="420" y="64" font-size="14.5" font-weight="600" fill="var(--accent)" text-anchor="middle">3. 自注意力机制</text>
        <text x="420" y="92" font-size="12" fill="var(--ink)" text-anchor="middle">每个词看其他词</text>
        <text x="420" y="114" font-size="12" fill="var(--ink-2)" text-anchor="middle">用 Q·K 算相关权重</text>
        <text x="420" y="138" font-size="12" fill="var(--ink-2)" text-anchor="middle">加权汇总 V 信息</text>
        <line x1="496" y1="100" x2="524" y2="100" stroke="var(--ink-3)" stroke-width="1.8" marker-end="url(#arrow)"/>

        <rect x="530" y="54" width="124" height="92" rx="10" fill="var(--r-isa-soft)" stroke="var(--r-isa)" stroke-width="1.5"/>
        <text x="592" y="84" font-size="14" font-weight="600" fill="var(--r-isa)" text-anchor="middle">4. 前馈 FFN</text>
        <text x="592" y="114" font-size="12" fill="var(--ink-2)" text-anchor="middle">逐位置非线性变换</text>
        <line x1="654" y1="100" x2="682" y2="100" stroke="var(--ink-3)" stroke-width="1.8" marker-end="url(#arrow)"/>

        <rect x="688" y="54" width="112" height="92" rx="10" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.6"/>
        <text x="744" y="84" font-size="14" font-weight="600" fill="var(--ok)" text-anchor="middle">5. Softmax</text>
        <text x="744" y="114" font-size="12" fill="var(--ok)" text-anchor="middle">「真好」72%</text>
      </svg>`,
    },
  },
  {
    id: 'llm-edge-clipped-draw',
    subject: 'LLM 容错边界 · 越界裁切修复与多变量着色',
    data: {
      version: 1,
      type: 'draw',
      title: '越界文本与负坐标容错保护测试',
      summary: '模拟真实模型绘图时常见的画布算小问题：右侧长标签与底边注释超出原 viewBox，渲染层应自动扩边防裁切。',
      alt: '边界容错测试图：故意让左右和底部文字略微超出声明的 viewBox 边缘',
      takeaway: '渲染器自动按实际几何外框微调安全边距，避免最后几个汉字被硬生生切掉。',
      svg: `<svg viewBox="0 0 420 140" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5L9 5L1 8.5z" fill="var(--accent)"/></marker>
        </defs>
        <rect x="-8" y="36" width="124" height="58" rx="9" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.6"/>
        <text x="54" y="65" font-size="14" font-weight="600" text-anchor="middle" dominant-baseline="central">左边缘微超</text>
        <line x1="116" y1="65" x2="296" y2="65" stroke="var(--accent)" stroke-width="2" marker-end="url(#arrow)"/>
        <text x="206" y="50" font-size="12.5" font-weight="600" fill="var(--accent)" text-anchor="middle">style 与 attr 双色测试</text>
        <rect x="304" y="36" width="136" height="58" rx="9" style="fill:var(--ok-soft);stroke:var(--ok);stroke-width:1.8"/>
        <text x="372" y="65" font-size="14" font-weight="600" style="fill:var(--ok)" text-anchor="middle" dominant-baseline="central">右侧长标签不裁切</text>
        <text x="210" y="142" font-size="12.5" fill="var(--r-causes)" text-anchor="middle">底边紧贴甚至超出 140px 的注释文字也完整可见</text>
      </svg>`,
    },
  },
  {
    id: 'algo-latency-bars',
    subject: '计算机组成 · 数值对比条形图（Bars）',
    data: {
      version: 1,
      type: 'bars',
      title: '计算机存储层级访问延迟量级对比',
      summary: '每一级容量的扩大，都伴随着访问延迟的数量级跃升；缓存的意义就是把热点留在最快的顶层。',
      unit: 'ns（示意对数刻度）',
      source: '经典计算机体系结构教学量级参考',
      items: [
        { label: 'L1 缓存命中', value: 1, detail: '约 0.5–1 ns，紧贴 CPU 核心，几乎零等待。' },
        { label: 'L2 缓存命中', value: 7, detail: '约 4–7 ns，容量更大，仍由单核独享。' },
        { label: '主存 DRAM 读取', value: 100, detail: '约 80–100 ns，跨总线取数，相当于 CPU 空转数百周期。' },
        { label: 'NVMe SSD 随机读', value: 1600, detail: '量级在数十微秒，必须靠操作系统页缓存与异步 I/O 掩盖。' },
      ],
    },
  },
  {
    id: 'git-rebase-steps',
    subject: '工程实践 · 结构化步骤拆解（Steps）',
    data: {
      version: 1,
      type: 'steps',
      title: 'Git Rebase 变基的三个核心动作',
      summary: '变基不是“移动原提交”，而是按顺序在新的基底上把你的改动重新播放一遍，生成新哈希提交。',
      items: [
        { label: '找到共同祖先', detail: 'Git 先定位当前分支与目标分支的分叉点，收集分叉之后你写的所有提交补丁。' },
        { label: '切到新基底', detail: '把当前分支指针暂时挪到目标分支最新提交，准备逐个重放改动。' },
        { label: '逐个重放生成新提交', detail: '依次应用每个补丁；内容相同但父提交变了，所以生成的提交哈希全部是新的。' },
      ],
    },
  },
  // ── 声明式 type:"diagram" / type:"compare" / 声明式 retell 多学科测试 ──
  {
    id: 'decl-python-slice-slots',
    subject: '声明式 Slots · Python 切片缝隙编号（边讲边画）',
    data: {
      version: 1,
      type: 'diagram',
      layout: 'slots',
      title: 's[1:4] 为什么拿到的是 b c d（声明式编译）',
      summary: '下标标在元素之间的缝隙上：从 1 号缝隙落刀、到 4 号缝隙收刀，两刀之间刚好夹住 3 个字符。',
      alt: '声明式槽位图：a b c d e 五格与 0 到 5 的缝隙编号，1 与 4 处落刀高亮 b c d',
      takeaway: '所以只要看缝隙编号，右端点永远不会多算，区间长度直接等于 4 - 1 = 3。',
      indexMode: 'gap',
      items: [
        { value: 'a' },
        { value: 'b', tone: 'accent' },
        { value: 'c', tone: 'accent' },
        { value: 'd', tone: 'accent' },
        { value: 'e' },
      ],
      altAxis: ['-5', '-4', '-3', '-2', '-1'],
      cuts: [
        { at: 1, label: 'start=1', tone: 'accent', step: 2 },
        { at: 4, label: 'stop=4', tone: 'accent', step: 2 },
      ],
      ranges: [
        { from: 1, to: 4, label: '长度 4 - 1 = 3', tone: 'ok', step: 3 },
      ],
      steps: [
        { label: '先标缝隙', text: '把 0 到 5 标在格子之间的缝隙上，而不是标在字符正下方。' },
        { label: '两处落刀', text: '在 1 号缝和 4 号缝各切一刀，左闭右开直接自然成立。' },
        { label: '读取夹段', text: '两刀之间正好夹住 b、c、d 共 4 - 1 = 3 个元素。' },
      ],
    },
  },
  {
    id: 'decl-java-stream-flow',
    subject: '声明式 Flow · Java Stream 惰性求值管道（边讲边画）',
    data: {
      version: 1,
      type: 'diagram',
      layout: 'flow',
      title: 'Java Stream 为什么不写 collect() 就什么也不干？',
      summary: 'filter 和 map 只是在管道上登记“工序蓝图”，直到终端操作 collect() 扣动扳机，数据才逐个流过整条管道。',
      takeaway: '所以中间操作只负责装配，真正触发遍历的是终端操作，而且同一个流触发一次后就关闭了。',
      nodes: [
        { id: 'src', label: '数据源 List', sub: '[1, 2, 3, 4]', tone: 'neutral', step: 1 },
        { id: 'fil', label: 'filter(偶数)', sub: '登记筛选工序', tone: 'info', step: 2 },
        { id: 'map', label: 'map(×10)', sub: '登记变换工序', tone: 'info', step: 2 },
        { id: 'col', label: 'collect()', sub: '扣动执行扳机', tone: 'accent', emphasis: true, step: 3 },
        { id: 'out', label: '结果 [20, 40]', sub: '按需拉取完成', tone: 'ok', step: 3 },
      ],
      edges: [
        { from: 'src', to: 'fil', label: '建流', step: 2 },
        { from: 'fil', to: 'map', label: '拼接', step: 2 },
        { from: 'map', to: 'col', label: '触发', tone: 'accent', step: 3 },
        { from: 'col', to: 'out', label: '产出', tone: 'ok', step: 3 },
      ],
      steps: [
        { label: '准备数据源', text: '原始集合静静躺在内存里，还没有开始任何循环。' },
        { label: '装配中间工序', text: 'filter 和 map 只是挂上蓝图，此时打印日志一行也不会输出。' },
        { label: '终端操作触发', text: '调用 collect() 后元素逐个通过管道并收集为新列表。' },
      ],
    },
  },
  {
    id: 'decl-feedback-dag-flow',
    subject: '声明式 Flow · 分支汇合与负反馈环（控制论 / 生物稳态）',
    data: {
      version: 1,
      type: 'diagram',
      layout: 'flow',
      title: '血糖稳态：双通道调节与负反馈闭环',
      summary: '血糖升高刺激胰岛分泌胰岛素，同时推动细胞摄取与肝糖原合成两条通道，把血糖拉回正常区间后自动减弱分泌信号。',
      takeaway: '负反馈的核心是“结果反过来抑制起因”，所以系统能稳定在目标值附近而不会一路飙升。',
      nodes: [
        { id: 'high', label: '饭后血糖升高', sub: '偏离稳态', tone: 'warn' },
        { id: 'beta', label: '胰岛 B 细胞', sub: '释放胰岛素', tone: 'accent', emphasis: true },
        { id: 'cell', label: '组织细胞摄取', sub: '加速氧化供能', tone: 'info' },
        { id: 'liver', label: '肝脏合成糖原', sub: '把多余糖存起来', tone: 'teal' },
        { id: 'norm', label: '血糖回落稳态', sub: '回到 3.9–6.1', tone: 'ok' },
      ],
      edges: [
        { from: 'high', to: 'beta', label: '刺激' },
        { from: 'beta', to: 'cell', label: '通道 1' },
        { from: 'beta', to: 'liver', label: '通道 2' },
        { from: 'cell', to: 'norm' },
        { from: 'liver', to: 'norm' },
        { from: 'norm', to: 'beta', label: '负反馈：减弱分泌', dashed: true, tone: 'ok' },
      ],
    },
  },
  {
    id: 'decl-tcp-sequence',
    subject: '声明式 Sequence · HTTPS TLS 1.3 握手时序（边讲边画）',
    data: {
      version: 1,
      type: 'diagram',
      layout: 'sequence',
      title: 'TLS 1.3 为什么只要 1-RTT 就能开始加密通信？',
      summary: '客户端在第一条消息就预先附带密钥交换参数，服务器回传证书与公钥份额的同时，双方立刻算出对称会话密钥。',
      takeaway: '比起 TLS 1.2 省掉了一整个来回（1-RTT），首屏延迟立减几十毫秒。',
      actors: [
        { id: 'cli', label: '浏览器', sub: 'Client', tone: 'info' },
        { id: 'srv', label: '服务器', sub: 'Server', tone: 'teal' },
      ],
      messages: [
        { from: 'cli', to: 'srv', label: 'ClientHello + KeyShare', tone: 'accent', badge: '1', note: '亮出密码套件并预送公钥份额', step: 1 },
        { from: 'srv', to: 'cli', label: 'ServerHello + 证书 + Finished', tone: 'info', badge: '2', note: '验明身份并算出同一把对称密钥', step: 2 },
        { from: 'cli', to: 'srv', label: 'Finished + 加密 HTTP 请求', tone: 'ok', badge: '3', note: '1 个来回后立刻发加密业务数据', step: 3 },
      ],
      steps: [
        { label: '预送密钥份额', text: '浏览器不再干等，直接把算法列表和公钥份额一起发出去。' },
        { label: '证书与算钥合二为一', text: '服务器一次回完公钥份额、数字证书和握手确认，双方算出共享密钥。' },
        { label: '立刻加密通信', text: '浏览器确认无误，马上在同一趟发出加密后的 HTTP 请求。' },
      ],
    },
  },
  {
    id: 'decl-osi-stack-layers',
    subject: '声明式 Layers(Stack) · 网络协议栈四层封装',
    data: {
      version: 1,
      type: 'diagram',
      layout: 'layers',
      variant: 'stack',
      title: '数据包下楼打包：网络协议栈四层封装（声明式）',
      summary: '每往下一层，就把上一层的整包数据塞进信封，在最前面贴上本层邮编（Header），绝不拆改里面的内容。',
      takeaway: '所以，路由器只拆到网络层看 IP 头就转发，根本不需要理解里面装的是网页还是视频。',
      layers: [
        { label: '应用层 · HTTP', tone: 'accent', parts: [{ label: 'GET /index.html（业务正文）', weight: 3 }] },
        { label: '传输层 · TCP（贴端口号与序号）', tone: 'info', parts: [{ label: 'TCP 头', weight: 1, accent: true }, { label: '上层数据（原封不动）', weight: 3 }] },
        { label: '网络层 · IP（贴源/目的 IP 地址）', tone: 'teal', parts: [{ label: 'IP 头', weight: 1, accent: true }, { label: 'TCP 头 + 应用正文', weight: 3 }] },
        { label: '链路层 · 以太网帧（贴 MAC 与校验尾）', tone: 'ok', parts: [{ label: '帧头', weight: 1, accent: true }, { label: 'IP 包完整载荷', weight: 2.5 }, { label: 'FCS', weight: 0.8, accent: true }] },
      ],
    },
  },
  {
    id: 'decl-scope-nested-layers',
    subject: '声明式 Layers(Nested) · 词法作用域嵌套查找',
    data: {
      version: 1,
      type: 'diagram',
      layout: 'layers',
      variant: 'nested',
      title: '变量查找链：为什么里层能看外层，外层却摸不到里层？',
      summary: '词法作用域像套娃一样在写代码时就定死了：读取变量时由内向外逐层找，找不到才往外走一步，反方向绝不穿透。',
      takeaway: '所以同名变量会“就近遮蔽”外层值，而函数里声明的局部变量不会污染全局环境。',
      layers: [
        { label: '全局作用域 Global', sub: 'APP_NAME = "STG" · 任何地方都能读到', tone: 'neutral' },
        { label: '外层函数 outer()', sub: 'let rate = 0.8 · 仅供 outer 及内部函数访问', tone: 'info' },
        { label: '内层函数 inner()', sub: '先查自己 → 再查 outer.rate → 最后查 Global', tone: 'accent' },
      ],
    },
  },
  {
    id: 'decl-closure-concept-groups',
    subject: '声明式 Concept(Groups) · 闭包：栈帧销毁与堆对象存活',
    data: {
      version: 1,
      type: 'diagram',
      layout: 'concept',
      title: '为什么外层函数返回了，闭包里的 count 还没消失？',
      summary: '函数调用栈帧出栈时，只有没人引用的局部变量会被回收；被返回函数抓在手里的环境对象留在堆内存里继续存活。',
      takeaway: '闭包不是把值“抄一份”，而是把变量所在环境对象留在堆上并保持一条活引用。',
      groups: [
        {
          id: 'stack',
          label: '调用栈 Call Stack',
          tone: 'neutral',
          items: [
            { id: 'mk', label: 'makeCounter() 栈帧', sub: '已返回并弹出', dashed: true, tone: 'muted' },
            { id: 'fn', label: '变量 inc', sub: '持有返回的函数引用', tone: 'accent' },
          ],
        },
        {
          id: 'heap',
          label: '堆内存 Heap',
          tone: 'teal',
          items: [
            { id: 'env', label: '词法环境对象', sub: 'count = 0 → 1 → 2', tone: 'ok' },
            { id: 'code', label: '内部函数体', sub: 'return ++count', tone: 'info' },
          ],
        },
      ],
      edges: [
        { from: 'fn', to: 'code', label: '指向函数', tone: 'accent' },
        { from: 'code', to: 'env', label: '[[Scope]] 锁住', tone: 'ok' },
      ],
    },
  },
  {
    id: 'decl-http-cache-concept-hub',
    subject: '声明式 Concept(Hub) · CPU 性能的四大瓶颈关系网',
    data: {
      version: 1,
      type: 'diagram',
      layout: 'concept',
      title: '为什么单纯拉高 CPU 主频，程序不一定变快？',
      summary: '实际吞吐量由流水线、缓存命中、内存带宽与分支预测共同决定，任何一环卡住都会让算术核心空等。',
      takeaway: '优化性能先量瓶颈落在哪一环：内存密集型代码换再快的主频，往往不如把数据结构改紧凑。',
      nodes: [
        { id: 'cpu', label: '实际执行吞吐', sub: 'IPC × 主频', tone: 'accent', emphasis: true },
        { id: 'cache', label: '缓存局部性', sub: 'L1/L2 命中率', tone: 'ok' },
        { id: 'branch', label: '分支预测', sub: '猜错清空流水线', tone: 'warn' },
        { id: 'mem', label: '内存带宽', sub: '主存搬运上限', tone: 'info' },
        { id: 'sync', label: '锁与同步开销', sub: '多核等待伪共享', tone: 'danger' },
      ],
      edges: [
        { from: 'cache', to: 'cpu', label: '少等主存', tone: 'ok' },
        { from: 'branch', to: 'cpu', label: '保持满载', tone: 'warn' },
        { from: 'mem', to: 'cpu', label: '限制供数', tone: 'info' },
        { from: 'sync', to: 'cpu', label: '拖慢并行', tone: 'danger' },
      ],
    },
  },
  {
    id: 'decl-linked-list-retell',
    subject: '声明式 Retell · 链表删除节点反驳纠偏（零手写 SVG）',
    data: {
      version: 1,
      type: 'retell',
      title: '闭卷复述诊断：删除单链表中间节点 B（声明式）',
      summary: '先清空 B.next 会让 C 失去唯一入口；必须先让 A.next 跨过 B 接到 C，再释放 B。',
      verdict: 'misconception',
      takeaway: '先搭新桥再拆旧桥：只要先改 A.next = B.next，后面的整条链就永远不会丢。',
      highlights: [
        '讲对处：先找到了 B 以及它的前驱节点 A。',
        '误区：直接砍断 B → C，导致节点 C 变成孤岛。',
        '修正：先用新弧线让 A 直接指向 C，再让 B 退出链表。',
      ],
      yours: {
        title: '你讲的模型（直接断链导致 C 失联）',
        layout: 'slots',
        items: [
          { value: 'A', sub: '前驱' },
          { value: 'B', sub: '待删', tone: 'danger' },
          { value: 'C', sub: '失联', tone: 'danger', dashed: true },
        ],
        links: [
          { from: 0, to: 1, label: 'next' },
          { from: 1, to: 2, label: '✕ 断开', dashed: true, tone: 'danger' },
        ],
      },
      corrected: {
        title: '修正后的模型（先让 A 跨过 B 连向 C）',
        layout: 'slots',
        items: [
          { value: 'A', sub: '前驱', tone: 'ok' },
          { value: 'B', sub: '已绕过', tone: 'muted', dashed: true },
          { value: 'C', sub: '保持连通', tone: 'ok' },
        ],
        links: [
          { from: 0, to: 2, label: 'A.next = B.next', curve: 'arc', tone: 'ok' },
        ],
      },
    },
  },
  {
    id: 'decl-value-ref-compare',
    subject: '声明式 Compare · 值传递 vs 引用传递对比矩阵',
    data: {
      version: 1,
      type: 'compare',
      title: '同样是在函数里改参数，为什么有的会影响外面，有的不会？',
      summary: '关键看传进函数的是“独立复印件”还是“指向同一份数据的门牌号”。',
      takeaway: '改复印件只影响函数内部；顺着门牌号改原对象，外面所有拿同一门牌号的地方都会立刻看到变化。',
      columns: [
        { label: '比较维度', tone: 'neutral' },
        { label: '值传递（复印件）', tone: 'info' },
        { label: '引用共享（门牌号）', tone: 'accent' },
      ],
      rows: [
        ['传进函数的是什么', '原始值的完整拷贝', '指向堆对象的地址副本'],
        ['修改内部属性 / 元素', '不影响外部原变量', '直接改动同一份原对象'],
        ['对形参重新赋值 x = 新值', '只改函数里的局部变量', '只换手里的门牌号，不改原对象'],
        ['典型例子', '数字、布尔、不可变字符串', '列表、字典、对象、数组'],
      ],
    },
  },
];
