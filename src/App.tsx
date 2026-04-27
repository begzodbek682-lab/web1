
import React, { useState, useEffect } from 'react';
import { 
  Home, Compass, Layers, Palette, Wand, User, Sun, Moon, 
  Aperture, Sparkles, Loader2, Check, AlertCircle, Wand2, Zap 
} from 'lucide-react';

// FIREBASE
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, setDoc, collection, onSnapshot, deleteDoc } from 'firebase/firestore';
import { auth, db, appId } from './lib/firebase';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// UTILS & SERVICES
import { idbSet, idbGet, compressImage, loadScript } from './lib/utils';
import { enhancePromptAPI, generateImageAPI, enhanceImageAPI, colorizeMangaAPI, translateMangaTextAPI, extractPromptFromImageAPI } from './services/aiService';
import { DICT } from './dictionary';
import { STYLES, RANDOM_PROMPTS_UZ } from './constants';

// COMPONENTS
import { TabHome } from './components/TabHome';
import { TabGenerate } from './components/TabGenerate';
import { TabDiscover } from './components/TabDiscover';
import { TabEnhance } from './components/TabEnhance';
import { TabColorize } from './components/TabColorize';
import { TabMagic } from './components/TabMagic';
import { TabProfile } from './components/TabProfile';

const useLocalStorage = (key: string, initialValue: any) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });
  const setValue = (value: any) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };
  return [storedValue, setValue];
};

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [theme, setTheme] = useLocalStorage('theme', 'dark');
  const [localSettings, setLocalSettings] = useLocalStorage('appSettings', {
    language: 'uz', defaultRes: '4K', defaultStyle: 'auto', autoEnhance: true, saveHistory: true, safeMode: true, notifications: true
  });
  
  const [user, setUser] = useState<any>(null);
  const [settings, setSettings] = useState(localSettings);
  const [history, setHistory] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  
  const [toast, setToast] = useState<any>(null);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  // GENERATOR STATE
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [styleId, setStyleId] = useState(settings.defaultStyle || 'auto');
  const [res, setRes] = useState(settings.defaultRes || '4K');
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [results, setResults] = useState<any>(null);

  // ENHANCE STATE
  const [enhanceFile, setEnhanceFile] = useState<any>(null);
  const [enhancePreview, setEnhancePreview] = useState<any>(null);
  const [enhanceMode, setEnhanceMode] = useState('quality');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhancedResult, setEnhancedResult] = useState<any>(null);

  // COLORIZE STATE
  const [mangaFiles, setMangaFiles] = useState<any[]>([]); 
  const [isColorizing, setIsColorizing] = useState(false);
  const [colorizeProgress, setColorizeProgress] = useState('');
  const [colorizedResults, setColorizedResults] = useState<any[]>([]); 

  // MAGIC STATE
  const [magicFile, setMagicFile] = useState<any>(null);
  const [magicMode, setMagicMode] = useState('prompt');
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedPrompt, setExtractedPrompt] = useState('');
  const [sketchResult, setSketchResult] = useState<any>(null);

  const t = (key: string) => DICT[settings.language]?.[key] || DICT['en'][key] || key;

  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [theme]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  const handleSignIn = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      showToast(settings.language === 'uz' ? "Muvaffaqiyatli kirdingiz!" : "Successfully signed in!", "success");
    } catch (error: any) {
      console.error(error);
      showToast(error.message, "error");
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast(settings.language === 'uz' ? "Tizimdan chiqdingiz" : "Signed out");
    } catch (error: any) {
      showToast(error.message, "error");
    }
  };

  const AuthOverlay = ({ t }: any) => (
    <div className="absolute inset-0 z-40 backdrop-blur-md bg-white/20 dark:bg-black/20 flex items-center justify-center p-6 animate-fade-in">
       <div className="max-w-md w-full bg-white dark:bg-[#12141a] rounded-[2.5rem] shadow-2xl border border-gray-200 dark:border-gray-800 p-10 text-center flex flex-col items-center animate-scale-up">
          <div className="w-20 h-20 rounded-[2rem] bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center mb-6 shadow-xl shadow-cyan-500/20">
             <User className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-2xl font-black mb-3">{settings.language === 'uz' ? 'Tizimga kiring' : 'Sign in Required'}</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-8 font-medium leading-relaxed">
            {settings.language === 'uz' 
               ? "Sun'iy intellekt xizmatlaridan foydalanish va ma'lumotlaringizni bulutda saqlash uchun Google hisobingiz orqali kiring." 
               : "Sign in with Google to use AI features and sync your creative projects across all your devices."}
          </p>
          <button onClick={handleSignIn} className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-2xl font-black shadow-lg shadow-cyan-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3">
             <Zap className="w-5 h-5 fill-current" /> {settings.language === 'uz' ? 'Google bilan kirish' : 'Continue with Google'}
          </button>
       </div>
    </div>
  );

  useEffect(() => {
    if (!user || !db || !appId) return;
    const uid = user.uid;
    
    const pathSettings = `artifacts/${appId}/users/${uid}/data/settings`;
    const unsubSettings = onSnapshot(doc(db, 'artifacts', appId, 'users', uid, 'data', 'settings'), (doc) => {
      if (doc.exists()) setSettings(doc.data() as any);
    }, (err) => handleFirestoreError(err, OperationType.GET, pathSettings));

    const pathGallery = `artifacts/${appId}/users/${uid}/gallery`;
    const unsubGallery = onSnapshot(collection(db, 'artifacts', appId, 'users', uid, 'gallery'), (snap) => {
      setGallery(snap.docs.map(d => ({id: d.id, ...d.data()})).sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    }, (err) => handleFirestoreError(err, OperationType.LIST, pathGallery));

    const pathHistory = `artifacts/${appId}/users/${uid}/history`;
    const unsubHistory = onSnapshot(collection(db, 'artifacts', appId, 'users', uid, 'history'), (snap) => {
      setHistory(snap.docs.map(d => ({id: d.id, ...d.data()})).sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    }, (err) => handleFirestoreError(err, OperationType.LIST, pathHistory));

    const pathFavs = `artifacts/${appId}/users/${uid}/favorites`;
    const unsubFavs = onSnapshot(collection(db, 'artifacts', appId, 'users', uid, 'favorites'), (snap) => {
      setFavorites(snap.docs.map(d => ({id: d.id, ...d.data()})).sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    }, (err) => handleFirestoreError(err, OperationType.LIST, pathFavs));

    return () => { unsubSettings(); unsubGallery(); unsubHistory(); unsubFavs(); };
  }, [user]);

  const showToast = (msg: string, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const updateSettings = async (key: string, val: any) => {
    const newSets = { ...settings, [key]: val };
    setSettings(newSets);
    setLocalSettings(newSets);
    if (user && db && appId) {
      const path = `artifacts/${appId}/users/${user.uid}/data/settings`;
      try {
        await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'settings'), newSets);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
    showToast(settings.language === 'uz' ? "Sozlamalar saqlandi!" : "Settings updated!");
  };

  const addToHistoryCloud = async (payload: any, hdUrl: string) => {
    await idbSet(`hd_${payload.id}`, hdUrl);
    if (!user || !db || !settings.saveHistory || !appId) return;
    const path = `artifacts/${appId}/users/${user.uid}/history/${payload.id}`;
    try {
      const compressed = await compressImage(hdUrl);
      const cloudPayload = { ...payload, url: compressed, variations: [] };
      await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'history', payload.id), cloudPayload);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const addToGallery = async (imgUrl: string, origPrompt: string, style: string, resolution: string) => {
    const payloadId = crypto.randomUUID();
    await idbSet(`hd_${payloadId}`, imgUrl); 
    if (user && db && appId) {
       const path = `artifacts/${appId}/users/${user.uid}/gallery/${payloadId}`;
       try {
         const compressedUrl = await compressImage(imgUrl);
         const payload = {
           id: payloadId, url: compressedUrl, prompt: origPrompt, 
           style: style || 'Enhance', resolution: resolution || '4K', timestamp: new Date().toISOString()
         };
         await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'gallery', payload.id), payload);
       } catch (err) {
         handleFirestoreError(err, OperationType.WRITE, path);
       }
    }
    showToast(settings.language === 'uz' ? "Galereyaga saqlandi!" : "Saved to Gallery!");
  };

  const deleteFromGallery = async (id: string) => {
    if (user && db && appId) {
      const path = `artifacts/${appId}/users/${user.uid}/gallery/${id}`;
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'gallery', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    }
  };

  const toggleFavorite = async (item: any) => {
    if (!user || !db || !appId) return;
    const exists = favorites.some(f => f.id === item.id);
    const path = `artifacts/${appId}/users/${user.uid}/favorites/${item.id}`;
    if (exists) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'favorites', item.id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    } else {
      try {
        let cloudUrl = item.url;
        if (cloudUrl.length > 500000) {
           cloudUrl = await compressImage(cloudUrl);
           await idbSet(`hd_${item.id}`, item.url);
        }
        const favPayload = { ...item, url: cloudUrl, variations: [], timestamp: new Date().toISOString() };
        await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'favorites', item.id), favPayload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
  };

  const viewImageHD = async (item: any) => {
    if (!item.id) { setLightboxImg(item.url || item); return; }
    const hd = await idbGet(`hd_${item.id}`);
    setLightboxImg(hd || item.url);
  };

  const downloadImageHD = async (item: any) => {
    const url = typeof item === 'string' ? item : item.url;
    const promptTxt = item.prompt || "AuraStudio";
    const hd = item.id ? await idbGet(`hd_${item.id}`) : null;
    const a = document.createElement('a');
    a.href = hd || url;
    a.download = `aura-${promptTxt.substring(0, 15).replace(/\s+/g, '-')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleRandomPrompt = () => {
    setPrompt(RANDOM_PROMPTS_UZ[Math.floor(Math.random() * RANDOM_PROMPTS_UZ.length)]);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return showToast(t('enterPrompt'), "error");
    setIsGenerating(true); setResults(null); 
    const styleObj = STYLES.find(s => s.id === styleId) || STYLES[0];
    try {
      setStatusText(t('enhancing'));
      const finalPrompt = await enhancePromptAPI(prompt, styleObj, res);
      setStatusText(t('generating'));
      const mainImage = await generateImageAPI(finalPrompt, negativePrompt, aspectRatio);
      const payloadId = crypto.randomUUID();
      const payload = { id: payloadId, url: mainImage, prompt, enhancedPrompt: finalPrompt, style: styleObj.name, resolution: res, timestamp: new Date().toISOString(), variations: [] };
      setResults(payload);
      await addToHistoryCloud(payload, mainImage);
    } catch (e: any) { showToast(e.message, "error"); }
    finally { setIsGenerating(false); setStatusText(''); }
  };

  const processEnhance = async () => {
    if (!enhanceFile) return;
    setIsEnhancing(true);
    try {
      const resultB64 = await enhanceImageAPI(enhanceFile, enhanceMode);
      setEnhancedResult(resultB64);
      const payloadId = crypto.randomUUID();
      await addToHistoryCloud({ id: payloadId, url: resultB64, prompt: `Kengaytirilgan Tahrir`, timestamp: new Date().toISOString() }, resultB64);
    } catch(err) { showToast("Xatolik bo'ldi", "error"); }
    finally { setIsEnhancing(false); }
  };

  const processManga = async () => {
    if (mangaFiles.length === 0) return;
    setIsColorizing(true);
    let currentResults: any[] = [];
    try {
      for (let i = 0; i < mangaFiles.length; i++) {
        setColorizeProgress(`${i + 1}/${mangaFiles.length} sahifa...`);
        const [colorized, text] = await Promise.all([colorizeMangaAPI(mangaFiles[i]), translateMangaTextAPI(mangaFiles[i])]);
        currentResults.push({ original: mangaFiles[i], colorized, text });
        setColorizedResults([...currentResults]);
      }
    } catch(err) { showToast("Manga xatosi", "error"); }
    finally { setIsColorizing(false); setColorizeProgress(''); }
  };

  const processMagic = async () => {
    if (!magicFile) return;
    setIsProcessing(true);
    try {
      if (magicMode === 'prompt') {
        const result = await extractPromptFromImageAPI(magicFile);
        setExtractedPrompt(result);
      } else {
        const resultB64 = await enhanceImageAPI(magicFile, 'sketch');
        setSketchResult(resultB64);
      }
    } catch(e) { showToast("Xatolik", "error"); }
    finally { setIsProcessing(false); }
  };

  const handleMangaUpload = async (e: any) => {
    const files = Array.from(e.target.files) as File[];
    if (!files.length) return;
    setMangaFiles([]);
    let loadedImages: string[] = [];
    for (const file of files) {
      if (file.type === "application/pdf") {
        showToast("PDF o'qilmoqda...", "info");
        try {
          await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
          (window as any).pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          const reader = new FileReader();
          const pdfDataUri = await new Promise<string>((res) => { reader.onloadend = () => res(reader.result as string); reader.readAsDataURL(file); });
          const loadingTask = (window as any).pdfjsLib.getDocument(pdfDataUri);
          const pdf = await loadingTask.promise;
          for(let i=1; i<=pdf.numPages; i++) {
             const page = await pdf.getPage(i);
             const viewport = page.getViewport({scale: 1.5});
             const canvas = document.createElement('canvas');
             canvas.width = viewport.width; canvas.height = viewport.height;
             await page.render({canvasContext: canvas.getContext('2d')!, viewport}).promise;
             loadedImages.push(canvas.toDataURL('image/jpeg', 0.9));
          }
        } catch(e) { showToast("PDF o'qishda xatolik", "error"); }
      } else {
        const reader = new FileReader();
        const b64 = await new Promise<string>((res) => { reader.onloadend = () => res(reader.result as string); reader.readAsDataURL(file); });
        loadedImages.push(b64);
      }
    }
    setMangaFiles(loadedImages);
  };

  const downloadCombinedPDF = async () => {
    if (colorizedResults.length === 0) return;
    showToast("PDF shakllantirilmoqda...", "info");
    try {
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      const { jsPDF } = (window as any).jspdf;
      const pdf = new jsPDF('p', 'mm', 'a4');
      for (let i = 0; i < colorizedResults.length; i++) {
        if (i > 0) pdf.addPage();
        pdf.addImage(colorizedResults[i].colorized || colorizedResults[i].original, 'JPEG', 0, 0, 210, 240); 
        pdf.text(colorizedResults[i].text || "", 10, 250, { maxWidth: 190 });
      }
      pdf.save('Aura_Manga_Colorized.pdf');
    } catch(e) { showToast("PDF saqlashda xatolik", "error"); }
  };
  const navItems = [
    { id: 'home', icon: Home, label: t('home') },
    { id: 'generate', icon: Wand2, label: t('generate') },
    { id: 'discover', icon: Compass, label: t('discover') },
    { id: 'enhance', icon: Layers, label: t('enhance') },
    { id: 'colorize', icon: Palette, label: t('colorize') },
    { id: 'magic', icon: Wand, label: t('magic') },
    { id: 'profile', icon: User, label: t('profile') }
  ];

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${theme === 'dark' ? 'bg-[#0b0c10] text-gray-100' : 'bg-slate-50 text-gray-900'} flex relative overflow-hidden`}>
      <aside className={`w-64 border-r ${theme === 'dark' ? 'border-gray-800/50 bg-[#12141a]/80' : 'border-gray-200 bg-white/80'} backdrop-blur-xl flex flex-col z-20 hidden md:flex shadow-sm`}>
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg"><Aperture className="w-6 h-6 text-white" /></div>
          <h1 className="text-xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">Aura Studio</h1>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navItems.map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === item.id ? 'bg-cyan-500/10 text-cyan-500 font-semibold border border-cyan-500/20' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/50'}`}>
              <item.icon className="w-5 h-5" /> {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-200 dark:border-gray-800/50">
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-colors text-gray-500">
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            {theme === 'dark' ? t('lightMode') : t('darkMode')}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        <header className="h-16 border-b border-gray-200 dark:border-gray-800/50 flex items-center justify-between px-6 backdrop-blur-md bg-white/40 dark:bg-[#0b0c10]/40 hidden md:flex">
          <h2 className="text-lg font-semibold capitalize">{t(activeTab)}</h2>
          <div className="flex items-center gap-4">
             {user && (
               <div className="flex items-center gap-3">
                 <span className="text-[10px] text-emerald-500 font-black uppercase tracking-widest bg-emerald-500/10 px-2 py-1 rounded-md border border-emerald-500/20">Cloud Sync</span>
                 <div className="text-right hidden sm:block">
                   <p className="text-xs font-black text-gray-900 dark:text-white leading-tight">{user.displayName || 'User'}</p>
                   <p className="text-[9px] text-gray-500 font-bold leading-tight">{user.email}</p>
                 </div>
               </div>
             )}
             <button onClick={() => setActiveTab('profile')} className="w-9 h-9 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg hover:rotate-12 transition-transform overflow-hidden">
               {user?.photoURL ? <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" /> : <User className="w-5 h-5 text-white" />}
             </button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-24 md:pb-8 custom-scrollbar relative">
          <div className="max-w-7xl mx-auto h-full">
            {!user && ['generate', 'enhance', 'colorize', 'magic'].includes(activeTab) && <AuthOverlay t={t} />}
            {activeTab === 'home' && <TabHome setActiveTab={setActiveTab} gallery={gallery} history={history} t={t} />}
            {activeTab === 'generate' && <TabGenerate settings={settings} addToGallery={addToGallery} showToast={showToast} viewImageHD={viewImageHD} downloadImageHD={downloadImageHD} favorites={favorites} toggleFavorite={toggleFavorite} t={t} prompt={prompt} setPrompt={setPrompt} negativePrompt={negativePrompt} setNegativePrompt={setNegativePrompt} aspectRatio={aspectRatio} setAspectRatio={setAspectRatio} styleId={styleId} setStyleId={setStyleId} res={res} setRes={setRes} isGenerating={isGenerating} statusText={statusText} results={results} setResults={setResults} handleRandomPrompt={handleRandomPrompt} handleGenerate={handleGenerate} />}
            {activeTab === 'discover' && <TabDiscover setPrompt={setPrompt} setActiveTab={setActiveTab} t={t} />}
            {activeTab === 'enhance' && <TabEnhance t={t} showToast={showToast} viewImageHD={viewImageHD} downloadImageHD={downloadImageHD} addToGallery={addToGallery} settings={settings} enhanceFile={enhanceFile} setEnhanceFile={setEnhanceFile} enhancePreview={enhancePreview} setEnhancePreview={setEnhancePreview} enhanceMode={enhanceMode} setEnhanceMode={setEnhanceMode} isEnhancing={isEnhancing} enhancedResult={enhancedResult} setEnhancedResult={setEnhancedResult} processEnhance={processEnhance} />}
            {activeTab === 'colorize' && <TabColorize t={t} showToast={showToast} viewImageHD={viewImageHD} downloadImageHD={downloadImageHD} addToGallery={addToGallery} mangaFiles={mangaFiles} setMangaFiles={setMangaFiles} isColorizing={isColorizing} colorizeProgress={colorizeProgress} colorizedResults={colorizedResults} processManga={processManga} handleMangaUpload={handleMangaUpload} downloadCombinedPDF={downloadCombinedPDF} />}
            {activeTab === 'magic' && <TabMagic t={t} showToast={showToast} setPrompt={setPrompt} setActiveTab={setActiveTab} viewImageHD={viewImageHD} downloadImageHD={downloadImageHD} addToGallery={addToGallery} magicFile={magicFile} setMagicFile={setMagicFile} magicMode={magicMode} setMagicMode={setMagicMode} isProcessing={isProcessing} extractedPrompt={extractedPrompt} setExtractedPrompt={setExtractedPrompt} sketchResult={sketchResult} setSketchResult={setSketchResult} processMagic={processMagic} />}
            {activeTab === 'profile' && <TabProfile user={user} handleSignIn={handleSignIn} handleSignOut={handleSignOut} gallery={gallery} history={history} favorites={favorites} settings={settings} updateSettings={updateSettings} t={t} setActiveTab={setActiveTab} setPrompt={setPrompt} viewImageHD={viewImageHD} downloadImageHD={downloadImageHD} deleteFromGallery={deleteFromGallery} toggleFavorite={toggleFavorite} showToast={showToast} />}
          </div>
        </div>
      </main>

      {/* MOBILE NAV */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 border-t border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-[#12141a]/80 backdrop-blur-xl z-50 flex justify-around p-2">
         {navItems.map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className={`p-3 rounded-full ${activeTab === item.id ? 'bg-cyan-500/20 text-cyan-500' : 'text-gray-500'}`}><item.icon className="w-6 h-6" /></button>
          ))}
      </div>

      {toast && (
        <div className="fixed top-4 right-4 z-50 animate-fade-in-down px-6 py-3 rounded-xl shadow-xl flex items-center gap-3 bg-gray-900 text-white font-medium">
          {toast.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <Check className="w-5 h-5" />} {toast.msg}
        </div>
      )}

      {lightboxImg && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setLightboxImg(null)}>
          <img src={lightboxImg} alt="Preview" className="max-w-full max-h-[90vh] object-contain rounded-lg" />
        </div>
      )}
    </div>
  );
}
