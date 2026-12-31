import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { largest } from '../lib/planner.js';
import { REPO, UPSTREAM, speed } from '../lib/site.js';

const YARD = [
  { name: 'MacBook Pro', chip: 'M4 Max', ram: 64 },
  { name: 'Mac mini', chip: 'M4 Pro', ram: 64 },
  { name: 'MacBook Pro', chip: 'M4 Max', ram: 128 },
  { name: 'Mac Studio', chip: 'M3 Ultra', ram: 256 },
];

const TODAY = [
  ['Macs of different sizes, one model', 'Each Mac takes a share sized to its memory and measured speed, so a laptop and a Mac Studio can run the same model together.'],
  ['Thunderbolt 5 RDMA', 'Uses every cable you plug in and re-stripes around one that comes loose. Your regular network works too.'],
  ['Models bigger than memory', 'Experts stream from the SSD when they don’t fit in RAM. Prompt caches stay in memory and on disk between requests.'],
  ['One address for your tools', 'OpenAI and Anthropic compatible APIs, with vision, tool calls and batching.'],
  ['Add a Mac without setup files', 'The same Apple Account, SSH, AirDrop or a 6-digit code. A shared cluster key protects the link.'],
  ['Nothing leaves your Macs', 'No telemetry. Benchmark sharing is off unless you turn it on.'],
];

const NEXT = [
  'Smart Planner that compares every mode and re-plans live', 'Support for 16 to 32 GB Macs', 'Linux and NVIDIA workers',
  'iPhone and iPad companion', 'Model Hub with a fit check', 'Chat with local folders and PDFs',
  'Coding agent and MCP server', 'Heat, battery and power aware scheduling', 'Team keys, limits and a queue', 'One-click comparisons with other engines',
];

const FAQ = [
  ['Is there a download yet?', 'Not yet. You can build the app from source today. A signed download will appear on GitHub Releases once the first release is out.'],
  ['What do I need?', 'An Apple Silicon Mac on macOS 15 or later. 64 GB of memory is the practical minimum today. Thunderbolt 5 RDMA needs macOS 26.2 or later.'],
  ['Does it work with Claude Code, Codex and Cursor?', 'Claude Code and Codex have setup steps in the docs. Any client that accepts a custom OpenAI or Anthropic address should work.'],
  ['How is this related to Jucee?', 'Orchard is a fork of Jucee by Bitnaut and keeps its engine and features. The project is independent, with its own name, brand and roadmap.'],
];

function Tree({ mac, on, toggle, i }) {
  const width = `${40 + Math.sqrt(mac.ram / 256) * 60}%`;
  return (
    <button type="button" aria-pressed={on} onClick={toggle} className="group flex min-w-0 flex-1 flex-col items-center justify-end rounded-lg pb-1">
      <svg viewBox="6 8 88 91" style={{ width, animationDelay: `${i * 90}ms` }} className={`tree transition-opacity ${on ? '' : 'opacity-30 group-hover:opacity-50'}`} aria-hidden="true">
        <path d="M45 62C46 74 44 82 37 99H63C56 82 54 74 55 62Z" fill="#c99a4b" />
        <path d="M50 12C38 8 27 15 26 25C15 26 9 36 13 46C8 56 16 67 28 66H72C84 67 92 56 87 46C91 36 85 26 74 25C73 15 62 8 50 12Z" fill={on ? '#6fb562' : '#3b6b4d'} />
        {on && [[33, 42], [50, 28], [67, 42], [50, 53]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="6.5" fill="#f0b93a" />)}
      </svg>
      <span className="mt-2 text-center text-xs leading-tight text-white/90 sm:text-sm">{mac.name}<br /><b className="font-semibold">{mac.ram} GB</b></span>
    </button>
  );
}

function Grove() {
  const [on, setOn] = useState([true, false, false, true]);
  const macs = YARD.filter((_, i) => on[i]);
  const top = largest(macs);
  return (
    <div>
      <div className="flex items-end gap-1 border-b-4 border-bark sm:gap-4">
        {YARD.map((mac, i) => <Tree key={i} mac={mac} i={i} on={on[i]} toggle={() => setOn(on.map((v, j) => (j === i ? !v : v)))} />)}
      </div>
      <div className="mt-4 min-h-[5.5rem] text-white" aria-live="polite">
        {top ? (
          <>
            <p className="text-white/75">Largest model these {macs.length > 1 ? `${macs.length} Macs` : 'would'} hold{macs.length > 1 ? '' : ' alone'}, by our rough estimate</p>
            <p className="font-display text-2xl font-bold text-gold sm:text-3xl">{top.model.name}, {top.model.total >= 1000 ? `${top.model.total / 1000} trillion` : `${top.model.total} billion`} parameters</p>
          </>
        ) : <p className="text-white/75">Tap a Mac to plant it.</p>}
      </div>
    </div>
  );
}

const Section = ({ title, children, id }) => (
  <section id={id} className="mx-auto max-w-6xl px-5 py-14 sm:py-20"><h2 className="mb-8 text-3xl font-bold sm:text-4xl">{title}</h2>{children}</section>
);

export default function Home() {
  const max = Math.max(...UPSTREAM.map((r) => r.high || r.tps));
  return (
    <>
      <section className="bg-pine">
        <div className="mx-auto grid max-w-6xl items-end gap-12 px-5 pt-12 pb-14 lg:grid-cols-2 lg:pt-20">
          <div className="self-center text-white">
            <h1 className="text-[2.7rem] leading-[1.02] font-extrabold sm:text-6xl">Grow one giant AI out of all your Macs.</h1>
            <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-white/80">Orchard joins the Macs you own into one private cluster and runs open models too large for any one of them.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/docs/install" className="rounded-lg bg-gold px-5 py-3 font-semibold text-pine hover:bg-[#ffd060]">Build it from source</Link>
              <Link to="/dashboard" className="rounded-lg border border-white/35 px-5 py-3 font-semibold text-white hover:bg-pine-2">Try the demo</Link>
            </div>
          </div>
          <Grove />
        </div>
      </section>

      <Section title="What works today">
        <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {TODAY.map(([t, d]) => <div key={t} className="border-t-2 border-leaf pt-4"><dt className="font-display text-xl font-bold">{t}</dt><dd className="mt-2 leading-relaxed text-soft">{d}</dd></div>)}
        </dl>
        <p className="mt-8 max-w-[70ch] text-soft">These come from Jucee, the project Orchard is forked from.</p>
      </Section>

      <section className="bg-white">
        <Section title="How fast the engine runs" id="speed">
          <p className="-mt-4 mb-8 max-w-[70ch] text-soft">Tokens per second while writing an answer. Jucee published these for v0.4.0 on its own hardware. Orchard hasn’t published measurements yet.</p>
          <ul className="space-y-4">
            {UPSTREAM.map((r, i) => (
              <li key={i} className="grid items-center gap-x-4 gap-y-1 sm:grid-cols-[17rem_1fr]">
                <span><b className="font-semibold">{r.model}</b> <span className="text-sm text-soft">{r.setup}</span></span>
                <span className="flex items-center gap-3"><span className="relative h-5 rounded-r bg-moss" style={{ width: `${(r.tps / max) * 82}%` }}>{r.high && <span className="absolute inset-y-0 left-full rounded-r bg-leaf/60" style={{ width: `${((r.high - r.tps) / r.tps) * 100}%` }} />}</span><span className="whitespace-nowrap font-semibold tabular-nums" style={{ marginLeft: r.high ? `${((r.high - r.tps) / max) * 82}%` : 0 }}>{speed(r)}</span></span>
              </li>
            ))}
          </ul>
          <Link to="/benchmarks" className="mt-8 inline-block font-semibold text-moss underline underline-offset-4">See the full table</Link>
        </Section>
      </section>

      <Section title="What we’re planting next">
        <p className="-mt-4 mb-6 text-soft">Planned, not built yet. Each one has its own issue on GitHub.</p>
        <ol className="grid gap-x-12 sm:grid-cols-2">
          {NEXT.map((n) => <li key={n} className="border-b border-line py-3 text-lg">{n}</li>)}
        </ol>
        <a href={`${REPO}/blob/main/ROADMAP.md`} className="mt-8 inline-block font-semibold text-moss underline underline-offset-4">Read the roadmap</a>
      </Section>

      <section className="bg-pine-2 text-white">
        <Section title="Build it on your Mac">
          <pre className="overflow-x-auto rounded-xl bg-pine p-5 text-sm leading-7"><code>{`git clone ${REPO}.git\ncd orchard\nmake dmg\nopen app/Orchard.dmg`}</code></pre>
          <p className="mt-4 text-white/75">Needs the Xcode Command Line Tools. <Link to="/docs/install" className="text-gold underline">Full install steps</Link></p>
        </Section>
      </section>

      <Section title="Questions">
        <div className="max-w-3xl divide-y divide-line border-y border-line">
          {FAQ.map(([q, a]) => <details key={q} className="py-4"><summary className="cursor-pointer font-display text-lg font-bold">{q}</summary><p className="mt-2 leading-relaxed text-soft">{a}</p></details>)}
        </div>
      </Section>
    </>
  );
}
