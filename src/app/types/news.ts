export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  publishedAt: string;
  imageUrl?: string;
}

export interface NewsResponse {
  items: NewsItem[];
  updatedAt: string;
  cached: boolean;
  sources: string[];
}
