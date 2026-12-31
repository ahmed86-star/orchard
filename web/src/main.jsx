import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import './styles.css';
import Home from './pages/Home.jsx';
import Docs from './pages/Docs.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Benchmarks from './pages/Benchmarks.jsx';
import { REPO } from './lib/site.js';

const LINKS = [['/docs', 'Docs'], ['/dashboard', 'Demo'], ['/benchmarks', 'Benchmarks']];

function Shell() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <>
      <header className="bg-pine text-white">
        <nav className="mx-auto flex max-w-6xl items-center gap-x-4 px-5 sm:gap-x-6 py-3" aria-label="Main">
          <Link to="/" className="mr-auto flex items-center gap-2 font-display text-xl font-bold"><img src="/mark.svg" alt="" width="30" height="30" />Orchard</Link>
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `py-2 text-[15px] ${isActive ? 'text-gold' : 'text-white/85 hover:text-white'}`}>{label}</NavLink>
          ))}
          <a href={REPO} className="hidden py-2 text-[15px] text-white/85 hover:text-white sm:block">GitHub</a>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/docs/:slug" element={<Docs />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/benchmarks" element={<Benchmarks />} />
          <Route path="*" element={<div className="mx-auto max-w-6xl px-5 py-24"><h1 className="text-3xl font-bold">That page isn't here</h1><Link className="mt-4 inline-block text-moss underline" to="/">Go to the home page</Link></div>} />
        </Routes>
      </main>
      <footer className="bg-pine text-white/75">
        <div className="mx-auto max-w-6xl px-5 py-10 text-sm leading-relaxed">
          <p className="max-w-[70ch]">Orchard is an independent fork of <a className="text-white underline" href="https://github.com/bitnautlabs/jucee">Jucee by Bitnaut</a>, whose engine began as DwarfStar. It is not affiliated with or endorsed by Bitnaut or Apple. Apache 2.0, with an MIT-licensed engine.</p>
          <a className="mt-3 inline-block text-white underline" href={REPO}>Orchard on GitHub</a>
        </div>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<React.StrictMode><BrowserRouter><Shell /></BrowserRouter></React.StrictMode>);
