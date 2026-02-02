
import React, { useState, useEffect, useMemo } from 'react';
import { RestaurantData, MenuItem, Language, MenuCategory } from './types';
import { INITIAL_DATA, TRANSLATIONS } from './constants';

const STORAGE_KEY = "gourmet_menu_data_v10";
const PASSWORD_KEY = "gourmet_admin_password_v10";
const RECOVERY_KEY = "gourmet_recovery_word_v10";
const DEFAULT_PASS = "669933";
const DEFAULT_RECOVERY = "gourmet";

// --- Sub-components ---

const PriceInput: React.FC<{
  value: number;
  onChange: (val: number) => void;
}> = ({ value, onChange }) => {
  const [displayValue, setDisplayValue] = useState(value === 0 ? "" : value.toString().replace('.', ','));

  useEffect(() => {
    const normalized = value === 0 ? "" : value.toString().replace('.', ',');
    if (parseFloat(displayValue.replace(',', '.')) !== value) {
      setDisplayValue(normalized);
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    if (val === "" || /^\d*[.,]?\d*$/.test(val)) {
      setDisplayValue(val);
      const numeric = parseFloat(val.replace(',', '.'));
      if (!isNaN(numeric)) {
        onChange(numeric);
      } else if (val === "") {
        onChange(0);
      }
    }
  };

  return (
    <input 
      type="text"
      inputMode="decimal"
      className="w-full bg-transparent outline-none font-black text-amber-900 text-lg border-b border-gray-200 focus:border-amber-500 transition-colors py-2" 
      value={displayValue}
      placeholder="0,00 €"
      onChange={handleChange}
    />
  );
};

const MenuItemCard: React.FC<{ 
  item: MenuItem, 
  t: any, 
  lang: Language,
  quantity: number,
  onUpdateQty: (delta: number) => void
}> = ({ item, t, lang, quantity, onUpdateQty }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const displayName = item.name[lang];
  const displayDesc = item.description[lang];
  const isLongDescription = displayDesc.length > 60;

  return (
    <div 
      className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 flex flex-col sm:flex-row w-full group cursor-pointer"
      onClick={() => isLongDescription && setIsExpanded(!isExpanded)}
    >
      <div className="relative w-full sm:w-48 md:w-64 h-56 sm:h-auto shrink-0 overflow-hidden">
        <img 
          src={item.image} 
          alt={displayName} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
        />
        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-4 py-2 rounded-2xl text-amber-950 font-black shadow-lg text-sm">
          {item.price.toFixed(2).replace('.', ',')} €
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between min-w-0">
        <div>
          <div className="flex justify-between items-start mb-2 gap-4">
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 font-serif leading-tight">
              {displayName}
            </h3>
          </div>
          <div className="relative">
            <p className={`text-gray-500 text-sm md:text-base leading-relaxed italic mb-4 ${!isExpanded && isLongDescription ? 'line-clamp-2' : ''}`}>
              {displayDesc}
            </p>
            {isLongDescription && (
              <button 
                className="text-amber-800 text-[10px] font-black uppercase tracking-widest mb-4 hover:underline focus:outline-none"
                onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
              >
                {isExpanded ? 'Ver menos' : 'Leer más'}
              </button>
            )}
          </div>
        </div>
        
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
          <div className="flex items-center bg-gray-50 rounded-2xl p-1 shadow-inner w-full sm:w-48 justify-between">
            <button 
              onClick={(e) => { e.stopPropagation(); onUpdateQty(-1); }}
              className="w-14 h-14 flex items-center justify-center text-amber-900 hover:bg-white active:bg-white rounded-xl transition-all disabled:opacity-20 touch-manipulation"
              disabled={quantity === 0}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
            </button>
            <span className="text-lg font-black text-amber-950 px-4">{quantity}</span>
            <button 
              onClick={(e) => { e.stopPropagation(); onUpdateQty(1); }}
              className="w-14 h-14 flex items-center justify-center bg-amber-950 text-white rounded-xl transition-all hover:bg-black active:bg-black shadow-md touch-manipulation"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminPanel: React.FC<{
  data: RestaurantData,
  adminPassword: string,
  recoveryWord: string,
  onUpdate: (data: RestaurantData) => void,
  onPasswordChange: (newPass: string) => void,
  onRecoveryWordChange: (newWord: string) => void,
  onResetToGlobal: () => void,
  onClose: () => void,
  t: any,
  lang: Language
}> = ({ data, adminPassword, recoveryWord, onUpdate, onPasswordChange, onRecoveryWordChange, onResetToGlobal, onClose, t, lang }) => {
  const [localData, setLocalData] = useState<RestaurantData>(JSON.parse(JSON.stringify(data)));
  const [activeTab, setActiveTab] = useState<'general' | 'hero' | 'menu' | 'socials' | 'sync'>('general');
  const [isLocked, setIsLocked] = useState(true);
  const [passwordInput, setPasswordInput] = useState("");
  const [copySuccess, setCopySuccess] = useState(false);
  
  const [isRecoveryFlow, setIsRecoveryFlow] = useState(false);
  const [recoveryInput, setRecoveryInput] = useState("");
  const [revealedPass, setRevealedPass] = useState<string | null>(null);

  const [isChangingPass, setIsChangingPass] = useState(false);
  const [passForm, setPassForm] = useState({ old: "", new: "", confirm: "" });
  const [passError, setPassError] = useState("");
  const [passSuccess, setPassSuccess] = useState(false);

  const [localRecoveryWord, setLocalRecoveryWord] = useState(recoveryWord);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === adminPassword) setIsLocked(false);
    else { setPasswordInput(""); alert("Código incorrecto"); }
  };

  const handleRecoverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (recoveryInput.toLowerCase() === recoveryWord.toLowerCase()) {
      setRevealedPass(adminPassword);
    } else {
      setRecoveryInput("");
      alert("Palabra de recuperación incorrecta.");
    }
  };

  const handleFileUpload = (callback: (base64: string) => void) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => callback(reader.result as string);
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleAddCategory = () => {
    setLocalData({ 
      ...localData, 
      categories: [...localData.categories, {
        id: Math.random().toString(36).substr(2, 9),
        title: { es: "Nueva Categoría" },
        items: []
      }]
    });
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPassError("");
    if (passForm.old !== adminPassword) {
      setPassError("Contraseña actual incorrecta");
      return;
    }
    if (passForm.new.length < 4) {
      setPassError("La nueva contraseña es demasiado corta");
      return;
    }
    if (passForm.new !== passForm.confirm) {
      setPassError("Las contraseñas no coinciden");
      return;
    }
    onPasswordChange(passForm.new);
    setPassSuccess(true);
    setTimeout(() => {
      setIsChangingPass(false);
      setPassSuccess(false);
      setPassForm({ old: "", new: "", confirm: "" });
    }, 2000);
  };

  const handleCopySyncData = () => {
    const dataStr = JSON.stringify(localData, null, 2);
    const message = `Please update the INITIAL_DATA in constants.tsx with the following configuration to make it global for all users:\n\n${dataStr}`;
    navigator.clipboard.writeText(message).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    });
  };

  const handleSave = () => { 
    onUpdate(localData); 
    onRecoveryWordChange(localRecoveryWord);
    onClose(); 
  };

  if (isLocked) {
    return (
      <div className="fixed inset-0 bg-black/95 backdrop-blur-3xl z-[60] flex items-center justify-center p-4">
        {!isRecoveryFlow ? (
          <form onSubmit={handleUnlock} className="bg-white p-10 rounded-[3rem] shadow-2xl w-full max-w-sm text-center">
            <h2 className="text-2xl font-black text-gray-900 mb-6 font-serif">Administración</h2>
            <input type="password" autoFocus value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} placeholder="PIN" className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-6 py-4 text-center text-4xl tracking-widest outline-none mb-8" />
            <button type="submit" className="w-full bg-amber-950 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest shadow-lg">Entrar</button>
            <div className="flex flex-col gap-4 mt-8">
              <button type="button" onClick={() => setIsRecoveryFlow(true)} className="text-amber-800 text-[10px] font-black uppercase tracking-widest hover:underline">¿Olvidaste tu contraseña?</button>
              <button type="button" onClick={onClose} className="text-gray-400 text-[10px] font-black uppercase tracking-widest hover:underline">Cancelar</button>
            </div>
          </form>
        ) : (
          <div className="bg-white p-10 rounded-[3rem] shadow-2xl w-full max-w-sm text-center animate-in zoom-in-95">
            <h2 className="text-xl font-black text-gray-900 mb-2 font-serif">Recuperar Acceso</h2>
            {!revealedPass ? (
              <form onSubmit={handleRecoverySubmit}>
                <p className="text-xs text-gray-400 mb-6 italic">Ingresa tu palabra secreta:</p>
                <input type="text" autoFocus value={recoveryInput} onChange={(e) => setRecoveryInput(e.target.value)} placeholder="..." className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-6 py-4 text-center outline-none mb-8 font-bold text-xl" />
                <button type="submit" className="w-full bg-amber-600 text-white py-4 rounded-2xl font-black uppercase text-xs shadow-lg">Verificar</button>
              </form>
            ) : (
              <div className="space-y-6 py-4">
                <p className="text-xs text-gray-400">Tu contraseña es:</p>
                <p className="text-4xl font-black text-amber-950 tracking-widest font-serif">{revealedPass}</p>
                <button onClick={() => { setIsRecoveryFlow(false); setRevealedPass(null); setRecoveryInput(""); }} className="w-full bg-amber-950 text-white py-4 rounded-2xl font-black uppercase text-xs">Regresar</button>
              </div>
            )}
            {!revealedPass && (
              <button type="button" onClick={() => setIsRecoveryFlow(false)} className="mt-8 text-gray-400 text-[10px] font-black uppercase tracking-widest hover:underline">Atrás</button>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-2 sm:p-4 overflow-hidden">
      <div className="bg-[#fcfbf9] rounded-[3rem] w-full max-w-6xl h-[94vh] shadow-2xl flex flex-col overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-white shrink-0">
          <h2 className="text-2xl font-black text-amber-950 font-serif">Ajustes del Menú</h2>
          <button onClick={onClose} className="p-4 bg-gray-50 rounded-full hover:bg-gray-100 active:scale-90 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex bg-gray-50/50 px-6 border-b border-gray-100 overflow-x-auto no-scrollbar shrink-0">
          {(['general', 'hero', 'menu', 'socials', 'sync'] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-6 text-[11px] font-black uppercase tracking-widest relative whitespace-nowrap active:bg-white/50 transition-colors ${activeTab === tab ? 'text-amber-900' : 'text-gray-400'}`}>
              {t[tab === 'general' ? 'general' : tab === 'hero' ? 'banner' : tab === 'menu' ? 'menu_editor' : tab === 'socials' ? 'socials' : 'sync']}
              {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-amber-900 rounded-t-full"></div>}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-12 no-scrollbar">
          {activeTab === 'general' && (
            <div className="grid gap-10 max-w-3xl animate-in fade-in duration-300">
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Nombre Restaurante</label>
                <input type="text" value={localData.name[lang] || ''} onChange={(e) => setLocalData({ ...localData, name: { ...localData.name, [lang]: e.target.value } })} className="w-full bg-white border border-gray-100 rounded-2xl px-6 py-5 focus:border-amber-500 outline-none text-xl font-serif font-bold shadow-sm" />
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Frase del Header</label>
                <input type="text" value={localData.tagline?.[lang] || ''} onChange={(e) => setLocalData({ ...localData, tagline: { ...localData.tagline, [lang]: e.target.value } })} className="w-full bg-white border border-gray-100 rounded-2xl px-6 py-5 focus:border-amber-500 outline-none text-base font-bold shadow-sm" placeholder="Ej: Gourmet Experience" />
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Dirección</label>
                <input type="text" value={localData.address[lang] || ''} onChange={(e) => setLocalData({ ...localData, address: { ...localData.address, [lang]: e.target.value } })} className="w-full bg-white border border-gray-100 rounded-2xl px-6 py-5 outline-none font-medium shadow-sm" />
              </div>

              {/* Security Settings */}
              <div className="pt-8 border-t border-gray-100 mt-4 space-y-8">
                <div className="space-y-4">
                  <h4 className="text-xs font-black text-amber-950 uppercase tracking-[0.2em]">Configuración de Seguridad</h4>
                  <div className="bg-amber-50/20 border border-amber-100 rounded-[2rem] p-8 space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-amber-900 uppercase ml-1">Palabra de recuperación</label>
                      <input 
                        type="text" 
                        value={localRecoveryWord} 
                        onChange={(e) => setLocalRecoveryWord(e.target.value)} 
                        className="w-full bg-white border border-amber-200 rounded-2xl px-6 py-4 outline-none text-base font-bold text-amber-950 focus:border-amber-500" 
                        placeholder="..."
                      />
                      <p className="text-[10px] text-gray-400 italic px-2">Escribe una palabra secreta para recuperar el PIN en caso de olvido.</p>
                    </div>
                  </div>
                </div>

                {!isChangingPass ? (
                  <button 
                    onClick={() => setIsChangingPass(true)}
                    className="flex items-center gap-4 px-8 py-5 bg-white border border-gray-100 text-gray-600 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-sm active:bg-gray-50 active:scale-95 transition-all"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>
                    Cambiar PIN de Acceso
                  </button>
                ) : (
                  <form onSubmit={handleUpdatePassword} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 space-y-6 shadow-xl animate-in slide-in-from-top-4">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-sm font-black uppercase text-amber-950 tracking-widest">Nuevo PIN</h4>
                      <button type="button" onClick={() => setIsChangingPass(false)} className="text-xs text-gray-300 hover:text-red-500 uppercase font-black py-2 px-4">Cerrar</button>
                    </div>
                    
                    <div className="grid grid-cols-1 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1">PIN Actual</label>
                        <input type="password" required value={passForm.old} onChange={e => setPassForm({...passForm, old: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-lg outline-none" />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Nuevo PIN</label>
                          <input type="password" required value={passForm.new} onChange={e => setPassForm({...passForm, new: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-lg outline-none" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Confirmar</label>
                          <input type="password" required value={passForm.confirm} onChange={e => setPassForm({...passForm, confirm: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-lg outline-none" />
                        </div>
                      </div>
                    </div>

                    {passError && <p className="text-xs text-red-500 font-black uppercase text-center mt-2">{passError}</p>}
                    {passSuccess && <p className="text-xs text-green-600 font-black uppercase text-center mt-2">¡PIN actualizado!</p>}

                    {!passSuccess && (
                      <button type="submit" className="w-full bg-amber-950 text-white py-5 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg active:scale-95 transition-transform mt-4">Actualizar PIN</button>
                    )}
                  </form>
                )}
              </div>
            </div>
          )}

          {activeTab === 'hero' && (
            <div className="grid gap-10 max-w-4xl animate-in fade-in duration-300">
              <div className="flex flex-col md:flex-row gap-10">
                <div className="md:w-1/2 space-y-6">
                   <div className="aspect-video rounded-[2.5rem] overflow-hidden border-4 border-white shadow-xl bg-gray-50">
                    <img src={localData.hero.image} className="w-full h-full object-cover" />
                  </div>
                  <button onClick={() => handleFileUpload((b) => setLocalData({ ...localData, hero: { ...localData.hero, image: b } }))} className="w-full bg-white border border-amber-100 text-amber-900 py-5 rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-md active:scale-95 transition-transform">Subir Nueva Foto Banner</button>
                </div>
                <div className="md:w-1/2 space-y-6">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Título Banner</label>
                    <input type="text" value={localData.hero.title[lang] || ''} onChange={(e) => setLocalData({ ...localData, hero: { ...localData.hero, title: { ...localData.hero.title, [lang]: e.target.value } } })} className="w-full bg-white border border-gray-100 rounded-2xl px-6 py-5 outline-none font-serif font-bold text-lg shadow-sm" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Etiqueta (Bebidas, Ofertas...)</label>
                    <input type="text" value={localData.hero.badge[lang] || ''} onChange={(e) => setLocalData({ ...localData, hero: { ...localData.hero, badge: { ...localData.hero.badge, [lang]: e.target.value } } })} className="w-full bg-white border border-gray-100 rounded-2xl px-6 py-5 outline-none font-black text-sm uppercase shadow-sm" />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Subtítulo Descriptivo</label>
                <textarea value={localData.hero.subtitle[lang] || ''} onChange={(e) => setLocalData({ ...localData, hero: { ...localData.hero, subtitle: { ...localData.hero.subtitle, [lang]: e.target.value } } })} className="w-full bg-white border border-gray-100 rounded-2xl px-6 py-5 outline-none h-32 resize-none italic leading-relaxed shadow-sm" />
              </div>
            </div>
          )}

          {activeTab === 'sync' && (
            <div className="max-w-2xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="bg-amber-950 text-white p-8 rounded-[2.5rem] shadow-xl space-y-6">
                <h3 className="text-xl font-serif font-bold">{t.sync_title}</h3>
                <p className="text-sm opacity-80 leading-relaxed">{t.sync_desc}</p>
                <div className="space-y-4">
                  <div className="flex items-start gap-4 bg-white/10 p-4 rounded-2xl">
                    <div className="w-8 h-8 rounded-full bg-amber-500 text-black flex items-center justify-center shrink-0 font-black">1</div>
                    <p className="text-xs">{t.sync_step1}</p>
                  </div>
                  <div className="flex items-start gap-4 bg-white/10 p-4 rounded-2xl">
                    <div className="w-8 h-8 rounded-full bg-amber-500 text-black flex items-center justify-center shrink-0 font-black">2</div>
                    <p className="text-xs">{t.sync_step2}</p>
                  </div>
                  <div className="flex items-start gap-4 bg-white/10 p-4 rounded-2xl">
                    <div className="w-8 h-8 rounded-full bg-amber-500 text-black flex items-center justify-center shrink-0 font-black">3</div>
                    <p className="text-xs">{t.sync_step3}</p>
                  </div>
                </div>
                
                <button 
                  onClick={handleCopySyncData}
                  className={`w-full py-6 rounded-[1.5rem] font-black uppercase text-xs tracking-widest transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-3 ${copySuccess ? 'bg-green-500' : 'bg-white text-amber-950'}`}
                >
                  {copySuccess ? t.sync_copied : t.sync_copy}
                </button>

                <div className="pt-6 border-t border-white/10">
                  <p className="text-[10px] uppercase tracking-widest opacity-40 mb-4">{t.sync_emergency}</p>
                  <button 
                    onClick={() => {
                      if(confirm(t.sync_confirm)) {
                        onResetToGlobal();
                        onClose();
                      }
                    }}
                    className="w-full py-4 rounded-xl border border-white/20 text-white/60 hover:text-white hover:border-white transition-colors font-black text-[10px] uppercase tracking-widest"
                  >
                    {t.sync_reset}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'menu' && (
            <div className="space-y-12 animate-in fade-in duration-300">
              <button 
                onClick={handleAddCategory} 
                className="w-full border-2 border-dashed border-amber-200 text-amber-900 py-10 rounded-[3rem] font-black uppercase text-xs hover:bg-amber-50/50 active:scale-[0.98] transition-all bg-white shadow-sm"
              >
                + Crear Nueva Sección de Menú
              </button>
              
              {localData.categories.map((cat, catIdx) => (
                <div key={cat.id} className="bg-white rounded-[3.5rem] p-8 sm:p-12 border border-gray-100 shadow-sm space-y-10">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-8 gap-8">
                    <input 
                      className="text-3xl font-black font-serif text-amber-950 bg-transparent outline-none flex-1 w-full" 
                      value={cat.title[lang] || ''} 
                      onChange={(e) => {
                        const upd = [...localData.categories];
                        upd[catIdx].title[lang] = e.target.value;
                        setLocalData({ ...localData, categories: upd });
                      }} 
                      placeholder="Título Sección..." 
                    />
                    <button 
                      onClick={() => {
                        const upd = [...localData.categories];
                        upd[catIdx].items.push({ 
                          id: Math.random().toString(), 
                          name: { es: "Nuevo Plato" }, 
                          description: { es: "Escribe aquí la descripción..." }, 
                          price: 0, 
                          image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop" 
                        });
                        setLocalData({ ...localData, categories: upd });
                      }} 
                      className="bg-amber-950 text-white px-10 py-5 rounded-[1.5rem] text-[11px] font-black uppercase shadow-xl active:scale-95 transition-transform w-full sm:w-auto"
                    >
                      Añadir Plato
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-8">
                    {cat.items.map((item, itemIdx) => (
                      <div key={item.id} className="p-8 bg-gray-50/50 rounded-[2.5rem] border border-gray-100 flex flex-col sm:flex-row gap-8 shadow-sm">
                        <div className="flex flex-col gap-4 shrink-0">
                          <div className="w-32 h-32 rounded-3xl overflow-hidden shadow-xl border-4 border-white">
                            <img src={item.image} className="w-full h-full object-cover" />
                          </div>
                          <button 
                            onClick={() => handleFileUpload((b) => {
                              const upd = [...localData.categories];
                              upd[catIdx].items[itemIdx].image = b;
                              setLocalData({ ...localData, categories: upd });
                            })}
                            className="bg-white border border-gray-100 text-[10px] py-3 px-4 rounded-xl font-black uppercase tracking-tight shadow-sm active:bg-gray-50 active:scale-90 transition-all text-amber-900"
                          >
                            Cambiar Foto
                          </button>
                        </div>
                        <div className="flex-1 space-y-6">
                           <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                             <div className="space-y-1">
                               <label className="text-[10px] font-black text-gray-300 uppercase ml-1">Nombre Plato</label>
                               <input className="w-full text-xl font-black bg-transparent border-b border-gray-200 outline-none pb-2 font-serif focus:border-amber-500 transition-colors" value={item.name[lang] || ''} onChange={(e) => {
                                 const upd = [...localData.categories];
                                 upd[catIdx].items[itemIdx].name[lang] = e.target.value;
                                 setLocalData({ ...localData, categories: upd });
                               }} />
                             </div>
                             <div className="space-y-1">
                               <label className="text-[10px] font-black text-gray-300 uppercase ml-1">Precio (€)</label>
                               <PriceInput 
                                 value={item.price} 
                                 onChange={(newPrice) => {
                                   const upd = [...localData.categories];
                                   upd[catIdx].items[itemIdx].price = newPrice;
                                   setLocalData({ ...localData, categories: upd });
                                 }} 
                               />
                             </div>
                           </div>
                           <div className="space-y-1">
                             <label className="text-[10px] font-black text-gray-300 uppercase ml-1">Descripción Gourmet</label>
                             <textarea className="w-full text-sm p-5 rounded-[1.5rem] bg-white border border-gray-100 h-24 resize-none outline-none italic shadow-inner focus:border-amber-500 transition-colors" value={item.description[lang] || ''} onChange={(e) => {
                                const upd = [...localData.categories];
                                upd[catIdx].items[itemIdx].description[lang] = e.target.value;
                                setLocalData({ ...localData, categories: upd });
                             }} />
                           </div>
                           <button 
                            onClick={() => {
                              const upd = [...localData.categories];
                              upd[catIdx].items.splice(itemIdx, 1);
                              setLocalData({ ...localData, categories: upd });
                            }} 
                            className="text-[10px] text-red-400 font-black uppercase self-end px-6 py-2 hover:bg-red-50 rounded-xl transition-colors active:scale-90"
                          >
                            Eliminar Plato
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'socials' && (
            <div className="grid gap-10 max-w-2xl animate-in fade-in duration-300">
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                 {['instagram', 'facebook', 'delivery', 'googleMaps'].map((socialKey) => (
                   <div className="space-y-3" key={socialKey}>
                    <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">{socialKey}</label>
                    <input 
                      type="text" 
                      value={(localData.socials as any)[socialKey] || ''} 
                      onChange={(e) => setLocalData({ ...localData, socials: { ...localData.socials, [socialKey]: e.target.value } })} 
                      className="w-full bg-white border border-gray-100 rounded-[1.5rem] px-6 py-5 outline-none font-bold text-sm shadow-sm focus:border-amber-500" 
                      placeholder="https://..."
                    />
                  </div>
                 ))}
               </div>
            </div>
          )}
        </div>

        <div className="p-8 border-t border-gray-100 bg-white flex gap-6 shrink-0">
          <button onClick={onClose} className="flex-1 bg-gray-50 text-gray-400 py-6 rounded-[1.5rem] font-black uppercase text-[11px] active:bg-gray-100 transition-all">Cancelar</button>
          <button onClick={handleSave} className="flex-[2] bg-amber-950 text-white py-6 rounded-[1.5rem] font-black uppercase text-[11px] shadow-2xl active:scale-95 transition-transform">Guardar Місцево</button>
        </div>
      </div>
    </div>
  );
};

const CartModal: React.FC<{
  isOpen: boolean,
  onClose: () => void,
  cart: Record<string, number>,
  menuData: RestaurantData,
  lang: Language,
  t: any,
  onUpdateQty: (id: string, delta: number) => void
}> = ({ isOpen, onClose, cart, menuData, lang, t, onUpdateQty }) => {
  if (!isOpen) return null;

  const cartItems = useMemo(() => {
    const items: { item: MenuItem, qty: number }[] = [];
    menuData.categories.forEach(cat => {
      cat.items.forEach(item => {
        if (cart[item.id] > 0) {
          items.push({ item, qty: cart[item.id] });
        }
      });
    });
    return items;
  }, [cart, menuData]);

  const total = cartItems.reduce((acc, { item, qty }) => acc + item.price * qty, 0);

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-2xl z-[100] flex items-center justify-end">
      <div className="bg-[#fcfbf9] w-full max-w-md h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-500 border-l border-white/10">
        <div className="p-10 border-b border-gray-100 flex justify-between items-center bg-white">
          <h2 className="text-3xl font-black text-amber-950 font-serif">Tu Pedido</h2>
          <button onClick={onClose} className="p-4 bg-gray-50 rounded-full hover:bg-gray-100 active:scale-90 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-30">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
              <p className="font-serif italic text-2xl">Bolsa vacía</p>
            </div>
          ) : (
            cartItems.map(({ item, qty }) => (
              <div key={item.id} className="flex gap-6 items-center animate-in fade-in slide-in-from-right-4">
                <img src={item.image} className="w-24 h-24 rounded-3xl object-cover shadow-lg border-2 border-white" />
                <div className="flex-1">
                  <h4 className="font-bold text-amber-950 font-serif text-lg leading-tight mb-1">{item.name[lang]}</h4>
                  <p className="text-base font-black text-amber-900/60">{(item.price * qty).toFixed(2).replace('.', ',')} €</p>
                </div>
                <div className="flex items-center gap-3 bg-white rounded-2xl p-1 shadow-sm border border-gray-50">
                  <button onClick={() => onUpdateQty(item.id, -1)} className="w-12 h-12 flex items-center justify-center text-amber-900 active:bg-gray-50 rounded-xl transition-colors font-bold text-xl">-</button>
                  <span className="text-base font-black text-amber-950 min-w-[1.5rem] text-center">{qty}</span>
                  <button onClick={() => onUpdateQty(item.id, 1)} className="w-12 h-12 flex items-center justify-center bg-amber-950 text-white rounded-xl active:scale-90 transition-transform font-bold text-xl">+</button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-10 bg-white border-t border-gray-100 space-y-8 shrink-0">
          <div className="flex justify-between items-end">
            <span className="text-[11px] font-black text-gray-300 uppercase tracking-[0.4em]">Total General</span>
            <span className="text-5xl font-black text-amber-950 font-serif">{total.toFixed(2).replace('.', ',')} €</span>
          </div>
          <button 
            disabled={cartItems.length === 0} 
            className="w-full bg-amber-950 text-white py-6 rounded-[2rem] font-black uppercase text-xs tracking-widest hover:bg-black active:scale-[0.98] transition-all shadow-2xl disabled:opacity-20"
          >
            Confirmar Selección
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---

const App: React.FC = () => {
  const [menuData, setMenuData] = useState<RestaurantData>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });
  
  const [adminPassword, setAdminPassword] = useState<string>(() => {
    const saved = localStorage.getItem(PASSWORD_KEY);
    return saved || DEFAULT_PASS;
  });

  const [recoveryWord, setRecoveryWord] = useState<string>(() => {
    const saved = localStorage.getItem(RECOVERY_KEY);
    return saved || DEFAULT_RECOVERY;
  });

  const [cart, setCart] = useState<Record<string, number>>({});
  const [activeCategoryId, setActiveCategoryId] = useState<string>(menuData.categories[0]?.id || "");
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const currentLang: Language = 'es';
  const t = TRANSLATIONS[currentLang];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(menuData));
    localStorage.setItem(PASSWORD_KEY, adminPassword);
    localStorage.setItem(RECOVERY_KEY, recoveryWord);
  }, [menuData, adminPassword, recoveryWord]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const updateCartQty = (id: string, delta: number) => {
    setCart(prev => ({ ...prev, [id]: Math.max(0, (prev[id] || 0) + delta) }));
  };

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  const activeCategory = menuData.categories.find(c => c.id === activeCategoryId) || menuData.categories[0];

  const handleResetToGlobal = () => {
    setMenuData(INITIAL_DATA);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fcfbf9] text-gray-900 selection:bg-amber-100 selection:text-amber-900 antialiased pb-20">
      <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-700 px-6 ${isScrolled ? 'bg-white/90 backdrop-blur-2xl shadow-md py-4' : 'bg-transparent py-12'}`}>
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex flex-col cursor-pointer active:scale-95 transition-transform" onClick={() => window.scrollTo({top:0, behavior:'smooth'})}>
            <h1 className="text-3xl md:text-5xl font-black tracking-tighter text-amber-950 font-serif leading-none">
              {menuData.name[currentLang]}
            </h1>
            <div className="flex items-center gap-2 mt-3">
              <div className="h-[2px] w-8 bg-amber-600"></div>
              <span className="text-[11px] uppercase tracking-[0.5em] text-amber-800 font-black opacity-70">
                {menuData.tagline?.[currentLang] || "Gourmet Experience"}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsAdminOpen(true)} 
              className="w-16 h-16 bg-white shadow-xl rounded-[1.5rem] border border-gray-100 text-amber-950 flex items-center justify-center active:scale-90 transition-all hover:border-amber-200"
              aria-label="Admin"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 sm:px-6 pt-36 pb-40">
        <div className="relative h-[55vh] md:h-[70vh] rounded-[4rem] overflow-hidden mb-16 shadow-2xl border-[10px] sm:border-[20px] border-white ring-1 ring-gray-100/50">
          <img src={menuData.hero.image} className="w-full h-full object-cover" alt="Banner" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-10 md:p-24">
             <div className="max-w-4xl animate-in fade-in slide-in-from-bottom-12 duration-1000">
              {menuData.hero.badge[currentLang] && (
                <span className="bg-amber-500 text-black px-6 py-2.5 rounded-2xl text-[12px] font-black uppercase tracking-[0.4em] mb-8 inline-block shadow-2xl">
                  {menuData.hero.badge[currentLang]}
                </span>
              )}
              <h2 className="text-6xl md:text-9xl font-black text-white mb-8 font-serif leading-[0.8] tracking-tight">
                {menuData.hero.title[currentLang]}
              </h2>
              <p className="text-gray-200 text-lg md:text-3xl font-medium leading-relaxed max-w-3xl opacity-90 italic">
                {menuData.hero.subtitle[currentLang]}
              </p>
            </div>
          </div>
        </div>

        <div className="flex overflow-x-auto pb-8 gap-6 no-scrollbar sticky top-[88px] md:top-[112px] z-30 py-8 -mx-6 px-8 bg-[#fcfbf9]/80 backdrop-blur-2xl">
          {menuData.categories.map((category) => (
            <button 
              key={category.id} 
              onClick={() => setActiveCategoryId(category.id)} 
              className={`px-14 py-6 rounded-[2rem] text-[13px] font-black transition-all duration-500 border whitespace-nowrap shadow-sm active:scale-95 ${
                activeCategoryId === category.id 
                ? 'bg-amber-950 text-white border-amber-950 shadow-2xl scale-105' 
                : 'bg-white text-amber-950 border-gray-100 hover:border-amber-200'
              }`}
            >
              {category.title[currentLang]}
            </button>
          ))}
        </div>

        {activeCategory ? (
          <section className="mt-12">
            <div className="flex justify-between items-end mb-16 pb-8 border-b border-amber-950/10">
              <div className="space-y-3">
                <h2 className="text-5xl md:text-7xl font-black text-amber-950 font-serif tracking-tight">
                  {activeCategory.title[currentLang]}
                </h2>
                <p className="text-amber-800/40 text-[11px] uppercase tracking-[0.6em] font-black">Excelencia Culinaria</p>
              </div>
              <div className="text-right flex flex-col items-end">
                <span className="text-5xl font-serif text-amber-900 font-black">{activeCategory.items.length}</span>
                <p className="text-[11px] text-gray-300 uppercase font-black tracking-widest">Platos</p>
              </div>
            </div>
            
            <div className="flex flex-col gap-10 md:gap-14">
              {activeCategory.items.map((item) => (
                <MenuItemCard 
                  key={item.id} 
                  item={item} 
                  t={t} 
                  lang={currentLang}
                  quantity={cart[item.id] || 0}
                  onUpdateQty={(delta) => updateCartQty(item.id, delta)}
                />
              ))}
            </div>
          </section>
        ) : (
          <div className="text-center py-60 bg-white/40 rounded-[4rem] border-2 border-dashed border-gray-100 flex flex-col items-center justify-center space-y-6">
            <p className="text-gray-300 font-serif italic text-4xl">Sección vacía</p>
          </div>
        )}
      </main>

      {cartCount > 0 && (
        <button 
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-12 right-6 sm:right-12 z-[45] bg-amber-950 text-white px-10 py-6 rounded-[2.5rem] shadow-2xl flex items-center gap-6 hover:bg-black active:scale-[0.98] transition-all group animate-in slide-in-from-bottom-16"
        >
          <div className="relative">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
            <span className="absolute -top-4 -right-4 bg-amber-500 text-black text-[12px] font-black w-8 h-8 rounded-full flex items-center justify-center border-2 border-amber-950 animate-pulse">{cartCount}</span>
          </div>
          <span className="text-sm font-black uppercase tracking-widest">Ver Pedido</span>
        </button>
      )}

      <footer className="bg-white pt-32 pb-20 border-t border-gray-100">
        <div className="container mx-auto px-10 text-center md:text-left">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-24">
             <div className="space-y-8">
               <h3 className="text-4xl font-black text-amber-950 font-serif">{menuData.name[currentLang]}</h3>
               <p className="text-gray-400 text-lg font-medium max-w-sm mx-auto md:mx-0 leading-relaxed italic opacity-80">{menuData.address[currentLang]}</p>
             </div>
             <div className="flex flex-col items-center gap-6">
                <span className="text-[12px] font-black text-gray-300 uppercase tracking-[0.6em]">Reservas & Contacto</span>
                <a href={`tel:${menuData.phone}`} className="text-amber-900 font-black text-4xl font-serif hover:scale-105 transition-transform active:scale-95">{menuData.phone}</a>
             </div>
             <div className="flex justify-center md:justify-end gap-6">
               {menuData.socials.instagram && (
                 <a href={menuData.socials.instagram} target="_blank" rel="noopener noreferrer" className="w-16 h-16 rounded-[1.5rem] bg-gray-50 flex items-center justify-center text-amber-950 hover:bg-amber-950 hover:text-white transition-all shadow-sm active:scale-90">
                   <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                 </a>
               )}
               {menuData.socials.facebook && (
                 <a href={menuData.socials.facebook} target="_blank" rel="noopener noreferrer" className="w-16 h-16 rounded-[1.5rem] bg-gray-50 flex items-center justify-center text-amber-950 hover:bg-amber-950 hover:text-white transition-all shadow-sm active:scale-90">
                   <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
                 </a>
               )}
               {menuData.socials.delivery && (
                 <a href={menuData.socials.delivery} target="_blank" rel="noopener noreferrer" className="w-16 h-16 rounded-[1.5rem] bg-gray-50 flex items-center justify-center text-amber-950 hover:bg-amber-950 hover:text-white transition-all shadow-sm active:scale-90">
                   <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
                 </a>
               )}
               {menuData.socials.googleMaps && (
                 <a href={menuData.socials.googleMaps} target="_blank" rel="noopener noreferrer" className="w-16 h-16 rounded-[1.5rem] bg-gray-50 flex items-center justify-center text-amber-950 hover:bg-amber-950 hover:text-white transition-all shadow-sm active:scale-90">
                   <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                 </a>
               )}
             </div>
           </div>
           <div className="mt-28 pt-12 border-t border-gray-50 text-center text-[12px] text-gray-300 font-black uppercase tracking-[0.7em]">
             &copy; {new Date().getFullYear()} {menuData.name[currentLang]}.
           </div>
        </div>
      </footer>

      {isAdminOpen && (
        <AdminPanel 
          data={menuData} 
          adminPassword={adminPassword}
          recoveryWord={recoveryWord}
          onUpdate={setMenuData} 
          onPasswordChange={setAdminPassword}
          onRecoveryWordChange={setRecoveryWord}
          onResetToGlobal={handleResetToGlobal}
          onClose={() => setIsAdminOpen(false)} 
          t={t} 
          lang={currentLang} 
        />
      )}
      <CartModal 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        cart={cart} 
        menuData={menuData} 
        lang={currentLang} 
        t={t} 
        onUpdateQty={updateCartQty} 
      />
    </div>
  );
};

export default App;
