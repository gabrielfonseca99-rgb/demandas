import React, { useState, useCallback } from 'react';
import {
  Palette, Type, MessageSquare, CheckCircle2, AlertTriangle, Info,
  Plus, Trash2, ChevronDown, ChevronRight, Edit3, Save, X,
  Shield, Hash, Sparkles, Image as ImageIcon
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { Brand, BrandColorToken, ReviewIssue } from '../../types';
import { generateId } from '../../utils/helpers';

// ==========================================
// COLOR TOKEN EDITOR
// ==========================================
const ColorTokenEditor: React.FC<{
  tokens: BrandColorToken[];
  onChange: (tokens: BrandColorToken[]) => void;
  isDarkMode: boolean;
  isAdmin: boolean;
}> = ({ tokens, onChange, isDarkMode, isAdmin }) => {
  const addToken = () => onChange([...tokens, { name: 'Nova Cor', hex: '#888888', usage: 'Descrição do uso' }]);
  const removeToken = (i: number) => onChange(tokens.filter((_, idx) => idx !== i));
  const updateToken = (i: number, field: keyof BrandColorToken, val: string) => {
    const next = [...tokens];
    next[i] = { ...next[i], [field]: val };
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
          <Palette className="w-3 h-3 inline mr-1" />Paleta de Cores ({tokens.length})
        </span>
        {isAdmin && (
          <button onClick={addToken} className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
            <Plus className="w-3 h-3" /> Adicionar
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {tokens.map((token, i) => (
          <div key={i} className={`rounded-xl p-3 border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700' : 'bg-slate-50 border-slate-200'}`}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg border shadow-sm shrink-0" style={{ backgroundColor: token.hex, borderColor: isDarkMode ? '#3f3f46' : '#e2e8f0' }} />
              {isAdmin ? (
                <input
                  value={token.hex}
                  onChange={e => updateToken(i, 'hex', e.target.value)}
                  className={`text-xs font-mono w-20 px-1.5 py-0.5 rounded ${isDarkMode ? 'bg-zinc-700 text-zinc-200' : 'bg-white text-slate-700 border border-slate-200'}`}
                />
              ) : (
                <span className={`text-xs font-mono ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>{token.hex}</span>
              )}
              {isAdmin && (
                <button onClick={() => removeToken(i)} className="text-red-400 hover:text-red-300 ml-auto"><Trash2 className="w-3 h-3" /></button>
              )}
            </div>
            {isAdmin ? (
              <>
                <input value={token.name} onChange={e => updateToken(i, 'name', e.target.value)}
                  className={`text-[10px] font-bold w-full mb-1 px-1 py-0.5 rounded ${isDarkMode ? 'bg-zinc-700 text-zinc-200' : 'bg-white text-slate-700 border border-slate-200'}`} />
                <input value={token.usage} onChange={e => updateToken(i, 'usage', e.target.value)}
                  className={`text-[10px] w-full px-1 py-0.5 rounded ${isDarkMode ? 'bg-zinc-700 text-zinc-400' : 'bg-white text-slate-500 border border-slate-200'}`} />
              </>
            ) : (
              <>
                <p className={`text-[10px] font-bold ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>{token.name}</p>
                <p className={`text-[10px] ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>{token.usage}</p>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// ==========================================
// BRAND DETAIL PANEL
// ==========================================
const BrandDetailPanel: React.FC<{ brand: Brand }> = ({ brand }) => {
  const { handleSaveBrandGuideline, isDarkMode, currentUser, cards, canAccessBrand } = useApp();
  const isAdmin = currentUser.role.toLowerCase() === 'admin';
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    colors: true, typography: true, voice: true, checklist: true
  });
  const [editingField, setEditingField] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState('');

  const toggle = (s: string) => setExpandedSections(prev => ({ ...prev, [s]: !prev[s] }));

  const save = useCallback((field: string, value: any) => {
    handleSaveBrandGuideline(brand.id, { [field]: value } as Partial<Brand>);
    setEditingField(null);
  }, [brand.id, handleSaveBrandGuideline]);

  const startEdit = (field: string, val: string) => { setEditingField(field); setTempValue(val); };

  const SectionHeader: React.FC<{ id: string; icon: React.ReactNode; title: string }> = ({ id, icon, title }) => (
    <button onClick={() => toggle(id)} className={`flex items-center gap-2 w-full text-left py-2 ${isDarkMode ? 'text-zinc-300 hover:text-zinc-100' : 'text-slate-700 hover:text-slate-900'}`}>
      {expandedSections[id] ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
      {icon}
      <span className="text-xs font-bold uppercase tracking-wider">{title}</span>
    </button>
  );

  const sevIcon = (s: string) => s === 'erro' ? <AlertTriangle className="w-3 h-3 text-red-400" /> : s === 'aviso' ? <Info className="w-3 h-3 text-amber-400" /> : <Info className="w-3 h-3 text-blue-400" />;
  const sevColor = (s: string) => s === 'erro' ? 'border-red-500/30 bg-red-500/5' : s === 'aviso' ? 'border-amber-500/30 bg-amber-500/5' : 'border-blue-500/30 bg-blue-500/5';

  // Add state for new checklist item
  const [newChecklistRule, setNewChecklistRule] = useState('');
  const [newChecklistCategory, setNewChecklistCategory] = useState<'texto' | 'visual' | 'tom' | 'logo' | 'layout'>('texto');

  const addChecklistItem = () => {
    if (!newChecklistRule.trim()) return;
    const newItem = {
      id: generateId('chk'),
      rule: newChecklistRule,
      category: newChecklistCategory,
      severity: 'aviso' as const,
      enabled: true
    };
    save('checklist', [...(brand.checklist || []), newItem]);
    setNewChecklistRule('');
  };

  return (
    <div className="space-y-4">
      {/* Logos */}
      <div>
        <SectionHeader id="logos" icon={<ImageIcon className="w-3.5 h-3.5" />} title="Gestão de Logos" />
        {expandedSections.logos && (
          <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700' : 'bg-slate-50 border-slate-200'}`}>
             <p className={`text-xs mb-3 font-medium ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Faça o upload de até 4 variações da logomarca (fundo claro/escuro, horizontal/vertical).</p>
             
             <div className="flex gap-2 mb-4">
               <input
                 type="file"
                 accept="image/*"
                 multiple
                 className="hidden"
                 id={`logo-upload-${brand.id}`}
                 onChange={(e) => {
                   const files = Array.from(e.target.files || []).slice(0, 4);
                   
                   Promise.all(files.map(file => {
                     return new Promise<string>((resolve) => {
                       const reader = new FileReader();
                       reader.onloadend = () => resolve(reader.result as string);
                       reader.readAsDataURL(file);
                     });
                   })).then(base64Images => {
                     save('logos', base64Images);
                   });
                 }}
               />
               <label
                 htmlFor={`logo-upload-${brand.id}`}
                 className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-500 transition cursor-pointer flex items-center gap-2"
               >
                 <ImageIcon className="w-3.5 h-3.5" /> Fazer Upload de Logos
               </label>
             </div>

             {(brand.logos && brand.logos.length > 0) && (
               <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                 {brand.logos.map((logo, idx) => (
                   <div key={idx} className={`p-2 rounded-lg border flex flex-col items-center justify-center relative group min-h-[100px] ${isDarkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'}`}>
                     <img src={logo} alt={`Logo ${idx+1}`} className="max-h-16 max-w-full object-contain" />
                     <button
                       onClick={() => {
                         const newLogos = brand.logos!.filter((_, i) => i !== idx);
                         save('logos', newLogos);
                       }}
                       className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                     >
                       <X className="w-3 h-3" />
                     </button>
                   </div>
                 ))}
               </div>
             )}
          </div>
        )}
      </div>

      {/* Colors */}
      <div>
        <SectionHeader id="colors" icon={<Palette className="w-3.5 h-3.5" />} title="Paleta de Cores" />
        {expandedSections.colors && (
          <ColorTokenEditor
            tokens={brand.colorTokens || []}
            onChange={tokens => save('colorTokens', tokens)}
            isDarkMode={isDarkMode}
            isAdmin={isAdmin}
          />
        )}
      </div>

      {/* Typography */}
      <div>
        <SectionHeader id="typography" icon={<Type className="w-3.5 h-3.5" />} title="Tipografia" />
        {expandedSections.typography && (
          <div className="space-y-4 pt-2">
            {[
              { id: 'fontFamilyTitle', label: 'Fonte do Título', val: brand.fontFamilyTitle || brand.fontFamily },
              { id: 'fontFamilySubtitle', label: 'Fonte do Subtítulo', val: brand.fontFamilySubtitle || brand.fontFamily },
              { id: 'fontFamilyCta', label: 'Fonte do CTA', val: brand.fontFamilyCta || brand.fontFamily }
            ].map(type => (
              <div key={type.id} className={`p-4 rounded-xl border ${isDarkMode ? 'bg-zinc-800/20 border-zinc-700/50' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[10.5px] font-bold uppercase tracking-wider ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>{type.label}</span>
                </div>
                <div className="flex gap-2">
                  <select 
                    value={type.val}
                    onChange={e => save(type.id, e.target.value)}
                    className={`flex-1 text-sm rounded-xl py-2.5 px-3 border appearance-none outline-none focus:ring-2 focus:ring-indigo-500/50 ${isDarkMode ? 'bg-[#151822] text-zinc-200 border-zinc-700' : 'bg-white text-slate-800 border-slate-300'}`}
                    style={{ fontFamily: type.val }}
                  >
                    {['Archivo', 'Montserrat', 'Anton', 'Bebas Neue', 'Inter', 'Poppins', 'Roboto'].map(font => (
                      <option key={font} value={font} style={{ fontFamily: font }}>{font}</option>
                    ))}
                  </select>
                </div>
                <div className="mt-4 p-4 rounded-lg bg-black/5 dark:bg-white/5 flex items-center justify-center">
                    <p style={{ fontFamily: type.val }} className="text-lg">Exemplo de {type.label.toLowerCase()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Voice & Tone */}
      <div>
        <SectionHeader id="voice" icon={<MessageSquare className="w-3.5 h-3.5" />} title="Voz e Tom" />
        {expandedSections.voice && (
          <div className="space-y-3">
            {/* Main guidelines */}
            <div className={`p-3 rounded-lg border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-center justify-between mb-1">
                <span className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>Diretrizes Gerais</span>
                {isAdmin && editingField !== 'voiceGuidelines' && (
                  <button onClick={() => startEdit('voiceGuidelines', brand.voiceGuidelines)} className="text-[10px] text-indigo-400 hover:text-indigo-300">
                    <Edit3 className="w-3 h-3" />
                  </button>
                )}
              </div>
              {editingField === 'voiceGuidelines' ? (
                <div className="flex gap-2">
                  <textarea value={tempValue} onChange={e => setTempValue(e.target.value)} rows={3}
                    className={`flex-1 text-xs rounded-lg p-2 ${isDarkMode ? 'bg-zinc-700 text-zinc-200 border-zinc-600' : 'bg-white text-slate-700 border-slate-200'} border`} />
                  <div className="flex flex-col gap-1">
                    <button onClick={() => save('voiceGuidelines', tempValue)} className="p-1 text-green-400 hover:text-green-300"><Save className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setEditingField(null)} className="p-1 text-red-400 hover:text-red-300"><X className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ) : (
                <blockquote className={`text-xs italic border-l-2 pl-3 ${isDarkMode ? 'text-zinc-400 border-zinc-700' : 'text-slate-500 border-slate-300'}`}>
                  "{brand.voiceGuidelines}"
                </blockquote>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Compliance Checklist */}
      <div>
        <SectionHeader id="checklist" icon={<CheckCircle2 className="w-3.5 h-3.5" />} title="Checklist de Conformidade" />
        {expandedSections.checklist && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              {(brand.checklist || []).map((item) => (
                <div key={item.id} className={`flex items-center gap-2.5 p-2.5 rounded-lg border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700' : 'bg-slate-50 border-slate-200'}`}>
                  {isAdmin ? (
                    <input type="checkbox" checked={item.enabled} onChange={() => {
                      const updated = (brand.checklist || []).map(c => c.id === item.id ? { ...c, enabled: !c.enabled } : c);
                      save('checklist', updated);
                    }} className="rounded" />
                  ) : (
                    <div className={`w-4 h-4 rounded flex items-center justify-center ${item.enabled ? 'bg-green-500/20 text-green-400' : 'bg-zinc-700'}`}>
                      {item.enabled && <CheckCircle2 className="w-3 h-3" />}
                    </div>
                  )}
                  {sevIcon(item.severity)}
                  <span className={`text-xs flex-1 ${item.enabled ? (isDarkMode ? 'text-zinc-300' : 'text-slate-700') : (isDarkMode ? 'text-zinc-600 line-through' : 'text-slate-400 line-through')}`}>
                    {item.rule}
                  </span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-mono uppercase ${
                    item.category === 'texto' ? 'bg-blue-500/10 text-blue-400' :
                    item.category === 'visual' ? 'bg-purple-500/10 text-purple-400' :
                    item.category === 'tom' ? 'bg-amber-500/10 text-amber-400' :
                    item.category === 'logo' ? 'bg-emerald-500/10 text-emerald-400' :
                    'bg-pink-500/10 text-pink-400'
                  }`}>{item.category}</span>
                </div>
              ))}
            </div>

            {/* Add new rule form */}
            {isAdmin && (
              <div className={`flex flex-col gap-2 p-3 rounded-lg border ${isDarkMode ? 'bg-zinc-800/30 border-zinc-700' : 'bg-slate-50 border-slate-200'}`}>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>Adicionar Nova Regra</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newChecklistRule}
                    onChange={(e) => setNewChecklistRule(e.target.value)}
                    placeholder="Ex: Não usar linguagem informal"
                    className={`flex-1 text-xs rounded-lg p-2 ${isDarkMode ? 'bg-zinc-700 text-zinc-200 border-zinc-600' : 'bg-white text-slate-700 border-slate-200'} border`}
                  />
                  <select
                    value={newChecklistCategory}
                    onChange={(e) => setNewChecklistCategory(e.target.value as any)}
                    className={`text-xs rounded-lg p-2 outline-none border focus:border-indigo-500 ${
                      isDarkMode ? 'bg-zinc-700 border-zinc-600 text-zinc-200' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <option value="texto">Texto</option>
                    <option value="visual">Visual</option>
                    <option value="tom">Tom</option>
                    <option value="logo">Logo</option>
                    <option value="layout">Cores/Layout</option>
                  </select>
                  <button
                    onClick={addChecklistItem}
                    className="px-3 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-500 transition disabled:opacity-50"
                    disabled={!newChecklistRule.trim()}
                  >
                    Adicionar
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ==========================================
// MAIN BRAND MANAGER
// ==========================================
export const BrandManager: React.FC = () => {
  const { brands, isDarkMode, canAccessBrand } = useApp();
  const [selectedBrandId, setSelectedBrandId] = useState<string>(brands[0]?.id || '');

  const accessibleBrands = brands.filter(b => canAccessBrand(b.id));
  const selectedBrand = brands.find(b => b.id === selectedBrandId);

  return (
    <div className="flex gap-6 h-full min-h-[600px]">
      {/* Brand List */}
      <div className={`w-64 shrink-0 rounded-xl border overflow-y-auto ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
        <div className={`p-4 border-b ${isDarkMode ? 'border-zinc-800' : 'border-slate-200'}`}>
          <h2 className={`text-sm font-bold ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>Marcas</h2>
          <p className={`text-[10px] mt-0.5 ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>{accessibleBrands.length} marcas gerenciadas</p>
        </div>
        <div className="p-2 space-y-1">
          {accessibleBrands.map(brand => (
            <button
              key={brand.id}
              onClick={() => setSelectedBrandId(brand.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition ${
                selectedBrandId === brand.id
                  ? 'bg-indigo-600 text-white shadow-md'
                  : isDarkMode ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-[10px] font-bold shrink-0" style={{ backgroundColor: brand.primaryColor }}>
                {brand.id.substring(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">{brand.name}</p>
                <p className={`text-[10px] truncate ${selectedBrandId === brand.id ? 'text-indigo-200' : isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>{brand.tagline}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Detail Panel */}
      <div className="flex-1 overflow-y-auto pr-1">
        {selectedBrand ? (
          <BrandDetailPanel brand={selectedBrand} />
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className={`text-sm ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>Selecione uma marca</p>
          </div>
        )}
      </div>
    </div>
  );
};
