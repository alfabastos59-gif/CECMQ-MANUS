// @ts-nocheck
import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ImagePlus, Link2, Search, Trash2, Upload, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { BookCover } from './BookCover';
import { getPublicCatalogRecordKey, readPublicCatalogCustomBooks, readPublicCatalogImageOverrides, readPublicCatalogPdfOverrides, savePublicCatalogCustomBooks, savePublicCatalogImageOverrides, savePublicCatalogPdfOverrides } from '../utils/publicCatalogImages';

const CATALOG_FILE = '/data/catalogo_completo_baixe_livros.json';

function normalizeImageUrl(value: string) {
  const parsed = new URL(value.trim());
  if (parsed.hostname === 'drive.google.com') {
    const fileMatch = parsed.pathname.match(/\/file\/d\/([^/]+)/);
    const fileId = fileMatch?.[1] || parsed.searchParams.get('id');
    if (fileId) return `https://drive.google.com/uc?export=view&id=${encodeURIComponent(fileId)}`;
  }
  return parsed.toString();
}

export function AdminPublicCatalogView() {
  const { isDark, isPurple, isKinetic, isOcean, isEmerald } = useTheme();
  const [records, setRecords] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [overrides, setOverrides] = useState<Record<string, string>>(() => readPublicCatalogImageOverrides());
  const [pdfOverrides, setPdfOverrides] = useState<Record<string, string>>(() => readPublicCatalogPdfOverrides());
  const [customBooks, setCustomBooks] = useState<any[]>(() => readPublicCatalogCustomBooks());
  const [showAddBook, setShowAddBook] = useState(false);
  const [newBook, setNewBook] = useState({ title: '', author: '', url: '', imageUrl: '', pdfUrl: '' });
  const [imageUrlDrafts, setImageUrlDrafts] = useState<Record<string, string>>({});
  const [pdfUrlDrafts, setPdfUrlDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const darkSurface = isDark || isPurple || isKinetic || isOcean || isEmerald;
  const heading = darkSurface ? 'text-white' : 'text-slate-900';
  const muted = darkSurface ? 'text-slate-300' : 'text-slate-600';
  const panel = darkSurface ? 'border-[#163650] bg-[#061622]' : 'border-slate-200 bg-white';

  useEffect(() => {
    let cancelled = false;
    fetch(CATALOG_FILE)
      .then((response) => {
        if (!response.ok) throw new Error('Não foi possível carregar o catálogo público.');
        return response.json();
      })
      .then((data) => {
        if (cancelled) return;
        const next = Array.isArray(data?.registros)
          ? data.registros
          : Array.isArray(data?.categorias)
            ? data.categorias.flatMap((category: any) => (category.livros || []).map((book: any) => ({ ...book, categoria: category.nome })))
            : [];
        setRecords(next);
      })
      .catch((reason) => !cancelled && setError(reason.message || 'Erro ao carregar catálogo.'))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, []);

  const filteredRecords = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('pt-BR');
    return [...customBooks, ...records].filter((record) => !normalized || JSON.stringify(record).toLocaleLowerCase('pt-BR').includes(normalized)).slice(0, 80);
  }, [records, customBooks, query]);

  const uploadCover = async (record: any, file?: File) => {
    if (!file) return;
    setMessage('');
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Escolha um arquivo de imagem (JPG, PNG ou WebP).');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('A imagem deve ter no máximo 3 MB.');
      return;
    }
    try {
      const key = getPublicCatalogRecordKey(record);
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
        reader.onloadend = () => resolve(String(reader.result));
        reader.readAsDataURL(file);
      });
      const next = { ...overrides, [key]: dataUrl };
      savePublicCatalogImageOverrides(next);
      setOverrides(next);
      setMessage(`Capa atualizada: ${record.titulo_inferido_do_slug || 'livro selecionado'}.`);
    } catch (reason) {
      setError(reason.message || 'Não foi possível salvar a capa.');
    }
  };

  const removeCover = (record: any) => {
    const key = getPublicCatalogRecordKey(record);
    const next = { ...overrides };
    delete next[key];
    savePublicCatalogImageOverrides(next);
    setOverrides(next);
    setMessage('Capa personalizada removida. A imagem original do catálogo será exibida novamente.');
  };

  const useCatalogThumbnail = (record: any) => {
    const key = getPublicCatalogRecordKey(record);
    const thumbnail = String(record?.imagem_capa_publica || '').trim();
    if (!thumbnail) {
      setError('Este registro não possui uma miniatura cadastrada no catálogo.');
      return;
    }
    try {
      const parsed = new URL(thumbnail);
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error();
      const next = { ...overrides, [key]: thumbnail };
      savePublicCatalogImageOverrides(next);
      setOverrides(next);
      setImageUrlDrafts((current) => ({ ...current, [key]: thumbnail }));
      setMessage(`Miniatura do catálogo aplicada: ${record.titulo_inferido_do_slug || 'livro selecionado'}.`);
      setError('');
    } catch {
      setError('A miniatura cadastrada possui uma URL inválida.');
    }
  };

  const saveImageUrl = (record: any) => {
    const key = getPublicCatalogRecordKey(record);
    const rawValue = (imageUrlDrafts[key] || '').trim();
    if (!rawValue) {
      setError('Cole uma URL de imagem antes de salvar.');
      return;
    }
    try {
      const parsed = new URL(rawValue);
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error();
      const value = normalizeImageUrl(rawValue);
      const next = { ...overrides, [key]: value };
      savePublicCatalogImageOverrides(next);
      setOverrides(next);
      setImageUrlDrafts((current) => ({ ...current, [key]: value }));
      setMessage(`Link da capa salvo: ${record.titulo_inferido_do_slug || 'livro selecionado'}.`);
      setError('');
    } catch {
      setError('Cole uma URL válida começando com http:// ou https://.');
    }
  };

  const savePdfUrl = (record: any, valueOverride?: string) => {
    const key = getPublicCatalogRecordKey(record);
    const rawValue = (valueOverride ?? pdfUrlDrafts[key] ?? '').trim();
    if (!rawValue) {
      setError('Cole um link direto de PDF antes de salvar.');
      return;
    }
    try {
      const parsed = new URL(rawValue);
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error();
      const next = { ...pdfOverrides, [key]: rawValue };
      savePublicCatalogPdfOverrides(next);
      setPdfOverrides(next);
      setPdfUrlDrafts((current) => ({ ...current, [key]: rawValue }));
      setMessage(`Link PDF salvo: ${record.titulo_inferido_do_slug || 'livro selecionado'}.`);
      setError('');
    } catch {
      setError('Cole uma URL válida começando com http:// ou https://.');
    }
  };

  const removePdfUrl = (record: any) => {
    const key = getPublicCatalogRecordKey(record);
    const next = { ...pdfOverrides };
    delete next[key];
    savePublicCatalogPdfOverrides(next);
    setPdfOverrides(next);
    setPdfUrlDrafts((current) => ({ ...current, [key]: '' }));
    setMessage('Link PDF removido.');
  };

  const addBookByLink = () => {
    const title = newBook.title.trim();
    const url = newBook.url.trim();
    if (!title || !url) {
      setError('Informe pelo menos o título e o link do livro.');
      return;
    }
    try {
      const parsedUrl = new URL(url);
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) throw new Error();
      if (newBook.imageUrl.trim()) {
        const parsedImage = new URL(normalizeImageUrl(newBook.imageUrl.trim()));
        if (!['http:', 'https:'].includes(parsedImage.protocol)) throw new Error();
      }
      if (newBook.pdfUrl.trim()) {
        const parsedPdf = new URL(newBook.pdfUrl.trim());
        if (!['http:', 'https:'].includes(parsedPdf.protocol)) throw new Error();
      }
      const record = {
        id: `manual-${Date.now()}`,
        titulo_inferido_do_slug: title,
        autor: newBook.author.trim(),
        url,
        sourceUrl: url,
        imagem_capa_publica: newBook.imageUrl.trim() ? normalizeImageUrl(newBook.imageUrl.trim()) : '',
        sourceName: 'Cadastro manual do Acervo digital',
        isCustomPublicBook: true,
      };
      const next = [record, ...customBooks];
      savePublicCatalogCustomBooks(next);
      setCustomBooks(next);
      if (newBook.pdfUrl.trim()) {
        const pdfKey = getPublicCatalogRecordKey(record);
        const nextPdfOverrides = { ...pdfOverrides, [pdfKey]: newBook.pdfUrl.trim() };
        savePublicCatalogPdfOverrides(nextPdfOverrides);
        setPdfOverrides(nextPdfOverrides);
      }
      setNewBook({ title: '', author: '', url: '', imageUrl: '', pdfUrl: '' });
      setShowAddBook(false);
      setMessage('Livro adicionado ao Acervo digital e à página Baixe Livros.');
      setError('');
    } catch {
      setError('Use links válidos começando com http:// ou https://.');
    }
  };

  const removeCustomBook = (record: any) => {
    const next = customBooks.filter((book) => book.id !== record.id);
    savePublicCatalogCustomBooks(next);
    setCustomBooks(next);
    setMessage('Livro manual removido do Acervo digital.');
  };

  return (
    <section className="space-y-6 animate-in fade-in duration-150">
      <div className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${panel}`}>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-cyan-300"><ImagePlus className="h-3.5 w-3.5" /> Acervo digital público</div>
            <h2 className={`mt-3 text-xl font-black ${heading}`}>Gerenciar capas do Baixe Livros</h2>
            <p className={`mt-2 max-w-3xl text-sm leading-6 ${muted}`}>Pesquise um título, use <strong>Buscar miniatura</strong>, envie uma nova capa ou cole o link direto da imagem. A imagem original do catálogo não é sobrescrita: a personalização fica associada somente a este registro neste navegador.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-xs text-emerald-200"><strong>{Object.keys(overrides).length}</strong> capa(s) personalizada(s)</div>
            <div className="rounded-xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-xs text-amber-200"><strong>{Object.keys(pdfOverrides).length}</strong> PDF(s) configurado(s)</div>
            <button type="button" onClick={() => setShowAddBook((visible) => !visible)} className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-3 text-xs font-extrabold text-slate-950 transition hover:bg-cyan-400"><Link2 className="h-3.5 w-3.5" /> Adicionar livro por link</button>
          </div>
        </div>
        <div className={`mt-5 flex items-center gap-3 rounded-xl border px-3 py-2.5 ${darkSurface ? 'border-[#163650] bg-[#092032]' : 'border-slate-200 bg-slate-50'}`}>
          <Search className="h-4 w-4 text-cyan-400" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por título, autor, categoria ou URL..." className={`w-full bg-transparent text-sm outline-none ${heading} placeholder:text-slate-500`} />
          {query && <button type="button" onClick={() => setQuery('')} className="text-slate-400 hover:text-white" aria-label="Limpar busca"><X className="h-4 w-4" /></button>}
        </div>
        {showAddBook && <div className={`mt-4 rounded-xl border p-4 ${darkSurface ? 'border-cyan-400/25 bg-[#092032]' : 'border-cyan-200 bg-cyan-50'}`}>
          <div className="mb-3"><h3 className={`text-sm font-extrabold ${heading}`}>Novo livro no Acervo digital</h3><p className={`mt-1 text-xs ${muted}`}>O link será exibido na ficha do livro em Baixe Livros. Se tiver uma capa, cole também o link direto da imagem.</p></div>
          <div className="grid gap-3 md:grid-cols-2">
            <input value={newBook.title} onChange={(event) => setNewBook((current) => ({ ...current, title: event.target.value }))} placeholder="Título do livro *" className={`rounded-lg border px-3 py-2 text-sm outline-none ${darkSurface ? 'border-[#163650] bg-[#061622] text-white' : 'border-slate-200 bg-white text-slate-900'}`} />
            <input value={newBook.author} onChange={(event) => setNewBook((current) => ({ ...current, author: event.target.value }))} placeholder="Autor (opcional)" className={`rounded-lg border px-3 py-2 text-sm outline-none ${darkSurface ? 'border-[#163650] bg-[#061622] text-white' : 'border-slate-200 bg-white text-slate-900'}`} />
            <input value={newBook.url} onChange={(event) => setNewBook((current) => ({ ...current, url: event.target.value }))} placeholder="Link do livro * (https://...)" className={`rounded-lg border px-3 py-2 text-sm outline-none ${darkSurface ? 'border-[#163650] bg-[#061622] text-white' : 'border-slate-200 bg-white text-slate-900'}`} />
            <input value={newBook.imageUrl} onChange={(event) => setNewBook((current) => ({ ...current, imageUrl: event.target.value }))} placeholder="Link direto da capa (opcional)" className={`rounded-lg border px-3 py-2 text-sm outline-none ${darkSurface ? 'border-[#163650] bg-[#061622] text-white' : 'border-slate-200 bg-white text-slate-900'}`} />
            <input value={newBook.pdfUrl} onChange={(event) => setNewBook((current) => ({ ...current, pdfUrl: event.target.value }))} onPaste={(event) => event.stopPropagation()} onKeyDown={(event) => { if (event.key === 'Enter') event.preventDefault(); }} placeholder="Link direto do PDF autorizado (opcional)" className={`rounded-lg border px-3 py-2 text-sm outline-none ${darkSurface ? 'border-[#163650] bg-[#061622] text-white' : 'border-slate-200 bg-white text-slate-900'}`} />
          </div>
          <div className="mt-3 flex justify-end gap-2"><button type="button" onClick={() => setShowAddBook(false)} className="rounded-lg border border-slate-400/30 px-3 py-2 text-xs font-bold text-slate-400">Cancelar</button><button type="button" onClick={addBookByLink} className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-extrabold text-slate-950">Adicionar ao catálogo</button></div>
        </div>}
      </div>

      {message && <div className="flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-3 text-sm text-emerald-200"><CheckCircle2 className="h-4 w-4 shrink-0" /> {message}</div>}
      {error && <div className="rounded-xl border border-rose-400/25 bg-rose-400/10 p-3 text-sm text-rose-200">{error}</div>}
      {loading && <div className={`rounded-xl border p-5 text-sm ${panel} ${muted}`}>Carregando catálogo público...</div>}
      {!loading && !error && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filteredRecords.map((record) => {
          const key = getPublicCatalogRecordKey(record);
          const customImage = overrides[key];
          const customPdf = pdfOverrides[key];
          return (
            <article key={key} className={`overflow-hidden rounded-2xl border shadow-sm ${panel}`}>
              <div className="flex gap-4 p-4">
                <BookCover book={{ ...record, imagem_capa_publica: customImage || record.imagem_capa_publica }} className="h-28 w-20 shrink-0 rounded-xl object-cover shadow ring-1 ring-black/10" fallbackClassName="h-28 w-20 shrink-0 rounded-xl shadow ring-1 ring-black/10" iconClassName="h-7 w-7" />
                <div className="min-w-0 flex-1">
                  <h3 className={`line-clamp-3 text-sm font-extrabold ${heading}`}>{record.titulo_inferido_do_slug || 'Título sem identificação'}</h3>
                  <p className={`mt-2 line-clamp-2 text-xs ${muted}`}>{record.autor || record.categoria_principal || 'Catálogo público'}</p>
                  {customImage && <span className="mt-2 inline-flex rounded-full bg-emerald-400/15 px-2 py-1 text-[10px] font-bold text-emerald-300">Capa personalizada</span>}
                </div>
              </div>
              <div className={`flex flex-wrap items-center gap-2 border-t p-3 ${darkSurface ? 'border-[#163650]' : 'border-slate-200'}`}>
                <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-cyan-500 px-3 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-cyan-400">
                  <Upload className="h-3.5 w-3.5" /> {customImage ? 'Substituir capa' : 'Enviar capa'}
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => { void uploadCover(record, event.target.files?.[0]); event.currentTarget.value = ''; }} />
                </label>
                <button type="button" onClick={(event) => { event.preventDefault(); event.stopPropagation(); useCatalogThumbnail(record); }} className="inline-flex items-center justify-center gap-2 rounded-lg border border-cyan-400/30 px-3 py-2 text-[11px] font-extrabold text-cyan-300 transition hover:bg-cyan-400/10" title="Usar a miniatura original cadastrada no Acervo digital"><ImagePlus className="h-3.5 w-3.5" /> Buscar miniatura</button>
                {customImage && <button type="button" onClick={() => removeCover(record)} className="rounded-lg border border-rose-400/30 p-2 text-rose-300 transition hover:bg-rose-400/10" title="Remover capa personalizada" aria-label="Remover capa personalizada"><Trash2 className="h-4 w-4" /></button>}
                {record.isCustomPublicBook && <button type="button" onClick={() => removeCustomBook(record)} className="rounded-lg border border-rose-400/30 p-2 text-rose-300 transition hover:bg-rose-400/10" title="Remover livro manual" aria-label="Remover livro manual"><Trash2 className="h-4 w-4" /></button>}
              </div>
              <div className={`flex gap-2 border-t p-3 ${darkSurface ? 'border-[#163650]' : 'border-slate-200'}`}>
                <div className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg border px-2.5 ${darkSurface ? 'border-[#163650] bg-[#092032]' : 'border-slate-200 bg-slate-50'}`}>
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                  <input type="text" inputMode="url" value={imageUrlDrafts[key] ?? (customImage?.startsWith('http') ? customImage : '')} onChange={(event) => setImageUrlDrafts((current) => ({ ...current, [key]: event.target.value }))} onPaste={(event) => event.stopPropagation()} onKeyDown={(event) => { if (event.key === 'Enter') event.preventDefault(); }} placeholder="Cole o link da imagem" className={`min-w-0 flex-1 bg-transparent py-2 text-[11px] outline-none ${heading} placeholder:text-slate-500`} aria-label={`Link da imagem de ${record.titulo_inferido_do_slug || 'livro'}`} />
                </div>
                <button type="button" onClick={(event) => { event.preventDefault(); event.stopPropagation(); saveImageUrl(record); }} className="rounded-lg border border-cyan-400/30 px-3 py-2 text-[11px] font-extrabold text-cyan-300 transition hover:bg-cyan-400/10">Salvar link</button>
              </div>
              <div className={`flex gap-2 border-t p-3 ${darkSurface ? 'border-[#163650]' : 'border-slate-200'}`}>
                <div className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg border px-2.5 ${darkSurface ? 'border-[#163650] bg-[#092032]' : 'border-slate-200 bg-slate-50'}`}>
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <input type="text" inputMode="url" value={pdfUrlDrafts[key] ?? customPdf ?? ''} onChange={(event) => setPdfUrlDrafts((current) => ({ ...current, [key]: event.target.value }))} onPaste={(event) => event.stopPropagation()} onKeyDown={(event) => { if (event.key === 'Enter') event.preventDefault(); }} placeholder="Link direto do PDF autorizado" className={`min-w-0 flex-1 bg-transparent py-2 text-[11px] outline-none ${heading} placeholder:text-slate-500`} aria-label={`Link PDF de ${record.titulo_inferido_do_slug || 'livro'}`} />
                </div>
                <button type="button" onClick={(event) => { event.preventDefault(); event.stopPropagation(); savePdfUrl(record); }} className="rounded-lg border border-amber-400/30 px-3 py-2 text-[11px] font-extrabold text-amber-300 transition hover:bg-amber-400/10">Salvar PDF</button>
                {customPdf && <button type="button" onClick={() => removePdfUrl(record)} className="rounded-lg border border-rose-400/30 p-2 text-rose-300 transition hover:bg-rose-400/10" title="Remover link PDF" aria-label="Remover link PDF"><Trash2 className="h-4 w-4" /></button>}
              </div>
            </article>
          );
        })}
      </div>}
      {!loading && !error && filteredRecords.length === 0 && <div className={`rounded-xl border p-8 text-center text-sm ${panel} ${muted}`}>Nenhum título encontrado. Tente buscar por outro termo.</div>}
      {!loading && !error && filteredRecords.length > 0 && <p className={`text-xs ${muted}`}>Exibindo até 80 resultados. Use a busca para localizar outros títulos do catálogo.</p>}
    </section>
  );
}
