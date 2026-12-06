// @ts-nocheck
import initialAuthorsData from './authors.json';
import { Book } from '../../app/types';

export interface AuthorQuote {
  text: string;
  source?: string;
}

export interface Author {
  id: string;
  authorCode?: string;
  name: string;
  period?: string;
  role?: string;
  nationality?: string;
  tag?: string;
  bio?: string;
  featuredQuote: string;
  additionalQuotes?: AuthorQuote[];
  quoteSource?: string;
  referenceUrl?: string;
  photoUrl?: string;
  photoSource?: string;
  photoSourceUrl?: string;
  photoLicense?: string;
  photoLicenseUrl?: string;
  photoAttribution?: string;
  photoVerified?: boolean;
  active?: boolean;
  isFavorite?: boolean;
  customAdded?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface DatabaseStats {
  total: number;
  active: number;
  nationalitiesCount: number;
  nationalities: string[];
  totalQuotes: number;
  customCount: number;
  favoritesCount: number;
}

export interface WeeklyAuthorData {
  author: Author;
  authorIndex: number;
  totalActiveAuthors: number;
  mondayDate: Date;
  sundayDate: Date;
  isMondayToday: boolean;
  isPinned: boolean;
  weekLabel: string;
}

const STORAGE_KEY = 'cecmq_authors_database_v2';
const PINNED_STORAGE_KEY = 'cecmq_authors_pinned_id_v2';
const FAVORITES_STORAGE_KEY = 'cecmq_authors_favorites_v2';
const CUSTOM_EVENT_NAME = 'cecmq_authors_db_updated';

// Normaliza texto para comparações
export function normalizeText(value: string = ''): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** Prepara a semente inicial de autores garantindo dados limpos e sem espelhamentos */
export function getInitialSeedAuthors(): Author[] {
  return (initialAuthorsData as any[]).map((a, index) => {
    const code = a.authorCode || String(index + 1).padStart(3, '0');
    // Mapeia citações adicionais para formato padrão
    const quotes = Array.isArray(a.additionalQuotes)
      ? a.additionalQuotes.map((q: any) => ({
          text: typeof q === 'string' ? q : q.text || '',
          source: typeof q === 'object' && q.source ? q.source : a.quoteSource || 'Acervo Literário CECMQ'
        }))
      : [];

    return {
      id: a.id || `autor-${code}`,
      authorCode: code,
      name: a.name || 'Autor Desconhecido',
      period: a.period || '',
      role: a.role || 'Escritor(a)',
      nationality: a.nationality || 'Brasileira',
      tag: a.tag || 'Acervo CECMQ',
      bio: a.bio || '',
      featuredQuote: a.featuredQuote || (quotes[0]?.text || ''),
      quoteSource: a.quoteSource || 'Acervo Literário CECMQ',
      referenceUrl: '',
      photoUrl: a.photoUrl || '',
      photoSource: a.photoSource || '',
      photoSourceUrl: a.photoSourceUrl || '',
      photoLicense: a.photoLicense || '',
      photoLicenseUrl: a.photoLicenseUrl || '',
      photoAttribution: a.photoAttribution || '',
      photoVerified: a.photoVerified === true,
      additionalQuotes: quotes,
      active: a.active !== false,
      isFavorite: false,
      customAdded: false,
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z'
    };
  });
}

/** Lê os IDs dos autores favoritos */
export function getFavoriteAuthorIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

/** Salva lista de IDs favoritos */
function saveFavoriteAuthorIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids));
  } catch (e) {
    console.error('Erro ao salvar favoritos:', e);
  }
}

/** Verifica se um autor está favoritado */
export function isAuthorFavorite(id: string): boolean {
  return getFavoriteAuthorIds().includes(id);
}

/** Alterna status de favorito */
export function toggleFavoriteAuthor(id: string): boolean {
  const current = getFavoriteAuthorIds();
  const exists = current.includes(id);
  const next = exists ? current.filter((x) => x !== id) : [...current, id];
  saveFavoriteAuthorIds(next);
  notifyUpdate();
  return !exists;
}

const DELETED_AUTHORS_KEY = 'cecmq_deleted_author_ids_v2';

export function getDeletedAuthorIds(): Set<string> {
  if (typeof window === 'undefined') return new Set(['felipe-neto']);
  try {
    const raw = localStorage.getItem(DELETED_AUTHORS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (!list.includes('felipe-neto')) {
      list.push('felipe-neto');
    }
    return new Set(list);
  } catch (e) {
    return new Set(['felipe-neto']);
  }
}

export function markAuthorAsDeleted(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    const set = getDeletedAuthorIds();
    set.add(id);
    localStorage.setItem(DELETED_AUTHORS_KEY, JSON.stringify(Array.from(set)));
  } catch (e) {
    console.error('Erro ao registrar autor excluído:', e);
  }
}

/** Obtém todos os autores armazenados no banco interno */
export function getStoredAuthors(): Author[] {
  const deletedIds = getDeletedAuthorIds();
  const seedById = new Map(getInitialSeedAuthors().map((author) => [author.id, author]));
  if (typeof window === 'undefined') {
    return getInitialSeedAuthors().filter((a) => !deletedIds.has(a.id));
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = getInitialSeedAuthors().filter((a) => !deletedIds.has(a.id));
      saveStoredAuthors(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seeded = getInitialSeedAuthors().filter((a) => !deletedIds.has(a.id));
      saveStoredAuthors(seeded);
      return seeded;
    }
    const favs = new Set(getFavoriteAuthorIds());
    let migrated = false;
    const merged = parsed
      .filter((a: Author) => !deletedIds.has(a.id))
      .map((a) => {
        const seed = seedById.get(a.id);
        const hasStoredPhoto = Boolean(String(a.photoUrl || '').trim());
        const migratedPhoto = !hasStoredPhoto && seed?.photoUrl ? {
          photoUrl: seed.photoUrl,
          photoSource: seed.photoSource,
          photoSourceUrl: seed.photoSourceUrl,
          photoLicense: seed.photoLicense,
          photoLicenseUrl: seed.photoLicenseUrl,
          photoAttribution: seed.photoAttribution,
          photoVerified: seed.photoVerified,
        } : {};
        if (Object.keys(migratedPhoto).length > 0) migrated = true;
        return {
          ...a,
          ...migratedPhoto,
          isFavorite: favs.has(a.id)
        };
      });
    if (migrated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      } catch {
        // A leitura continua válida mesmo quando o armazenamento está cheio.
      }
    }
    return merged;
  } catch (err) {
    console.error('Erro ao ler autores do banco:', err);
    return getInitialSeedAuthors().filter((a) => !deletedIds.has(a.id));
  }
}

/** Grava autores no localStorage e despacha notificações */
export function saveStoredAuthors(authors: Author[]): void {
  if (typeof window === 'undefined') return;
  try {
    const deletedIds = getDeletedAuthorIds();
    const cleaned = authors.filter((a) => !deletedIds.has(a.id));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
    notifyUpdate();
  } catch (err) {
    console.error('Erro ao salvar autores no banco interno:', err);
  }
}

/** Dispara evento de atualização */
function notifyUpdate(): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent(CUSTOM_EVENT_NAME));
    window.dispatchEvent(new Event('storage'));
  } catch (e) {
    // ignore
  }
}

/** Obtém autor específico por ID */
export function getAuthorById(id: string): Author | undefined {
  const list = getStoredAuthors();
  return list.find((a) => a.id === id);
}

/** Cadastra um novo autor no banco */
export function addAuthor(authorData: Partial<Author>): Author {
  const list = getStoredAuthors();
  const baseId = normalizeText(authorData.name || 'autor')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `autor-${Date.now()}`;
  
  let finalId = baseId;
  let counter = 1;
  while (list.some((a) => a.id === finalId)) {
    finalId = `${baseId}-${counter++}`;
  }

  const nextCode = String(list.length + 1).padStart(3, '0');
  const now = new Date().toISOString();

  const newAuthor: Author = {
    id: finalId,
    authorCode: authorData.authorCode || nextCode,
    name: authorData.name?.trim() || 'Novo Autor',
    period: authorData.period?.trim() || '',
    role: authorData.role?.trim() || 'Escritor(a)',
    nationality: authorData.nationality?.trim() || 'Brasileira',
    tag: authorData.tag?.trim() || 'Acervo CECMQ',
    bio: authorData.bio?.trim() || '',
    featuredQuote: authorData.featuredQuote?.trim() || 'A leitura liberta o pensamento.',
    quoteSource: authorData.quoteSource?.trim() || 'Acervo Literário CECMQ',
    referenceUrl: '',
    photoUrl: authorData.photoUrl?.trim() || '',
    additionalQuotes: Array.isArray(authorData.additionalQuotes) ? authorData.additionalQuotes : [],
    active: authorData.active !== false,
    isFavorite: false,
    customAdded: true,
    createdAt: now,
    updatedAt: now
  };

  const updated = [newAuthor, ...list];
  saveStoredAuthors(updated);
  return newAuthor;
}

/** Atualiza dados de um autor existente */
export function updateAuthor(id: string, updates: Partial<Author>): Author | null {
  const list = getStoredAuthors();
  const index = list.findIndex((a) => a.id === id);
  if (index === -1) return null;

  const now = new Date().toISOString();
  const existing = list[index];

  const updatedAuthor: Author = {
    ...existing,
    ...updates,
    id: existing.id, // Preserva ID original
    updatedAt: now
  };

  list[index] = updatedAuthor;
  saveStoredAuthors(list);
  return updatedAuthor;
}

/** Exclui um autor do banco de dados */
export function deleteAuthor(id: string): boolean {
  markAuthorAsDeleted(id);
  const list = getStoredAuthors();
  const filtered = list.filter((a) => a.id !== id);
  saveStoredAuthors(filtered);

  // Se o autor excluído era o autor fixado da semana, limpa o fixado
  if (getPinnedAuthorId() === id) {
    setPinnedAuthorId(null);
  }

  return true;
}

/** ID do autor fixado manualmente no Destaque da Semana */
export function getPinnedAuthorId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(PINNED_STORAGE_KEY) || null;
  } catch (e) {
    return null;
  }
}

/** Fixa ou desfixa autor como Destaque */
export function setPinnedAuthorId(id: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (id) {
      localStorage.setItem(PINNED_STORAGE_KEY, id);
    } else {
      localStorage.removeItem(PINNED_STORAGE_KEY);
    }
    notifyUpdate();
  } catch (e) {
    console.error('Erro ao definir autor fixado:', e);
  }
}

/** Calcula estatísticas completas do banco de dados */
export function getDatabaseStats(): DatabaseStats {
  const authors = getStoredAuthors();
  const activeAuthors = authors.filter((a) => a.active !== false);
  const nationalities = [...new Set(authors.map((a) => a.nationality).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'pt-BR')
  );

  let totalQuotes = 0;
  let customCount = 0;
  let favoritesCount = 0;

  for (const a of authors) {
    if (a.featuredQuote) totalQuotes++;
    if (Array.isArray(a.additionalQuotes)) {
      totalQuotes += a.additionalQuotes.filter((q) => q && q.text).length;
    }
    if (a.customAdded) customCount++;
    if (a.isFavorite) favoritesCount++;
  }

  return {
    total: authors.length,
    active: activeAuthors.length,
    nationalitiesCount: nationalities.length,
    nationalities,
    totalQuotes,
    customCount,
    favoritesCount
  };
}

/** Exporta o banco completo em formato JSON para download */
export function exportDatabaseJSON(): string {
  const authors = getStoredAuthors();
  return JSON.stringify(authors, null, 2);
}

/** Importa um arquivo JSON para o banco de dados interno */
export function importDatabaseJSON(jsonStr: string): { success: boolean; count: number; error?: string } {
  try {
    const parsed = JSON.parse(jsonStr);
    if (!Array.isArray(parsed)) {
      return { success: false, count: 0, error: 'O arquivo JSON deve conter uma lista de autores.' };
    }

    const currentList = getStoredAuthors();
    const currentMap = new Map(currentList.map((a) => [a.id, a]));
    let imported = 0;

    for (const item of parsed) {
      if (!item.name || typeof item.name !== 'string') continue;

      const id = item.id || normalizeText(item.name).replace(/[^a-z0-9]+/g, '-');
      const existing = currentMap.get(id);

      const quotes = Array.isArray(item.additionalQuotes)
        ? item.additionalQuotes.map((q: any) => ({
            text: typeof q === 'string' ? q : q.text || '',
            source: q.source || item.quoteSource || 'Acervo Literário CECMQ'
          }))
        : [];

      const authorObj: Author = {
        id,
        authorCode: item.authorCode || existing?.authorCode || String(currentMap.size + 1).padStart(3, '0'),
        name: item.name.trim(),
        period: item.period || existing?.period || '',
        role: item.role || existing?.role || 'Escritor(a)',
        nationality: item.nationality || existing?.nationality || 'Brasileira',
        tag: item.tag || existing?.tag || 'Acervo CECMQ',
        bio: item.bio || existing?.bio || '',
        featuredQuote: item.featuredQuote || existing?.featuredQuote || (quotes[0]?.text || ''),
        quoteSource: item.quoteSource || existing?.quoteSource || 'Acervo Literário CECMQ',
        referenceUrl: '',
        photoUrl: item.photoUrl || existing?.photoUrl || '',
        additionalQuotes: quotes.length > 0 ? quotes : (existing?.additionalQuotes || []),
        active: item.active !== false,
        isFavorite: existing?.isFavorite || false,
        customAdded: true,
        createdAt: item.createdAt || existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      currentMap.set(id, authorObj);
      imported++;
    }

    const merged = Array.from(currentMap.values());
    saveStoredAuthors(merged);
    return { success: true, count: imported };
  } catch (err: any) {
    return { success: false, count: 0, error: err.message || 'Formato JSON inválido.' };
  }
}

/** Restaura o banco de dados para a coleção padrão de 510 autores */
export function resetDatabaseToDefault(): Author[] {
  const seed = getInitialSeedAuthors();
  saveStoredAuthors(seed);
  return seed;
}

/** Assina alterações no banco de dados para sincronizar componentes */
export function subscribeToAuthorsUpdate(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(CUSTOM_EVENT_NAME, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(CUSTOM_EVENT_NAME, handler);
    window.removeEventListener('storage', handler);
  };
}

/** Calcula os dados do autor da semana atual (usado pelo HeroBanner / Destaque) */
export function calculateWeeklyAuthorData(customDate?: Date): WeeklyAuthorData {
  const allAuthors = getStoredAuthors();
  const activeAuthors = allAuthors.filter((a) => a.active !== false);
  const fallbackAuthors = activeAuthors.length > 0 ? activeAuthors : allAuthors;

  const pinnedId = getPinnedAuthorId();
  if (pinnedId) {
    const pinned = fallbackAuthors.find((a) => a.id === pinnedId);
    if (pinned) {
      const d = customDate ? new Date(customDate) : new Date();
      const day = d.getDay();
      const diffToMon = (day + 6) % 7;
      const monday = new Date(d);
      monday.setDate(d.getDate() - diffToMon);
      monday.setHours(0, 0, 0, 0);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      sunday.setHours(23, 59, 59, 999);
      const monthNames = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
      ];
      const weekLabel = `${monday.getDate()} a ${sunday.getDate()} de ${monthNames[monday.getMonth()]}`;
      return {
        author: pinned,
        authorIndex: fallbackAuthors.indexOf(pinned),
        totalActiveAuthors: fallbackAuthors.length,
        mondayDate: monday,
        sundayDate: sunday,
        isMondayToday: day === 1,
        isPinned: true,
        weekLabel: `${weekLabel} (Destaque Fixado)`
      };
    }
  }

  const d = customDate ? new Date(customDate) : new Date();
  const dayOfWeek = d.getDay();
  const diffToMonday = (dayOfWeek + 6) % 7;
  const monday = new Date(d);
  monday.setDate(d.getDate() - diffToMonday);
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  const epochMonday = new Date(2024, 0, 1, 0, 0, 0, 0);
  const diffMilliseconds = monday.getTime() - epochMonday.getTime();
  const weeksSinceEpoch = Math.max(0, Math.floor(diffMilliseconds / (7 * 24 * 60 * 60 * 1000)));
  const authorIndex = weeksSinceEpoch % fallbackAuthors.length;
  const author = fallbackAuthors[authorIndex];

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  const weekLabel = `${monday.getDate()} a ${sunday.getDate()} de ${monthNames[monday.getMonth()]}`;
  const isMondayToday = dayOfWeek === 1;

  return {
    author,
    authorIndex,
    totalActiveAuthors: fallbackAuthors.length,
    mondayDate: monday,
    sundayDate: sunday,
    isMondayToday,
    isPinned: false,
    weekLabel
  };
}

/** Localiza livros do acervo associados a um autor pelo nome ou sobrenome */
export function findBooksForAuthor(authorName: string, books: Book[]): Book[] {
  if (!authorName || !books || books.length === 0) return [];
  const normAuthor = normalizeText(authorName);
  const parts = normAuthor.split(/\s+/).filter((p) => p.length > 2);

  return books.filter((b) => {
    if (!b || !b.author) return false;
    const normBookAuthor = normalizeText(b.author);

    // Correspondência exata ou substring
    if (normBookAuthor.includes(normAuthor) || normAuthor.includes(normBookAuthor)) {
      return true;
    }

    // Correspondência de sobrenome principal e primeiro nome
    if (parts.length >= 2) {
      const firstName = parts[0];
      const lastName = parts[parts.length - 1];
      if (normBookAuthor.includes(firstName) && normBookAuthor.includes(lastName)) {
        return true;
      }
    }

    return false;
  });
}
