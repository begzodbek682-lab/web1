
import React, { useState } from 'react';
import { Settings, ImageIcon, History, Heart, Sparkles, Maximize2, Download, Trash2, Copy, Zap } from 'lucide-react';
import { RESOLUTIONS, STYLES } from '../constants';

export const TabProfile = ({ user, handleSignIn, handleSignOut, gallery, history, favorites, settings, updateSettings, t, setActiveTab, setPrompt, viewImageHD, downloadImageHD, deleteFromGallery, toggleFavorite, showToast }: any) => {
  const [innerTab, setInnerTab] = useState('settings');

  const navs = [
    { id: 'settings', icon: Settings, label: settings.language === 'uz' ? 'Sozlamalar' : 'Settings' },
    { id: 'gallery', icon: ImageIcon, label: t('gallery') },
    { id: 'history', icon: History, label: t('history') },
    { id: 'favorites', icon: Heart, label: t('favorites') },
  ];

  return (
    <div className="animate-fade-in pb-10 flex flex-col h-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">{t('profile')}</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{user ? (settings.language === 'uz' ? `Salom, ${user.displayName || 'Foydalanuvchi'}!` : `Hi, ${user.displayName || 'User'}!`) : (settings.language === 'uz' ? "Bulutli saqlash uchun kiring" : "Sign in for cloud storage")}</p>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          {user ? (
            <div className="flex items-center gap-3 bg-white dark:bg-gray-800 p-2 pl-3 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm">
              <div className="text-right">
                <p className="text-sm font-black text-gray-900 dark:text-white leading-none">{user.displayName || 'User'}</p>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{user.email}</p>
              </div>
              {user.photoURL ? (
                <img src={user.photoURL} alt="Avatar" className="w-10 h-10 rounded-xl border-2 border-cyan-500" />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-cyan-500 flex items-center justify-center text-white font-black text-lg">
                  {user.displayName?.[0] || 'U'}
                </div>
              )}
            </div>
          ) : (
            <button onClick={handleSignIn} className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-2xl font-black shadow-lg shadow-cyan-500/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2">
              <Zap className="w-5 h-5 fill-current" /> {settings.language === 'uz' ? 'Google bilan kirish' : 'Sign in with Google'}
            </button>
          )}
          <div className="flex bg-slate-100 dark:bg-[#12141a]/80 p-1.5 rounded-2xl border border-gray-200 dark:border-gray-800/50 shadow-inner w-full md:w-auto overflow-x-auto custom-scroll-x">
          {navs.map(n => (
            <button key={n.id} onClick={() => setInnerTab(n.id)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${innerTab === n.id ? 'bg-white dark:bg-[#1e212b] text-cyan-500 shadow-sm' : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'}`}>
              <n.icon className="w-4 h-4" /> {n.label}
            </button>
          ))}
        </div>
      </div>
    </div>

    <div className="flex-1">
        {innerTab === 'settings' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-scale-up">
            <div className="bg-white dark:bg-[#12141a]/80 rounded-[2rem] shadow-sm border border-gray-200 dark:border-gray-800/50 overflow-hidden backdrop-blur-xl">
              <div className="p-6 border-b border-gray-200 dark:border-gray-800/50 bg-gray-50/50 dark:bg-black/20">
                <h3 className="font-bold text-lg flex items-center gap-2"><Sparkles className="w-5 h-5 text-cyan-500"/> Asosiy Sozlamalar</h3>
              </div>
              <div className="p-6 space-y-6 flex-1">
                 <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{t('language')}</label>
                    <select value={settings.language} onChange={(e) => updateSettings('language', e.target.value)} className="w-full bg-slate-50 dark:bg-[#0b0c10] border border-gray-200 dark:border-gray-800 rounded-xl p-3.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500 font-medium">
                      <option value="uz">O'zbekcha</option>
                      <option value="en">English</option>
                      <option value="ru">Русский</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{t('defaultRes')}</label>
                    <select value={settings.defaultRes} onChange={(e) => updateSettings('defaultRes', e.target.value)} className="w-full bg-slate-50 dark:bg-[#0b0c10] border border-gray-200 dark:border-gray-800 rounded-xl p-3.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500 font-medium">
                      {RESOLUTIONS.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{t('defaultStyle')}</label>
                    <select value={settings.defaultStyle} onChange={(e) => updateSettings('defaultStyle', e.target.value)} className="w-full bg-slate-50 dark:bg-[#0b0c10] border border-gray-200 dark:border-gray-800 rounded-xl p-3.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500 font-medium">
                      {STYLES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div className="bg-white dark:bg-[#12141a]/80 rounded-[2rem] shadow-sm border border-gray-200 dark:border-gray-800/50 overflow-hidden backdrop-blur-xl">
                <div className="p-6 border-b border-gray-200 dark:border-gray-800/50 bg-gray-50/50 dark:bg-black/20">
                  <h3 className="font-bold text-lg flex items-center gap-2"><Zap className="w-5 h-5 text-blue-500"/> {t('smartFeatures')}</h3>
                </div>
                <div className="p-6 space-y-6">
                   <div className="flex items-start justify-between gap-4">
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white">{t('autoEnhanceDesc').split('.')[0]}</h4>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed">{t('autoEnhanceDesc')}</p>
                    </div>
                    <input type="checkbox" checked={settings.autoEnhance} onChange={(e) => updateSettings('autoEnhance', e.target.checked)} className="mt-1" />
                  </div>
                  <div className="flex items-start justify-between gap-4 pt-4 border-t border-gray-100 dark:border-gray-800/50">
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white">{t('saveHistoryDesc').split('.')[0]}</h4>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed">{t('saveHistoryDesc')}</p>
                    </div>
                    <input type="checkbox" checked={settings.saveHistory} onChange={(e) => updateSettings('saveHistory', e.target.checked)} className="mt-1" />
                  </div>
                </div>
              </div>
              
              {user && (
                <button onClick={handleSignOut} className="w-full mt-2 p-5 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 rounded-[2rem] text-red-500 font-black hover:bg-red-100 dark:hover:bg-red-500/20 transition-all flex items-center justify-center gap-2">
                  <Trash2 className="w-5 h-5" /> {settings.language === 'uz' ? 'Tizimdan chiqish' : 'Log out'}
                </button>
              )}
            </div>
          </div>
        )}

        {innerTab === 'gallery' && (
          <div className="animate-scale-up">
            {gallery.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-gray-500"><ImageIcon className="w-12 h-12 mb-4 opacity-50" /><p className="text-lg">{t('emptyGallery')}</p></div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {gallery.map((item: any) => {
                  const isFav = favorites.some((f: any) => f.id === item.id);
                  return (
                  <div key={item.id} className="group bg-white dark:bg-[#12141a]/80 rounded-[2rem] overflow-hidden shadow-sm border border-gray-200 dark:border-gray-800/50 hover:shadow-xl transition-all flex flex-col backdrop-blur-xl">
                    <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-[#0b0c10]">
                      <img src={item.url} alt={item.prompt} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                        <div className="flex justify-between items-center mt-2">
                          <button onClick={() => viewImageHD(item)} className="p-2.5 bg-white/10 hover:bg-white/30 rounded-xl text-white backdrop-blur transition-colors"><Maximize2 className="w-5 h-5" /></button>
                          <div className="flex gap-2">
                            <button onClick={() => toggleFavorite(item)} className={`p-2.5 rounded-xl text-white backdrop-blur transition-colors ${isFav ? 'bg-red-500/80 hover:bg-red-600' : 'bg-white/10 hover:bg-white/30'}`}><Heart className={`w-5 h-5 ${isFav ? 'fill-current' : ''}`} /></button>
                            <button onClick={() => downloadImageHD(item)} className="p-2.5 bg-cyan-500 hover:bg-cyan-600 rounded-xl text-white backdrop-blur transition-colors"><Download className="w-5 h-5" /></button>
                            <button onClick={() => deleteFromGallery(item.id)} className="p-2.5 bg-red-500/80 hover:bg-red-600 rounded-xl text-white backdrop-blur transition-colors"><Trash2 className="w-5 h-5" /></button>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 line-clamp-2">{item.prompt}</p>
                    </div>
                  </div>
                )})}
              </div>
            )}
          </div>
        )}

        {innerTab === 'history' && (
          <div className="animate-scale-up space-y-4">
            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-gray-500"><History className="w-12 h-12 mb-4 opacity-50" /><p className="text-lg">{t('emptyHistory')}</p></div>
            ) : (
              history.map((item: any) => (
                <div key={item.id} className="bg-white dark:bg-[#12141a]/80 rounded-[2rem] p-5 shadow-sm border border-gray-200 dark:border-gray-800/50 flex flex-col md:flex-row gap-6 hover:shadow-md transition-all backdrop-blur-xl">
                  <div className="w-full md:w-40 h-40 flex-shrink-0 bg-slate-100 dark:bg-[#0b0c10] rounded-[1.5rem] overflow-hidden cursor-pointer" onClick={() => viewImageHD(item)}>
                    <img src={item.url} alt="History thumbnail" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-lg line-clamp-1">{item.prompt}</h4>
                      <span className="text-xs text-gray-400 whitespace-nowrap">{new Date(item.timestamp).toLocaleString()}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-4 mt-auto">
                      <div className="flex gap-2">
                        <span className="text-xs bg-slate-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-3 py-1.5 rounded-lg font-bold uppercase tracking-wide">{item.style}</span>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => downloadImageHD(item)} className="text-sm font-bold text-cyan-500 px-4 py-2 rounded-xl transition-colors">
                          <Download className="w-4 h-4" /> Yuklab olish
                        </button>
                        <button onClick={() => { setPrompt(item.prompt); setActiveTab('generate'); }} className="text-sm font-bold text-cyan-500 px-4 py-2 rounded-xl transition-colors">
                          <Copy className="w-4 h-4" /> {t('reusePrompt')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {innerTab === 'favorites' && (
          <div className="animate-scale-up">
            {favorites.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-gray-500"><Heart className="w-12 h-12 mb-4 opacity-50" /><p className="text-lg">{t('emptyFavorites')}</p></div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {favorites.map((item: any) => (
                  <div key={item.id} className="group relative aspect-square overflow-hidden rounded-[2rem] bg-slate-100 dark:bg-[#0b0c10] shadow-sm border border-gray-200 dark:border-gray-800">
                    <img src={item.url} alt={item.prompt} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                       <div className="flex justify-between items-center mt-2">
                          <button onClick={() => viewImageHD(item)} className="p-3 bg-white/10 hover:bg-white/30 rounded-xl text-white backdrop-blur transition-colors"><Maximize2 className="w-5 h-5" /></button>
                          <button onClick={() => toggleFavorite(item)} className="p-3 bg-red-500/80 hover:bg-red-600 rounded-xl text-white backdrop-blur transition-colors"><Heart className="w-5 h-5 fill-current" /></button>
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
