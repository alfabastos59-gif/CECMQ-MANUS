// @ts-nocheck
import React, { useEffect, useMemo, useState } from 'react';
import { Search, ExternalLink, RefreshCw, X, FileText, Headphones, ShieldCheck, BookOpen, Download, Link2, Check, Users, SlidersHorizontal, Plus, Grid2X2, Heart, Sparkles, Mountain, Feather, Smile, UserRound, Atom, GraduationCap, Landmark, ChevronDown } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { BookCover } from './BookCover';
import { getPublicCatalogRecordKey, readPublicCatalogCustomBooks, readPublicCatalogImageOverrides, readPublicCatalogPdfOverrides } from '../utils/publicCatalogImages';

const DATASETS = [
  {
    id: 'catalogo',
    file: '/data/catalogo_completo_baixe_livros.json',
    title: 'Catálogo completo',
    description: 'Índice público das publicações listadas nos sitemaps do Baixe Livros, com URLs, imagens e datas de atualização.',
    count: '2.495 publicações catalogadas',
    accent: 'cyan',
  },
];

export function PublicDataView() {
  const { isDark, isPurple, isKinetic, isOcean, isEmerald } = useTheme();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [selected] = useState(DATASETS[0]);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [showPdfReader, setShowPdfReader] = useState(false);
  const [copiedBookLink, setCopiedBookLink] = useState(false);
  const [preview, setPreview] = useState<any>(null);
  const [coverOverrides, setCoverOverrides] = useState<Record<string, string>>(() => readPublicCatalogImageOverrides());
  const [pdfOverrides, setPdfOverrides] = useState<Record<string, string>>(() => readPublicCatalogPdfOverrides());
  const [customBooks, setCustomBooks] = useState<any[]>(() => readPublicCatalogCustomBooks());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    fetch(selected.file)
      .then((response) => {
        if (!response.ok) throw new Error('Não foi possível carregar o arquivo.');
        return response.json();
      })
      .then((data) => !cancelled && setPreview(data))
      .catch((reason) => !cancelled && setError(reason.message))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [selected]);

  useEffect(() => {
    const refreshCoverOverrides = () => setCoverOverrides(readPublicCatalogImageOverrides());
    const refreshPdfOverrides = () => setPdfOverrides(readPublicCatalogPdfOverrides());
    const refreshCustomBooks = () => setCustomBooks(readPublicCatalogCustomBooks());
    window.addEventListener('public-catalog-images-updated', refreshCoverOverrides);
    window.addEventListener('public-catalog-pdfs-updated', refreshPdfOverrides);
    window.addEventListener('public-catalog-books-updated', refreshCustomBooks);
    window.addEventListener('storage', refreshCoverOverrides);
    window.addEventListener('storage', refreshPdfOverrides);
    window.addEventListener('storage', refreshCustomBooks);
    return () => {
      window.removeEventListener('public-catalog-images-updated', refreshCoverOverrides);
      window.removeEventListener('public-catalog-pdfs-updated', refreshPdfOverrides);
      window.removeEventListener('public-catalog-books-updated', refreshCustomBooks);
      window.removeEventListener('storage', refreshCoverOverrides);
      window.removeEventListener('storage', refreshPdfOverrides);
      window.removeEventListener('storage', refreshCustomBooks);
    };
  }, []);

  const records = useMemo(() => {
    if (!preview) return [];
    let catalogRecords: any[] = [];
    if (Array.isArray(preview.registros)) catalogRecords = preview.registros;
    else if (Array.isArray(preview.categorias)) catalogRecords = preview.categorias.flatMap((category: any) =>
      (category.livros || []).map((book: any) => ({ ...book, categoria: category.nome }))
    );
    return [...customBooks, ...catalogRecords];
  }, [preview, customBooks]);

  const filteredRecords = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('pt-BR');
    const result = records.filter((item: any) => {
      const category = (item.categoria_principal || item.categoria || '').toLocaleLowerCase('pt-BR');
      const taxonomy = `${item.categoria_caminho || ''} ${item.categoria || ''}`.toLocaleLowerCase('pt-BR');
      const matchesQuery = !normalized || JSON.stringify(item).toLocaleLowerCase('pt-BR').includes(normalized);
      const matchesCategory = !selectedCategory || category === selectedCategory.toLocaleLowerCase('pt-BR');
      const matchesTag = !selectedTag || taxonomy.includes(selectedTag.toLocaleLowerCase('pt-BR'));
      return matchesQuery && matchesCategory && matchesTag;
    });
    return result.slice(0, 60);
  }, [records, query, selectedCategory, selectedTag]);

  const isCatalog = true;
  const categoryStats = preview?.catalogo?.quantidade_por_categoria_principal || {};
  const categoryEntries = Object.entries(categoryStats).sort(([, a]: any, [, b]: any) => b - a);
  const categoryOptions = useMemo(() => Array.from(new Set(records.map((item: any) => item.categoria_principal || item.categoria).filter(Boolean))).sort((a: string, b: string) => a.localeCompare(b, 'pt-BR')), [records]);
  const tagOptions = useMemo(() => {
    const counts = new Map<string, number>();
    records.forEach((item: any) => {
      const tags = `${item.categoria_caminho || ''}/${item.categoria || ''}`.split('/').map((tag) => tag.trim()).filter(Boolean);
      tags.forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1));
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR')).slice(0, 40);
  }, [records]);

  const getDigitalLinks = (record: any) => ({
    pdfUrl: pdfOverrides[getPublicCatalogRecordKey(record)] || record?.pdfUrl || record?.pdf_url || record?.download_url || record?.arquivo_pdf || record?.links?.pdf || '',
    audioUrl: record?.audioUrl || record?.audio_url || record?.links?.audio || '',
  });

  const getBookLinkKey = (record: any) => String(record?.slug || record?.id || record?.url || record?.titulo_inferido_do_slug || '');

  const getBookInternalUrl = (record: any) => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.href);
    url.searchParams.set('livro', getBookLinkKey(record));
    return url.toString();
  };

  const updateBookQuery = (record: any) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('livro', getBookLinkKey(record));
    window.history.pushState({ livro: getBookLinkKey(record) }, '', url);
  };

  const clearBookQuery = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.delete('livro');
    window.history.pushState({}, '', url);
  };

  const openBook = (record: any) => {
    updateBookQuery(record);
    setSelectedRecord(record);
    setShowPdfReader(false);
    setCopiedBookLink(false);
  };

  const closeBook = () => {
    clearBookQuery();
    setSelectedRecord(null);
    setShowPdfReader(false);
    setCopiedBookLink(false);
  };

  const copyBookLink = async (record: any) => {
    try {
      await navigator.clipboard.writeText(getBookInternalUrl(record));
      setCopiedBookLink(true);
      window.setTimeout(() => setCopiedBookLink(false), 1800);
    } catch {
      setError('Não foi possível copiar o link automaticamente.');
    }
  };

  useEffect(() => {
    if (!records.length || typeof window === 'undefined') return;
    const requestedKey = new URLSearchParams(window.location.search).get('livro');
    if (!requestedKey) return;
    const requestedRecord = records.find((record) => getBookLinkKey(record) === requestedKey);
    if (requestedRecord) setSelectedRecord(requestedRecord);
  }, [records]);

  useEffect(() => {
    const handleHistoryChange = () => {
      const requestedKey = new URLSearchParams(window.location.search).get('livro');
      if (!requestedKey) {
        setSelectedRecord(null);
        setShowPdfReader(false);
        return;
      }
      const requestedRecord = records.find((record) => getBookLinkKey(record) === requestedKey);
      if (requestedRecord) setSelectedRecord(requestedRecord);
    };
    window.addEventListener('popstate', handleHistoryChange);
    return () => window.removeEventListener('popstate', handleHistoryChange);
  }, [records]);

  const withCustomCover = (record: any) => ({
    ...record,
    imagem_capa_publica: coverOverrides[getPublicCatalogRecordKey(record)] || record?.imagem_capa_publica,
  });

  const surface = isPurple ? 'bg-[#1a0933]/80 border-[#643594]' : isKinetic ? 'bg-[#15191d]/90 border-[#2a313a]' : isDark || isOcean || isEmerald ? 'bg-[#071c2c]/85 border-[#163650]' : 'bg-white/90 border-slate-200';
  const muted = isDark || isPurple || isKinetic || isOcean || isEmerald ? 'text-slate-300' : 'text-slate-600';
  const heading = isDark || isPurple || isKinetic || isOcean || isEmerald ? 'text-white' : 'text-slate-900';

  return (
    <section className="relative mx-auto w-full max-w-[1600px] overflow-hidden rounded-[2rem] bg-[#075b60] px-4 py-5 shadow-2xl sm:px-8 sm:py-7">
      <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-[#ffd14a] opacity-90 blur-[1px]" />
      <div className="pointer-events-none absolute -bottom-20 -right-16 h-64 w-64 rounded-full bg-[#ffd14a] opacity-90" />
      <div className="pointer-events-none absolute right-20 top-0 h-16 w-72 rotate-6 rounded-full bg-[#1d7a75]/80 blur-sm" />
      <div className="relative z-10">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <div className="flex min-h-12 flex-1 items-center gap-3 rounded-full border-4 border-[#f7f0df] bg-[#fffaf0] px-5 text-[#345657] shadow-lg">
            <Search className="h-5 w-5 shrink-0" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por título, autor ou palavra-chave..." className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-[#718383]" aria-label="Buscar no Acervo digital" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="inline-flex items-center gap-2 rounded-full bg-[#087f86] px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-[#09969d]"><Users className="h-4 w-4" /> Autores</button>
            <button type="button" onClick={() => document.getElementById('acervo-filtros')?.scrollIntoView({ behavior: 'smooth', block: 'center' })} className="inline-flex items-center gap-2 rounded-full bg-[#087f86] px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-[#09969d]"><SlidersHorizontal className="h-4 w-4" /> Filtros <ChevronDown className="h-4 w-4" /></button>
            <button type="button" className="inline-flex items-center gap-2 rounded-full bg-[#ffd23f] px-5 py-3 text-sm font-extrabold text-[#173c3d] shadow-md transition hover:bg-[#ffe27c]"><Plus className="h-4 w-4" /> Cadastrar livro</button>
          </div>
        </div>

        <div id="acervo-filtros" className="mt-5 flex gap-2 overflow-x-auto pb-2">
          <button type="button" onClick={() => { setSelectedCategory(''); setSelectedTag(''); }} className={`inline-flex shrink-0 items-center gap-2 rounded-full border-4 px-5 py-2.5 text-sm font-extrabold transition ${!selectedCategory && !selectedTag ? 'border-[#fffaf0] bg-[#fffaf0] text-[#087f86]' : 'border-transparent bg-[#e9d3ff] text-[#553a70]'}`}><Grid2X2 className="h-4 w-4" /> Todos</button>
          {categoryOptions.slice(0, 11).map((category: string, index: number) => {
            const palette = ['bg-[#9f5de4]', 'bg-[#f05b64]', 'bg-[#f6aa34]', 'bg-[#2dbb7c]', 'bg-[#8f62d9]', 'bg-[#3e8be5]', 'bg-[#ed72a9]', 'bg-[#18a6aa]', 'bg-[#f28e45]', 'bg-[#30b981]', 'bg-[#8a6ad7]'];
            const icons = [BookOpen, Heart, Sparkles, Mountain, Feather, Smile, UserRound, Atom, GraduationCap, Landmark, BookOpen];
            const Icon = icons[index % icons.length];
            const active = selectedCategory === category;
            return <button type="button" key={category} onClick={() => { setSelectedCategory(active ? '' : category); setSelectedTag(''); }} className={`inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:brightness-110 ${palette[index]} ${active ? 'ring-4 ring-[#fff4c9]' : ''}`}><Icon className="h-4 w-4" /> {category.replaceAll('-', ' ')}</button>;
          })}
        </div>

        <div className="mt-2 flex flex-col gap-3 text-white sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:gap-5"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b8f2df]">Acervo digital</p><h1 className="mt-1 text-2xl font-black sm:text-3xl">Catálogo completo</h1></div><p className="max-w-2xl rounded-xl border border-[#f6d365]/35 bg-[#173c3d]/55 px-3 py-2 text-[11px] leading-5 text-[#fff4c9]">A Lei nº 9.610/1998 (Lei de Direitos Autorais) estabelece que a reprodução e a distribuição de obras protegidas dependem, em regra, de autorização do titular dos direitos.</p></div>
          <span className="w-fit rounded-full bg-[#064c51]/70 px-4 py-2 text-xs font-bold">{preview?.catalogo?.quantidade_registros?.toLocaleString('pt-BR') || records.length} livros</span>
        </div>

        {selectedTag && <button type="button" onClick={() => setSelectedTag('')} className="mt-3 rounded-full bg-[#fffaf0] px-4 py-2 text-xs font-bold text-[#087f86]">Tag: {selectedTag} ×</button>}
        {loading && <div className="mt-5 flex items-center gap-2 rounded-2xl bg-[#fffaf0] p-6 text-sm text-[#31585a]"><RefreshCw className="h-4 w-4 animate-spin" /> Carregando catálogo...</div>}
        {error && <p className="mt-5 rounded-2xl bg-rose-950/70 p-4 text-sm text-rose-100">{error}</p>}
        {!loading && !error && <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6">
          {filteredRecords.map((item: any) => (
            <article key={item.url || item.id || item.titulo_inferido_do_slug} role="button" tabIndex={0} onClick={() => openBook(item)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openBook(item); } }} aria-label={`Abrir detalhes de ${item.titulo_inferido_do_slug || 'livro'}`} className="group flex min-h-[355px] cursor-pointer flex-col rounded-[1.25rem] bg-[#fff8e9] p-3 text-[#254b4d] shadow-xl transition duration-200 hover:-translate-y-1 hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-[#ffd23f]/80">
              <div className="relative overflow-hidden rounded-xl bg-[#e8dfcf]">
                <BookCover book={withCustomCover(item)} className="h-48 w-full object-cover transition duration-300 group-hover:scale-[1.03]" fallbackClassName="h-48 w-full rounded-xl shadow-inner" iconClassName="h-10 w-10" />
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#16b978] px-2.5 py-1 text-[10px] font-black text-white shadow"><Check className="h-3 w-3" /> Disponível</span>
              </div>
              <div className="flex flex-1 flex-col px-1 pt-3"><h2 className="line-clamp-2 text-sm font-black leading-tight">{item.titulo_inferido_do_slug || 'Título sem identificação'}</h2><p className="mt-1 line-clamp-1 text-xs text-[#6d7771]">{item.autor || 'Autor não informado'}</p><p className="mt-2 flex items-center gap-1 text-xs font-bold text-[#9b61c9]"><BookOpen className="h-3.5 w-3.5" /> {(item.categoria_principal || item.categoria || 'Catálogo').replaceAll('-', ' ')}</p><span className="mt-auto pt-4 text-xs font-bold text-[#168b91]">Clique para abrir a ficha</span>{(item.sourceUrl || item.url || item.link || item.officialUrl) && <a href={item.sourceUrl || item.url || item.link || item.officialUrl} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()} className="mt-2 inline-flex w-fit items-center gap-1 rounded-lg bg-[#087f86] px-2.5 py-1.5 text-[11px] font-black text-white transition hover:bg-[#09969d]" aria-label={`Abrir página oficial de ${item.titulo_inferido_do_slug || 'livro'}`}><ExternalLink className="h-3 w-3" /> Página oficial</a>}</div>
            </article>
          ))}
        </div>}
        {!loading && !error && filteredRecords.length === 0 && <div className="mt-5 rounded-2xl bg-[#fff8e9] p-10 text-center text-sm font-bold text-[#31585a]">Nenhum livro encontrado. Tente outro título ou categoria.</div>}
        {!loading && !error && filteredRecords.length > 0 && <p className="mt-4 text-xs font-semibold text-[#b8f2df]">Exibindo até 60 resultados. Use a busca para localizar outros livros do catálogo.</p>}
      </div>

      {selectedRecord && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-6" role="dialog" aria-modal="true" aria-label={`Visualização de ${selectedRecord.titulo_inferido_do_slug}`}>
          <div className={`flex h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border shadow-2xl ${isDark || isPurple || isKinetic || isOcean || isEmerald ? 'border-[#163650] bg-[#061622]' : 'border-slate-200 bg-white'}`}>
            <div className="flex items-center justify-between gap-4 border-b border-[#163650] px-4 py-3 sm:px-6">
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-cyan-200">{selectedRecord.titulo_inferido_do_slug}</p>
                <p className="mt-0.5 truncate text-xs text-slate-400">{selectedRecord.categoria_caminho || 'Catálogo público'} · Visualização dentro do aplicativo</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="hidden rounded-lg border border-cyan-400/20 px-3 py-2 text-xs font-semibold text-cyan-300 sm:inline-flex">Fonte: {selectedRecord.sourceName || 'Baixe Livros'}</span>
              <button type="button" onClick={() => copyBookLink(selectedRecord)} className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/30 px-3 py-2 text-xs font-bold text-cyan-200 transition hover:bg-cyan-400/10" title="Copiar link desta ficha">{copiedBookLink ? <Check className="h-4 w-4 text-emerald-300" /> : <Link2 className="h-4 w-4" />}<span className="hidden sm:inline">{copiedBookLink ? 'Link copiado' : 'Copiar link'}</span></button>
              <button onClick={closeBook} className="rounded-lg border border-rose-400/30 p-2 text-rose-300 transition hover:bg-rose-400/10" aria-label="Fechar visualização"><X className="h-5 w-5" /></button>
              </div>
            </div>
            {(() => {
              const { pdfUrl, audioUrl } = getDigitalLinks(selectedRecord);
              return (
                <div className={`min-h-0 flex-1 overflow-auto p-5 sm:p-8 ${isDark || isPurple || isKinetic || isOcean || isEmerald ? 'bg-[#041522]' : 'bg-slate-50'}`}>
                  <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[220px_1fr]">
                    <div className="flex flex-col items-center gap-3">
                      <BookCover book={withCustomCover(selectedRecord)} className="h-72 w-52 rounded-2xl object-cover shadow-xl" fallbackClassName="h-72 w-52 rounded-2xl shadow-xl" iconClassName="h-14 w-14" />
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1.5 text-[11px] font-bold text-emerald-300"><ShieldCheck className="h-3.5 w-3.5" /> Acervo digital público</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-400">Livro digital</p>
                      <h2 className={`mt-2 text-2xl font-black sm:text-3xl ${heading}`}>{selectedRecord.titulo_inferido_do_slug}</h2>
                      {selectedRecord.autor && <p className={`mt-2 text-sm font-semibold ${muted}`}>Por {selectedRecord.autor}</p>}
                      <div className="mt-3 flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-cyan-400/10 px-3 py-1 font-semibold text-cyan-300">{selectedRecord.categoria_principal || 'Sem categoria'}</span>{selectedRecord.categoria_caminho && <span className="rounded-full bg-emerald-400/10 px-3 py-1 font-semibold text-emerald-300">{selectedRecord.categoria_caminho}</span>}</div>
                      <p className={`mt-6 text-sm leading-7 ${muted}`}>Esta ficha é exibida dentro da Biblioteca Maria Quitéria. A página externa não é carregada aqui. Quando houver um link direto autorizado, ele aparecerá nas opções abaixo.</p>
                      <div className="mt-6 grid gap-3 sm:grid-cols-2">
                        {pdfUrl ? <><button type="button" onClick={() => setShowPdfReader((visible) => !visible)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-950/20 transition hover:-translate-y-0.5 hover:bg-emerald-400"><BookOpen className="h-4 w-4" /> {showPdfReader ? 'Fechar leitor PDF' : 'Ler o livro no PDF'}</button><a href={pdfUrl} download target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/30 px-4 py-3 text-sm font-bold text-emerald-200 transition hover:bg-emerald-400/10"><Download className="h-4 w-4" /> Baixar PDF</a></> : <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 p-3 text-xs text-amber-200"><FileText className="mb-1 h-4 w-4" /> PDF direto ainda não cadastrado</div>}
                        {audioUrl ? <div className="rounded-xl border border-cyan-400/30 bg-cyan-400/5 p-4 sm:col-span-2"><div className="mb-3 flex items-center gap-2 text-sm font-bold text-cyan-200"><Headphones className="h-4 w-4" /> Ouvir no aplicativo</div><audio controls preload="none" className="h-11 w-full" src={audioUrl}>Seu navegador não suporta a reprodução de áudio.</audio><p className="mt-2 text-[11px] text-slate-400">A reprodução é feita diretamente pelo player, sem baixar o audiolivro para o aplicativo.</p></div> : <div className="rounded-xl border border-slate-500/25 bg-slate-500/10 p-3 text-xs text-slate-400"><Headphones className="mb-1 h-4 w-4" /> Áudio não disponível</div>}
                      </div>
                      {pdfUrl && showPdfReader && <div className="mt-5 overflow-hidden rounded-2xl border border-emerald-400/25 bg-slate-950"><div className="flex items-center justify-between gap-3 border-b border-emerald-400/20 px-4 py-3"><div className="flex items-center gap-2 text-sm font-bold text-emerald-200"><BookOpen className="h-4 w-4" /> Leitor PDF</div><a href={pdfUrl} download target="_blank" rel="noreferrer" className="text-xs font-bold text-emerald-300 underline">Baixar este PDF</a></div><iframe title={`Leitor PDF de ${selectedRecord.titulo_inferido_do_slug}`} src={`${pdfUrl}#toolbar=1&navpanes=0`} className="h-[70vh] w-full bg-white" /></div>}
                      <div className={`mt-6 rounded-xl border p-4 text-xs leading-5 ${isDark || isPurple || isKinetic || isOcean || isEmerald ? 'border-[#163650] bg-[#092032]/70 text-slate-400' : 'border-slate-200 bg-white text-slate-500'}`}><strong className={heading}>Fonte e direitos</strong><br />{selectedRecord.rightsNote || 'Metadados públicos catalogados a partir do Baixe Livros. O download só deve ser habilitado quando existir um arquivo direto com uso autorizado ou em domínio público.'}{(selectedRecord.sourceUrl || selectedRecord.url) && <><br /><a href={selectedRecord.sourceUrl || selectedRecord.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-cyan-300 underline"><ExternalLink className="h-3 w-3" /> Consultar ficha original</a></>}</div>
                    </div>
                  </div>
                </div>
              );
            })()}
            <div className="border-t border-[#163650] px-4 py-2 text-[11px] text-slate-500 sm:px-6">O aplicativo trabalha com a ficha interna e com links diretos autorizados, sem incorporar a página inteira do site.</div>
          </div>
        </div>
      )}
    </section>
  );
}
