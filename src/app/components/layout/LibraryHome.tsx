import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Clock3,
  Flame,
  Heart,
  Library,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import type { Book, Loan, Student } from '../../types';
import NewsBanner from '../NewsBanner';
import LibrarySidebar, { type LibraryPage } from './LibrarySidebar';

interface LibraryHomeProps {
  student?: Student | null;
  books: Book[];
  loans?: Loan[];
  activePage?: LibraryPage;
  sidebarOpen?: boolean;
  onSidebarOpen?: () => void;
  onSidebarClose?: () => void;
  onNavigate: (page: LibraryPage) => void;
  onLogout?: () => void;
  onOpenCatalog: () => void;
  onOpenBook?: (book: Book) => void;
  onSearch?: (query: string) => void;
}

const categories = [
  { label: 'Aventura', icon: '🗺️', color: 'bg-orange-100 text-orange-800', aliases: ['aventura'] },
  { label: 'Fantasia', icon: '✨', color: 'bg-emerald-100 text-emerald-800', aliases: ['fantasia'] },
  { label: 'Romance', icon: '💌', color: 'bg-orange-50 text-orange-800', aliases: ['romance'] },
  { label: 'Mistério', icon: '🔍', color: 'bg-slate-100 text-slate-700', aliases: ['misterio', 'suspense'] },
  { label: 'Infantil', icon: '🧸', color: 'bg-lime-100 text-lime-800', aliases: ['infantil'] },
];

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function getBookSearchText(book: Book) {
  return normalize(`${book.title} ${book.author} ${book.category} ${book.synopsis || ''}`);
}

function getProgress(index: number) {
  return [68, 42, 27][index] || 35;
}

export function LibraryHome({
  student,
  books,
  loans = [],
  activePage = 'inicio',
  sidebarOpen = true,
  onSidebarOpen,
  onSidebarClose,
  onNavigate,
  onLogout,
  onOpenCatalog,
  onOpenBook,
  onSearch,
}: LibraryHomeProps) {
  const preferredTypes = Array.isArray(student?.bookTypes) ? student.bookTypes : [];
  const firstName = student?.name?.split(/\s+/)[0] || 'leitor';

  const suggestions = useMemo(() => {
    if (preferredTypes.length === 0) {
      return books.filter((book) => book.featured || book.status === 'disponivel').slice(0, 6);
    }

    const matches = books.filter((book) => {
      const searchable = getBookSearchText(book);
      return preferredTypes.some((type) => {
        const preference = normalize(type);
        const aliases: Record<string, string[]> = {
          'ficcao cientifica': ['ficcao', 'ciencia'],
          'desenvolvimento pessoal': ['autoajuda', 'desenvolvimento'],
          biografias: ['biografia'],
          quadrinhos: ['quadrinho', 'hq'],
        };
        return searchable.includes(preference) || (aliases[preference] || []).some((alias) => searchable.includes(alias));
      });
    });

    return (matches.length > 0 ? matches : books).slice(0, 6);
  }, [books, preferredTypes]);

  const continueReading = useMemo(() => {
    const active = loans.filter((loan) => ['ativo', 'em_andamento', 'atrasado'].includes(loan.status));
    return active.slice(0, 2).map((loan) => ({
      loan,
      book: books.find((book) => book.title === loan.bookTitle),
    }));
  }, [books, loans]);

  const availableBooks = books.filter((book) => Number(book.availableCopies || 0) > 0).length;
  const totalReadings = loans.length;

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSearch?.(String(form.get('query') || ''));
    onNavigate('catalogo');
  };

  return (
    <div className="min-h-screen bg-library-cream text-library-ink">
      <LibrarySidebar
        activePage={activePage}
        onNavigate={onNavigate}
        onLogout={onLogout}
        student={student}
        userRole="student"
        isOpen={sidebarOpen}
        onClose={onSidebarClose}
      />

      <main className="min-h-screen lg:pl-[286px]">
        <header className="sticky top-0 z-20 border-b border-orange-100 bg-white/90 px-5 py-4 backdrop-blur lg:px-10">
          <div className="mx-auto flex max-w-7xl items-center gap-4">
            <button
              type="button"
              onClick={onSidebarOpen}
              className="rounded-xl bg-library-green px-3 py-2 text-sm font-bold text-white lg:hidden"
              aria-label="Abrir menu"
            >
              ☰
            </button>

            <form onSubmit={submitSearch} className="relative hidden max-w-2xl flex-1 md:block">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-library-muted" />
              <input
                name="query"
                type="search"
                placeholder="Buscar livros, autores ou categorias..."
                className="w-full rounded-xl border border-transparent bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-library-green/30 focus:ring-4 focus:ring-library-green/10"
              />
            </form>

            <div className="ml-auto flex items-center gap-3">
              <button type="button" className="relative rounded-xl p-2 text-library-muted transition hover:bg-orange-50" aria-label="Notificações">
                <span className="text-lg">♧</span>
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-library-orange" />
              </button>
              <div className="hidden text-right sm:block">
                <strong className="block text-sm">{student?.name || 'Visitante'}</strong>
                <span className="text-xs text-library-muted">Área do aluno</span>
              </div>
              {student?.avatar ? (
                <img src={student.avatar} alt={student.name} className="h-10 w-10 rounded-full border-2 border-orange-200 object-cover" />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-library-green text-xs font-bold text-white">{firstName.slice(0, 2).toUpperCase()}</div>
              )}
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-10 px-5 py-8 lg:px-10">
          <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-library-green via-emerald-700 to-emerald-900 px-7 py-10 text-white shadow-[0_18px_45px_rgba(22,101,52,0.22)] lg:px-12 lg:py-14">
            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-50">
                <Sparkles className="h-3.5 w-3.5 text-library-orange" /> Biblioteca Maria Quitéria
              </div>
              <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-5xl">Olá, {firstName}!</h1>
              <p className="mt-4 max-w-xl text-sm leading-6 text-emerald-50 sm:text-base">
                Encontre uma nova história para ler hoje e continue sua jornada pelo conhecimento.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button type="button" onClick={onOpenCatalog} className="inline-flex items-center gap-2 rounded-xl bg-library-orange px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-500">
                  Explorar catálogo <ArrowRight className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => onNavigate('meu_historico')} className="rounded-xl border border-white/30 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10">
                  Meu histórico
                </button>
              </div>
            </div>
            <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full border border-white/15" />
            <div className="absolute -bottom-48 right-24 h-96 w-96 rounded-full border border-white/15" />
            <div className="absolute right-14 top-10 hidden text-8xl opacity-20 lg:block">📚</div>
          </section>

          <NewsBanner />

          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'Livros disponíveis', value: availableBooks, icon: Library, color: 'text-library-green', bg: 'bg-emerald-50' },
              { label: 'Minhas leituras', value: totalReadings, icon: BookMarked, color: 'text-library-orange', bg: 'bg-orange-50' },
              { label: 'Em andamento', value: continueReading.length, icon: Clock3, color: 'text-amber-600', bg: 'bg-amber-50' },
              { label: 'Favoritos', value: '—', icon: Heart, color: 'text-rose-600', bg: 'bg-rose-50' },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="rounded-2xl border border-orange-100 bg-white p-4 shadow-[0_8px_24px_rgba(92,21,42,0.05)] sm:p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-library-muted">{stat.label}</span>
                    <span className={`rounded-xl p-2 ${stat.bg}`}><Icon className={`h-4 w-4 ${stat.color}`} /></span>
                  </div>
                  <strong className="mt-3 block text-2xl font-black text-library-ink">{stat.value}</strong>
                </div>
              );
            })}
          </section>

          <section>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div><h2 className="text-xl font-black sm:text-2xl">Explore por categoria</h2><p className="mt-1 text-sm text-library-muted">Encontre histórias que combinam com você.</p></div>
              <button type="button" onClick={onOpenCatalog} className="hidden text-sm font-bold text-library-green hover:underline sm:block">Ver categorias</button>
            </div>
            <div className="scrollbar-none flex gap-3 overflow-x-auto pb-2">
              {categories.map((category) => (
                <button key={category.label} type="button" onClick={onOpenCatalog} className={`min-w-36 rounded-2xl p-5 text-left transition hover:-translate-y-1 hover:shadow-md ${category.color}`}>
                  <span className="text-2xl">{category.icon}</span>
                  <strong className="mt-4 block text-sm">{category.label}</strong>
                  <span className="mt-1 block text-xs opacity-70">Explorar livros <ChevronRight className="inline h-3 w-3" /></span>
                </button>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-xl font-black sm:text-2xl"><Sparkles className="h-5 w-5 text-library-orange" /> Sugestões para você</h2>
                <p className="mt-1 text-sm text-library-muted">{preferredTypes.length > 0 ? `Recomendações de ${preferredTypes.join(', ')}.` : 'Destaques selecionados para você.'}</p>
              </div>
              <button type="button" onClick={onOpenCatalog} className="text-sm font-bold text-library-green hover:underline">Ver todos</button>
            </div>
            {suggestions.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {suggestions.map((book) => (
                  <button key={book.id} type="button" onClick={() => (onOpenBook ? onOpenBook(book) : onOpenCatalog())} className="group overflow-hidden rounded-2xl border border-orange-100 bg-white text-left shadow-[0_8px_24px_rgba(92,21,42,0.06)] transition hover:-translate-y-1 hover:shadow-xl">
                    <div className="relative overflow-hidden bg-orange-50">
                      <img src={book.cover} alt={book.title} className="h-48 w-full object-cover transition duration-500 group-hover:scale-105" />
                      {book.featured && <span className="absolute left-2 top-2 rounded-full bg-library-orange px-2 py-1 text-[9px] font-bold text-white"><Flame className="mr-1 inline h-3 w-3" /> Destaque</span>}
                    </div>
                    <div className="p-3">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-library-green">{book.category}</span>
                      <h3 className="mt-1 line-clamp-2 text-sm font-bold text-library-ink">{book.title}</h3>
                      <p className="mt-1 truncate text-xs text-library-muted">{book.author}</p>
                      <div className="mt-2 flex items-center gap-1 text-[10px] text-amber-600"><Star className="h-3 w-3 fill-current" /> {book.rating || 'Novo'}</div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-8 text-center text-sm text-library-muted">Nenhum livro disponível para exibir no momento.</div>
            )}
          </section>

          <section>
            <div className="mb-4 flex items-end justify-between"><div><h2 className="text-xl font-black sm:text-2xl">Continue lendo</h2><p className="mt-1 text-sm text-library-muted">Retome seus livros em andamento.</p></div><button type="button" onClick={() => onNavigate('meu_historico')} className="text-sm font-bold text-library-green hover:underline">Meu histórico</button></div>
            {continueReading.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {continueReading.map(({ loan, book }, index) => (
                  <button key={loan.id} type="button" onClick={() => (book && onOpenBook ? onOpenBook(book) : onNavigate('meu_historico'))} className="flex gap-4 rounded-2xl border border-orange-100 bg-white p-4 text-left shadow-[0_8px_24px_rgba(92,21,42,0.06)] transition hover:-translate-y-0.5 hover:shadow-lg">
                    {book?.cover || loan.bookCover ? <img src={book?.cover || loan.bookCover} alt={loan.bookTitle} className="h-28 w-20 shrink-0 rounded-xl object-cover" /> : <div className="flex h-28 w-20 shrink-0 items-center justify-center rounded-xl bg-orange-50"><BookOpen className="h-7 w-7 text-library-orange" /></div>}
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div><span className="text-[10px] font-bold uppercase tracking-wide text-library-green">{loan.status === 'atrasado' ? 'Atrasado' : 'Em andamento'}</span><h3 className="mt-1 truncate font-bold">{loan.bookTitle}</h3><p className="truncate text-xs text-library-muted">{loan.bookAuthor}</p></div>
                      <div><div className="mb-1 flex justify-between text-[10px] text-library-muted"><span>Progresso</span><span>{getProgress(index)}%</span></div><div className="h-2 rounded-full bg-orange-100"><div className="h-2 rounded-full bg-gradient-to-r from-library-green to-library-orange" style={{ width: `${getProgress(index)}%` }} /></div><span className="mt-2 block text-[10px] text-library-muted"><CalendarDays className="mr-1 inline h-3 w-3" /> Devolução: {loan.returnDate}</span></div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-8 text-center"><BookOpen className="mx-auto h-8 w-8 text-library-orange" /><h3 className="mt-3 font-bold">Você ainda não tem leituras em andamento</h3><p className="mt-1 text-sm text-library-muted">Explore o catálogo e escolha seu próximo livro.</p><button type="button" onClick={onOpenCatalog} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-library-green px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700">Ver livros disponíveis <ArrowRight className="h-4 w-4" /></button></div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default LibraryHome;
