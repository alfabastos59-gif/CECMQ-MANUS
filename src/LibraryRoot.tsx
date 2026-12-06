import React, { useState, useEffect } from 'react';
import LibraryApp from './app/App';
import { ThemeProvider } from './app/context/ThemeContext';
import { AuthorsPage } from './features/authors/AuthorsPage';
import { Toaster } from './components/ui/sonner';

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest('a');
      if (!target) return;
      const href = target.getAttribute('href');
      if (!href) return;
      if (href === '/autores' || href === '/' || href.startsWith('/?')) {
        e.preventDefault();
        window.history.pushState(null, '', href);
        setCurrentPath(window.location.pathname);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('click', handleAnchorClick);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('click', handleAnchorClick);
    };
  }, []);

  return (
    <ThemeProvider>
      {currentPath === '/autores' ? <AuthorsPage /> : <LibraryApp />}
      <Toaster richColors position="top-center" />
    </ThemeProvider>
  );
}
