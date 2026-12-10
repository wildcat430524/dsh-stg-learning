/**
 * Realistic near-miss `stg-visual` replies in the style a fast, low-reasoning
 * tutor model (e.g. DeepSeek v4.1 Flash) tends to produce. Each case is a whole
 * assistant reply, because the marker's surroundings (fences, list indentation,
 * single-line comments) matter as much as the JSON inside it.
 *
 * `expect` is the number of visuals that must render; `types` (optional) are
 * the normalized visual types in order.
 */

const fence = (lang, body) => `\`\`\`${lang}\n${body}\n\`\`\``;
const marker = json => `<!--stg-visual\n${json}\n-->`;

export const FLASH_VISUAL_CORPUS = [
  {
    id: 'canonical-flow',
    note: '规范写法（基线）',
    text: `先给结论：for 循环每次都向迭代器要下一个值。\n\n${marker('{"version":1,"type":"diagram","layout":"flow","title":"for 循环背后发生了什么","summary":"for 先 iter() 拿迭代器，再反复 next()，直到 StopIteration。","nodes":[{"id":"a","label":"iter(obj)","tone":"accent"},{"id":"b","label":"next(it)"},{"id":"c","label":"StopIteration","tone":"warn"}],"edges":[{"from":"a","to":"b","label":"拿到迭代器"},{"from":"b","to":"c","label":"取完"}],"takeaway":"所以如果对象没有 __iter__，for 会直接报 TypeError。"}')}\n\n你可以自己试一下。`,
    expect: 1,
    types: ['draw'],
  },
  {
    id: 'fenced-html-copy',
    note: '照抄协议示例，外面套了 ```html 围栏',
    text: `看下面这张图：\n\n${fence('html', marker('{"version":1,"type":"diagram","layout":"flow","title":"HTTP 请求的一生","summary":"浏览器先查 DNS，再建 TCP 连接，最后收发 HTTP 报文。","nodes":[{"id":"dns","label":"DNS 解析"},{"id":"tcp","label":"TCP 握手"},{"id":"http","label":"HTTP 请求"},{"id":"render","label":"渲染页面","tone":"ok"}],"edges":[{"from":"dns","to":"tcp"},{"from":"tcp","to":"http"},{"from":"http","to":"render"}]}'))}\n\n记住这四步就行。`,
    expect: 1,
  },
  {
    id: 'fenced-json-no-comment',
    note: '忘了 HTML 注释，直接 ```json 围栏',
    text: `图示如下：\n\n${fence('json', '{\n  "version": 1,\n  "type": "diagram",\n  "layout": "flow",\n  "title": "光合作用两阶段",\n  "summary": "光反应产出 ATP 和 NADPH，暗反应用它们固定 CO2。",\n  "nodes": [\n    {"id": "light", "label": "光反应", "tone": "warn"},\n    {"id": "atp", "label": "ATP + NADPH"},\n    {"id": "calvin", "label": "卡尔文循环", "tone": "ok"}\n  ],\n  "edges": [\n    {"from": "light", "to": "atp"},\n    {"from": "atp", "to": "calvin"}\n  ]\n}')}`,
    expect: 1,
  },
  {
    id: 'fenced-stg-visual-lang',
    note: '用 ```stg-visual 当语言标记',
    text: `${fence('stg-visual', '{"version":1,"type":"compare","title":"列表 vs 元组","summary":"一个可变，一个不可变。","columns":["列表 list","元组 tuple"],"rows":[{"aspect":"能否修改","values":["可以","不可以"]},{"aspect":"能当字典键","values":["不能","能"]}]}')}`,
    expect: 1,
    types: ['compare'],
  },
  {
    id: 'single-line-marker',
    note: '整个注释写在一行',
    text: `结论：递归必须有出口。\n\n<!--stg-visual {"version":1,"type":"diagram","layout":"flow","title":"递归调用栈","summary":"每次调用压一层栈帧，到出口后逐层返回。","direction":"vertical","nodes":[{"id":"f3","label":"fact(3)"},{"id":"f2","label":"fact(2)"},{"id":"f1","label":"fact(1)","tone":"ok","sub":"出口：返回 1"}],"edges":[{"from":"f3","to":"f2","label":"调用"},{"from":"f2","to":"f1","label":"调用"}]} -->\n\n下一步我们看返回过程。`,
    expect: 1,
  },
  {
    id: 'json-on-opening-line',
    note: 'JSON 起始花括号和 <!--stg-visual 同行，--> 与收尾花括号同行',
    text: `<!--stg-visual {\n  "version": 1, "type": "diagram", "layout": "sequence",\n  "title": "TCP 三次握手", "summary": "双方各确认一次对方能收能发。",\n  "actors": [{"id": "c", "label": "客户端"}, {"id": "s", "label": "服务器"}],\n  "messages": [{"from": "c", "to": "s", "label": "SYN"}, {"from": "s", "to": "c", "label": "SYN+ACK"}, {"from": "c", "to": "s", "label": "ACK"}]\n} -->`,
    expect: 1,
  },
  {
    id: 'space-after-open',
    note: '写成 <!-- stg-visual（多一个空格）',
    text: `<!-- stg-visual\n{"version":1,"type":"diagram","layout":"layers","title":"OSI 简化四层","summary":"数据向下一层层加头部。","variant":"stack","layers":[{"label":"应用层","sub":"HTTP"},{"label":"传输层","sub":"TCP"},{"label":"网络层","sub":"IP"},{"label":"链路层","sub":"以太网"}]}\n-->`,
    expect: 1,
  },
  {
    id: 'indented-in-list',
    note: '在列表项里缩进',
    text: `1. 先看结构：\n   <!--stg-visual\n   {"version":1,"type":"diagram","layout":"slots","title":"列表索引","summary":"索引从 0 开始。","items":["a","b","c"],"indexMode":"cell"}\n   -->\n2. 再动手试。`,
    expect: 1,
  },
  {
    id: 'trailing-commas-pretty',
    note: '多行美化 JSON，带尾逗号',
    text: marker(`{
  "version": 1,
  "type": "diagram",
  "layout": "flow",
  "title": "Git 三个区域",
  "summary": "add 进暂存区，commit 进仓库。",
  "nodes": [
    {"id": "wd", "label": "工作区"},
    {"id": "stage", "label": "暂存区", "tone": "accent"},
    {"id": "repo", "label": "本地仓库", "tone": "ok"},
  ],
  "edges": [
    {"from": "wd", "to": "stage", "label": "git add"},
    {"from": "stage", "to": "repo", "label": "git commit"},
  ],
}`),
    expect: 1,
  },
  {
    id: 'line-comments-in-json',
    note: 'JSON 里写了 // 注释',
    text: marker(`{
  "version": 1, // 固定
  "type": "diagram",
  "layout": "flow",
  "title": "事件循环",
  "summary": "同步代码先跑，微任务插队，宏任务排队。",
  "nodes": [
    {"id": "sync", "label": "同步代码"}, // 第一步
    {"id": "micro", "label": "微任务队列", "tone": "accent"},
    {"id": "macro", "label": "宏任务队列"}
  ],
  "edges": [{"from": "sync", "to": "micro"}, {"from": "micro", "to": "macro"}]
}`),
    expect: 1,
  },
  {
    id: 'unescaped-inner-quotes',
    note: '字符串里有未转义的英文引号',
    text: marker('{"version":1,"type":"diagram","layout":"flow","title":"字符串不可变","summary":"s.upper() 返回"新字符串"，原来的 s 不变。","nodes":[{"id":"s","label":"s = "abc""},{"id":"t","label":"t = s.upper()","tone":"accent"}],"edges":[{"from":"s","to":"t","label":"生成新对象"}]}'),
    expect: 1,
  },
  {
    id: 'raw-newline-in-string',
    note: '字符串里直接换行',
    text: marker('{"version":1,"type":"diagram","layout":"flow","title":"二分查找","summary":"每次比较中间值，\n把范围砍掉一半。","nodes":[{"id":"m","label":"取中点"},{"id":"c","label":"比较"},{"id":"h","label":"缩小一半","tone":"ok"}],"edges":[{"from":"m","to":"c"},{"from":"c","to":"h"}]}'),
    expect: 1,
  },
  {
    id: 'layout-as-type',
    note: 'type 写成布局名，缺 version',
    text: marker('{"type":"flow","title":"注册登录流程","summary":"先校验再发令牌。","nodes":[{"id":"in","label":"提交账号密码"},{"id":"chk","label":"校验"},{"id":"tok","label":"签发 Token","tone":"ok"}],"edges":[{"from":"in","to":"chk"},{"from":"chk","to":"tok"}]}'),
    expect: 1,
  },
  {
    id: 'no-layout-infer-from-fields',
    note: 'type=diagram 但漏写 layout，由字段推断',
    text: marker('{"version":1,"type":"diagram","title":"浏览器与服务器","summary":"一次完整请求响应。","actors":[{"id":"b","label":"浏览器"},{"id":"s","label":"服务器"}],"messages":[{"from":"b","to":"s","label":"GET /index"},{"from":"s","to":"b","label":"200 OK"}]}'),
    expect: 1,
  },
  {
    id: 'missing-summary',
    note: '缺 summary 必填字段',
    text: marker('{"version":1,"type":"diagram","layout":"flow","title":"编译型语言执行过程","nodes":[{"id":"src","label":"源代码"},{"id":"bin","label":"机器码"},{"id":"run","label":"运行"}],"edges":[{"from":"src","to":"bin","label":"编译"},{"from":"bin","to":"run"}],"takeaway":"所以改了代码要重新编译。"}'),
    expect: 1,
  },
  {
    id: 'string-nodes-source-target',
    note: '节点写成字符串数组，边用 source/target 且引用标签',
    text: marker('{"version":1,"type":"diagram","layout":"flow","title":"MVC 分工","summary":"控制器接请求，模型管数据，视图负责展示。","nodes":["用户请求","Controller","Model","View"],"edges":[{"source":"用户请求","target":"Controller"},{"source":"Controller","target":"Model","text":"读写数据"},{"source":"Model","target":"View","text":"交给视图"}]}'),
    expect: 1,
  },
  {
    id: 'edges-reference-labels',
    note: '节点有 id，但边用中文标签引用；边写成数组对',
    text: marker('{"version":1,"type":"diagram","layout":"flow","title":"细胞呼吸三阶段","summary":"葡萄糖逐步分解，大部分 ATP 来自电子传递链。","nodes":[{"id":"n1","label":"糖酵解"},{"id":"n2","label":"柠檬酸循环"},{"id":"n3","label":"电子传递链","tone":"ok"}],"edges":[["糖酵解","柠檬酸循环"],["柠檬酸循环","电子传递链"]]}'),
    expect: 1,
  },
  {
    id: 'long-sentence-labels',
    note: '把整句话塞进 label',
    text: marker('{"version":1,"type":"diagram","layout":"flow","title":"HashMap put 的过程","summary":"先算哈希定位桶，再处理冲突。","nodes":[{"id":"a","label":"调用 key.hashCode() 计算出原始哈希值并做高位扰动"},{"id":"b","label":"用 (n - 1) & hash 找到对应的数组下标（桶）"},{"id":"c","label":"如果桶为空就直接放入新节点，否则遍历链表或红黑树比较 key"},{"id":"d","label":"元素个数超过阈值 0.75 * 容量时触发扩容 resize","tone":"warn"}],"edges":[{"from":"a","to":"b"},{"from":"b","to":"c"},{"from":"c","to":"d"}]}'),
    expect: 1,
  },
  {
    id: 'hub-seven-spokes',
    note: '中心网 + 7 个外围节点 + 每条边都有标签',
    text: marker('{"version":1,"type":"diagram","layout":"concept","title":"面向对象四大特性与相关概念","summary":"以类为中心，串起封装、继承、多态等。","nodes":[{"id":"cls","label":"类 Class","emphasis":true},{"id":"enc","label":"封装"},{"id":"inh","label":"继承"},{"id":"poly","label":"多态"},{"id":"abs","label":"抽象"},{"id":"obj","label":"对象实例"},{"id":"itf","label":"接口"},{"id":"ovr","label":"方法重写"}],"edges":[{"from":"cls","to":"enc","label":"隐藏细节"},{"from":"cls","to":"inh","label":"复用代码"},{"from":"cls","to":"poly","label":"同名不同行为"},{"from":"cls","to":"abs","label":"提取共性"},{"from":"cls","to":"obj","label":"实例化"},{"from":"cls","to":"itf","label":"实现"},{"from":"inh","to":"ovr","label":"子类改写"}]}'),
    expect: 1,
  },
  {
    id: 'single-step',
    note: 'steps 只有 1 项',
    text: marker('{"version":1,"type":"diagram","layout":"flow","title":"变量赋值","summary":"变量名只是贴在对象上的标签。","nodes":[{"id":"n","label":"名字 a"},{"id":"o","label":"对象 42","tone":"accent"}],"edges":[{"from":"n","to":"o","label":"引用"}],"steps":["a = 42 让名字 a 指向对象 42"]}'),
    expect: 1,
  },
  {
    id: 'steps-odd-objects',
    note: 'steps 用 {step, content} 这种自造字段',
    text: marker('{"version":1,"type":"diagram","layout":"flow","title":"冒泡排序一趟","summary":"相邻两两比较，大的往后冒。","nodes":[{"id":"a","label":"比较 0 和 1"},{"id":"b","label":"交换"},{"id":"c","label":"最大值到末尾","tone":"ok"}],"edges":[{"from":"a","to":"b"},{"from":"b","to":"c"}],"steps":[{"step":1,"content":"先比较前两个数"},{"step":2,"content":"前面的大就交换"},{"step":3,"content":"一趟结束最大值沉底"}]}'),
    expect: 1,
    types: ['walkthrough'],
  },
  {
    id: 'too-many-steps',
    note: 'steps 超过 12 项',
    text: marker(JSON.stringify({ version: 1, type: 'diagram', layout: 'slots', title: '插入排序', summary: '把每个新元素插进左侧已排好的部分。', items: ['5', '2', '4', '6', '1', '3'], indexMode: 'cell', steps: Array.from({ length: 14 }, (_, i) => `第 ${i + 1} 次比较`) })),
    expect: 1,
  },
  {
    id: 'compare-rows-keyed-by-column',
    note: 'compare 的 rows 写成以列名为键的对象',
    text: marker('{"version":1,"type":"compare","title":"进程 vs 线程","summary":"进程是资源分配单位，线程是调度单位。","columns":["维度","进程","线程"],"rows":[{"维度":"资源","进程":"独立地址空间","线程":"共享进程资源"},{"维度":"切换开销","进程":"大","线程":"小"},{"维度":"通信","进程":"IPC","线程":"共享内存直接读写"}]}'),
    expect: 1,
    types: ['compare'],
  },
  {
    id: 'compare-five-columns',
    note: 'compare 给了 5 列对象行',
    text: marker('{"version":1,"type":"compare","title":"常见排序算法","summary":"时间复杂度与稳定性对比。","columns":["冒泡","选择","插入","归并","快排"],"rows":[{"aspect":"平均复杂度","values":["O(n²)","O(n²)","O(n²)","O(n log n)","O(n log n)"]},{"aspect":"稳定","values":["是","否","是","是","否"]}]}'),
    expect: 1,
    types: ['compare'],
  },
  {
    id: 'compare-table-alias',
    note: 'type 写成 table，单行数据',
    text: marker('{"version":1,"type":"table","title":"== 与 is","summary":"一个比值，一个比身份。","columns":["","==","is"],"rows":[["比较什么","值是否相等","是否同一个对象"],["可重载","可以（__eq__）","不可以"]]}'),
    expect: 1,
    types: ['compare'],
  },
  {
    id: 'draw-no-viewbox-hardcoded-colors',
    note: '手写 SVG：没有 viewBox、写死颜色、带 <style>',
    text: marker(JSON.stringify({ version: 1, type: 'draw', title: '向量相加', summary: '首尾相接，合向量从起点指向终点。', svg: '<svg width="420" height="220" xmlns="http://www.w3.org/2000/svg"><style>.t{font-size:14px}</style><rect width="420" height="220" fill="#ffffff"/><line x1="40" y1="180" x2="200" y2="120" stroke="#1f6feb" stroke-width="3"/><line x1="200" y1="120" x2="360" y2="60" stroke="#d73a49" stroke-width="3"/><line x1="40" y1="180" x2="360" y2="60" stroke="#000000" stroke-width="2" stroke-dasharray="6 4"/><text x="110" y="170" fill="#1f6feb" class="t">a</text><text x="290" y="110" fill="#d73a49" class="t">b</text><text x="190" y="80" fill="black" class="t">a + b</text></svg>' })),
    expect: 1,
    types: ['draw'],
  },
  {
    id: 'retell-panels-without-layout',
    note: 'retell 面板只给 nodes/edges，没写 layout；verdict 用了 partial',
    text: marker('{"version":1,"type":"retell","verdict":"partial","title":"闭包复述对照","summary":"你说对了外层函数会返回，但漏了自由变量的保存方式。","yours":{"nodes":[{"id":"o","label":"外层返回"},{"id":"g","label":"变量消失","tone":"danger"}],"edges":[{"from":"o","to":"g"}]},"corrected":{"nodes":[{"id":"o","label":"外层返回"},{"id":"c","label":"cell 保存变量","tone":"ok"},{"id":"i","label":"内层继续访问"}],"edges":[{"from":"o","to":"c"},{"from":"c","to":"i"}]}}'),
    expect: 1,
    types: ['retell'],
  },
  {
    id: 'sequence-string-actors',
    note: 'sequence 的 actors 写成字符串，消息用名字引用',
    text: marker('{"version":1,"type":"diagram","layout":"sequence","title":"刷新令牌","summary":"Access Token 过期后用 Refresh Token 换新。","actors":["前端","业务 API","认证服务"],"messages":[{"from":"前端","to":"业务 API","label":"带旧 Token 请求"},{"from":"业务 API","to":"前端","label":"401 过期"},{"from":"前端","to":"认证服务","label":"Refresh Token 换新"},{"from":"认证服务","to":"前端","label":"新 Access Token"}]}'),
    expect: 1,
  },
  {
    id: 'layers-strings',
    note: 'layers 写成字符串数组',
    text: marker('{"version":1,"type":"diagram","layout":"layers","title":"作用域查找 LEGB","summary":"由内向外查找名字。","variant":"nested","layers":["Built-in 内置","Global 全局","Enclosing 外层函数","Local 局部"]}'),
    expect: 1,
  },
  {
    id: 'concept-groups-string-nodes',
    note: 'concept 分组里节点是字符串，组超过 3 个',
    text: marker('{"version":1,"type":"diagram","layout":"concept","title":"内存分区","summary":"不同数据放在不同区域。","groups":[{"label":"栈","nodes":["局部变量","函数调用帧"]},{"label":"堆","nodes":["new 出的对象","数组"]},{"label":"方法区","nodes":["类信息","静态变量"]},{"label":"常量池","nodes":["字符串字面量"]}]}'),
    expect: 1,
  },
  {
    id: 'version-string-long-title',
    note: 'version 写成字符串；标题和摘要超长',
    text: marker(JSON.stringify({ version: '1', type: 'diagram', layout: 'flow', title: '从输入网址到看到页面：浏览器、DNS、TCP、TLS、HTTP、服务器、数据库、渲染引擎各自做了什么，以及它们的先后顺序和依赖关系完整梳理', summary: '这张图把一次页面访问拆成若干阶段。'.repeat(30), nodes: [{ id: 'a', label: 'DNS' }, { id: 'b', label: 'TCP' }, { id: 'c', label: 'TLS' }, { id: 'd', label: 'HTTP' }], edges: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'd' }] })),
    expect: 1,
  },
  {
    id: 'chinese-quote-delimiters',
    note: '全角引号当 JSON 引号',
    text: marker('{“version”:1,“type”:“diagram”,“layout”:“flow”,“title”:“水的三态”,“summary”:“吸热升温变态，放热降温变态。”,“nodes”:[{“id”:“s”,“label”:“冰”},{“id”:“l”,“label”:“水”},{“id”:“g”,“label”:“水蒸气”}],“edges”:[{“from”:“s”,“to”:“l”,“label”:“熔化”},{“from”:“l”,“to”:“g”,“label”:“汽化”}]}'),
    expect: 1,
  },
  {
    id: 'mermaid-flowchart',
    note: '习惯性地用 mermaid 画流程图',
    text: `流程如下：\n\n${fence('mermaid', 'graph TD\n    A[用户输入] --> B{格式正确?}\n    B -->|是| C[保存数据]\n    B -->|否| D[提示错误]\n    D --> A')}\n\n注意错误时要回到输入。`,
    expect: 1,
  },
  {
    id: 'mermaid-sequence',
    note: '用 mermaid sequenceDiagram',
    text: fence('mermaid', 'sequenceDiagram\n    participant C as 客户端\n    participant S as 服务器\n    C->>S: SYN\n    S-->>C: SYN+ACK\n    C->>S: ACK'),
    expect: 1,
  },
  {
    id: 'protocol-example-in-prose-fence',
    note: '讲解 HTML 注释语法时给的普通代码示例，不应被渲染',
    text: `HTML 注释写法：\n\n${fence('html', '<!-- 这是注释 -->\n<p>正文</p>')}`,
    expect: 0,
  },
  {
    id: 'json-lesson-example',
    note: '讲 JSON 时的普通示例，不应被渲染',
    text: `JSON 对象长这样：\n\n${fence('json', '{"name": "Alice", "type": "student", "age": 18}')}`,
    expect: 0,
  },
];
