import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { codeThemeKey, readCodeTheme, type CodeTheme } from './code-theme.ts';
import { Catalog } from './catalog.tsx';
import { Guide } from './guide.tsx';
import { exercises } from './exercises.ts';
import { Workspace } from './workspace.tsx';
import './styles.css';

function App() {
  const [theme, setTheme] = useState(() => readCodeTheme(() => localStorage.getItem(codeThemeKey)));
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const routeChanged = () => {
      setHash(window.location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', routeChanged);
    return () => window.removeEventListener('hashchange', routeChanged);
  }, []);
  function updateTheme(next: CodeTheme) {
    setTheme(next);
    try {
      localStorage.setItem(codeThemeKey, next);
    } catch {
      return;
    }
  }

  const [, route, id, language] = hash.split('/');
  const exercise = route === 'exercise' ? exercises.find((item) => item.id === id) : undefined;
  const variant = exercise?.languages.find((item) => item === language);
  const isHome = hash === '' || hash === '#' || hash === '#/';

  return (
    <>
      <header className="site-header">
        <div className="shell header-inner">
          <a className="brand" href="#/" aria-label="Review Quest 問題一覧">
            Review Quest
          </a>
          <nav className="header-nav" aria-label="サイト">
            {!isHome && <a href="#/" className="header-link">問題一覧</a>}
            <a href="#/guide" className="header-link" aria-current={route === 'guide' ? 'page' : undefined}>書き方ガイド</a>
          </nav>
        </div>
      </header>
      <main className="shell main">
        {exercise && variant
          ? <Workspace key={exercise.id + '/' + variant} exercise={exercise} language={variant} theme={theme} onTheme={updateTheme} />
          : isHome
            ? <Catalog />
            : route === 'guide'
              ? <Guide />
            : <section><h1>問題が見つかりません</h1><a href="#/">問題一覧に戻る</a></section>}
      </main>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
