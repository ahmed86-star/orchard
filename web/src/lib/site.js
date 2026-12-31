export const REPO = 'https://github.com/ahmed86-star/orchard';

export const UPSTREAM = [
  { model: 'Mistral 5 Nano', quant: 'MXFP4', setup: '1× Mac Studio M5 Ultra', mode: 'single', tps: 182, prefill: 6395 },
  { model: 'Qwen3.8 Flash Next', quant: 'Q4', setup: '1× Mac Studio M5 Ultra', mode: 'single', tps: 155, prefill: 5370 },
  { model: 'Qwen3.8 Flash Next', quant: 'Q4', setup: '2× Mac Studio', mode: 'tensor', tps: 100, high: 149, prefill: 9626 },
  { model: 'GLM-5.3 Flash', quant: 'Q4', setup: '1× Mac Studio M5 Ultra', mode: 'single', tps: 76, prefill: 2322 },
  { model: 'DeepSeek V4.1 Flash', quant: 'MXFP4', setup: '2× Mac Studio', mode: 'tensor', tps: 73, high: 129, prefill: 4554 },
  { model: 'Muse Spark Open', quant: '', setup: '1× Mac Studio M5 Ultra', mode: 'single', tps: 48, prefill: 920 },
  { model: 'Amazon Ergo', quant: '', setup: '2× Mac Studio', mode: 'tensor', tps: 55, high: 67, prefill: null },
];

export const speed = (r) => (r.high ? `${r.tps}–${r.high}` : String(Math.round(r.tps * 10) / 10));
