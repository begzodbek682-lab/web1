
import React from 'react';
import { ImageIcon, History, Sparkles, Wand2, Wand } from 'lucide-react';

export const TabHome = ({ setActiveTab, gallery, history, t }: any) => {
  return (
    <div className="space-y-8 animate-fade-in">
      <section className="relative rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-cyan-600 via-blue-600 to-indigo-800 text-white p-8 md:p-14 shadow-2xl border border-white/10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-cyan-400/20 blur-3xl rounded-full translate-y-1/3 -translate-x-1/3"></div>
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4 leading-tight tracking-tight">{t('heroTitle')}</h1>
          <p className="text-cyan-100 text-lg md:text-xl mb-8 max-w-xl font-light">{t('heroSubtitle')}</p>
          <div className="flex flex-wrap gap-4">
            <button onClick={() => setActiveTab('generate')} className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-white/20 hover:scale-105 transition-all shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
              <Wand2 className="w-5 h-5" /> {t('startBtn')}
            </button>
            <button onClick={() => setActiveTab('magic')} className="bg-gradient-to-r from-purple-500 to-pink-600 border border-white/30 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 hover:opacity-90 hover:scale-105 transition-all shadow-lg">
              <Wand className="w-5 h-5" /> Sehrli Studio
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#12141a]/80 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800/50 flex items-center gap-4 backdrop-blur-xl group hover:border-cyan-500/50 transition-colors cursor-pointer" onClick={() => setActiveTab('profile')}>
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center group-hover:scale-110 transition-transform"><ImageIcon className="w-7 h-7" /></div>
          <div><p className="text-sm text-gray-500 dark:text-gray-400">{t('totalImages')}</p><h3 className="text-2xl font-bold group-hover:text-cyan-500 transition-colors">{gallery.length}</h3></div>
        </div>
        <div className="bg-white dark:bg-[#12141a]/80 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800/50 flex items-center gap-4 backdrop-blur-xl group hover:border-blue-500/50 transition-colors cursor-pointer" onClick={() => setActiveTab('profile')}>
          <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform"><History className="w-7 h-7" /></div>
          <div><p className="text-sm text-gray-500 dark:text-gray-400">{t('promptsRun')}</p><h3 className="text-2xl font-bold group-hover:text-blue-500 transition-colors">{history.length}</h3></div>
        </div>
        <div className="bg-white dark:bg-[#12141a]/80 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800/50 flex items-center gap-4 backdrop-blur-xl">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center animate-pulse"><Sparkles className="w-7 h-7" /></div>
          <div><p className="text-sm text-gray-500 dark:text-gray-400">{t('currentModel')}</p><h3 className="text-xl font-bold mt-1">Imagen 3.0</h3></div>
        </div>
      </div>
    </div>
  );
};
