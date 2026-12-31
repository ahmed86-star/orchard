import React, { useMemo } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { marked } from 'marked';

const FILES = import.meta.glob('../../content/docs/*.md', { query: '?raw', import: 'default', eager: true });
const PAGES = [['install', 'Install'], ['quickstart', 'Quickstart'], ['modes', 'Run modes'], ['api', 'API reference'], ['troubleshooting', 'Troubleshooting']];

export default function Docs() {
  const { slug = 'install' } = useParams();
  const text = FILES[`../../content/docs/${slug}.md`];
  const html = useMemo(() => marked.parse(text || '# That page isn’t here\n\nPick one from the list.')
    .replaceAll('<table>', '<div class="table"><table>').replaceAll('</table>', '</table></div>'), [text]);
  return (
    <div className="mx-auto grid max-w-6xl gap-x-12 gap-y-6 px-5 py-8 md:grid-cols-[11rem_1fr] md:py-14">
      <nav aria-label="Docs" className="flex gap-x-5 gap-y-1 overflow-x-auto border-b border-line pb-2 md:flex-col md:border-0">
        {PAGES.map(([s, label]) => <NavLink key={s} to={`/docs/${s}`} className={() => `py-1.5 whitespace-nowrap ${s === slug ? 'font-bold text-moss' : 'text-soft hover:text-ink'}`}>{label}</NavLink>)}
      </nav>
      <article className="doc min-w-0" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
