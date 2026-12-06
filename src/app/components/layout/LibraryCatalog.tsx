import React, { useMemo, useState } from 'react';
import { BookOpen, Filter, Grid3X3, List, Search, SlidersHorizontal, Star, X } from 'lucide-react';
import type { Book, Student } from '../../types';
import LibrarySidebar, { type LibraryPage } from './LibrarySidebar';

interface LibraryCatalogProps {
  books: Book[];
  student?: Student | null;
  activePage?: LibraryPage;
  sidebarOpen?: boolean;
  onSidebarOpen?: () => void;
  onSidebarClose?: () => void;
  onNavigate: (page: LibraryPage) => void;
  onLogout?: () => void;
  onSelectBook?: (book: Book) => void;
}

const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function LibraryCatalog({
  books,
  student,
  activePage = 'catalogo',
  sidebarOpen = true,
  onSidebarOpen,
  onSidebarClose,
  onNavigate,
  onLogout,
  onSelectBook,
}: LibraryCatalogProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todas');
  const [availability, setAvailability] = useState('Todos');
  const [sort, setSort] = useState('relevancia');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const categories = useMemo(() => ['Todas', ...Array.from(new Set(books.map((book) => book.category).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'pt-BR'))], [books]);

  const filteredBooks = useMemo(() => {
    const search = normalize(query.trim());
    const result = books.filter((book) => {
      const searchable = normalize(`${book.title} ${book.author} ${book.category} ${book.synopsis || ''}`);
      const matchesQuery = !search || searchable.includes(search);
      const matchesCategory = category === 'Todas' || book.category === category;
      const matchesAvailability = availability === 'Todos' || (availability === 'Disponíveis' ? Number(book.availableCopies || 0) > 0 : Number(book.availableCopies || 0) === 0);
      return matchesQuery && matchesCategory && matchesAvailability;
    });

    return [...result].sort((a, b) => {
      if (sort === 'titulo') return a.title.localeCompare(b.title, 'pt-BR');
      if (sort === 'avaliacao') return Number(b.rating || 0) - Number(a.rating || 0);
      if (sort === 'recentes') return Number(b.year || 0) - Number(a.year || 0);
      return Number(b.featured || false) - Number(a.featured || false);
    });
  }, [availability, books, category, query, sort]);

  return (
    <div className="min-h-screen bg-library-cream text-library-ink">
      <LibrarySidebar activePage={activePage} onNavigate={onNavigate} onLogout={onLogout} student={student} userRole="student" isOpen={sidebarOpen} onClose={onSidebarClose} />
      <main className="min-h-screen lg:pl-[286px]">
        <header className="sticky top-0 z-20 border-b border-orange-100 bg-white/90 px-5 py-4 backdrop-blur lg:px-10">
          <div className="mx-auto flex max-w-7xl items-center gap-3">
            <button type="button" onClick={onSidebarOpen} className="rounded-xl bg-library-green px-3 py-2 text-sm font-bold text-white lg:hidden">☰</button>
            <form className="relative flex-1" onSubmit={(event) => event.preventDefault()}>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-library-muted" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar título, autor ou categoria..." className="w-full rounded-xl border border-transparent bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-library-green/30 focus:ring-4 focus:ring-library-green/10" />
            </form>
            <button type="button" onClick={() => setFiltersOpen((value) => !value)} className="inline-flex items-center gap-2 rounded-xl border border-orange-100 bg-white px-3 py-3 text-sm font-semibold text-library-green shadow-sm lg:hidden"><SlidersHorizontal className="h-4 w-4" /> Filtros</button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-7 px-5 py-8 lg:px-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><span className="text-xs font-bold uppercase tracking-[0.16em] text-library-orange">Acervo da biblioteca</span><h1 className="mt-2 text-3xl font-black sm:text-4xl">Catálogo de livros</h1><p className="mt-2 text-sm text-library-muted">Explore {books.length} livros e encontre sua próxima leitura.</p></div>
            <div className="flex items-center gap-2 rounded-xl bg-white p-1 shadow-sm"><button type="button" onClick={() => setView('grid')} className={`rounded-lg p-2 ${view === 'grid' ? 'bg-library-green text-white' : 'text-library-muted'}`} aria-label="Visualização em grade"><Grid3X3 className="h-4 w-4" /></button><button type="button" onClick={() => setView('list')} className={`rounded-lg p-2 ${view === 'list' ? 'bg-library-green text-white' : 'text-library-muted'}`} aria-label="Visualização em lista"><List className="h-4 w-4" /></button></div>
          </div>

          <div className={`rounded-2xl border border-orange-100 bg-white p-4 shadow-sm ${filtersOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
              <div className="flex items-center gap-2 text-sm font-bold text-library-green"><Filter className="h-4 w-4" /> Filtrar por</div>
              <label className="flex-1"><span className="mb-1 block text-[11px] font-semibold text-library-muted">Categoria</span><select value={category} onChange={(event) => setCategory(event.target.value)} className="w-full rounded-xl border border-orange-100 bg-library-cream px-3 py-2.5 text-sm outline-none focus:border-library-green"><option value="Todas">Todas as categorias</option>{categories.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label>
              <label className="flex-1"><span className="mb-1 block text-[11px] font-semibold text-library-muted">Disponibilidade</span><select value={availability} onChange={(event) => setAvailability(event.target.value)} className="w-full rounded-xl border border-orange-100 bg-library-cream px-3 py-2.5 text-sm outline-none focus:border-library-green"><option>Todos</option><option>Disponíveis</option><option>Indisponíveis</option></select></label>
              <label className="flex-1"><span className="mb-1 block text-[11px] font-semibold text-library-muted">Ordenar por</span><select value={sort} onChange={(event) => setSort(event.target.value)} className="w-full rounded-xl border border-orange-100 bg-library-cream px-3 py-2.5 text-sm outline-none focus:border-library-green"><option value="relevancia">Relevância</option><option value="titulo">Título</option><option value="avaliacao">Avaliação</option><option value="recentes">Ano de publicação</option></select></label>
              <button type="button" onClick={() => { setQuery(''); setCategory('Todas'); setAvailability('Todos'); setSort('relevancia'); }} className="mt-5 inline-flex items-center justify-center gap-1 text-xs font-bold text-library-orange hover:underline"><X className="h-3.5 w-3.5" /> Limpar</button>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm"><span className="text-library-muted"><strong className="text-library-ink">{filteredBooks.length}</strong> resultado(s) encontrado(s)</span><span className="hidden items-center gap-2 text-xs text-library-muted sm:flex"><BookOpen className="h-4 w-4 text-library-orange" /> Acervo atualizado</span></div>

          {filteredBooks.length > 0 ? <div className={view === 'grid' ? 'grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5' : 'space-y-3'}>{filteredBooks.map((book) => <button key={book.id} type="button" onClick={() => onSelectBook?.(book)} className={view === 'grid' ? 'group overflow-hidden rounded-2xl border border-orange-100 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl' : 'group flex w-full gap-4 rounded-2xl border border-orange-100 bg-white p-3 text-left shadow-sm transition hover:border-library-green/40 hover:shadow-md'}><div className={view === 'grid' ? 'relative overflow-hidden bg-orange-50' : 'relative h-28 w-20 shrink-0 overflow-hidden rounded-xl bg-orange-50'}><img src={book.cover} alt={book.title} className={view === 'grid' ? 'h-56 w-full object-cover transition duration-500 group-hover:scale-105' : 'h-full w-full object-cover'} />{book.featured && <span className="absolute left-2 top-2 rounded-full bg-library-orange px-2 py-1 text-[9px] font-bold text-white">Destaque</span>}</div><div className={view === 'grid' ? 'p-3' : 'flex min-w-0 flex-1 flex-col justify-center'}><span className="text-[10px] font-bold uppercase tracking-wide text-library-green">{book.category}</span><h2 className="mt-1 line-clamp-2 text-sm font-bold">{book.title}</h2><p className="mt-1 truncate text-xs text-library-muted">{book.author}</p><div className="mt-2 flex items-center justify-between gap-2 text-[10px]"><span className="inline-flex items-center gap-1 text-amber-600"><Star className="h-3 w-3 fill-current" /> {book.rating || 'Novo'}</span><span className={Number(book.availableCopies || 0) > 0 ? 'font-semibold text-emerald-600' : 'font-semibold text-rose-500'}>{Number(book.availableCopies || 0) > 0 ? 'Disponível' : 'Indisponível'}</span></div></div></button>)}</div> : <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-12 text-center"><Search className="mx-auto h-9 w-9 text-library-orange" /><h2 className="mt-3 font-bold">Nenhum livro encontrado</h2><p className="mt-1 text-sm text-library-muted">Tente mudar os termos da busca ou remover algum filtro.</p></div>}
        </div>
      </main>
    </div>
  );
}

export default LibraryCatalog;
