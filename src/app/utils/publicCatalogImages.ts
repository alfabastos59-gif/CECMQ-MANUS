export const PUBLIC_CATALOG_IMAGE_OVERRIDES_KEY = 'bmq_public_catalog_cover_overrides';
export const PUBLIC_CATALOG_CUSTOM_BOOKS_KEY = 'bmq_public_catalog_custom_books';
export const PUBLIC_CATALOG_PDF_OVERRIDES_KEY = 'bmq_public_catalog_pdf_overrides';

export function getPublicCatalogRecordKey(record: any): string {
  return String(record?.url || record?.id || record?.slug || record?.titulo_inferido_do_slug || '');
}

export function readPublicCatalogImageOverrides(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PUBLIC_CATALOG_IMAGE_OVERRIDES_KEY) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function savePublicCatalogImageOverrides(overrides: Record<string, string>) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(PUBLIC_CATALOG_IMAGE_OVERRIDES_KEY, JSON.stringify(overrides));
  window.dispatchEvent(new CustomEvent('public-catalog-images-updated'));
}

export function readPublicCatalogPdfOverrides(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PUBLIC_CATALOG_PDF_OVERRIDES_KEY) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function savePublicCatalogPdfOverrides(overrides: Record<string, string>) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(PUBLIC_CATALOG_PDF_OVERRIDES_KEY, JSON.stringify(overrides));
  window.dispatchEvent(new CustomEvent('public-catalog-pdfs-updated'));
}

export function readPublicCatalogCustomBooks(): any[] {
  if (typeof window === 'undefined') return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PUBLIC_CATALOG_CUSTOM_BOOKS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePublicCatalogCustomBooks(books: any[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(PUBLIC_CATALOG_CUSTOM_BOOKS_KEY, JSON.stringify(books));
  window.dispatchEvent(new CustomEvent('public-catalog-books-updated'));
}
