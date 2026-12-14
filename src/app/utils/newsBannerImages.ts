export const NEWS_BANNER_IMAGES_KEY = 'bmq_news_banner_images';
export const NEWS_BANNER_IMAGES_EVENT = 'bmq-news-banner-updated';

export const DEFAULT_NEWS_BANNER_IMAGES = [
  '/assets/news/imagem1.webp',
  '/assets/news/imagem2.jpg',
  '/assets/news/imagem3.jpg',
];

export function getNewsBannerImages(): string[] {
  if (typeof window === 'undefined') return DEFAULT_NEWS_BANNER_IMAGES;
  try {
    const saved = window.localStorage.getItem(NEWS_BANNER_IMAGES_KEY);
    if (!saved) return DEFAULT_NEWS_BANNER_IMAGES;
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return DEFAULT_NEWS_BANNER_IMAGES;
    const images = parsed.filter((value): value is string => typeof value === 'string' && value.trim().length > 0).slice(0, 12);
    return images.length > 0 ? images : DEFAULT_NEWS_BANNER_IMAGES;
  } catch {
    return DEFAULT_NEWS_BANNER_IMAGES;
  }
}

export function saveNewsBannerImages(images: string[]) {
  const next = images.slice(0, 12).map((image) => image.trim()).filter(Boolean);
  if (next.length === 0) return;
  window.localStorage.setItem(NEWS_BANNER_IMAGES_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(NEWS_BANNER_IMAGES_EVENT));
}
