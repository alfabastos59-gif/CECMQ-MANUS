// @ts-nocheck
import React, { useMemo, useState, useEffect } from 'react';
import {
  ArrowUpRight,
  Feather,
  Search,
  X,
  Star,
  BookOpen,
  Library,
  Check,
  Users,
  SlidersHorizontal,
  Grid2X2,
  Heart,
  Sparkles,
  Mountain,
  UserRound,
  Atom,
  GraduationCap,
  Landmark,
  ChevronDown,
  Quote,
  ArrowUp,
} from 'lucide-react';
import { AuthorPortrait } from './AuthorPortrait';
import { AuthorDetailDialog } from './AuthorDetailDialog';
import { filterAuthors, listAuthorNationalities, type Author } from './authorFunctions';
import {
  getStoredAuthors,
  addAuthor,
  updateAuthor,
  toggleFavoriteAuthor,
  subscribeToAuthorsUpdate,
  findBooksForAuthor,
} from './authorsDatabase';
import { INITIAL_BOOKS } from '../../app/data/mockData';
import { AuthorModal } from '../../app/components/AuthorModal';
import { Header } from '../../app/components/Header';
import { toast } from 'sonner';
import { Book } from '../../app/types';

const QUICK_FILTERS = [
  { id: 'all', label: 'Todos', icon: Grid2X2, tone: 'bg-[#fffaf0] text-[#087f86]' },
  { id: 'with_books', label: 'Com livros', icon: Library, tone: 'bg-[#2dbb7c] text-white' },
  { id: 'brazilian', label: 'Literatura brasileira', icon: Landmark, tone: 'bg-[#f6aa34] text-white' },
  { id: 'favorites', label: 'Favoritos', icon: Heart, tone: 'bg-[#ed72a9] text-white' },
] as const;

const NATIONALITY_COLORS = ['bg-[#9f5de4]', 'bg-[#f05b64]', 'bg-[#2dbb7c]', 'bg-[#3e8be5]', 'bg-[#ed72a9]', 'bg-[#18a6aa]'];
const NATIONALITY_ICONS = [Feather, Heart, Sparkles, Mountain, UserRound, Atom];

export function AuthorsPage() {
  const [authorsList, setAuthorsList] = useState<Author[]>(() => getStoredAuthors());
  const [search, setSearch] = useState('');
  const [nationality, setNationality] = useState('Todas');
  const [letter, setLetter] = useState('Todas');
  const [filterMode, setFilterMode] = useState<'all' | 'with_books' | 'favorites' | 'brazilian'>('all');
  const [sortBy, setSortBy] = useState<'name_asc' | 'name_desc' | 'quotes_count' | 'period'>('name_asc');
  const [selectedAuthor, setSelectedAuthor] = useState<Author | null>(null);
  const [authorToEdit, setAuthorToEdit] = useState<Author | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [catalogBooks, setCatalogBooks] = useState<Book[]>(INITIAL_BOOKS);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('cecmq_books');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) setCatalogBooks(parsed);
      }
    } catch {}
    const unsubscribe = subscribeToAuthorsUpdate(() => setAuthorsList(getStoredAuthors()));
    return () => unsubscribe();
  }, []);

  const nationalities = useMemo(() => listAuthorNationalities(), [authorsList]);
  const favoritesCount = useMemo(() => authorsList.filter((author) => author.isFavorite).length, [authorsList]);
  const authors = useMemo(() => {
    const natFilter = filterMode === 'brazilian' ? 'Brasileira' : nationality;
    return filterAuthors({
      search,
      nationality: natFilter,
      letter,
      onlyFavorites: filterMode === 'favorites',
      onlyWithBooks: filterMode === 'with_books',
      booksCatalog: catalogBooks,
      sortBy,
    });
  }, [authorsList, search, nationality, letter, filterMode, sortBy, catalogBooks]);
  const bookCountMap = useMemo(() => {
    const map = new Map<string, number>();
    authorsList.forEach((author) => map.set(author.id, findBooksForAuthor(author.name, catalogBooks).length));
    return map;
  }, [authorsList, catalogBooks]);
  const authorsWithBooksTotal = useMemo(() => [...bookCountMap.values()].filter((count) => count > 0).length, [bookCountMap]);

  const clearFilters = () => {
    setSearch('');
    setNationality('Todas');
    setLetter('Todas');
    setFilterMode('all');
    setSortBy('name_asc');
  };

  const handleSaveAuthor = (authorData: any) => {
    if (authorToEdit) {
      updateAuthor(authorToEdit.id, authorData);
      toast.success(`Autor "${authorData.name}" atualizado no banco de dados!`);
      if (selectedAuthor?.id === authorToEdit.id) setSelectedAuthor({ ...selectedAuthor, ...authorData });
    } else {
      const created = addAuthor(authorData);
      toast.success(`Autor "${created.name}" cadastrado com sucesso!`);
    }
    setIsEditModalOpen(false);
    setAuthorToEdit(null);
    setAuthorsList(getStoredAuthors());
  };

  const handleQuickFavorite = (event: React.MouseEvent, id: string) => {
    event.stopPropagation();
    const isNowFavorite = toggleFavoriteAuthor(id);
    setAuthorsList(getStoredAuthors());
    if (isNowFavorite) toast.success('Autor adicionado aos favoritos!');
  };

  return (
    <div className="mq-shell-offset relative min-h-screen overflow-x-hidden bg-[#075b60] px-0 pb-10 pt-16 text-[#254b4d] selection:bg-[#ffd23f] selection:text-[#173c3d] md:ml-72 md:pt-0">
      <Header
        activeTab="inicio"
        setActiveTab={(tab) => {
          window.location.href = tab === 'inicio' ? '/' : `/?tab=${tab}`;
        }}
        onOpenDesignSystem={() => {}}
        searchQuery=""
        setSearchQuery={() => {}}
        session={{ role: 'guest' }}
        onOpenLogin={() => { window.location.href = '/'; }}
        onLogout={() => {}}
      />
      <main className="mx-auto w-full max-w-[1600px] overflow-hidden rounded-b-[2rem] bg-[#075b60] px-4 py-5 shadow-2xl sm:px-8 sm:py-7">
        <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-[#ffd14a] opacity-90 blur-[1px]" />
        <div className="pointer-events-none absolute -bottom-20 -right-16 h-64 w-64 rounded-full bg-[#ffd14a] opacity-90" />

        <section className="relative z-10 mb-5 flex flex-col gap-4 rounded-[1.75rem] bg-[#064c51]/70 p-5 text-white sm:p-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b8f2df]">Biblioteca Maria Quitéria</p>
            <h1 className="mt-1 text-3xl font-black sm:text-4xl">Autores</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-[#d6f6eb]">Explore biografias, citações e autores relacionados ao acervo literário da biblioteca.</p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#087f86] px-4 py-2 text-xs font-bold text-white shadow-md">
            <Users className="h-4 w-4" /> {authorsList.length.toLocaleString('pt-BR')} autores catalogados
          </div>
        </section>

        <section className="relative z-10 rounded-[1.75rem] bg-[#0a6a6b] p-4 shadow-lg sm:p-5">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
            <div className="flex min-h-12 flex-1 items-center gap-3 rounded-full border-4 border-[#f7f0df] bg-[#fffaf0] px-5 text-[#345657] shadow-lg">
              <Search className="h-5 w-5 shrink-0" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por autor, profissão, nacionalidade ou citação..." className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-[#718383]" aria-label="Buscar autores" />
              {search && <button type="button" onClick={() => setSearch('')} className="text-[#087f86]" aria-label="Limpar busca"><X className="h-5 w-5" /></button>}
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="sr-only" htmlFor="author-sort">Ordenação</label>
              <select id="author-sort" value={sortBy} onChange={(event) => setSortBy(event.target.value as any)} className="min-h-12 rounded-full border-0 bg-[#087f86] px-4 text-sm font-extrabold text-white outline-none focus:ring-4 focus:ring-[#b8f2df]/50">
                <option value="name_asc">Nome A–Z</option>
                <option value="name_desc">Nome Z–A</option>
                <option value="quotes_count">Mais citações</option>
                <option value="period">Época / período</option>
              </select>
              <button type="button" onClick={() => document.getElementById('author-filters')?.scrollIntoView({ behavior: 'smooth', block: 'center' })} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#087f86] px-5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#09969d]"><SlidersHorizontal className="h-4 w-4" /> Filtros <ChevronDown className="h-4 w-4" /></button>
            </div>
          </div>

          <div id="author-filters" className="mt-4 flex gap-2 overflow-x-auto pb-2">
            {QUICK_FILTERS.map(({ id, label, icon: Icon, tone }) => {
              const active = filterMode === id;
              const count = id === 'all' ? authorsList.length : id === 'with_books' ? authorsWithBooksTotal : id === 'favorites' ? favoritesCount : authorsList.filter((author) => author.nationality === 'Brasileira').length;
              return <button key={id} type="button" onClick={() => { setFilterMode(id); if (id === 'all') setNationality('Todas'); }} className={`inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold shadow-sm transition hover:brightness-110 ${tone} ${active ? 'ring-4 ring-[#fff4c9]' : 'opacity-90'}`}><Icon className="h-4 w-4" /> {label} ({count})</button>;
            })}
            {nationalities.slice(0, 8).map((item, index) => { const Icon = NATIONALITY_ICONS[index % NATIONALITY_ICONS.length]; const active = nationality === item && filterMode !== 'brazilian'; return <button key={item} type="button" onClick={() => { setNationality(active ? 'Todas' : item); setFilterMode('all'); }} className={`inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:brightness-110 ${NATIONALITY_COLORS[index % NATIONALITY_COLORS.length]} ${active ? 'ring-4 ring-[#fff4c9]' : ''}`}><Icon className="h-4 w-4" /> {item}</button>; })}
          </div>
        </section>

        <section className="relative z-10 mt-5 flex flex-col gap-3 text-white sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b8f2df]">Acervo de autores</p><h2 className="mt-1 text-2xl font-black sm:text-3xl">Autores em destaque</h2></div>
          <span className="w-fit rounded-full bg-[#064c51]/70 px-4 py-2 text-xs font-bold">Exibindo {authors.length.toLocaleString('pt-BR')} autores</span>
        </section>

        <nav aria-label="Índice alfabético" className="relative z-10 mt-4 flex gap-1 overflow-x-auto rounded-2xl bg-[#064c51]/75 p-2.5">
          {['Todas', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')].map((item) => <button key={item} type="button" onClick={() => setLetter(item)} className={`h-9 min-w-9 shrink-0 rounded-full px-3 text-xs font-bold transition ${letter === item ? 'bg-[#fffaf0] text-[#087f86] shadow-md' : 'text-[#c8eee4] hover:bg-[#087f86] hover:text-white'}`}>{item === 'Todas' ? 'Todos' : item}</button>)}
        </nav>

        {authors.length > 0 ? (
          <div className="relative z-10 mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {authors.map((author) => {
              const booksCount = bookCountMap.get(author.id) || 0;
              const quotesCount = (author.featuredQuote ? 1 : 0) + (author.additionalQuotes?.length || 0);
              return (
                <article key={author.id} role="button" tabIndex={0} onClick={() => setSelectedAuthor(author)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelectedAuthor(author); } }} className="group flex min-h-[410px] cursor-pointer flex-col overflow-hidden rounded-[1.25rem] bg-[#fff8e9] text-[#254b4d] shadow-xl transition duration-200 hover:-translate-y-1 hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-[#ffd23f]/80">
                  <div className="relative overflow-hidden">
                    <AuthorPortrait author={author} className="h-56 rounded-none bg-[#e8dfcf]" />
                    <button type="button" onClick={(event) => handleQuickFavorite(event, author.id)} className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition ${author.isFavorite ? 'border-[#ffd23f] bg-[#ffd23f]/90 text-[#6b4210]' : 'border-white/60 bg-black/40 text-white hover:bg-[#ffd23f] hover:text-[#6b4210]'}`} title={author.isFavorite ? 'Remover dos favoritos' : 'Favoritar autor'}><Star className={`h-4 w-4 ${author.isFavorite ? 'fill-current' : ''}`} /></button>
                    {booksCount > 0 && <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#16b978]/95 px-2.5 py-1 text-[10px] font-black text-white shadow"><BookOpen className="h-3 w-3" /> {booksCount} {booksCount === 1 ? 'livro' : 'livros'} no acervo</span>}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#168b91]"><span className="truncate">{author.nationality || 'Literatura Universal'}</span>{author.period && <span className="shrink-0 text-[#6d7771]">{author.period}</span>}</div>
                    <h3 className="mt-2 line-clamp-2 text-xl font-black leading-tight text-[#254b4d]">{author.name}</h3>
                    <p className="mt-1 line-clamp-1 text-xs text-[#6d7771]">{author.role || 'Escritor(a)'}</p>
                    {author.featuredQuote ? <blockquote className="mt-3 line-clamp-3 border-l-2 border-[#f6aa34] pl-3 text-xs italic leading-relaxed text-[#526b69]">“{author.featuredQuote}”</blockquote> : <div className="mt-3 flex items-center gap-2 text-xs text-[#8a9a94]"><Quote className="h-3.5 w-3.5" /> Sem citação em destaque</div>}
                    <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-[11px] text-[#6d7771]"><span className="inline-flex items-center gap-1"><Check className="h-3.5 w-3.5 text-[#16b978]" /> {quotesCount} {quotesCount === 1 ? 'citação' : 'citações'}</span><span className="font-mono text-[#9b61c9]">#{author.authorCode || 'AUT'}</span></div>
                    <span className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-[#087f86] px-4 py-2.5 text-xs font-extrabold text-white transition group-hover:bg-[#09969d]">Conhecer autor <ArrowUpRight className="h-4 w-4" /></span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="relative z-10 mt-5 rounded-2xl bg-[#fff8e9] p-10 text-center text-[#31585a] shadow-xl"><Feather className="mx-auto mb-4 h-10 w-10 text-[#f6aa34]" /><h2 className="text-2xl font-black">Nenhum autor encontrado</h2><p className="mx-auto mt-2 max-w-md text-sm">Não encontramos autores para os filtros selecionados. Tente ajustar a busca ou limpar os filtros.</p><button type="button" className="mt-5 rounded-full bg-[#087f86] px-5 py-3 text-sm font-extrabold text-white" onClick={clearFilters}>Limpar todos os filtros</button></div>
        )}

        <footer className="relative z-10 mt-8 flex flex-col items-center justify-between gap-3 rounded-2xl bg-[#064c51]/75 p-5 text-center text-xs text-[#c8eee4] sm:flex-row sm:text-left"><div><p className="font-bold text-white">Banco de Dados de Autores • Biblioteca Maria Quitéria</p><p className="mt-1">Biografias, citações e cruzamento com o acervo físico escolar.</p></div><button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="inline-flex items-center gap-1 rounded-full bg-[#087f86] px-4 py-2 font-bold text-white hover:bg-[#09969d]"><ArrowUp className="h-3.5 w-3.5" /> Voltar ao topo</button></footer>
      </main>

      <AuthorDetailDialog author={selectedAuthor} onClose={() => setSelectedAuthor(null)} onEditAuthor={(author) => { setSelectedAuthor(null); setAuthorToEdit(author); setIsEditModalOpen(true); }} onSelectBook={(book) => { window.location.href = `/?bookId=${book.id}`; }} />
      <AuthorModal isOpen={isEditModalOpen} onClose={() => { setIsEditModalOpen(false); setAuthorToEdit(null); }} onSave={handleSaveAuthor} authorToEdit={authorToEdit} />
    </div>
  );
}
