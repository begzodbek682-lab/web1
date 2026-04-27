
import React, { useState } from 'react';
import { Wand, Wand2, Type, PenTool, ImagePlus, Loader2, Sparkles, Maximize2, Download } from 'lucide-react';

export const TabMagic = ({ t, showToast, setPrompt, setActiveTab, viewImageHD, downloadImageHD, addToGallery, magicFile, setMagicFile, magicMode, setMagicMode, isProcessing, extractedPrompt, setExtractedPrompt, sketchResult, setSketchResult, processMagic }: any) => {
  const handleFileChange = (e: any) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMagicFile(reader.result);
        setExtractedPrompt('');
        setSketchResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUsePrompt = () => {
    setPrompt(extractedPrompt);
    setActiveTab('generate');
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6 md:gap-8 animate-fade-in pb-10">
      <div className="w-full lg:w-[420px] flex-shrink-0 flex flex-col">
        <div className="bg-white dark:bg-[#12141a]/90 rounded-[2.5rem] p-6 lg:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-gray-800/60 backdrop-blur-xl flex flex-col gap-6 h-full relative overflow-hidden">
           <div className="relative z-10">
             <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-2"><Wand className="w-6 h-6 text-pink-500" /> Sehrli Studio</h2>
             <p className="text-sm text-gray-500">AI yordamida rasmlardan promt ajratib oling yoki eskizlarni haqiqiy rasmga aylantiring.</p>
           </div>

           <div className="relative z-10">
             <div className="grid grid-cols-2 gap-3 bg-slate-100 dark:bg-[#0b0c10] p-1.5 rounded-[1.25rem]">
               <button onClick={() => {setMagicMode('prompt'); setSketchResult(null);}} className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${magicMode === 'prompt' ? 'bg-white dark:bg-[#1e212b] text-pink-500 shadow-sm' : 'text-gray-500'}`}>
                 <Type className="w-4 h-4" /> Promt O'g'irlash
               </button>
               <button onClick={() => {setMagicMode('sketch'); setExtractedPrompt('');}} className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${magicMode === 'sketch' ? 'bg-white dark:bg-[#1e212b] text-pink-500 shadow-sm' : 'text-gray-500'}`}>
                 <PenTool className="w-4 h-4" /> Eskiz -{'>'} Rasm
               </button>
             </div>
           </div>

           <div className="flex-1 flex flex-col justify-center relative z-10">
             {!magicFile ? (
               <label className="w-full h-48 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-[2rem] flex flex-col items-center justify-center cursor-pointer hover:border-pink-500 hover:bg-pink-500/5 transition-all group overflow-hidden relative">
                  <ImagePlus className="w-10 h-10 text-gray-400 group-hover:text-pink-500 mb-3 transition-colors relative z-10" />
                  <span className="font-bold text-gray-600 dark:text-gray-300 relative z-10">Rasm yoki Eskiz yuklash</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
               </label>
             ) : (
               <div className="relative w-full aspect-square rounded-[2rem] overflow-hidden group border border-gray-200 dark:border-gray-800 shadow-inner">
                  <img src={magicFile} alt="To process" className="w-full h-full object-cover" />
                  {isProcessing && (
                    <div className="absolute inset-0 z-30 bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center">
                      <Loader2 className="w-10 h-10 animate-spin mb-3 text-pink-400" />
                    </div>
                  )}
               </div>
             )}
           </div>
           
           <button disabled={isProcessing || !magicFile} onClick={processMagic} className="w-full py-4 rounded-[1.25rem] font-bold text-white shadow-[0_8px_30px_rgb(236,72,153,0.3)] bg-gradient-to-r from-pink-500 to-rose-600 disabled:opacity-50">
              {isProcessing ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : <span>Boshlash</span>}
            </button>
        </div>
      </div>

      <div className="flex-1 relative">
        {magicMode === 'prompt' && extractedPrompt ? (
          <div className="w-full h-full min-h-[400px] bg-slate-100 dark:bg-[#0b0c10] rounded-[2.5rem] p-8 border border-gray-200 dark:border-gray-800/80 shadow-inner animate-scale-up flex flex-col">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2"><Type className="w-5 h-5 text-pink-500" /> Ajratib olingan Promt</h3>
            <div className="flex-1 bg-white dark:bg-[#12141a] rounded-[1.5rem] p-6 border border-gray-200 dark:border-gray-800 shadow-sm relative overflow-y-auto">
               <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">{extractedPrompt}</p>
            </div>
            <button onClick={handleUsePrompt} className="mt-6 w-full py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-bold rounded-[1.25rem] flex items-center justify-center gap-2">
              <Wand2 className="w-5 h-5" /> Generatsiyada foydalanish
            </button>
          </div>
        ) : magicMode === 'sketch' && sketchResult ? (
          <div className="relative w-full h-full min-h-[400px] bg-slate-100 dark:bg-[#0b0c10] rounded-[2.5rem] overflow-hidden border border-gray-200 dark:border-gray-800/80 shadow-inner flex items-center justify-center group animate-scale-up select-none">
            <img src={sketchResult} alt="Sketch Result" className="w-full h-full object-contain pointer-events-none" />
            <div className="absolute top-6 left-6 bg-pink-500 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg">Tayyor Rasm</div>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center gap-4 z-40 p-2 rounded-3xl backdrop-blur-md border border-white/10">
               <button onClick={() => viewImageHD({url: sketchResult})} className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl text-white transition-all"><Maximize2 className="w-6 h-6" /></button>
               <button onClick={() => addToGallery(sketchResult, "Sketch to Image", "Photorealistic", "4K")} className="p-3 bg-pink-500/80 hover:bg-pink-500 rounded-2xl text-white transition-all"><Download className="w-6 h-6" /></button>
            </div>
          </div>
        ) : (
          <div className="w-full h-full min-h-[400px] border-[3px] border-dashed border-gray-200 dark:border-gray-800/80 rounded-[2.5rem] flex flex-col items-center justify-center text-gray-400">
             <Wand className="w-10 h-10 text-pink-500/50 mb-4" />
             <p className="text-2xl font-bold text-center px-4 text-gray-700 dark:text-gray-300">Mo'jizalar xonasi</p>
          </div>
        )}
      </div>
    </div>
  );
};
