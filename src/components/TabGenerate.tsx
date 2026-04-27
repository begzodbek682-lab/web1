
import React, { useState } from 'react';
import { 
  Wand2, Shuffle, Sparkles, X, ChevronLeft, ChevronRight, Sliders, 
  Square, Monitor, Smartphone, Loader2, Maximize2, Download, Heart 
} from 'lucide-react';
import { STYLES, RESOLUTIONS } from '../constants';

const ASPECT_RATIOS = [
  { id: '1:1', label: '1:1 (Kvadrat)', icon: Square },
  { id: '16:9', label: '16:9 (Keng)', icon: Monitor },
  { id: '9:16', label: '9:16 (Mobil)', icon: Smartphone }
];

export const TabGenerate = ({ 
  settings, addToGallery, showToast, viewImageHD, 
  downloadImageHD, favorites, toggleFavorite, t, 
  prompt, setPrompt, negativePrompt, setNegativePrompt, 
  aspectRatio, setAspectRatio, styleId, setStyleId, 
  res, setRes, isGenerating, statusText, results, setResults, 
  handleRandomPrompt, handleGenerate 
}: any) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSwapImage = (clickedIdx: number) => {
    if (!results || !results.variations) return;
    const newVariations = [...results.variations];
    const currentMain = results.url;
    const clickedVariation = newVariations[clickedIdx]; 
    newVariations[clickedIdx] = currentMain; 
    setResults((prev: any) => ({ ...prev, url: clickedVariation, variations: newVariations })); 
  };
  
  const isFav = results ? favorites.some((f: any) => f.id === results.id) : false;

  return (
    <div className="min-h-full flex flex-col lg:flex-row gap-6 md:gap-8 animate-fade-in">
      <div className="w-full lg:w-[420px] flex-shrink-0 flex flex-col">
        <div className="bg-white dark:bg-[#12141a]/90 rounded-[2.5rem] p-6 lg:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.2)] border border-gray-100 dark:border-gray-800/60 backdrop-blur-xl flex flex-col gap-6 relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex justify-between items-center mb-3">
              <label className="text-base font-bold text-gray-800 dark:text-gray-200">{t('yourPrompt')}</label>
              <button onClick={handleRandomPrompt} className="text-[11px] bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 px-3 py-1.5 rounded-full flex items-center gap-1.5 font-bold uppercase tracking-wider transition-all"><Shuffle className="w-3 h-3" /> {t('randomPrompt')}</button>
            </div>
            <div className="relative group mb-3">
              <textarea className="w-full h-32 bg-slate-50 dark:bg-[#0b0c10] border border-gray-200 dark:border-gray-800/80 rounded-[1.5rem] p-5 text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none resize-none transition-all placeholder-gray-400 dark:placeholder-gray-600 dark:text-gray-200 shadow-inner custom-scrollbar" placeholder={t('placeholder')} value={prompt} onChange={e => setPrompt(e.target.value)} />
              {prompt && <button onClick={() => setPrompt('')} className="absolute top-3 right-3 p-1.5 bg-gray-200/50 dark:bg-gray-800/50 hover:bg-gray-300 dark:hover:bg-gray-700 rounded-full text-gray-500 transition-colors"><X className="w-3 h-3" /></button>}
              {settings.autoEnhance && <div className="absolute bottom-4 left-4 flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wider bg-gradient-to-r from-cyan-500/10 to-blue-500/10 text-cyan-600 dark:text-cyan-400 px-2.5 py-1.5 rounded-lg border border-cyan-500/20 backdrop-blur-sm pointer-events-none"><Sparkles className="w-3 h-3" /> {t('enhanceBtn')}</div>}
            </div>

            <button onClick={() => setShowAdvanced(!showAdvanced)} className="text-xs font-semibold text-gray-500 hover:text-cyan-500 flex items-center gap-1 transition-colors mb-2">
              <Sliders className="w-3 h-3" /> Qo'shimcha sozlamalar {showAdvanced ? <ChevronLeft className="w-3 h-3 -rotate-90"/> : <ChevronRight className="w-3 h-3"/>}
            </button>

            {showAdvanced && (
              <div className="animate-fade-in space-y-4 bg-slate-50 dark:bg-[#0b0c10]/50 p-4 rounded-2xl border border-gray-200 dark:border-gray-800/50">
                <div>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-400 mb-2 block">{t('negativePrompt')}</label>
                  <input type="text" className="w-full bg-white dark:bg-[#12141a] border border-gray-200 dark:border-gray-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-cyan-500 outline-none placeholder-gray-400 dark:text-gray-200" placeholder="xunuk yuz, xira, ortiqcha odamlar..." value={negativePrompt} onChange={e => setNegativePrompt(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-400 mb-2 block">{t('aspectRatio')}</label>
                  <div className="flex flex-wrap gap-2">
                    {ASPECT_RATIOS.map(ar => (
                      <button key={ar.id} onClick={() => setAspectRatio(ar.id)} className={`flex-1 py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center gap-1 transition-all ${aspectRatio === ar.id ? 'bg-cyan-500 text-white shadow-md' : 'bg-white dark:bg-[#12141a] border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-cyan-500/50'}`}>
                        <ar.icon className="w-4 h-4" /> {ar.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="relative z-10">
            <div className="flex justify-between items-center mb-3">
               <label className="text-base font-bold text-gray-800 dark:text-gray-200">{t('style')}</label>
               <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800/80 px-2.5 py-1 rounded-lg shadow-inner">{STYLES.find(s => s.id === styleId)?.name}</span>
            </div>
            <div className="flex overflow-x-auto gap-3 pb-3 snap-x custom-scroll-x">
              {STYLES.map(style => (
                <button key={style.id} onClick={() => setStyleId(style.id)} className={`min-w-[100px] h-[90px] relative overflow-hidden rounded-2xl snap-start flex-shrink-0 transition-all duration-300 group ${styleId === style.id ? 'ring-2 ring-cyan-500 ring-offset-2 ring-offset-white dark:ring-offset-[#12141a] shadow-lg shadow-cyan-500/30 scale-95' : 'border border-gray-200 dark:border-gray-800 hover:border-cyan-500/50'}`}>
                  <img src={style.thumb} alt={style.name} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />
                  <div className={`absolute inset-0 bg-gradient-to-t ${styleId === style.id ? 'from-cyan-900/80 to-transparent' : 'from-black/90 to-black/10'} z-10 transition-colors`}></div>
                  <span className={`absolute bottom-2 left-2 right-2 text-center z-20 text-[10px] font-bold tracking-wide leading-tight ${styleId === style.id ? 'text-white text-[11px]' : 'text-gray-300 group-hover:text-white'} transition-colors`}>{style.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="relative z-10">
            <label className="block text-base font-bold mb-3 text-gray-800 dark:text-gray-200">{t('resolution')}</label>
            <div className="flex flex-wrap bg-slate-100 dark:bg-[#0b0c10] p-1.5 rounded-[1.25rem] gap-1 border border-gray-200/50 dark:border-gray-800/50 shadow-inner">
              {RESOLUTIONS.map(r => (
                <button key={r} onClick={() => setRes(r)} className={`flex-1 min-w-[30%] py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${res === r ? 'bg-white dark:bg-[#1e212b] text-cyan-600 dark:text-cyan-400 shadow-[0_2px_10px_rgba(0,0,0,0.05)] border border-gray-200 dark:border-gray-700 scale-100' : 'text-gray-500 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-white/50 dark:hover:bg-[#1e212b]/50 border border-transparent scale-95 hover:scale-100'}`}>{r}</button>
              ))}
            </div>
          </div>

          <div className="pt-2 relative z-10 mt-auto">
            <button disabled={isGenerating || !prompt.trim()} onClick={handleGenerate} className="w-full py-4 rounded-[1.25rem] font-bold text-white shadow-[0_8px_30px_rgb(6,182,212,0.3)] transition-all duration-300 flex justify-center items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed">
              {isGenerating ? <><Loader2 className="w-5 h-5 animate-spin" /> <span>{statusText}</span></> : <><Sparkles className="w-5 h-5" /> <span>{t('generateImg')}</span></>}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-4">
        {results || isGenerating ? (
          <div className="flex flex-col gap-4 animate-fade-in h-full">
            <div className="relative w-full aspect-square lg:aspect-auto lg:flex-1 bg-slate-100 dark:bg-[#0b0c10] rounded-[2.5rem] overflow-hidden border border-gray-200 dark:border-gray-800/80 shadow-inner group flex items-center justify-center transition-all duration-700">
              {isGenerating && (
                 <div className="absolute inset-0 z-30 bg-slate-50/60 dark:bg-[#0b0c10]/60 backdrop-blur-md flex flex-col items-center justify-center text-cyan-600">
                    <Loader2 className="w-14 h-14 animate-spin mb-5 text-cyan-500" />
                    <p className="font-extrabold text-xl tracking-wide">{statusText}</p>
                 </div>
              )}
              {results && !isGenerating && <img src={results.url} alt="Main Generated" className={`w-full h-full ${aspectRatio !== '1:1' ? 'object-contain' : 'object-cover'} animate-fade-in`} />}
              {results && !isGenerating && (
                <>
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center gap-4 z-10">
                     <button onClick={() => viewImageHD(results)} className="p-4 bg-white/10 hover:bg-white/20 hover:scale-110 rounded-2xl text-white backdrop-blur-xl transition-all shadow-lg border border-white/10"><Maximize2 className="w-7 h-7" /></button>
                     <button onClick={() => addToGallery(results.url, results.prompt, results.style, results.resolution)} className="p-4 bg-cyan-500/80 hover:bg-cyan-500 hover:scale-110 rounded-2xl text-white backdrop-blur-xl transition-all shadow-lg border border-white/10"><Download className="w-7 h-7" /></button>
                     <button onClick={() => toggleFavorite(results)} className={`p-4 rounded-2xl text-white backdrop-blur-xl transition-all hover:scale-110 shadow-lg border border-white/10 ${isFav ? 'bg-red-500/90 hover:bg-red-500' : 'bg-white/10 hover:bg-white/20'}`}><Heart className={`w-7 h-7 ${isFav ? 'fill-current' : ''}`} /></button>
                  </div>
                </>
              )}
            </div>

            {results?.variations && results.variations.length > 0 && !isGenerating && (
              <div className="h-28 md:h-36 w-full flex gap-4 animate-fade-in">
                {results.variations.map((vUrl: string, idx: number) => (
                  <div key={idx} onClick={() => handleSwapImage(idx)} className="flex-1 relative rounded-[1.5rem] overflow-hidden border border-gray-200 dark:border-gray-800 cursor-pointer group bg-slate-100 dark:bg-[#0b0c10] shadow-sm transition-transform active:scale-95">
                     <img src={vUrl} alt={`Variation ${idx+1}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                     <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                        <button onClick={(e) => { e.stopPropagation(); addToGallery(vUrl, results.prompt, results.style, results.resolution); }} className="p-2.5 bg-white/20 hover:bg-cyan-500 hover:scale-110 rounded-xl text-white backdrop-blur-md transition-all border border-white/20 shadow-lg"><Download className="w-5 h-5" /></button>
                     </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="w-full h-full min-h-[400px] border-[3px] border-dashed border-gray-200 dark:border-gray-800/80 rounded-[2.5rem] flex flex-col items-center justify-center text-gray-400 dark:text-gray-600 bg-slate-50/50 dark:bg-[#12141a]/30">
             <p className="text-2xl font-bold text-center px-4 text-gray-700 dark:text-gray-300 mb-2">{t('masterpieceAppears')}</p>
             <p className="text-sm opacity-70 font-medium text-gray-500">{t('adjustSettings')}</p>
          </div>
        )}
      </div>
    </div>
  );
};
