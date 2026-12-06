import React, { useEffect, useMemo, useState } from 'react';
import { UserRound } from 'lucide-react';

const AUTHOR_PHOTO_CACHE_NAME = 'bmq-author-photos-v1';

type AuthorPhotoProps = {
  author: any;
  className?: string;
  fallbackClassName?: string;
  iconClassName?: string;
};

function getPhotoCandidates(author: any): string[] {
  return Array.from(new Set([
    author?.photoUrl,
    author?.photoUrlAlternativa,
    author?.avatarUrl,
    author?.photo,
    author?.imagem,
  ].filter((value): value is string => typeof value === 'string' && value.trim().length > 0)));
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'A';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

async function readCachedPhoto(url: string): Promise<string | null> {
  if (!('caches' in window)) return null;
  try {
    const cache = await window.caches.open(AUTHOR_PHOTO_CACHE_NAME);
    const response = await cache.match(url);
    if (!response) return null;
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

async function cacheLoadedPhoto(url: string): Promise<void> {
  if (!('caches' in window)) return;
  try {
    const cache = await window.caches.open(AUTHOR_PHOTO_CACHE_NAME);
    if (await cache.match(url)) return;
    // O onLoad já confirmou que a imagem foi exibida; no-cors permite
    // guardar respostas de fontes que não liberam leitura CORS.
    const response = await fetch(url, { mode: 'no-cors', credentials: 'omit', cache: 'no-store' });
    await cache.put(url, response.clone());
  } catch {
    // O cache é opcional; a imagem continua funcionando sem ele.
  }
}

export function AuthorPhoto({ author, className = '', fallbackClassName = '', iconClassName = 'h-6 w-6' }: AuthorPhotoProps) {
  const candidates = useMemo(() => getPhotoCandidates(author), [author]);
  const [candidateIndex, setCandidateIndex] = useState(0);
  const [source, setSource] = useState<string | null>(candidates[0] || null);
  const [fallback, setFallback] = useState(candidates.length === 0);
  const [cacheObjectUrl, setCacheObjectUrl] = useState<string | null>(null);
  const name = author?.name || author?.nome || 'Autor';

  useEffect(() => {
    setCandidateIndex(0);
    setSource(candidates[0] || null);
    setFallback(candidates.length === 0);
    setCacheObjectUrl(null);
  }, [candidates]);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    if (!source) return undefined;

    readCachedPhoto(source).then((cachedUrl) => {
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
      <div className={`flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-library-green to-emerald-900 text-emerald-50 ${fallbackClassName || className}`} aria-label={`Imagem indisponível de ${name}`}>
        <div className="flex flex-col items-center justify-center gap-1 text-center">
          <span className="text-lg font-black tracking-wide">{getInitials(name)}</span>
          <UserRound className={iconClassName} aria-hidden="true" />
        </div>
      </div>
    );
  }

  return (
    <img
      src={cacheObjectUrl || source}
      alt={name}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
      onLoad={() => { if (!cacheObjectUrl && source) void cacheLoadedPhoto(source); }}
      onError={moveToNextCandidate}
    />
  );
}

export default AuthorPhoto;
