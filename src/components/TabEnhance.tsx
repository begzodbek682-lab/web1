
import React, { useState } from 'react';
import { Layers, UploadCloud, Loader2, Sparkles, ChevronLeft, ChevronRight, Maximize2, Download } from 'lucide-react';
import { ENHANCE_MODES } from '../constants';

export const TabEnhance = ({ t, showToast, viewImageHD, downloadImageHD, addToGallery, settings, enhanceFile, setEnhanceFile, enhancePreview, setEnhancePreview, enhanceMode, setEnhanceMode, isEnhancing, enhancedResult, setEnhancedResult, processEnhance }: any) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: any) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEnhanceFile(reader.result);
        setEnhancePreview(reader.result);
        setEnhancedResult(null);
        setSliderPosition(50);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6 md:gap-8 animate-fade-in pb-10">
      <div className="w-full lg:w-[420px] flex-shrink-0 flex flex-col">
        <div className="bg-white dark:bg-[#12141a]/90 rounded-[2.5rem] p-6 lg:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-gray-800/60 backdrop-blur-xl flex flex-col gap-6 h-full relative overflow-hidden">
           <div className="relative z-10">
             <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-2"><Layers className="w-6 h-6 text-cyan-500" /> {t('enhance')}</h2>
             <p className="text-sm text-gray-500">AI yordamida rasmlarni to'liq qayta tiklang va sifatini oshiring.</p>
           </div>

           <div className="relative z-10">
             <label className="block text-sm font-bold text-gray-800 dark:text-gray-200 mb-3">Tahrirlash uslubi</label>
             <div className="grid grid-cols-2 gap-3">
               {ENHANCE_MODES.map(mode => (
                 <button key={mode.id} onClick={() => setEnhanceMode(mode.id)} className={`p-3 rounded-2xl text-left transition-all duration-300 ${enhanceMode === mode.id ? 'bg-cyan-50 dark:bg-cyan-900/20 border-2 border-cyan-500' : 'bg-slate-50 dark:bg-[#0b0c10] border-2 border-transparent hover:border-gray-200 dark:hover:border-gray-700'}`}>
                   <p className={`text-sm font-bold ${enhanceMode === mode.id ? 'text-cyan-600 dark:text-cyan-400' : 'text-gray-700 dark:text-gray-300'}`}>{mode.label}</p>
                   <p className="text-[10px] text-gray-500 mt-1 leading-tight">{mode.desc}</p>
                 </button>
               ))}
             </div>
           </div>

           <div className="flex-1 flex flex-col justify-center relative z-10">
             {!enhancePreview ? (
               <label className="w-full h-48 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-[2rem] flex flex-col items-center justify-center cursor-pointer hover:border-cyan-500 hover:bg-cyan-500/5 transition-all group overflow-hidden relative">
                  <UploadCloud className="w-10 h-10 text-gray-400 group-hover:text-cyan-500 mb-3 transition-colors relative z-10" />
                  <span className="font-bold text-gray-600 dark:text-gray-300 relative z-10">Rasm yuklash</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
               </label>
             ) : (
               <div className="relative w-full aspect-square rounded-[2rem] overflow-hidden group border border-gray-200 dark:border-gray-800 shadow-inner">
                  <img src={enhancePreview} alt="To enhance" className="w-full h-full object-cover" />
                  {isEnhancing && (
                    <div className="absolute inset-0 z-30 bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center">
                       <Loader2 className="w-10 h-10 animate-spin mb-3 text-cyan-400" />
                       <p className="font-bold text-white tracking-wide text-sm text-center">AI Tahlil qilmoqda...</p>
                    </div>
                  )}
                  {!isEnhancing && (
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                      <label className="bg-white/20 text-white px-5 py-3 rounded-xl backdrop-blur-md cursor-pointer font-bold border border-white/30 hover:bg-white/30 hover:scale-105 transition-all shadow-lg">
                        O'zgartirish
                        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                      </label>
                    </div>
                  )}
               </div>
             )}
           </div>
           
           <button disabled={isEnhancing || !enhanceFile} onClick={processEnhance} className="w-full py-4 rounded-[1.25rem] font-bold text-white shadow-[0_8px_30px_rgb(6,182,212,0.3)] bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-50">
              {isEnhancing ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : <span>Tiniqlashtirish</span>}
            </button>
        </div>
      </div>

      <div className="flex-1 relative">
        {enhancedResult ? (
          <div className="relative w-full h-full min-h-[400px] bg-slate-100 dark:bg-[#0b0c10] rounded-[2.5rem] overflow-hidden border border-gray-200 dark:border-gray-800/80 shadow-inner flex items-center justify-center group select-none">
            <div className="relative w-full h-full">
              <img src={enhancePreview} alt="Original" className="absolute inset-0 w-full h-full object-contain pointer-events-none" />
              <div className="absolute inset-0 overflow-hidden border-r-2 border-white/50" style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}>
                <img src={enhancedResult} alt="Enhanced" className="absolute inset-0 w-full h-full object-contain pointer-events-none" />
              </div>
              <div className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_15px_rgba(6,182,212,0.8)] z-20 pointer-events-none" style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}>
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full flex items-center justify-center">
                    <div className="flex"><ChevronLeft className="w-4 h-4 text-cyan-600 -mr-1" /><ChevronRight className="w-4 h-4 text-cyan-600 -ml-1" /></div>
                 </div>
              </div>
              <input type="range" min="0" max="100" value={sliderPosition} onChange={(e: any) => setSliderPosition(e.target.value)} onMouseDown={() => setIsDragging(true)} onMouseUp={() => setIsDragging(false)} onTouchStart={() => setIsDragging(true)} onTouchEnd={() => setIsDragging(false)} className="absolute inset-0 w-full h-full opacity-0 z-30 compare-slider-thumb cursor-ew-resize" />
            </div>
            <div className={`absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center gap-4 z-40 p-2 rounded-3xl backdrop-blur-md border border-white/10 ${isDragging ? 'hidden' : ''}`}>
               <button onClick={() => viewImageHD({url: enhancedResult})} className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl text-white transition-all"><Maximize2 className="w-6 h-6" /></button>
               <button onClick={() => addToGallery(enhancedResult, "AI Enhanced Image", "Premium Edit", "4K")} className="p-3 bg-cyan-500/80 hover:bg-cyan-500 rounded-2xl text-white transition-all"><Download className="w-6 h-6" /></button>
            </div>
          </div>
        ) : (
          <div className="w-full h-full min-h-[400px] border-[3px] border-dashed border-gray-200 dark:border-gray-800/80 rounded-[2.5rem] flex flex-col items-center justify-center text-gray-400">
             <Layers className="w-10 h-10 text-cyan-500/50 mb-4" />
             <p className="text-2xl font-bold text-center px-4 text-gray-700 dark:text-gray-300">Toza va Ajoyib Sifat</p>
          </div>
        )}
      </div>
    </div>
  );
};
