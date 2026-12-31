export const CHIPS = {
  'M4': 120, 'M4 Pro': 273, 'M1 Max': 400, 'M4 Max': 546, 'M2 Ultra': 800, 'M3 Ultra': 819,
};

export const MODELS = [
  { id: 'mistral5', name: 'Mistral 5 Nano', total: 95, active: 7, resident: 51, disk: 51, quant: 'MXFP4' },
  { id: 'qwen38', name: 'Qwen3.8 Flash Next', total: 177, active: 7.3, resident: 70, disk: 165, quant: 'Q4' },
  { id: 'glm53', name: 'GLM-5.3 Flash', total: 313, active: 17.4, resident: 173, disk: 173, quant: 'Q4' },
  { id: 'hy4', name: 'HY4-Flash', total: 219, active: 11.6, resident: 98, disk: 157, quant: 'Q4' },
  { id: 'dsv41', name: 'DeepSeek V4.1 Flash', total: 755, active: 16.8, resident: 152, disk: 341, quant: 'Q2' },
  { id: 'muse', name: 'Muse Spark Open', total: 816, active: 42, resident: 210, disk: 210, quant: 'Q2' },
  { id: 'ergo', name: 'Amazon Ergo', total: 1100, active: 55, resident: 319, disk: 327, quant: 'Q2' },
];

const EFFICIENCY = 0.6;
const SSD_GBPS = 6;
const HOP_S = 0.001;
const SYNC_S = 0.003;
const PROMPT = 4096;

export const usable = (mac) => mac.ram * 0.75;

function capped(weights, caps) {
  const share = weights.map(() => 0);
  let left = 1;
  let open = weights.map((_, i) => i);
  while (left > 1e-9 && open.length) {
    const sum = open.reduce((s, i) => s + weights[i], 0);
    const full = open.filter((i) => share[i] + (left * weights[i]) / sum >= caps[i]);
    if (!full.length) { open.forEach((i) => { share[i] += (left * weights[i]) / sum; }); return share; }
    full.forEach((i) => { left -= caps[i] - share[i]; share[i] = caps[i]; });
    open = open.filter((i) => !full.includes(i));
  }
  return left > 1e-9 ? null : share;
}

export function plan(macs, model) {
  if (!macs.length) return [];
  const bw = macs.map((m) => CHIPS[m.chip] * EFFICIENCY);
  const caps = macs.map((m) => usable(m) / model.resident);
  const activeGB = (model.resident / model.total) * model.active;
  const prefill = (i) => (CHIPS[macs[i].chip] * 12) / model.active;
  const only = (i, v = 1) => macs.map((_, j) => (i === j ? v : 0));
  const out = [];
  const add = (mode, seconds, ttft, share) => out.push({
    mode, tps: 1 / seconds, ttft, memory: share.map((s) => s * model.resident),
  });

  const holds = macs.map((_, i) => i).filter((i) => caps[i] >= 1).sort((a, b) => bw[b] - bw[a]);
  if (holds.length) {
    const lead = holds[0];
    add('Single', activeGB / bw[lead], PROMPT / prefill(lead), only(lead));
    if (holds.length > 1) {
      const rate = holds.reduce((s, i) => s + prefill(i), 0) * 0.85;
      add('Co-Prefill', activeGB / bw[lead], PROMPT / rate, macs.map((_, i) => (holds.includes(i) ? 1 : 0)));
    }
  }
  if (macs.length > 1) {
    const layers = capped(caps, caps);
    if (layers) {
      const t = layers.reduce((s, x, i) => s + (x * activeGB) / bw[i], 0) + HOP_S * (macs.length - 1);
      add('Pipeline', t, layers.reduce((s, x, i) => s + (x * PROMPT) / prefill(i), 0), layers);
    }
    const tensor = capped(bw, caps);
    if (tensor) {
      const t = Math.max(...tensor.map((x, i) => (x * activeGB) / bw[i])) + SYNC_S * Math.ceil(Math.log2(macs.length));
      add('Tensor', t, Math.max(...tensor.map((x, i) => (x * PROMPT) / prefill(i))) * 1.15, tensor);
    }
  }
  if (!out.length) {
    const best = caps.map((c, i) => [c, i]).sort((a, b) => b[0] - a[0])[0];
    if (best[0] >= 0.25) {
      const miss = 1 - best[0];
      const t = activeGB / bw[best[1]] + (miss * activeGB) / SSD_GBPS;
      add('SSD streaming', t, (PROMPT / prefill(best[1])) * (1 + 6 * miss), only(best[1], best[0]));
    }
  }
  return out.sort((a, b) => b.tps - a.tps || a.ttft - b.ttft);
}

export function largest(macs) {
  return [...MODELS].sort((a, b) => b.total - a.total)
    .map((model) => ({ model, best: plan(macs, model)[0] }))
    .find((x) => x.best && x.best.mode !== 'SSD streaming') || null;
}
