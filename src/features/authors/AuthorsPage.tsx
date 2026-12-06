// @ts-nocheck
import React, { useMemo, useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Feather,
  Search,
  X,
  Star,
  BookOpen,
  Library,
  Check,
  Quote
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AuthorPortrait } from './AuthorPortrait';
import { AuthorDetailDialog } from './AuthorDetailDialog';
import {
  filterAuthors,
  listAuthorNationalities,
  authorInitial,
  type Author
} from './authorFunctions';
import {
  getStoredAuthors,
  addAuthor,
  updateAuthor,
  toggleFavoriteAuthor,
  subscribeToAuthorsUpdate,
  findBooksForAuthor
} from './authorsDatabase';
import { INITIAL_BOOKS } from '../../app/data/mockData';
import { AuthorModal } from '../../app/components/AuthorModal';
import { toast } from 'sonner';
import { Book } from '../../app/types';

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
  
  // Livros do acervo carregados
  const [catalogBooks, setCatalogBooks] = useState<Book[]>(INITIAL_BOOKS);

  useEffect(() => {
    // Carrega livros do localStorage caso existam
    try {
      const stored = localStorage.getItem('cecmq_books');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCatalogBooks(parsed);
        }
      }
    } catch (e) {
      // fallback
    }

    // Assina atualizações do banco de autores
    const unsubscribe = subscribeToAuthorsUpdate(() => {
      setAuthorsList(getStoredAuthors());
    });
    return () => unsubscribe();
  }, []);

  const nationalities = useMemo(() => listAuthorNationalities(), [authorsList]);
  const favoritesCount = useMemo(() => authorsList.filter((a) => a.isFavorite).length, [authorsList]);

  // Aplica filtros e ordenações
  const authors = useMemo(() => {
    let onlyFavorites = filterMode === 'favorites';
    let onlyWithBooks = filterMode === 'with_books';
    let natFilter = nationality;
    if (filterMode === 'brazilian') {
      natFilter = 'Brasileira';
    }

    return filterAuthors({
      search,
      nationality: natFilter,
      letter,
      onlyFavorites,
      onlyWithBooks,
      booksCatalog: catalogBooks,
      sortBy
    });
  }, [authorsList, search, nationality, letter, filterMode, sortBy, catalogBooks]);

  // Contagem de livros no acervo para cada autor
  const bookCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of authorsList) {
      const bList = findBooksForAuthor(a.name, catalogBooks);
      map.set(a.id, bList.length);
    }
    return map;
  }, [authorsList, catalogBooks]);

  const authorsWithBooksTotal = useMemo(() => {
    let count = 0;
    for (const [, val] of bookCountMap.entries()) {
      if (val > 0) count++;
    }
    return count;
  }, [bookCountMap]);

  const handleSaveAuthor = (authorData: any) => {
    if (authorToEdit) {
      updateAuthor(authorToEdit.id, authorData);
      toast.success(`Autor "${authorData.name}" atualizado no banco de dados!`);
      // Se estava com o modal de detalhes aberto, atualiza
      if (selectedAuthor && selectedAuthor.id === authorToEdit.id) {
        setSelectedAuthor({ ...selectedAuthor, ...authorData });
      }
    } else {
      const created = addAuthor(authorData);
      toast.success(`Autor "${created.name}" cadastrado com sucesso!`);
    }
    setIsEditModalOpen(false);
    setAuthorToEdit(null);
    setAuthorsList(getStoredAuthors());
  };

  const handleQuickFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const isNowFav = toggleFavoriteAuthor(id);
    setAuthorsList(getStoredAuthors());
    if (isNowFav) {
      toast.success('Autor adicionado aos favoritos!');
    }
  };

  return (
    <div className="authors-page min-h-screen bg-[#120824] text-slate-100 selection:bg-amber-500 selection:text-black">
      {/* Cabeçalho da Página */}
      <header className="sticky top-0 z-30 border-b border-purple-900/40 bg-[#150a2b]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <a
            href="/"
            className="flex items-center gap-3 transition-opacity hover:opacity-90"
          >
            <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 text-slate-950 shadow-lg shadow-amber-500/20">
              <Feather className="size-5" />
            </div>
            <div>
              <span className="block font-serif text-lg font-bold tracking-tight text-amber-100">
                Biblioteca Maria Quitéria
              </span>
              <span className="block text-xs text-amber-400/80 font-medium">
                Banco de Dados de Autores • Acervo Próprio
              </span>
            </div>
          </a>

          {/* Ações do Topo */}
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="gap-2 border-purple-700/60 bg-purple-950/40 text-slate-200 hover:bg-purple-900/60 hover:text-white"
            >
              <a href="/">
                <ArrowLeft className="size-4" />
                <span>Biblioteca</span>
              </a>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-8">
        {/* Seção Hero */}
        <section className="relative mb-8 overflow-hidden rounded-2xl border border-purple-900/40 bg-gradient-to-br from-[#1d0d38] via-[#170a2f] to-[#120824] p-6 sm:p-8 shadow-2xl">
          <div className="absolute right-0 top-0 -mr-16 -mt-16 size-80 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-amber-100">
              Autores & Citações
            </h1>

            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-300">
              Catálogo biográfico e banco de citações da Biblioteca Maria Quitéria. Todos os dados, frases e biografias estão salvos diretamente no aplicativo, sem qualquer espelhamento de sites externos.
            </p>
          </div>
        </section>

        {/* Barra de Filtros Principais */}
        <div className="mb-6 space-y-4 rounded-xl border border-purple-900/40 bg-[#180d30] p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {/* Campo de Busca */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3.5 size-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Pesquisar por autor, profissão, nacionalidade ou trecho de citação..."
                className="h-11 w-full rounded-lg border border-purple-900/60 bg-[#120824] pl-10 pr-10 text-sm text-slate-100 placeholder:text-slate-400 focus:border-amber-500/60 focus:outline-none focus:ring-1 focus:ring-amber-500/60"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-200"
                  aria-label="Limpar pesquisa"
                >
                  <X className="size-5" />
                </button>
              )}
            </div>

            {/* Dropdown Nacionalidade */}
            <div className="w-full sm:w-60">
              <select
                value={nationality}
                onChange={(e) => {
                  setNationality(e.target.value);
                  if (filterMode === 'brazilian' && e.target.value !== 'Brasileira') {
                    setFilterMode('all');
                  }
                }}
                className="h-11 w-full rounded-lg border border-purple-900/60 bg-[#120824] px-3 text-sm text-slate-200 focus:border-amber-500/60 focus:outline-none"
              >
                <option value="Todas">Todas as nacionalidades ({nationalities.length})</option>
                {nationalities.map((nat) => (
                  <option key={nat} value={nat}>
                    {nat}
                  </option>
                ))}
              </select>
            </div>

            {/* Dropdown Ordenação */}
            <div className="w-full sm:w-52">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="h-11 w-full rounded-lg border border-purple-900/60 bg-[#120824] px-3 text-sm text-slate-200 focus:border-amber-500/60 focus:outline-none"
              >
                <option value="name_asc">Nome (A – Z)</option>
                <option value="name_desc">Nome (Z – A)</option>
                <option value="quotes_count">Mais Citações</option>
                <option value="period">Época / Período</option>
              </select>
            </div>
          </div>

          {/* Abas de Filtro Rápido */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-purple-900/30">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => {
                  setFilterMode('all');
                  setNationality('Todas');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  filterMode === 'all'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-purple-900/30'
                }`}
              >
                Todos ({authorsList.length})
              </button>

              <button
                onClick={() => setFilterMode('with_books')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  filterMode === 'with_books'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-purple-900/30'
                }`}
              >
                <Library className="size-3.5" />
                <span>Com Livros no Acervo ({authorsWithBooksTotal})</span>
              </button>

              <button
                onClick={() => setFilterMode('brazilian')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  filterMode === 'brazilian'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-purple-900/30'
                }`}
              >
                <span>🇧🇷 Literatura Brasileira</span>
              </button>

              <button
                onClick={() => setFilterMode('favorites')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  filterMode === 'favorites'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-purple-900/30'
                }`}
              >
                <Star className="size-3.5 fill-current" />
                <span>Favoritos ({favoritesCount})</span>
              </button>
            </div>

            <span className="text-xs text-slate-400">
              Exibindo <strong className="text-amber-300 font-semibold">{authors.length}</strong> {authors.length === 1 ? 'autor' : 'autores'}
            </span>
          </div>
        </div>

        {/* Navegação Alfabética A–Z */}
        <nav aria-label="Índice alfabético" className="mb-8 flex flex-wrap items-center gap-1 rounded-xl border border-purple-900/30 bg-[#160b2d]/60 p-2.5">
          {['Todas', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')].map((l) => {
            const isSelected = letter === l;
            return (
              <button
                key={l}
                onClick={() => setLetter(l)}
                className={`h-8 min-w-8 rounded-md px-2 text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                    : 'text-slate-400 hover:bg-purple-900/40 hover:text-amber-200'
                }`}
              >
                {l === 'Todas' ? 'Todos' : l}
              </button>
            );
          })}
        </nav>

        {/* Grade de Autores */}
        {authors.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {authors.map((author) => {
              const booksCount = bookCountMap.get(author.id) || 0;
              const quotesCount = (author.featuredQuote ? 1 : 0) + (author.additionalQuotes?.length || 0);

              return (
                <article
                  key={author.id}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-purple-900/50 bg-[#190d33] transition duration-200 hover:-translate-y-1 hover:border-amber-500/60 hover:shadow-xl hover:shadow-black/40"
                >
                  <div>
                    {/* Imagem / Monograma com botão de favorito */}
                    <div className="relative">
                      <AuthorPortrait author={author} />
                      
                      <button
                        onClick={(e) => handleQuickFavorite(e, author.id)}
                        className={`absolute right-3 top-3 z-10 flex size-8 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
                          author.isFavorite
                            ? 'border-amber-400 bg-amber-500/30 text-amber-300'
                            : 'border-white/20 bg-black/40 text-slate-300 hover:text-amber-300'
                        }`}
                        title={author.isFavorite ? 'Remover dos favoritos' : 'Favoritar autor'}
                      >
                        <Star className={`size-4 ${author.isFavorite ? 'fill-amber-400' : ''}`} />
                      </button>

                      {/* Selo de Livro Físico no Acervo */}
                      {booksCount > 0 && (
                        <div className="absolute left-3 top-3 z-10 flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-950/80 px-2 py-0.5 text-[11px] font-semibold text-emerald-300 backdrop-blur-md">
                          <BookOpen className="size-3" />
                          <span>{booksCount} {booksCount === 1 ? 'livro' : 'livros'} no acervo</span>
                        </div>
                      )}
                    </div>

                    {/* Conteúdo textual do card */}
                    <div className="p-5">
                      <div className="mb-2 flex items-center justify-between text-xs text-amber-400/90">
                        <span className="font-medium">{author.nationality || 'Literatura Universal'}</span>
                        {author.period && <span className="text-slate-400">{author.period}</span>}
                      </div>

                      <h2 className="font-serif text-2xl font-bold leading-snug text-amber-100 group-hover:text-amber-300 transition-colors">
                        {author.name}
                      </h2>

                      <p className="mt-1 line-clamp-1 text-xs text-slate-300">
                        {author.role || 'Escritor(a)'}
                      </p>

                      {author.featuredQuote && (
                        <blockquote className="mt-4 line-clamp-3 min-h-16 border-l-2 border-amber-500/60 pl-3 text-xs italic leading-relaxed text-slate-200">
                          “{author.featuredQuote}”
                        </blockquote>
                      )}
                    </div>
                  </div>

                  {/* Rodapé do Card */}
                  <div className="border-t border-purple-900/40 p-4 pt-3">
                    <div className="mb-2 flex items-center justify-between text-[11px] text-slate-400">
                      <span>{quotesCount} {quotesCount === 1 ? 'citação' : 'citações'}</span>
                      <span className="font-mono text-purple-300/80">#{author.authorCode || 'AUT'}</span>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedAuthor(author)}
                      className="w-full justify-between border-amber-500/40 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20 hover:text-amber-100"
                    >
                      <span>Conhecer Autor</span>
                      <ArrowUpRight className="size-4" />
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-purple-800/40 bg-purple-950/20 p-12 text-center">
            <Feather className="mx-auto mb-4 size-10 text-amber-400/60" />
            <h2 className="font-serif text-2xl font-bold text-amber-100">
              Nenhum autor encontrado
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
              Não encontramos autores para os filtros selecionados. Tente ajustar a busca ou limpar os filtros de nacionalidade e letras.
            </p>
            <Button
              variant="outline"
              className="mt-5 border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
              onClick={() => {
                setSearch('');
                setNationality('Todas');
                setLetter('Todas');
                setFilterMode('all');
              }}
            >
              Limpar Todos os Filtros
            </Button>
          </div>
        )}

        {/* Rodapé da Página: 100% Acervo Maria Quitéria sem Pensador */}
        <footer className="mt-16 rounded-xl border border-purple-900/40 bg-[#150a2b] p-6 text-center text-sm text-slate-400">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-left">
              <p className="font-semibold text-slate-200">
                Banco de Dados de Autores • Biblioteca Maria Quitéria
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Acervo literário com biografias, citações e cruzamento com o acervo físico escolar.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="text-xs text-amber-400 hover:bg-purple-900/30"
              >
                Voltar ao topo ↑
              </Button>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="text-xs border-purple-700/40 text-slate-200 hover:bg-purple-900/40"
              >
                <a href="/">Ir para Biblioteca</a>
              </Button>
            </div>
          </div>
        </footer>
      </main>

      {/* Modal de Detalhes do Autor */}
      <AuthorDetailDialog
        author={selectedAuthor}
        onClose={() => setSelectedAuthor(null)}
        onEditAuthor={(author) => {
          setSelectedAuthor(null);
          setAuthorToEdit(author);
          setIsEditModalOpen(true);
        }}
        onSelectBook={(book) => {
          // Navega de volta para a biblioteca com o livro em foco
          window.location.href = `/?bookId=${book.id}`;
        }}
      />

      {/* Modal de Criação / Edição de Autor */}
      <AuthorModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setAuthorToEdit(null);
        }}
        onSave={handleSaveAuthor}
        authorToEdit={authorToEdit}
      />
    </div>
  );
}
