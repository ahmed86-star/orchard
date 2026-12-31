import React, { useEffect, useState } from 'react';
import { REPO, UPSTREAM, speed } from '../lib/site.js';

function Table({ rows }) {
  return (
    <div className="overflow-x-auto rounded-xl bg-white">
      <table className="w-full min-w-[40rem] text-left">
        <thead><tr className="border-b border-line text-sm text-soft">{['Model', 'Macs', 'Mode', 'Writing, tokens/s', 'Reading, tokens/s'].map((h, i) => <th key={h} className={`px-4 py-3 font-semibold ${i > 2 ? 'text-right' : ''}`}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => (
          <tr key={r.id || i} className="border-b border-line last:border-0">
            <td className="px-4 py-3 font-semibold">{r.model} <span className="font-normal text-soft">{r.quant}</span></td><td className="px-4 py-3">{r.setup}</td><td className="px-4 py-3 capitalize">{r.mode}</td>
            <td className="px-4 py-3 text-right font-semibold tabular-nums">{speed(r)}</td><td className="px-4 py-3 text-right tabular-nums">{r.prefill ? Math.round(r.prefill).toLocaleString('en-US') : 'not published'}</td>
          </tr>))}</tbody>
      </table>
    </div>
  );
}

export default function Benchmarks() {
  const [state, setState] = useState({ rows: null, error: false });
  useEffect(() => {
    fetch('/api/v1/benchmarks').then((r) => (r.ok ? r.json() : Promise.reject(r))).then((d) => setState({
      rows: d.results.map((r) => ({ ...r, setup: r.macs.map((m) => `${m.product} ${m.chip} ${m.memoryGB} GB`).join(' + ') })), error: false,
    })).catch(() => setState({ rows: null, error: true }));
  }, []);
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
      <h1 className="text-4xl font-bold">Benchmarks</h1>
      <h2 className="mt-10 mb-3 text-2xl font-bold">Community results</h2>
      {state.error && <p>The leaderboard didn’t load. Reload the page to try again.</p>}
      {!state.error && !state.rows && <p className="text-soft">Loading results…</p>}
      {state.rows?.length === 0 && <p className="max-w-[65ch] leading-relaxed text-soft">No results yet. Run a benchmark, export it as Shareable JSON, and send it to <code>/api/v1/submissions</code>. A person checks each one before it appears here. <a className="text-moss underline" href="/docs/api">How to send one</a></p>}
      {state.rows?.length > 0 && <Table rows={state.rows} />}
      <h2 className="mt-14 mb-2 text-2xl font-bold">Published by Jucee</h2>
      <p className="mb-4 max-w-[70ch] leading-relaxed text-soft">Measured by Bitnaut on Jucee v0.4.0 with drafters on, from the <a className="text-moss underline" href="https://github.com/bitnautlabs/jucee#benchmarks">Jucee README</a>. Orchard hasn’t repeated them. Help by <a className="text-moss underline" href={`${REPO}/issues`}>sharing your numbers</a>.</p>
      <Table rows={UPSTREAM} />
    </div>
  );
}
