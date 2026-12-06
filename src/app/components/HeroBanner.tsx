// @ts-nocheck
import React from 'react';
import { Search, Film } from 'lucide-react';
import { Book, Loan, Student } from '../types';
import { useTheme } from '../context/ThemeContext';
import { FeaturedAuthor } from './FeaturedAuthor';

interface HeroBannerProps {
  books: Book[];
  loans?: Loan[];
  students?: Student[];
  onSelectBook: (book: Book) => void;
  onViewCatalog: () => void;
  onViewRanking?: () => void;
  onViewMissaoQuiterio?: () => void;
  onOpenOpeningVideo?: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  books,
  loans = [],
  students = [],
  onSelectBook,
  onViewCatalog,
  onViewRanking,
  onViewMissaoQuiterio,
  onOpenOpeningVideo,
  searchQuery,
  setSearchQuery,
  onSearchSubmit,
}) => {
  const { isDark, isKinetic, isPurple, isEmerald } = useTheme();

  return (
    <div className="relative overflow-hidden">
      {/* Hero Visual Section */}
      <div
        className={`relative pt-8 pb-14 lg:pt-12 lg:pb-16 border-b transition-colors duration-200 ${
          isEmerald
            ? 'border-[#072d42]'
            : isPurple
            ? 'border-[#3e196e]'
            : isKinetic
            ? 'border-[#2a313a]'
            : isDark
            ? 'border-[#163650]/60'
            : 'bg-gradient-to-b from-slate-100 via-white to-slate-50 border-slate-200'
        }`}
      >
        {/* Ambient background (apenas no tema claro; nos temas escuros o fundo da página já dá o tom) */}
        {!isEmerald && !isPurple && !isKinetic && !isDark && (
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-100 via-white/90 to-white/60" />
          </div>
        )}

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Row: Left Content (Title, Subtitle, Search) + Right Magic Illustration */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10">
            {/* Left Column (7 cols): Text & Search */}
            <div className="lg:col-span-7">
              {/* Quick Opening Trigger */}
              {onOpenOpeningVideo && (
                <div className="flex flex-wrap items-center gap-2.5 mb-4">
                  <button
                    id="hero-watch-opening-video-btn"
                    type="button"
                    onClick={onOpenOpeningVideo}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold transition duration-200 cursor-pointer bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-amber-500/20 hover:from-amber-500/30 hover:to-orange-500/30 text-amber-300 border border-amber-500/40 shadow-sm hover:scale-105 active:scale-95 group"
                  >
                    <Film className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-12 transition-transform" />
                    <span>▶ Assistir Vídeo de Abertura</span>
                  </button>
                </div>
              )}

              {/* Title & Subtitle */}
              <h1
                className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight mb-3 ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                Nossa Biblioteca, <br />
                <span
                  className={
                    isEmerald
                      ? 'text-[#00e676] drop-shadow-[0_0_25px_rgba(0,230,118,0.45)]'
                      : isPurple
                      ? 'text-fuchsia-300'
                      : isKinetic
                      ? 'text-[#0088cc] drop-shadow-[0_0_25px_rgba(0,136,204,0.4)]'
                      : isDark
                      ? 'text-[#1dbb64] drop-shadow-[0_0_25px_rgba(29,187,100,0.35)]'
                      : 'text-[#23c65e]'
                  }
                >
                  Nossa História.
                </span>
              </h1>
              <p
                className={`text-base sm:text-lg font-normal max-w-2xl mb-8 leading-relaxed ${
                  isEmerald
                    ? 'text-slate-300'
                    : isPurple
                    ? 'text-purple-200/90'
                    : isDark
                    ? 'text-slate-300'
                    : 'text-slate-600'
                }`}
              >
                Encontre livros, autores e histórias que inspiram e transformam.
              </p>

              {/* Search Bar matching the exact requested UI */}
              <form onSubmit={onSearchSubmit} className="relative max-w-2xl">
                <div className="relative flex items-center">
                  <input
                    id="hero-search-input"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar livros, autores, categorias..."
                    className={`w-full pl-5 pr-14 py-4 rounded-2xl border text-sm sm:text-base transition focus:outline-none ${
                      isEmerald
                        ? 'bg-[#021827]/90 text-white placeholder-slate-400 border-[#0b4d5e] focus:border-[#00e676] focus:ring-2 focus:ring-[#00e676]/30 shadow-xl'
                        : isPurple
                        ? 'bg-[#16082d] text-white placeholder-purple-300/60 border-[#3d196f] focus:border-[#a855f7] focus:ring-2 focus:ring-[#a855f7]/30 shadow-xl'
                        : isKinetic
                        ? 'bg-[#1a1c1e] text-white placeholder-slate-400 border-[#2a313a] focus:border-[#0088cc] focus:ring-2 focus:ring-[#0088cc]/30 shadow-lg'
                        : isDark
                        ? 'bg-[#092032]/95 text-white placeholder-slate-400 border-[#1e3a5f] focus:border-[#1dbb64] focus:ring-2 focus:ring-[#1dbb64]/30 shadow-lg'
                        : 'bg-white text-slate-900 placeholder-slate-400 border-slate-200 focus:border-[#23c65e] focus:ring-2 focus:ring-[#23c65e]/20 shadow-md'
                    }`}
                  />
                  <button
                    id="hero-search-submit"
                    type="submit"
                    title="Buscar"
                    className={`absolute right-2 top-2 bottom-2 px-4 rounded-xl flex items-center justify-center transition-colors shadow-sm cursor-pointer ${
                      isEmerald
                        ? 'bg-[#00e676] hover:bg-[#00c864] text-slate-950 shadow-[0_0_15px_rgba(0,230,118,0.4)]'
                        : isPurple
                        ? 'bg-[#a855f7] hover:bg-[#9333ea] text-white shadow-[0_0_12px_rgba(168,85,247,0.5)]'
                        : isKinetic
                        ? 'bg-[#0088cc] hover:bg-[#0077b5] text-white shadow-[0_0_10px_rgba(0,136,204,0.35)]'
                        : isDark
                        ? 'bg-[#1dbb64] hover:bg-[#16a354] text-white shadow-[0_0_10px_rgba(29,187,100,0.3)]'
                        : 'bg-[#23c65e] hover:bg-[#1fa950] text-white'
                    }`}
                  >
                    <Search className={`w-5 h-5 ${isEmerald ? 'text-slate-950' : ''}`} />
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column (5 cols): Escritor em Destaque Semanal (FeaturedAuthor) */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center relative w-full">
              <FeaturedAuthor />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
