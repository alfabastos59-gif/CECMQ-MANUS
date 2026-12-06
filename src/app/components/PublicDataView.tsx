// @ts-nocheck
import React, { useEffect, useMemo, useState } from 'react';
import { Download, FileJson, Search, ExternalLink, Database, RefreshCw, BarChart3, ListFilter, X, FileText, Headphones, ShieldCheck, BookOpen } from 'lucide-react';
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

  const withCustomCover = (record: any) => ({
    ...record,
    imagem_capa_publica: coverOverrides[getPublicCatalogRecordKey(record)] || record?.imagem_capa_publica,
  });

  const surface = isPurple ? 'bg-[#1a0933]/80 border-[#643594]' : isKinetic ? 'bg-[#15191d]/90 border-[#2a313a]' : isDark || isOcean || isEmerald ? 'bg-[#071c2c]/85 border-[#163650]' : 'bg-white/90 border-slate-200';
  const muted = isDark || isPurple || isKinetic || isOcean || isEmerald ? 'text-slate-300' : 'text-slate-600';
  const heading = isDark || isPurple || isKinetic || isOcean || isEmerald ? 'text-white' : 'text-slate-900';

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className={`relative overflow-hidden rounded-[2rem] border p-6 shadow-2xl sm:p-9 ${surface}`}>
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative">
          <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">
                <Database className="h-3.5 w-3.5" /> Dados públicos
              </div>
              <h1 className={`font-display text-3xl font-black tracking-tight sm:text-4xl ${heading}`}>Biblioteca de arquivos</h1>
              <p className={`mt-3 max-w-2xl text-sm leading-6 sm:text-base ${muted}`}>
                Consulte e baixe os JSONs gerados a partir do conteúdo público do Baixe Livros. A página exibe metadados e índices, sem copiar o conteúdo integral das obras.
              </p>
            </div>
          </div>

          <div className={`mt-6 rounded-2xl border p-4 sm:p-5 ${isDark || isPurple || isKinetic || isOcean || isEmerald ? 'border-[#163650] bg-[#041522]/70' : 'border-slate-200 bg-slate-50/80'}`}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className={`text-lg font-extrabold ${heading}`}>{selected.title}</h2>
                <p className={`mt-1 text-xs ${muted}`}>Prévia dos primeiros registros. O arquivo inteiro está disponível no botão de download.</p>
              </div>
              <a download href={selected.file} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-950/20 transition hover:-translate-y-0.5 hover:bg-emerald-400">
                <Download className="h-4 w-4" /> Baixar JSON
              </a>
            </div>
            <div className="relative mt-5">
              <div className={`mb-3 flex items-center gap-3 rounded-xl border px-3 py-2 ${isDark || isPurple || isKinetic || isOcean || isEmerald ? 'border-[#163650] bg-[#092032]' : 'border-slate-200 bg-white'}`}>
                <Search className="h-4 w-4 text-cyan-400" />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por título, autor, URL ou palavra-chave..." className={`w-full bg-transparent text-sm outline-none ${heading} placeholder:text-slate-500`} />
              </div>
              <div className="mb-4 grid gap-3 sm:grid-cols-2">
                <select value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)} className={`rounded-xl border px-3 py-2.5 text-sm outline-none ${isDark || isPurple || isKinetic || isOcean || isEmerald ? 'border-[#163650] bg-[#092032] text-slate-200' : 'border-slate-200 bg-white text-slate-700'}`}>
                  <option value="">Todas as categorias</option>
                  {categoryOptions.map((category: string) => <option key={category} value={category}>{category}</option>)}
                </select>
                <select value={selectedTag} onChange={(event) => setSelectedTag(event.target.value)} className={`rounded-xl border px-3 py-2.5 text-sm outline-none ${isDark || isPurple || isKinetic || isOcean || isEmerald ? 'border-[#163650] bg-[#092032] text-slate-200' : 'border-slate-200 bg-white text-slate-700'}`}>
                  <option value="">Todas as tags</option>
                  {tagOptions.map(([tag, count]: any) => <option key={tag} value={tag}>{tag.replaceAll('-', ' ')} ({count})</option>)}
                </select>
              </div>
              {isCatalog && !loading && !error && (
                <div className="mb-4 grid gap-3 sm:grid-cols-3">
                  <div className={`rounded-xl border p-4 ${isDark || isPurple || isKinetic || isOcean || isEmerald ? 'border-[#163650] bg-[#092032]/70' : 'border-slate-200 bg-white'}`}>
                    <div className="flex items-center gap-2 text-cyan-300"><BarChart3 className="h-4 w-4" /><span className="text-xs font-bold uppercase tracking-wider">Publicações</span></div>
                    <p className={`mt-2 text-2xl font-black ${heading}`}>{preview?.catalogo?.quantidade_registros?.toLocaleString('pt-BR') || records.length}</p>
                  </div>
                  <div className={`rounded-xl border p-4 ${isDark || isPurple || isKinetic || isOcean || isEmerald ? 'border-[#163650] bg-[#092032]/70' : 'border-slate-200 bg-white'}`}>
                    <div className="flex items-center gap-2 text-emerald-300"><ListFilter className="h-4 w-4" /><span className="text-xs font-bold uppercase tracking-wider">Categorias</span></div>
                    <p className={`mt-2 text-2xl font-black ${heading}`}>{Object.keys(categoryStats).length}</p>
                  </div>
                  <div className={`rounded-xl border p-4 ${isDark || isPurple || isKinetic || isOcean || isEmerald ? 'border-[#163650] bg-[#092032]/70' : 'border-slate-200 bg-white'}`}>
                    <div className="flex items-center gap-2 text-amber-300"><FileJson className="h-4 w-4" /><span className="text-xs font-bold uppercase tracking-wider">Exibindo</span></div>
                    <p className={`mt-2 text-2xl font-black ${heading}`}>{filteredRecords.length}</p>
                  </div>
                </div>
              )}
              {isCatalog && !loading && !error && categoryEntries.length > 0 && (
                <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
                  {categoryEntries.slice(0, 10).map(([category, count]: any) => (
                    <button key={category} onClick={() => { setSelectedCategory(selectedCategory === category ? '' : category); setQuery(''); }} className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold transition hover:bg-cyan-400/20 ${selectedCategory === category ? 'border-cyan-300 bg-cyan-400/25 text-cyan-100' : 'border-cyan-400/25 bg-cyan-400/10 text-cyan-200'}`}>
                      {category} <span className="text-cyan-400/70">{count}</span>
                    </button>
                  ))}
                </div>
              )}
              {isCatalog && !loading && !error && tagOptions.length > 0 && (
                <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
                  {tagOptions.slice(0, 12).map(([tag, count]: any) => (
                    <button key={tag} onClick={() => { setSelectedTag(selectedTag === tag ? '' : tag); setQuery(''); }} className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:bg-emerald-400/20 ${selectedTag === tag ? 'border-emerald-300 bg-emerald-400/25 text-emerald-100' : 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200'}`}>
                      #{tag.replaceAll('-', ' ')} <span className="text-emerald-400/70">{count}</span>
                    </button>
                  ))}
                </div>
              )}
              {!loading && !error && isCatalog && (
                <div className={`mb-4 overflow-hidden rounded-xl border ${isDark || isPurple || isKinetic || isOcean || isEmerald ? 'border-[#163650] bg-[#061622]' : 'border-slate-200 bg-white'}`}>
                  <div className={`grid grid-cols-[1.7fr_1fr_1.4fr] gap-3 border-b px-4 py-3 text-[10px] font-black uppercase tracking-wider ${isDark || isPurple || isKinetic || isOcean || isEmerald ? 'border-[#163650] text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                    <span>Título</span><span>Categoria</span><span>Atualização</span>
                  </div>
                  <div className="max-h-[430px] overflow-auto">
                    {filteredRecords.map((item: any, index: number) => {
                      const rowPalette = index % 2 === 0
                        ? 'bg-purple-700 text-blue-100 hover:bg-purple-600'
                        : 'bg-orange-300 text-blue-950 hover:bg-orange-200';
                      const secondaryText = index % 2 === 0 ? 'text-blue-100/85' : 'text-blue-800';
                      return (
                        <button type="button" key={item.url || item.id || item.titulo_inferido_do_slug} onClick={() => { setSelectedRecord(item); setShowPdfReader(false); }} className={`grid w-full grid-cols-[1.7fr_1fr_1.4fr] gap-3 border-b border-white/25 px-4 py-3 text-left text-xs transition last:border-b-0 ${rowPalette}`}>
                          <span className="group relative flex min-w-0 items-center gap-3" title={item.titulo_inferido_do_slug}>
                            <BookCover book={withCustomCover(item)} className="relative z-0 h-12 w-9 shrink-0 rounded object-cover shadow-sm ring-1 ring-black/10" fallbackClassName="relative z-0 h-12 w-9 shrink-0 rounded shadow-sm ring-1 ring-black/10" iconClassName="h-4 w-4" />
                            <span className="truncate font-semibold">{item.titulo_inferido_do_slug}</span>
                          </span>
                          <span className={`truncate font-medium ${secondaryText}`} title={item.categoria_caminho}>{item.categoria_principal || 'Sem categoria'}</span>
                          <span className={`truncate ${secondaryText}`}>{item.ultima_atualizacao_no_sitemap?.slice(0, 10) || '—'}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              {loading && <div className={`flex items-center gap-2 rounded-xl border p-4 text-sm text-slate-400 ${isDark || isPurple || isKinetic || isOcean || isEmerald ? 'border-[#163650] bg-[#020b12]' : 'border-slate-200 bg-slate-950'}`}><RefreshCw className="h-3.5 w-3.5 animate-spin" /> Carregando catálogo...</div>}
              {error && <p className="rounded-xl border border-rose-400/30 bg-rose-950/30 p-4 text-sm text-rose-300">{error}</p>}
            </div>
          </div>
        </div>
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
              <button onClick={() => { setSelectedRecord(null); setShowPdfReader(false); }} className="rounded-lg border border-rose-400/30 p-2 text-rose-300 transition hover:bg-rose-400/10" aria-label="Fechar visualização"><X className="h-5 w-5" /></button>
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
                      <div className={`mt-6 rounded-xl border p-4 text-xs leading-5 ${isDark || isPurple || isKinetic || isOcean || isEmerald ? 'border-[#163650] bg-[#092032]/70 text-slate-400' : 'border-slate-200 bg-white text-slate-500'}`}><strong className={heading}>Fonte e direitos</strong><br />{selectedRecord.rightsNote || 'Metadados públicos catalogados a partir do Baixe Livros. O download só deve ser habilitado quando existir um arquivo direto com uso autorizado ou em domínio público.'}{selectedRecord.sourceUrl && <><br /><a href={selectedRecord.sourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-cyan-300 underline">Consultar fonte</a></>}</div>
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
