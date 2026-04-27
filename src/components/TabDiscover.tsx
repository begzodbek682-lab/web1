
import React from 'react';
import { Compass, Copy } from 'lucide-react';
import { DISCOVER_ITEMS } from '../constants';

export const TabDiscover = ({ setPrompt, setActiveTab, t }: any) => {
  return (
    <div className="animate-fade-in pb-10">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-extrabold mb-2 tracking-tight">{t('discover')}</h2>
          <p className="text-gray-500 dark:text-gray-400">Yangi g'oyalar va ilhom olish uchun ajoyib promtlar to'plami.</p>
        </div>
      </div>
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
        {DISCOVER_ITEMS.map((item, idx) => (
          <div key={idx} className="break-inside-avoid group relative rounded-[2rem] overflow-hidden shadow-md bg-slate-100 dark:bg-[#0b0c10] border border-gray-200 dark:border-gray-800">
            <img src={item.img} alt="Inspiration" className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-6 flex flex-col justify-end">
               <p className="text-white font-medium text-sm line-clamp-3 mb-4">{item.prompt}</p>
               <button onClick={() => { setPrompt(item.prompt); setActiveTab('generate'); }} className="w-full py-2.5 bg-cyan-500/80 hover:bg-cyan-500 rounded-xl text-white font-bold backdrop-blur-md transition-colors flex items-center justify-center gap-2 text-sm">
                 <Copy className="w-4 h-4" /> Sinab ko'rish
               </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
