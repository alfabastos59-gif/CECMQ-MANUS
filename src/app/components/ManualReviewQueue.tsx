// @ts-nocheck
import React, { useEffect, useMemo, useState } from 'react';
import { Check, ExternalLink, FileCheck2, Filter, RefreshCw, Search, ShieldAlert, X } from 'lucide-react';

const DECISIONS_KEY = 'bmq_digital_review_decisions';

function confidencePercent(value: any) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.round((numeric <= 1 ? numeric * 100 : numeric));
}

function confidenceTone(percent: number) {
  if (percent < 50) return 'rose';
  if (percent < 80) return 'amber';
  return 'emerald';
}

export function ManualReviewQueue() {
  const [records, setRecords] = useState<any[]>([]);
  const [decisions, setDecisions] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem(DECISIONS_KEY) || '{}'); } catch { return {}; }
  });
  const [query, setQuery] = useState('');
  const [confidenceFilter, setConfidenceFilter] = useState('todos');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadQueue = () => {
    setLoading(true);
    setError('');
    fetch('/data/catalogo_links_para_revisao.json')
      .then((response) => {
        if (!response.ok) throw new Error('Arquivo da fila de revisão não encontrado.');
        return response.json();
      })
      .then((data) => setRecords(Array.isArray(data.registros) ? data.registros : []))
      .catch((reason) => setError(reason.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadQueue(); }, []);

  const pendingRecords = useMemo(() => records.filter((record) => !decisions[record.id || record.titulo]), [records, decisions]);
  const filteredRecords = useMemo(() => pendingRecords.filter((record) => {
    const text = `${record.titulo || ''} ${record.autor || ''} ${record.categoria || ''}`.toLocaleLowerCase('pt-BR');
    const matchesQuery = !query.trim() || text.includes(query.trim().toLocaleLowerCase('pt-BR'));
    const percent = confidencePercent(record.confidence);
    const matchesConfidence = confidenceFilter === 'todos'
      || (confidenceFilter === 'baixa' && percent < 50)
      || (confidenceFilter === 'media' && percent >= 50 && percent < 80)
      || (confidenceFilter === 'alta' && percent >= 80);
    return matchesQuery && matchesConfidence;
  }), [pendingRecords, query, confidenceFilter]);

  const decide = (record: any, decision: 'aprovado' | 'rejeitado') => {
    const key = record.id || record.titulo;
    const next = { ...decisions, [key]: decision };
    setDecisions(next);
    localStorage.setItem(DECISIONS_KEY, JSON.stringify(next));
  };

  const exportDecisions = () => {
    const payload = {
      gerado_em: new Date().toISOString(),
      observacao: 'Decisões registradas localmente na fila de revisão manual.',
      decisoes: records.filter((record) => decisions[record.id || record.titulo]).map((record) => ({
        id: record.id,
        titulo: record.titulo,
        decisao: decisions[record.id || record.titulo],
      })),
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'decisoes-fila-revisao.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="flex items-center gap-2 rounded-xl border border-[#163650] bg-[#020b12] p-4 text-sm text-slate-400"><RefreshCw className="h-4 w-4 animate-spin" /> Carregando fila de revisão...</div>;
  if (error) return <div className="rounded-xl border border-rose-400/30 bg-rose-950/30 p-4 text-sm text-rose-300">{error}</div>;

  return (
    <div className="mt-4 rounded-2xl border border-amber-400/25 bg-amber-400/[0.04] p-4 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-amber-300"><ShieldAlert className="h-5 w-5" /><h3 className="text-lg font-extrabold">Fila de revisão manual</h3></div>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">Revise candidatos encontrados automaticamente antes de liberar qualquer PDF ou áudio. Aprovar ou rejeitar nesta tela salva a decisão somente neste navegador.</p>
        </div>
        <button type="button" onClick={exportDecisions} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-amber-400/30 px-3 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-400/10"><FileCheck2 className="h-4 w-4" /> Exportar decisões</button>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_210px_auto]">
        <label className="flex items-center gap-2 rounded-xl border border-[#163650] bg-[#092032] px-3 py-2"><Search className="h-4 w-4 text-cyan-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar título ou autor..." className="w-full bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-500" /></label>
        <label className="flex items-center gap-2 rounded-xl border border-[#163650] bg-[#092032] px-3 py-2"><Filter className="h-4 w-4 text-amber-300" /><select value={confidenceFilter} onChange={(event) => setConfidenceFilter(event.target.value)} className="w-full bg-transparent text-sm text-slate-200 outline-none"><option value="todos">Todas as confianças</option><option value="baixa">Baixa: menos de 50%</option><option value="media">Média: 50% a 79%</option><option value="alta">Alta: 80% ou mais</option></select></label>
        <div className="rounded-xl border border-[#163650] bg-[#092032] px-3 py-2 text-xs text-slate-400"><strong className="text-amber-200">{pendingRecords.length}</strong> pendentes</div>
      </div>

      <div className="mt-5 space-y-3">
        {filteredRecords.map((record) => {
          const percent = confidencePercent(record.confidence);
          const tone = confidenceTone(percent);
          const toneClasses = tone === 'rose' ? 'border-rose-400/30 bg-rose-400/5 text-rose-200' : tone === 'amber' ? 'border-amber-400/30 bg-amber-400/5 text-amber-200' : 'border-emerald-400/30 bg-emerald-400/5 text-emerald-200';
          const candidates = Array.isArray(record.candidatos) ? record.candidatos : [];
          return <article key={record.id || record.titulo} className="rounded-2xl border border-[#163650] bg-[#061622] p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0"><h4 className="text-base font-extrabold text-white">{record.titulo || 'Título não informado'}</h4><p className="mt-1 text-sm text-slate-400">{record.autor || 'Autor não identificado'}{record.categoria ? ` · ${record.categoria}` : ''}</p><p className="mt-3 text-xs leading-5 text-slate-500">{record.motivo || 'Correspondência automática abaixo do limite de aprovação.'}</p></div>
              <div className={`shrink-0 rounded-xl border px-3 py-2 text-center ${toneClasses}`}><div className="text-xl font-black">{percent}%</div><div className="text-[10px] font-bold uppercase tracking-wider">confiança</div></div>
            </div>
            {candidates.length > 0 && <div className="mt-4 grid gap-3 lg:grid-cols-2">{candidates.map((candidate: any, index: number) => <div key={`${candidate.url || candidate.pdfUrl || index}`} className="rounded-xl border border-[#163650] bg-[#092032]/70 p-3"><div className="flex items-center justify-between gap-3"><span className="text-xs font-bold text-cyan-200">Candidato {index + 1} · {candidate.tipo || 'fonte'}</span>{candidate.confidence != null && <span className="text-xs text-slate-400">{confidencePercent(candidate.confidence)}%</span>}</div><p className="mt-2 break-all text-[11px] text-slate-500">{candidate.url || candidate.pdfUrl || candidate.audioUrl || 'URL não informado'}</p>{(candidate.url || candidate.pdfUrl || candidate.audioUrl) && <a href={candidate.url || candidate.pdfUrl || candidate.audioUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-cyan-300 underline">Abrir fonte <ExternalLink className="h-3 w-3" /></a>}</div>)}</div>}
            <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-[#163650] pt-4"><button type="button" onClick={() => decide(record, 'rejeitado')} className="inline-flex items-center gap-2 rounded-xl border border-rose-400/30 px-3 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-400/10"><X className="h-4 w-4" /> Rejeitar</button><button type="button" onClick={() => decide(record, 'aprovado')} className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"><Check className="h-4 w-4" /> Aprovar para revisão final</button></div>
          </article>;
        })}
        {filteredRecords.length === 0 && <div className="rounded-xl border border-dashed border-[#163650] p-8 text-center text-sm text-slate-400">Não há candidatos pendentes para este filtro.</div>}
      </div>
    </div>
  );
}
