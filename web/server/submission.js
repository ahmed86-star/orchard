const MODES = ['single', 'pipeline', 'tensor', 'co-prefill', 'coprefill'];
const ENGINES = ['orchard', 'jucee', 'exo', 'llama.cpp'];

const text = (v, max) => (typeof v === 'string' && v.trim() && v.length <= max && !/[\u0000-\u001f<>]/.test(v) ? v.trim() : null);
const number = (v, min, max) => (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : null);
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);

export function parseSubmission(body) {
  if (!body || typeof body !== 'object') return { error: 'Send a JSON object.' };
  if (body.schema !== 'orchard.bench.v1') return { error: 'schema must be orchard.bench.v1.' };
  const machines = Array.isArray(body.setup?.machines) ? body.setup.machines : [];
  const rows = Array.isArray(body.performance?.rows) ? body.performance.rows : [];
  if (machines.length < 1 || machines.length > 16) return { error: 'setup.machines needs 1 to 16 Macs.' };
  if (rows.length < 1 || rows.length > 500) return { error: 'performance.rows needs 1 to 500 rows.' };
  const macs = machines.map((m) => ({ product: text(m?.product, 60), chip: text(m?.chip, 40), memoryGB: number(m?.memoryGB, 8, 2048) }));
  if (macs.some((m) => !m.product || !m.chip || !m.memoryGB)) return { error: 'Each machine needs product, chip and memoryGB.' };
  const model = text(body.model?.name, 80);
  const quant = text(body.model?.quant, 24);
  const mode = String(body.setup?.strategy || '').toLowerCase();
  if (!model || !quant) return { error: 'model.name and model.quant are required.' };
  if (!MODES.includes(mode)) return { error: `setup.strategy must be one of ${MODES.join(', ')}.` };
  const engine = body.engine === undefined ? 'orchard' : String(body.engine).toLowerCase();
  if (!ENGINES.includes(engine)) return { error: `engine must be one of ${ENGINES.join(', ')}.` };
  const pick = (key, min, max) => rows.map((r) => number(r?.[key], min, max));
  const tps = pick('tokensPerSecond', 0.01, 10000);
  const pre = pick('prefillTokensPerSecond', 0.01, 1000000);
  const ttft = pick('ttftSeconds', 0, 86400);
  if ([...tps, ...pre, ...ttft].includes(null)) return { error: 'Every row needs tokensPerSecond, prefillTokensPerSecond and ttftSeconds in range.' };
  return { entry: { engine, model, quant, mode, macs, tps: mean(tps), prefill: mean(pre), ttft: mean(ttft) } };
}
