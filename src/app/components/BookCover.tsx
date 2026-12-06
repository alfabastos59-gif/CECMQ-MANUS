import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';

const COVER_CACHE_NAME = 'bmq-book-covers-v1';

type BookCoverProps = {
  book: any;
  className?: string;
  fallbackClassName?: string;
  iconClassName?: string;
};

function getCoverCandidates(book: any): string[] {
  return Array.from(new Set([
    book?.imagem_capa_publica,
    book?.capaAlternativa,
    book?.coverUrl,
    book?.capa,
  ].filter((value): value is string => typeof value === 'string' && value.trim().length > 0)));
}

async function readCachedCover(url: string): Promise<string | null> {
  if (!('caches' in window)) return null;
  try {
    const cache = await window.caches.open(COVER_CACHE_NAME);
    const response = await cache.match(url);
    if (!response) return null;
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

async function cacheLoadedCover(url: string) {
  if (!('caches' in window)) return;
  try {
    const cache = await window.caches.open(COVER_CACHE_NAME);
    if (await cache.match(url)) return;
    // A imagem já foi confirmada pelo onLoad. no-cors permite armazenar
    // respostas de servidores que não liberam leitura CORS para o frontend.
    const response = await fetch(url, { mode: 'no-cors', credentials: 'omit', cache: 'no-store' });
    await cache.put(url, response.clone());
  } catch {
    // O cache é uma melhoria opcional; a imagem continua funcionando sem ele.
  }
}

export function BookCover({ book, className = '', fallbackClassName = '', iconClassName = 'h-8 w-8' }: BookCoverProps) {
  const candidates = useMemo(() => getCoverCandidates(book), [book]);
  const [candidateIndex, setCandidateIndex] = useState(0);
  const [source, setSource] = useState<string | null>(candidates[0] || null);
  const [fallback, setFallback] = useState(candidates.length === 0);
  const [cacheObjectUrl, setCacheObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    setCandidateIndex(0);
    setSource(candidates[0] || null);
    setFallback(candidates.length === 0);
    setCacheObjectUrl(null);
  }, [candidates]);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    const originalSource = source;
    if (!originalSource) return undefined;

    readCachedCover(originalSource).then((cachedUrl) => {
      if (cancelled) {
        if (cachedUrl) URL.revokeObjectURL(cachedUrl);
        return;
      }
      if (cachedUrl) {
        objectUrl = cachedUrl;
        setCacheObjectUrl(cachedUrl);
      } else {
        setCacheObjectUrl(null);
      }
    });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [source]);

  const moveToNextCandidate = () => {
    const nextIndex = candidateIndex + 1;
    if (nextIndex < candidates.length) {
      setCandidateIndex(nextIndex);
      setSource(candidates[nextIndex]);
      setCacheObjectUrl(null);
    } else {
      setFallback(true);
      setSource(null);
      setCacheObjectUrl(null);
    }
  };

  if (fallback || !source) {
    return (
      <div className={`flex items-center justify-center overflow-hidden bg-gradient-to-br from-purple-800 to-purple-950 text-center text-blue-100 ${fallbackClassName || className}`}>
        <div className="flex max-w-[90%] flex-col items-center gap-2">
          <BookOpen className={iconClassName} />
          <span className="line-clamp-3 text-[10px] font-bold leading-tight">{book?.titulo_inferido_do_slug || book?.titulo || 'Livro'}</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={cacheObjectUrl || source}
      alt={`Capa de ${book?.titulo_inferido_do_slug || book?.titulo || 'livro'}`}
      referrerPolicy="no-referrer"
      className={className}
      loading="lazy"
      onLoad={() => { if (!cacheObjectUrl && source) void cacheLoadedCover(source); }}
      onError={moveToNextCandidate}
    />
  );
}
