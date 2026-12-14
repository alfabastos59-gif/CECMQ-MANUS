// @ts-nocheck
import React, { useState } from 'react';
import { ImagePlus, Link2, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { DEFAULT_NEWS_BANNER_IMAGES, getNewsBannerImages, saveNewsBannerImages } from '../utils/newsBannerImages';

const SLOT_LABELS = ['Janela principal', 'Janela lateral 1', 'Janela lateral 2'];

export function AdminBannerView() {
  const [images, setImages] = useState<string[]>(() => getNewsBannerImages());
  const [message, setMessage] = useState('');

  const updateImage = (index: number, value: string) => {
    setImages((current) => current.map((image, imageIndex) => imageIndex === index ? value : image));
    setMessage('');
  };

  const readUpload = (index: number, file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMessage('Selecione um arquivo de imagem válido.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => updateImage(index, String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const addImage = () => {
    if (images.length >= 12) {
      setMessage('O Banner aceita no máximo 12 imagens.');
      return;
    }
    setImages((current) => [...current, '']);
    setMessage('');
  };

  const removeImage = (index: number) => {
    if (images.length <= 1) {
      setMessage('Mantenha pelo menos uma imagem no Banner.');
      return;
    }
    setImages((current) => current.filter((_, imageIndex) => imageIndex !== index));
    setMessage('');
  };

  const save = () => {
    const cleanImages = images.map((image) => image.trim());
    if (cleanImages.some((image) => !image)) {
      setMessage('Preencha todos os campos com uma URL ou faça upload de uma imagem.');
      return;
    }
    saveNewsBannerImages(cleanImages);
    setImages(cleanImages);
    setMessage('Imagens do Banner salvas. A página inicial será atualizada automaticamente.');
  };

  const restoreDefaults = () => {
    setImages([...DEFAULT_NEWS_BANNER_IMAGES]);
    saveNewsBannerImages(DEFAULT_NEWS_BANNER_IMAGES);
    setMessage('Imagens padrão restauradas.');
  };

  return (
    <section className="space-y-6 animate-in fade-in duration-200">
      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-emerald-400"><ImagePlus className="h-3.5 w-3.5" /> Banner de notícias</div>
            <h2 className="mt-3 text-xl font-extrabold text-white">Imagens das janelas</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-400">Cole o link direto de uma imagem ou envie um arquivo. As imagens cadastradas serão alternadas automaticamente na página inicial a cada 5 segundos.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={addImage} className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-black text-slate-950 transition hover:bg-emerald-400"><Plus className="h-3.5 w-3.5" /> Adicionar imagem</button>
            <button type="button" onClick={restoreDefaults} className="inline-flex items-center gap-2 rounded-xl border border-slate-600 px-3 py-2 text-xs font-bold text-slate-300 transition hover:border-emerald-400 hover:text-emerald-300"><RotateCcw className="h-3.5 w-3.5" /> Restaurar padrões</button>
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        {images.map((image, index) => (
          <article key={index} className="overflow-hidden rounded-2xl border border-slate-700 bg-[#092032] shadow-lg">
            <div className="relative aspect-[16/9] overflow-hidden bg-slate-900">
              <img src={image || DEFAULT_NEWS_BANNER_IMAGES[index % DEFAULT_NEWS_BANNER_IMAGES.length]} alt={`Pré-visualização ${SLOT_LABELS[index] || `imagem adicional ${index - 2}`}`} className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.opacity = '0.35'; }} />
              <span className="absolute left-3 top-3 rounded-full bg-slate-950/80 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-emerald-300">{SLOT_LABELS[index] || `Imagem adicional ${index - 2}`}</span>
            </div>
            <div className="space-y-3 p-4">
              <label className="block text-xs font-bold text-slate-300">Link direto da imagem</label>
              <div className="flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-950/40 px-3 focus-within:border-emerald-400">
                <Link2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <input value={image.startsWith('data:') ? '' : image} onChange={(event) => updateImage(index, event.target.value)} placeholder="https://exemplo.com/imagem.jpg" className="min-w-0 flex-1 bg-transparent py-2.5 text-xs text-white outline-none placeholder:text-slate-600" />
              </div>
              <div className="flex gap-2">
              <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-600 px-3 py-2.5 text-xs font-bold text-slate-300 transition hover:border-emerald-400 hover:bg-emerald-400/5 hover:text-emerald-300">
                <Upload className="h-3.5 w-3.5" /> Enviar arquivo de imagem
                <input type="file" accept="image/*" className="hidden" onChange={(event) => readUpload(index, event.target.files?.[0])} />
              </label>
              <button type="button" onClick={() => removeImage(index)} className="rounded-xl border border-rose-400/30 px-3 text-rose-300 transition hover:bg-rose-400/10" aria-label={`Remover ${SLOT_LABELS[index] || `imagem adicional ${index - 2}`}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={save} className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-black text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"><Save className="h-4 w-4" /> Salvar imagens do Banner</button>
        {message && <p className="text-sm font-semibold text-emerald-300" role="status">{message}</p>}
      </div>
    </section>
  );
}
