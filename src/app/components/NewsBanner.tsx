import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, Clock3, Newspaper, RefreshCw, Radio } from "lucide-react";
import type { NewsItem, NewsResponse } from "../types/news";
import { DEFAULT_NEWS_BANNER_IMAGES, getNewsBannerImages, NEWS_BANNER_IMAGES_EVENT } from "../utils/newsBannerImages";

const FALLBACK_ITEM: NewsItem = {
  id: "mec-livros-fallback",
  title: "MEC Livros reúne mais de 150 obras do acervo da FCRB",
  summary: "A plataforma reúne obras públicas para leitura e pesquisa. Confira a notícia completa na fonte oficial.",
  url: "https://www.gov.br/mec/pt-br/assuntos/noticias/2026/novembro/mec-livros-reune-mais-de-150-obras-do-acervo-da-fcrb/",
  source: "MEC · Educação e Pesquisa",
  publishedAt: "2026-11-30T00:00:00-03:00",
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Atualização recente";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(date).replace(" de ", " ");
}

function NewsImage({ item, localImage, prominent = false }: { item: NewsItem; localImage?: string; prominent?: boolean }) {
  const [failed, setFailed] = useState(false);
  const fallbackImage = "/assets/news/incentivo-a-leitura.webp";
  if (failed && !item.imageUrl) {
    return (
      <div className={`flex h-full min-h-36 items-center justify-center bg-gradient-to-br from-library-green via-emerald-700 to-emerald-950 text-white ${prominent ? "min-h-64" : ""}`}>
        <div className="text-center opacity-90">
          <Newspaper className="mx-auto h-10 w-10" />
          <span className="mt-2 block px-4 text-xs font-bold uppercase tracking-[0.18em]">Mundo da leitura</span>
        </div>
      </div>
    );
  }
  return <img src={failed ? fallbackImage : localImage || item.imageUrl || fallbackImage} alt="" onError={() => setFailed(true)} className="h-full min-h-36 w-full object-cover" />;
}

function NewsCard({ item, localImage, prominent = false }: { item: NewsItem; localImage?: string; prominent?: boolean }) {
  return (
    <article className={`group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_30px_rgba(15,23,42,0.07)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(15,23,42,0.12)] ${prominent ? "md:grid md:grid-cols-[minmax(220px,0.9fr)_1.1fr]" : ""}`}>
      <div className={`relative overflow-hidden ${prominent ? "min-h-64 md:min-h-full" : "h-36"}`}><NewsImage item={item} localImage={localImage} prominent={prominent} /><span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-library-green shadow-sm">{item.source.split(" · ")[0]}</span></div>
      <div className={`flex flex-col ${prominent ? "p-5 sm:p-6" : "p-4"}`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-library-muted"><span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5 text-library-orange" /> {formatDate(item.publishedAt)}</span><span className="inline-flex items-center gap-1"><Radio className="h-3.5 w-3.5 text-library-green" /> {item.source}</span></div>
        <h3 className={`mt-3 font-black leading-tight text-library-ink ${prominent ? "text-xl sm:text-2xl" : "line-clamp-2 text-base"}`}>{item.title}</h3>
        <p className={`mt-2 text-sm leading-6 text-library-muted ${prominent ? "line-clamp-3" : "line-clamp-2"}`}>{item.summary}</p>
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg bg-library-green px-3 py-2 text-xs font-black text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-library-green/20">Leia mais <ArrowUpRight className="h-3.5 w-3.5" /></a>
      </div>
    </article>
  );
}

export default function NewsBanner() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [imageRotation, setImageRotation] = useState(0);
  const [bannerImages, setBannerImages] = useState<string[]>(() => getNewsBannerImages());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [paused, setPaused] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const loadNews = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await fetch(`/api/noticias?v=2`, { cache: "no-store", headers: { accept: "application/json" } });
      if (!response.ok) throw new Error("news request failed");
      const payload = (await response.json()) as NewsResponse;
      const nextItems = Array.isArray(payload.items) && payload.items.length > 0 ? payload.items : [FALLBACK_ITEM];
      setItems(nextItems);
      setLastUpdated(payload.updatedAt || new Date().toISOString());
      setActiveIndex(0);
    } catch {
      setItems([FALLBACK_ITEM]);
      setLastUpdated(null);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadNews(); }, [loadNews]);

  useEffect(() => {
    const refreshImages = () => setBannerImages(getNewsBannerImages());
    window.addEventListener(NEWS_BANNER_IMAGES_EVENT, refreshImages);
    window.addEventListener('storage', refreshImages);
    return () => {
      window.removeEventListener(NEWS_BANNER_IMAGES_EVENT, refreshImages);
      window.removeEventListener('storage', refreshImages);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setImageRotation((current) => (current + 1) % bannerImages.length);
    }, 5_000);
    return () => window.clearInterval(timer);
  }, [bannerImages.length]);

  useEffect(() => {
    if (paused || items.length < 2) return;
    const timer = window.setInterval(() => setActiveIndex((current) => (current + 1) % items.length), 7_000);
    return () => window.clearInterval(timer);
  }, [items.length, paused]);

  const visibleItems = useMemo(() => {
    if (items.length === 0) return [];
    return [0, 1, 2].map((offset) => items[(activeIndex + offset) % items.length]).filter(Boolean) as NewsItem[];
  }, [activeIndex, items]);

  const move = (direction: 1 | -1) => {
    if (items.length < 2) return;
    setActiveIndex((current) => (current + direction + items.length) % items.length);
  };

  return (
    <section aria-labelledby="news-banner-title" className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-sky-50 via-white to-orange-50 p-5 shadow-[0_18px_45px_rgba(15,73,112,0.09)] ring-1 ring-sky-100 sm:p-7" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-library-orange/10 blur-2xl" />
      <div className="relative z-10 mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-library-green/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-library-green"><Newspaper className="h-3.5 w-3.5" /> Mundo da leitura</div>
          <h2 id="news-banner-title" className="mt-3 text-2xl font-black tracking-tight text-library-ink sm:text-3xl">Notícias e eventos em tempo real</h2>
          <p className="mt-1 text-sm text-library-muted">Feiras de livros, cultura e educação selecionadas de fontes públicas.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-[11px] font-bold text-library-muted ring-1 ring-slate-200"><span className={`h-2 w-2 rounded-full ${error ? "bg-amber-500" : "bg-emerald-500"}`} /> {error ? "Modo de contingência" : "Atualização automática"}</span>
          <button type="button" onClick={() => void loadNews()} className="rounded-xl bg-white p-2 text-library-green ring-1 ring-slate-200 transition hover:bg-library-green hover:text-white" aria-label="Atualizar notícias"><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /></button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-[1.35fr_0.8fr_0.8fr]" aria-label="Carregando notícias">
          {["h-64", "h-56", "h-56"].map((height, index) => <div key={index} className={`${height} animate-pulse rounded-2xl bg-white/80 ring-1 ring-slate-200`} />)}
        </div>
      ) : (
        <div className="relative z-10 grid gap-4 md:grid-cols-[1.35fr_0.8fr_0.8fr]" aria-live="polite">
          {visibleItems.map((item, index) => <NewsCard key={`${item.id}-${index}`} item={item} localImage={bannerImages[(index + imageRotation) % bannerImages.length] || DEFAULT_NEWS_BANNER_IMAGES[index]} prominent={index === 0} />)}
        </div>
      )}

      <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-sky-100 pt-4">
        <div className="flex items-center gap-2 text-xs text-library-muted"><Clock3 className="h-3.5 w-3.5 text-library-orange" /> {lastUpdated ? `Fontes consultadas em ${formatDate(lastUpdated)}` : "Exibindo fonte de contingência"}</div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => move(-1)} className="rounded-full bg-white p-2 text-library-green ring-1 ring-slate-200 transition hover:bg-library-green hover:text-white disabled:opacity-40" aria-label="Notícia anterior" disabled={items.length < 2}><ChevronLeft className="h-4 w-4" /></button>
          <div className="flex gap-1.5" aria-label={`Notícia ${activeIndex + 1} de ${Math.max(items.length, 1)}`}>
            {items.slice(0, Math.min(items.length, 5)).map((item, index) => <button key={item.id} type="button" onClick={() => setActiveIndex(index)} aria-label={`Exibir notícia ${index + 1}`} className={`h-2 rounded-full transition-all ${activeIndex === index ? "w-6 bg-library-orange" : "w-2 bg-slate-300 hover:bg-library-green"}`} />)}
          </div>
          <button type="button" onClick={() => move(1)} className="rounded-full bg-white p-2 text-library-green ring-1 ring-slate-200 transition hover:bg-library-green hover:text-white disabled:opacity-40" aria-label="Próxima notícia" disabled={items.length < 2}><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
    </section>
  );
}
