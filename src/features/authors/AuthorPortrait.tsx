// @ts-nocheck
import React, { useEffect, useMemo, useState } from 'react';
import { Feather, BookOpen } from 'lucide-react';
import type { Author } from './authorsDatabase';

interface AuthorPortraitProps {
  author: Author;
  large?: boolean;
  className?: string;
}

const PALETTES = [
  { bg: 'from-amber-950 via-stone-900 to-amber-900', border: 'border-amber-700/40', text: 'text-amber-300', badge: 'bg-amber-900/60 text-amber-200' },
  { bg: 'from-emerald-950 via-slate-900 to-teal-950', border: 'border-emerald-700/40', text: 'text-emerald-300', badge: 'bg-emerald-900/60 text-emerald-200' },
  { bg: 'from-rose-950 via-slate-900 to-purple-950', border: 'border-rose-700/40', text: 'text-rose-300', badge: 'bg-rose-900/60 text-rose-200' },
  { bg: 'from-indigo-950 via-slate-900 to-sky-950', border: 'border-indigo-700/40', text: 'text-indigo-300', badge: 'bg-indigo-900/60 text-indigo-200' },
  { bg: 'from-stone-900 via-neutral-900 to-amber-950', border: 'border-amber-600/30', text: 'text-amber-200', badge: 'bg-amber-950/70 text-amber-300' }
];

const AUTHOR_PHOTO_CACHE_NAME = 'bmq-author-photos-v1';

function getPhotoCandidates(author: any): string[] {
  return Array.from(new Set([
    author?.photoUrl,
    author?.photoUrlAlternativa,
    author?.avatarUrl,
    author?.photo,
  ].filter((value): value is string => typeof value === 'string' && value.trim().length > 0)));
}

async function readCachedPhoto(url: string): Promise<string | null> {
  if (!('caches' in window)) return null;
  try {
    const cache = await window.caches.open(AUTHOR_PHOTO_CACHE_NAME);
    const response = await cache.match(url);
    if (!response) return null;
    return URL.createObjectURL(await response.blob());
  } catch {
    return null;
  }
}

async function cacheLoadedPhoto(url: string): Promise<void> {
  if (!('caches' in window)) return;
  try {
    const cache = await window.caches.open(AUTHOR_PHOTO_CACHE_NAME);
    if (await cache.match(url)) return;
    const response = await fetch(url, { mode: 'no-cors', credentials: 'omit', cache: 'no-store' });
    await cache.put(url, response.clone());
  } catch {
    // O cache é opcional e não impede a exibição da imagem.
  }
}

function getPalette(name: string = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash << 5) - hash + name.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % PALETTES.length;
  return PALETTES[index];
}

/** Retrato do autor: exibe foto local/cadastrada ou monograma artístico clássico sem espelhamento externo */
export function AuthorPortrait({ author, large = false, className = '' }: AuthorPortraitProps) {
  const [failed, setFailed] = useState(false);
  const candidates = useMemo(() => getPhotoCandidates(author), [author]);
  const [candidateIndex, setCandidateIndex] = useState(0);
  const [cachedSource, setCachedSource] = useState<string | null>(null);
  const palette = getPalette(author.name);

  const currentSource = candidates[candidateIndex] || null;

  useEffect(() => {
    setFailed(false);
    setCandidateIndex(0);
    setCachedSource(null);
  }, [candidates]);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    if (!currentSource) return undefined;

    readCachedPhoto(currentSource).then((url) => {
      if (cancelled) {
        if (url) URL.revokeObjectURL(url);
        return;
      }
      if (url) {
        objectUrl = url;
        setCachedSource(url);
      }
    });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [currentSource]);

  // Iniciais do autor
  const initials = author.name
    ? author.name
        .split(' ')
        .filter((w) => w.length > 1 && !/^(de|da|do|dos|das|e|van|von)$/i.test(w))
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'LQ';

  const hasPhoto = Boolean(currentSource && !failed);

  const handleImageError = () => {
    if (candidateIndex + 1 < candidates.length) {
      setCandidateIndex((index) => index + 1);
      setCachedSource(null);
      return;
    }
    setFailed(true);
    setCachedSource(null);
  };

  return (
    <div
      className={`relative overflow-hidden select-none ${
        large ? 'h-64 sm:h-72 w-full rounded-xl' : 'h-52 w-full rounded-t-lg'
      } ${className} transition duration-300`}
    >
      {hasPhoto ? (
        <img
          src={cachedSource || currentSource}
          alt={author.name}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-105"
          referrerPolicy="no-referrer"
          onLoad={() => { if (!cachedSource && currentSource) void cacheLoadedPhoto(currentSource); }}
          onError={handleImageError}
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col items-center justify-center p-4 bg-gradient-to-br ${palette.bg} border ${palette.border} text-center`}
          aria-label={`Retrato monograma de ${author.name}`}
        >
          <div className="relative mb-2 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-white/5 blur-md" />
            <div className={`flex size-16 items-center justify-center rounded-full border ${palette.border} bg-black/40 shadow-inner backdrop-blur-sm`}>
              <Feather className={`size-8 ${palette.text}`} />
            </div>
          </div>

          <span className={`font-serif text-3xl font-bold tracking-wider ${palette.text}`}>
            {initials}
          </span>

          <span className="mt-1 line-clamp-1 max-w-[90%] text-xs font-medium text-slate-300">
            {author.name}
          </span>

          {author.nationality && (
            <span className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${palette.badge}`}>
              <BookOpen className="size-2.5" />
              {author.nationality}
            </span>
          )}
        </div>
      )}

      {/* Gradiente suave na base */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/60 to-transparent" />
    </div>
  );
}
