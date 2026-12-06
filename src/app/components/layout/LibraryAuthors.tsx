import React, { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, Feather, Search, Sparkles, Users } from 'lucide-react';
import type { AuthorItem, Book, Student } from '../../types';
import AuthorPhoto from '../AuthorPhoto';
import LibrarySidebar, { type LibraryPage } from './LibrarySidebar';

interface LibraryAuthorsProps {
  authors: AuthorItem[];
  books?: Book[];
  student?: Student | null;
  activePage?: LibraryPage;
  sidebarOpen?: boolean;
  onSidebarOpen?: () => void;
  onSidebarClose?: () => void;
  onNavigate: (page: LibraryPage) => void;
  onLogout?: () => void;
  onSelectAuthor?: (author: AuthorItem) => void;
}

export function LibraryAuthors({ authors, books = [], student, activePage = 'autores', sidebarOpen = true, onSidebarOpen, onSidebarClose, onNavigate, onLogout, onSelectAuthor }: LibraryAuthorsProps) {
  const [query, setQuery] = useState('');
  const normalizedQuery = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const visibleAuthors = useMemo(() => authors.filter((author) => !normalizedQuery || `${author.name} ${author.period || ''} ${author.role || ''} ${author.tag || ''}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(normalizedQuery)), [authors, normalizedQuery]);
  const featured = visibleAuthors.filter((author) => author.active !== false).slice(0, 3);
  const getBookCount = (name: string) => books.filter((book) => book.author.toLowerCase().includes(name.toLowerCase())).length;

  return (
    <div className="min-h-screen bg-library-cream text-library-ink">
      <LibrarySidebar activePage={activePage} onNavigate={onNavigate} onLogout={onLogout} student={student} userRole="student" isOpen={sidebarOpen} onClose={onSidebarClose} />
      <main className="min-h-screen lg:pl-[286px]">
        <header className="sticky top-0 z-20 border-b border-orange-100 bg-white/90 px-5 py-4 backdrop-blur lg:px-10"><div className="mx-auto flex max-w-7xl items-center gap-3"><button type="button" onClick={onSidebarOpen} className="rounded-xl bg-library-green px-3 py-2 text-sm font-bold text-white lg:hidden">☰</button><div className="relative flex-1"><Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-library-muted" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar autor, período ou estilo..." className="w-full rounded-xl border border-transparent bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-library-green/30 focus:ring-4 focus:ring-library-green/10" /></div></div></header>
        <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 lg:px-10">
          <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-library-green to-emerald-900 px-7 py-10 text-white shadow-[0_18px_45px_rgba(22,101,52,0.2)] lg:px-12"><div className="relative z-10 max-w-2xl"><span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold"><Feather className="h-3.5 w-3.5 text-library-orange" /> Banco de autores</span><h1 className="mt-5 text-3xl font-black sm:text-5xl">Conheça quem escreve as histórias</h1><p className="mt-4 text-sm leading-6 text-emerald-50 sm:text-base">Explore autores, obras e frases que marcaram a literatura.</p></div><div className="absolute -right-12 -top-24 text-[13rem] opacity-10">✒️</div></section>

          <div className="flex items-center justify-between"><div><h2 className="text-xl font-black sm:text-2xl">Autores em destaque</h2><p className="mt-1 text-sm text-library-muted">Personalidades selecionadas pela biblioteca.</p></div><span className="hidden items-center gap-1 text-xs text-library-muted sm:flex"><Users className="h-4 w-4 text-library-orange" /> {visibleAuthors.length} autores</span></div>
          {featured.length > 0 && <div className="grid gap-5 md:grid-cols-3">{featured.map((author, index) => <button key={author.id} type="button" onClick={() => onSelectAuthor?.(author)} className="group relative overflow-hidden rounded-2xl border border-orange-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl"><div className="absolute right-4 top-4 rounded-full bg-orange-50 px-2 py-1 text-[10px] font-bold text-library-orange">0{index + 1}</div><div className="flex items-center gap-4"><AuthorPhoto author={author} className="h-20 w-20 rounded-2xl object-cover ring-4 ring-emerald-50" fallbackClassName="h-20 w-20 rounded-2xl ring-4 ring-emerald-50" /><div><span className="text-[10px] font-bold uppercase tracking-wide text-library-green">{author.tag || 'Autor em destaque'}</span><h3 className="mt-1 text-lg font-black">{author.name}</h3><p className="text-xs text-library-muted">{author.period || author.role || 'Literatura'}</p></div></div><p className="mt-5 line-clamp-3 text-sm italic leading-6 text-library-muted">“{author.featuredQuote}”</p><span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-library-green">Ver perfil <ArrowUpRight className="h-3.5 w-3.5" /></span></button>)}</div>}

          <section><div className="mb-4 flex items-center justify-between"><div><h2 className="text-xl font-black">Todos os autores</h2><p className="mt-1 text-sm text-library-muted">Pesquise pelo nome ou pelo período literário.</p></div></div>{visibleAuthors.length > 0 ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{visibleAuthors.map((author) => <button key={author.id} type="button" onClick={() => onSelectAuthor?.(author)} className="group flex items-center gap-4 rounded-2xl border border-orange-100 bg-white p-4 text-left shadow-sm transition hover:border-library-green/40 hover:shadow-md"><AuthorPhoto author={author} className="h-16 w-16 rounded-xl object-cover" fallbackClassName="h-16 w-16 rounded-xl" /><div className="min-w-0 flex-1"><h3 className="truncate font-bold">{author.name}</h3><p className="mt-1 truncate text-xs text-library-muted">{author.period || author.role || 'Autor'}</p><span className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-library-green"><BookOpen className="h-3 w-3" /> {getBookCount(author.name)} livro(s) no acervo</span></div><ArrowUpRight className="h-4 w-4 shrink-0 text-library-muted transition group-hover:text-library-orange" /></button>)}</div> : <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center"><Sparkles className="mx-auto h-8 w-8 text-library-orange" /><p className="mt-3 text-sm text-library-muted">Nenhum autor encontrado para a busca.</p></div>}</section>
        </div>
      </main>
    </div>
  );
}

export default LibraryAuthors;
