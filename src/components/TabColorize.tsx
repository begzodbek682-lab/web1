
import React from 'react';
import { Palette, Loader2, FileText, Sparkles, Download, Check, Maximize2 } from 'lucide-react';

export const TabColorize = ({ t, showToast, viewImageHD, downloadImageHD, addToGallery, mangaFiles, setMangaFiles, isColorizing, colorizeProgress, colorizedResults, processManga, handleMangaUpload, downloadCombinedPDF }: any) => {
  return (
    <div className="h-full flex flex-col animate-fade-in pb-10">
      <div className="bg-white dark:bg-[#12141a]/90 rounded-[2.5rem] p-6 lg:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-gray-800/60 backdrop-blur-xl mb-6 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-2">
              <Palette className="w-6 h-6 text-purple-500" /> Manga Bo'yash (BETA)
            </h2>
            <p className="text-sm text-gray-500">Manga rasmlarini yoki PDF kitobni yuklang. AI ularni bo'yaydi va o'zbek tiliga tarjima qiladi.</p>
          </div>
          <div className="flex gap-4 w-full md:w-auto">
            <label className="flex-1 md:flex-none cursor-pointer bg-white/10 hover:bg-white/20 text-gray-800 dark:text-white px-6 py-3 rounded-xl border border-gray-200 dark:border-white/20 font-bold transition-all text-center">
              Fayl Yuklash
              <input type="file" multiple accept="image/*,application/pdf" className="hidden" onChange={handleMangaUpload} disabled={isColorizing} />
            </label>
            <button disabled={isColorizing || mangaFiles.length === 0} onClick={processManga} className="flex-1 md:flex-none px-8 py-3 rounded-xl font-bold text-white shadow-lg transition-all duration-300 flex justify-center items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-600 disabled:opacity-50">
              <Sparkles className="w-5 h-5" /> Boshlash
            </button>
          </div>
        </div>
      </div>

      {colorizedResults.length > 0 && (
        <div className="flex-1 space-y-8">
          <div className="flex justify-between items-center bg-white dark:bg-[#12141a] p-4 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
            <p className="font-bold text-emerald-500"><Check className="w-5 h-5 inline mr-1" /> Muvaffaqiyatli tugatildi!</p>
            <button onClick={downloadCombinedPDF} className="px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-bold rounded-xl flex items-center gap-2">
              <FileText className="w-4 h-4" /> PDF qilib olish
            </button>
          </div>
          {colorizedResults.map((res: any, idx: number) => (
            <div key={idx} className="bg-white dark:bg-[#12141a]/90 rounded-[2.5rem] overflow-hidden border border-gray-200 dark:border-gray-800/80 shadow-md">
                <div className="flex flex-col lg:flex-row w-full bg-slate-100 dark:bg-[#0b0c10] min-h-[300px]">
                   <div className="w-full lg:w-1/2 relative border-b lg:border-b-0 lg:border-r border-gray-200 dark:border-gray-800">
                      <img src={res.original} onClick={() => viewImageHD({url: res.original})} className="w-full h-auto cursor-zoom-in" alt="Original Manga" />
                   </div>
                   <div className="w-full lg:w-1/2 relative">
                     <img src={res.colorized || res.original} onClick={() => viewImageHD({url: res.colorized || res.original})} className="w-full h-auto cursor-zoom-in animate-fade-in" alt="Colorized Manga" />
                     <button onClick={() => addToGallery(res.colorized || res.original, "Manga Page", "Colorized", "HQ")} className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-purple-500 text-white rounded-xl z-20"><Download className="w-5 h-5" /></button>
                   </div>
                </div>
                <div className="p-6 bg-slate-50 dark:bg-[#0b0c10] border-t border-gray-200 dark:border-gray-800">
                  <div className="p-4 rounded-xl border bg-white dark:bg-[#1e212b] border-purple-500/20 shadow-sm">
                    <p className="text-sm whitespace-pre-wrap leading-relaxed text-gray-700 dark:text-gray-300 font-medium">{res.text}</p>
                  </div>
                </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
