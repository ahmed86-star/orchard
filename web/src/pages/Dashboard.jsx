import React, { useEffect, useMemo, useState } from 'react';
import { CHIPS, MODELS, plan, usable } from '../lib/planner.js';

const START = [
  { id: 1, name: 'Studio', chip: 'M3 Ultra', ram: 256 },
  { id: 2, name: 'MacBook Pro', chip: 'M4 Max', ram: 128 },
  { id: 3, name: 'Mac mini', chip: 'M4 Pro', ram: 48 },
];
const RAM = [16, 24, 32, 48, 64, 96, 128, 192, 256, 512];
const field = 'rounded-md border border-line bg-white px-2 py-2 text-ink';

function Run({ tps, model, mode }) {
  const [points, setPoints] = useState(() => Array.from({ length: 40 }, () => 1));
  useEffect(() => {
    const t = setInterval(() => setPoints((p) => [...p.slice(1), 0.9 + Math.random() * 0.2]), 700);
    return () => clearInterval(t);
  }, []);
  const line = points.map((p, i) => `${(i / 39) * 300},${60 - p * 40}`).join(' ');
  return (
    <div className="rounded-xl bg-pine p-5 text-white">
      <p className="text-white/75">{model.name}, {mode}</p>
      <p className="font-display text-4xl font-bold text-gold tabular-nums">{(tps * points.at(-1)).toFixed(0)} <span className="text-lg font-semibold text-white/80">tokens/s</span></p>
      <svg viewBox="0 0 300 60" preserveAspectRatio="none" className="mt-3 h-16 w-full" aria-hidden="true"><polyline points={line} fill="none" stroke="#6fb562" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
    </div>
  );
}

export default function Dashboard() {
  const [macs, setMacs] = useState(START);
  const [modelId, setModelId] = useState('glm53');
  const [chosen, setChosen] = useState(null);
  const model = MODELS.find((m) => m.id === modelId);
  const plans = useMemo(() => plan(macs, model), [macs, model]);
  const active = plans.find((p) => p.mode === chosen) || plans[0];
  const edit = (id, change) => setMacs(macs.map((m) => (m.id === id ? { ...m, ...change } : m)));
  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:py-12">
      <h1 className="text-4xl font-bold">Demo dashboard</h1>
      <p className="mt-3 mb-8 max-w-[70ch] rounded-lg border border-gold bg-[#fff6dc] px-4 py-3 leading-relaxed">Sample data. No Macs are connected. Speeds are rough estimates worked out in your browser, not measurements and not Orchard’s own planner.</p>
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_21rem]">
        <div className="min-w-0 space-y-10">
          <section>
            <h2 className="mb-3 text-2xl font-bold">Machines</h2>
            <ul className="space-y-3">
              {macs.map((m, i) => {
                const used = active?.memory[i] || 0;
                return (
                  <li key={m.id} className="rounded-xl bg-white p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <b className="mr-auto w-full font-display text-lg sm:w-auto">{m.name}</b>
                      <select aria-label={`${m.name} chip`} className={field} value={m.chip} onChange={(e) => edit(m.id, { chip: e.target.value })}>{Object.keys(CHIPS).map((c) => <option key={c}>{c}</option>)}</select>
                      <select aria-label={`${m.name} memory`} className={field} value={m.ram} onChange={(e) => edit(m.id, { ram: Number(e.target.value) })}>{RAM.map((r) => <option key={r} value={r}>{r} GB</option>)}</select>
                      <button type="button" className="ml-auto px-2 py-2 text-soft underline sm:ml-0 hover:text-ink" onClick={() => setMacs(macs.filter((x) => x.id !== m.id))}>Remove</button>
                    </div>
                    <div className="mt-3 h-4 overflow-hidden rounded bg-mist" role="img" aria-label={`${Math.round(used)} of ${m.ram} GB holds the model`}>
                      <div className="h-full bg-moss transition-[width] duration-500" style={{ width: `${(used / m.ram) * 100}%` }} />
                    </div>
                    <p className="mt-1 text-sm text-soft">{Math.round(used)} GB for the model, up to {Math.round(usable(m))} of {m.ram} GB can be used</p>
                  </li>
                );
              })}
            </ul>
            {macs.length < 8 && <button type="button" className="mt-4 rounded-lg bg-moss px-4 py-2.5 font-semibold text-white hover:bg-pine-3" onClick={() => setMacs([...macs, { id: Math.max(0, ...macs.map((m) => m.id)) + 1, name: `Mac ${macs.length + 1}`, chip: 'M4 Max', ram: 64 }])}>Add a Mac</button>}
          </section>
          <section>
            <h2 className="mb-1 text-2xl font-bold">Smart Planner preview</h2>
            <p className="mb-3 text-soft">Fastest first. Pick a mode to see how it spreads across your Macs.</p>
            {plans.length ? (
              <ul className="space-y-2">
                {plans.map((p, i) => (
                  <li key={p.mode}><button type="button" aria-pressed={p === active} onClick={() => setChosen(p.mode)} className={`grid w-full grid-cols-[1fr_auto_auto] items-baseline gap-x-5 rounded-xl border-2 bg-white px-4 py-3 text-left ${p === active ? 'border-moss' : 'border-transparent hover:border-line'}`}>
                    <span className="font-semibold">{p.mode}{i === 0 && <span className="ml-2 text-sm font-normal text-moss">Auto picks this</span>}</span>
                    <span className="tabular-nums">{p.tps < 10 ? p.tps.toFixed(1) : Math.round(p.tps)} <span className="text-sm text-soft">tokens/s</span></span>
                    <span className="tabular-nums">{p.ttft.toFixed(1)} s <span className="text-sm text-soft">to first</span></span>
                  </button></li>
                ))}
              </ul>
            ) : <p className="rounded-xl bg-white p-4">{macs.length ? `${model.name} doesn’t fit on these Macs. Add a Mac or choose a smaller model.` : 'Add a Mac to see a plan.'}</p>}
          </section>
        </div>
        <aside className="space-y-8">
          {active && <section><h2 className="mb-3 text-2xl font-bold">Live run</h2><Run tps={active.tps} model={model} mode={active.mode} /></section>}
          <section>
            <h2 className="mb-3 text-2xl font-bold">Models</h2>
            <ul className="divide-y divide-line rounded-xl bg-white">
              {MODELS.map((m) => {
                const best = plan(macs, m)[0];
                return <li key={m.id}><button type="button" aria-pressed={m.id === modelId} onClick={() => { setModelId(m.id); setChosen(null); }} className={`w-full px-4 py-3 text-left hover:bg-mist ${m.id === modelId ? 'font-bold text-moss' : ''}`}>{m.name}<span className="block text-sm font-normal text-soft">{m.disk} GB on disk. {best ? (best.mode === 'SSD streaming' ? 'Streams from SSD' : 'Fits') : 'Doesn’t fit'}</span></button></li>;
              })}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
