import { atomicWrite, ensureDirectory, fail, hash, relativePath, serialized, textAt } from './files.js';
import { validateSafeSvg } from '../svg-sanitize.js';

const MODELS_PATH = '.stg-desk/mental-models.json';
const MODELS_LIMIT = 4 * 1024 * 1024;
const MAX_MODELS = 200;
const VALID_KINDS = new Set(['draw', 'walkthrough', 'retell']);
const cleanStr = (value, max) => typeof value === 'string' && value.length <= max && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value);

function normalizeModel(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) fail('INVALID_MODEL', 400, '思维模型数据无效。');
  const kind = VALID_KINDS.has(input.kind) ? input.kind : 'draw';
  const title = cleanStr(input.title, 120) ? input.title.trim() : '';
  const summary = cleanStr(input.summary, 600) ? input.summary.trim() : '';
  const alt = input.alt == null ? '' : (cleanStr(input.alt, 300) ? input.alt.trim() : null);
  const takeaway = input.takeaway == null ? '' : (cleanStr(input.takeaway, 320) ? input.takeaway.trim() : null);
  if (!title || !summary || alt === null || takeaway === null) fail('INVALID_MODEL', 400, '思维模型缺少标题或说明。');

  let steps;
  if (kind === 'walkthrough' && Array.isArray(input.steps)) {
    if (input.steps.length < 2 || input.steps.length > 12) fail('INVALID_MODEL', 400, '分步模型步骤数量无效。');
    steps = input.steps.map(step => {
      if (!step || typeof step !== 'object' || Array.isArray(step)) fail('INVALID_MODEL', 400, '分步模型步骤格式无效。');
      const say = step.say == null ? '' : (cleanStr(step.say, 400) ? step.say.trim() : null);
      const label = step.label == null ? '' : (cleanStr(step.label, 80) ? step.label.trim() : null);
      const detail = step.detail == null ? '' : (cleanStr(step.detail, 400) ? step.detail.trim() : null);
      if (say === null || label === null || detail === null || (!say && !detail)) fail('INVALID_MODEL', 400, '分步模型步骤内容无效。');
      return { ...(label ? { label } : {}), ...(say ? { say } : {}), ...(detail ? { detail } : {}) };
    });
  }

  const checked = validateSafeSvg(input.svg, { maxSteps: steps ? steps.length : null });
  if (!checked.ok) fail('INVALID_MODEL', 400, `思维模型图示未通过安全校验：${checked.reason}`);

  let courseId = '', courseTitle = '', sourcePath = '';
  if (input.courseId) {
    if (!cleanStr(input.courseId, 512)) fail('INVALID_MODEL', 400, '课程标识无效。');
    courseId = relativePath(input.courseId, { allowRoot: true });
  }
  if (input.courseTitle) {
    if (!cleanStr(input.courseTitle, 160)) fail('INVALID_MODEL', 400, '课程名称无效。');
    courseTitle = input.courseTitle.trim();
  }
  if (input.sourcePath) {
    if (!cleanStr(input.sourcePath, 512)) fail('INVALID_MODEL', 400, '来源文档路径无效。');
    sourcePath = relativePath(input.sourcePath);
  }

  const fingerprint = hash(`${kind}\0${title}\0${checked.svg}`).slice(0, 24);
  return {
    id: `mm-${fingerprint}`,
    kind,
    title,
    summary,
    ...(alt ? { alt } : {}),
    ...(takeaway ? { takeaway } : {}),
    svg: checked.svg,
    ...(steps ? { steps } : {}),
    ...(courseId ? { courseId } : {}),
    ...(courseTitle ? { courseTitle } : {}),
    ...(sourcePath ? { sourcePath } : {}),
    createdAt: cleanStr(input.createdAt, 64) && input.createdAt.trim() ? input.createdAt.trim() : new Date().toISOString(),
  };
}

export async function readMentalModels(root) {
  let document;
  try { document = await textAt(root, MODELS_PATH, { internal: true, limit: MODELS_LIMIT }); }
  catch (error) { if (error.code === 'ENOENT') return { items: [], version: null }; throw error; }
  let parsed;
  try { parsed = JSON.parse(document.content); }
  catch { fail('INVALID_MODELS', 409, '思维模型库文件无法解析，原文件已保留。'); }
  if (!parsed || typeof parsed !== 'object' || parsed.schema !== 1 || !Array.isArray(parsed.items)) {
    fail('INVALID_MODELS', 409, '思维模型库格式无效，原文件已保留。');
  }
  const items = [];
  for (const row of parsed.items) {
    try { items.push(normalizeModel(row)); } catch { /* Skip corrupted entry without losing the library. */ }
  }
  items.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return { items, version: document.version };
}

export async function saveMentalModel(root, rawModel) {
  const item = normalizeModel(rawModel);
  return serialized(`${root}/${MODELS_PATH}`, async () => {
    const current = await readMentalModels(root);
    const rest = current.items.filter(existing => existing.id !== item.id);
    const items = [item, ...rest].slice(0, MAX_MODELS);
    const payload = `${JSON.stringify({ schema: 1, items }, null, 2)}\n`;
    if (Buffer.byteLength(payload, 'utf8') > MODELS_LIMIT) fail('MODELS_FULL', 413, '思维模型库空间已满，请先移出不再需要的卡片。');
    await ensureDirectory(root, '.stg-desk');
    await atomicWrite(root, MODELS_PATH, payload, { internal: true });
    return { item, items };
  });
}

export async function deleteMentalModel(root, id) {
  if (typeof id !== 'string' || !/^mm-[a-f0-9]{24}$/.test(id)) fail('INVALID_MODEL', 400, '思维模型标识无效。');
  return serialized(`${root}/${MODELS_PATH}`, async () => {
    const current = await readMentalModels(root);
    const items = current.items.filter(existing => existing.id !== id);
    if (items.length === current.items.length) return { removed: false, items };
    await ensureDirectory(root, '.stg-desk');
    await atomicWrite(root, MODELS_PATH, `${JSON.stringify({ schema: 1, items }, null, 2)}\n`, { internal: true });
    return { removed: true, items };
  });
}
