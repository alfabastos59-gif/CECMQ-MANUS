// @ts-nocheck
import React, { useState, useEffect } from 'react';
import {
  X,
  Feather,
  BookOpen,
  Quote,
  Star,
  Copy,
  Check,
  Volume2,
  VolumeX,
  Share2,
  Edit2,
  BookmarkCheck,
  ExternalLink,
  Library,
  MapPin,
  Sparkles
} from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import type { Author } from './authorsDatabase';
import { toggleFavoriteAuthor, isAuthorFavorite, findBooksForAuthor } from './authorsDatabase';
import { AuthorPortrait } from './AuthorPortrait';
import { INITIAL_BOOKS } from '../../app/data/mockData';
import { Book } from '../../app/types';

interface AuthorDetailDialogProps {
  author: Author | null;
  onClose: () => void;
  onEditAuthor?: (author: Author) => void;
  onSelectBook?: (book: Book) => void;
}

export function AuthorDetailDialog({
  author,
  onClose,
  onEditAuthor,
  onSelectBook
}: AuthorDetailDialogProps) {
  const [copiedQuoteIndex, setCopiedQuoteIndex] = useState<number | null>(null);
  const [copiedBio, setCopiedBio] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [speakingBio, setSpeakingBio] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [libraryBooks, setLibraryBooks] = useState<Book[]>([]);

  useEffect(() => {
    if (author) {
      setIsFav(isAuthorFavorite(author.id));
      // Carrega livros do acervo que correspondam ao autor
      const storedBooksRaw = localStorage.getItem('cecmq_books');
      let catalog = INITIAL_BOOKS;
      if (storedBooksRaw) {
        try {
          const parsed = JSON.parse(storedBooksRaw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            catalog = parsed;
          }
        } catch (e) {
          catalog = INITIAL_BOOKS;
        }
      }
      const matched = findBooksForAuthor(author.name, catalog);
      setLibraryBooks(matched);
    } else {
      stopSpeech();
    }
  }, [author]);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeakingIndex(null);
      setSpeakingBio(false);
    }
  };

  const handleToggleFavorite = () => {
    if (!author) return;
    const newState = toggleFavoriteAuthor(author.id);
    setIsFav(newState);
    if (newState) {
      toast.success(`${author.name} adicionado aos seus autores favoritos! ⭐`);
    } else {
      toast.info(`${author.name} removido dos favoritos.`);
    }
  };

  const handleCopyQuote = (quoteText: string, index: number) => {
    if (!author) return;
    const fullText = `"${quoteText}" — ${author.name}`;
    navigator.clipboard.writeText(fullText).then(() => {
      setCopiedQuoteIndex(index);
      toast.success('Citação copiada para a área de transferência!');
      setTimeout(() => setCopiedQuoteIndex(null), 2500);
    });
  };

  const handleCopyBio = () => {
    if (!author) return;
    const bioText = `${author.name} (${author.period || ''}) - ${author.role || ''}\n\n${author.bio || ''}`;
    navigator.clipboard.writeText(bioText).then(() => {
      setCopiedBio(true);
      toast.success('Biografia copiada!');
      setTimeout(() => setCopiedBio(false), 2500);
    });
  };

  const handleSpeak = (text: string, index: number | 'bio') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      toast.error('Síntese de voz não suportada pelo seu navegador.');
      return;
    }

    if ((index === 'bio' && speakingBio) || (typeof index === 'number' && speakingIndex === index)) {
      stopSpeech();
      return;
    }

    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.95;

    utterance.onend = () => {
      setSpeakingIndex(null);
      setSpeakingBio(false);
    };

    utterance.onerror = () => {
      setSpeakingIndex(null);
      setSpeakingBio(false);
    };

    if (index === 'bio') {
      setSpeakingBio(true);
    } else {
      setSpeakingIndex(index);
    }

    window.speechSynthesis.speak(utterance);
  };

  if (!author) return null;

  const allQuotes = [
    author.featuredQuote,
    ...(author.additionalQuotes || []).map((q) => (typeof q === 'string' ? q : q.text))
  ].filter((q, i, arr) => q && q.trim().length > 0 && arr.indexOf(q) === i);

  return (
    <Dialog
      open={Boolean(author)}
      onOpenChange={(open) => {
        if (!open) {
          stopSpeech();
          onClose();
        }
      }}
    >
      <DialogContent className="authors-page author-dialog max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-4xl overflow-y-auto border-amber-900/40 bg-[#160d26] p-0 text-slate-100 shadow-2xl">
        {/* Cabeçalho com ações */}
        <div className="relative border-b border-purple-900/40 bg-gradient-to-r from-purple-950/80 via-slate-900/90 to-amber-950/60 p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            {/* Retrato do Autor */}
            <div className="w-full shrink-0 sm:w-52">
              <AuthorPortrait author={author} large />
            </div>

            {/* Informações Principais */}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {author.authorCode && (
                  <span className="rounded-md bg-amber-500/10 px-2.5 py-0.5 text-xs font-mono font-semibold text-amber-300 border border-amber-500/30">
                    Cód. #{author.authorCode}
                  </span>
                )}
                {author.nationality && (
                  <span className="rounded-md bg-purple-500/15 px-2.5 py-0.5 text-xs font-medium text-purple-200 border border-purple-500/30">
                    {author.nationality}
                  </span>
                )}
                {author.period && (
                  <span className="text-xs text-amber-200/80 font-medium">
                    {author.period}
                  </span>
                )}
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300 border border-emerald-500/30">
                  Banco Interno CECMQ
                </span>
              </div>

              <DialogTitle className="mt-2 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-amber-100">
                {author.name}
              </DialogTitle>

              {author.role && (
                <p className="mt-1 text-base text-amber-200/90 font-medium">
                  {author.role}
                </p>
              )}

              {author.tag && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                  <Feather className="size-3.5 text-amber-400" />
                  <span>{author.tag}</span>
                </div>
              )}

              {/* Barra de Ações Rápidas */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleToggleFavorite}
                  className={`gap-1.5 border-purple-700/50 ${
                    isFav
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/60 hover:bg-amber-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-purple-900/40'
                  }`}
                >
                  <Star className={`size-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                  {isFav ? 'Favoritado' : 'Favoritar'}
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCopyBio}
                  className="gap-1.5 border-purple-700/50 text-slate-300 hover:text-white hover:bg-purple-900/40"
                >
                  {copiedBio ? <Check className="size-4 text-emerald-400" /> : <Copy className="size-4" />}
                  {copiedBio ? 'Copiado!' : 'Copiar Bio'}
                </Button>

                {author.bio && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleSpeak(author.bio, 'bio')}
                    className="gap-1.5 border-purple-700/50 text-slate-300 hover:text-white hover:bg-purple-900/40"
                  >
                    {speakingBio ? (
                      <>
                        <VolumeX className="size-4 text-rose-400 animate-pulse" />
                        <span>Parar Voz</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="size-4 text-amber-400" />
                        <span>Ouvir Bio</span>
                      </>
                    )}
                  </Button>
                )}

                {onEditAuthor && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      stopSpeech();
                      onEditAuthor(author);
                    }}
                    className="gap-1.5 text-amber-400 hover:bg-amber-500/15"
                  >
                    <Edit2 className="size-3.5" />
                    <span>Editar no Banco</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Corpo com Biografia, Livros no Acervo e Citações */}
        <div className="space-y-8 p-6 sm:p-8">
          {/* Seção 1: Biografia */}
          <section>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
              <Feather className="size-4" />
              <span>Biografia & Trajetória</span>
            </div>
            <div className="mt-3 rounded-xl border border-purple-900/40 bg-purple-950/20 p-5 text-sm sm:text-base leading-relaxed text-slate-200">
              {author.bio ? (
                <p className="whitespace-pre-line">{author.bio}</p>
              ) : (
                <p className="italic text-slate-400">
                  Biografia detalhada em catalogação pela equipe da Biblioteca Maria Quitéria.
                </p>
              )}
            </div>
          </section>

          {/* Seção 2: Livros deste Autor na Biblioteca */}
          <section className="rounded-xl border border-amber-900/40 bg-amber-950/15 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
                <Library className="size-4" />
                <span>Obras deste Autor na Biblioteca Maria Quitéria ({libraryBooks.length})</span>
              </div>
              <span className="text-xs text-slate-400">Acervo físico da escola</span>
            </div>

            {libraryBooks.length > 0 ? (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {libraryBooks.map((book) => (
                  <div
                    key={book.id}
                    className="flex items-start gap-3 rounded-lg border border-purple-900/40 bg-[#1c1031] p-3 transition-colors hover:border-amber-500/40"
                  >
                    {book.cover ? (
                      <img
                        src={book.cover}
                        alt={book.title}
                        className="h-16 w-11 shrink-0 rounded object-cover shadow"
                      />
                    ) : (
                      <div className="flex h-16 w-11 shrink-0 items-center justify-center rounded bg-purple-950 text-amber-400">
                        <BookOpen className="size-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h4 className="line-clamp-1 font-semibold text-sm text-amber-100">
                        {book.title}
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-1">{book.category} • {book.year || 'Edição Acervo'}</p>
                      {book.location && (
                        <div className="mt-1 flex items-center gap-1 text-[11px] text-amber-300/80">
                          <MapPin className="size-3" />
                          <span className="truncate">{book.location}</span>
                        </div>
                      )}
                      <div className="mt-2 flex items-center justify-between">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          book.availableCopies > 0
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}>
                          {book.availableCopies > 0 ? `${book.availableCopies} disp.` : 'Emprestado'}
                        </span>
                        {onSelectBook && (
                          <button
                            onClick={() => {
                              stopSpeech();
                              onClose();
                              onSelectBook(book);
                            }}
                            className="text-xs font-medium text-amber-400 hover:underline"
                          >
                            Ver no Catálogo →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 flex flex-col items-center justify-center rounded-lg border border-dashed border-purple-800/40 p-6 text-center">
                <BookOpen className="size-8 text-amber-400/60 mb-2" />
                <p className="text-sm text-slate-300">
                  Nenhum exemplar físico deste autor registrado no momento no catálogo.
                </p>
                <p className="text-xs text-slate-400 mt-1 max-w-md">
                  Alunos e professores podem indicar títulos deste autor pelo menu <strong className="text-amber-300 font-medium">Sugestões de Livros</strong> da biblioteca!
                </p>
              </div>
            )}
          </section>

          {/* Seção 3: Coleção de Citações Registradas */}
          <section>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
                <Quote className="size-4" />
                <span>Citações & Pensamentos ({allQuotes.length})</span>
              </div>
              <span className="text-xs text-slate-400">Base própria de citações</span>
            </div>

            <div className="mt-4 space-y-4">
              {allQuotes.length > 0 ? (
                allQuotes.map((quoteText, idx) => (
                  <div
                    key={idx}
                    className="group relative rounded-xl border border-purple-900/40 bg-purple-950/20 p-5 transition hover:border-amber-500/40 hover:bg-purple-950/30"
                  >
                    <div className="flex items-start gap-3">
                      <Quote className="size-5 shrink-0 text-amber-400/60 mt-0.5" />
                      <div className="flex-1">
                        <blockquote className="font-serif text-base sm:text-lg italic leading-relaxed text-slate-100">
                          “{quoteText}”
                        </blockquote>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                          <span className="font-medium text-amber-300/80">
                            {author.name} • {author.quoteSource || 'Acervo CECMQ'}
                          </span>
                          <div className="flex items-center gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleSpeak(quoteText, idx)}
                              className="h-8 gap-1 px-2 text-xs text-slate-300 hover:text-amber-300 hover:bg-purple-900/40"
                              title="Ouvir citação com voz"
                            >
                              {speakingIndex === idx ? (
                                <VolumeX className="size-3.5 text-rose-400 animate-pulse" />
                              ) : (
                                <Volume2 className="size-3.5" />
                              )}
                              <span>{speakingIndex === idx ? 'Parar' : 'Ouvir'}</span>
                            </Button>

                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleCopyQuote(quoteText, idx)}
                              className="h-8 gap-1 px-2 text-xs text-slate-300 hover:text-amber-300 hover:bg-purple-900/40"
                              title="Copiar frase"
                            >
                              {copiedQuoteIndex === idx ? (
                                <Check className="size-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="size-3.5" />
                              )}
                              <span>{copiedQuoteIndex === idx ? 'Copiada' : 'Copiar'}</span>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-lg border border-dashed border-purple-800/40 p-6 text-center text-sm text-slate-400">
                  Nenhuma citação cadastrada para este autor.
                </div>
              )}
            </div>
          </section>

          {/* Rodapé Informativo */}
          <footer className="border-t border-purple-900/40 pt-4 text-center text-xs text-slate-400">
            <p>
              Banco de Dados de Autores da Biblioteca Maria Quitéria • Acervo interno com catalogação biográfica e citações
            </p>
          </footer>
        </div>
      </DialogContent>
    </Dialog>
  );
}
