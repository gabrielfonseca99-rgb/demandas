import React, { useState, useRef } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Upload, X, Loader2, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';

export const ImageReviewer: React.FC = () => {
  const { isDarkMode, brands } = useApp();
  const [selectedBrand, setSelectedBrand] = useState(brands[0]?.id || '');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Str = event.target?.result as string;
        setImageBase64(base64Str);
        setReport(null);
        setError(null);
        handleAnalyze(base64Str);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async (base64ToAnalyze?: string) => {
    const targetImage = base64ToAnalyze || imageBase64;
    if (!targetImage) return;
    
    setIsAnalyzing(true);
    setReport(null);
    setError(null);

    const brand = brands.find(b => b.id === selectedBrand);

    try {
      const response = await fetch('/api/review-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: targetImage,
          brandRules: brand ? {
            name: brand.name,
            primaryColor: brand.primaryColor,
            secondaryColor: brand.secondaryColor,
            fontFamily: brand.fontFamily,
            voiceGuidelines: brand.voiceGuidelines,
            checklist: brand.checklist
          } : {}
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to analyze image');
      
      setReport(data.report);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className={`p-6 max-w-4xl mx-auto h-full overflow-y-auto ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-indigo-500/10 rounded-xl">
          <Sparkles className="w-5 h-5 text-indigo-500" />
        </div>
        <h2 className="text-2xl font-bold font-['Archivo']">Revisor de Imagem (IA)</h2>
      </div>
      
      <div className={`p-6 rounded-2xl border shadow-sm ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'}`}>
        <p className={`text-sm mb-6 ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
          Selecione a marca para aplicar as diretrizes de compliance visual. A IA analisará a imagem com base nas regras (cores, logo, visual) definidas nas Diretrizes da Marca e apontará o que estiver fora do padrão.
        </p>

        <div className="mb-6">
           <label className={`block text-xs font-bold mb-2 uppercase tracking-wide ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>1. Selecione a Marca</label>
           <select 
             value={selectedBrand}
             onChange={e => setSelectedBrand(e.target.value)}
             className={`w-full p-3 rounded-xl border appearance-none text-sm font-semibold outline-none transition-all ${
               isDarkMode 
                 ? 'bg-zinc-950 border-zinc-700 text-zinc-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
                 : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:bg-white'
             }`}
           >
             {brands.map(b => (
               <option key={b.id} value={b.id}>{b.name}</option>
             ))}
           </select>
        </div>

        <div className="mb-6">
           <label className={`block text-xs font-bold mb-2 uppercase tracking-wide ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>2. Upload da Imagem</label>
           
           <input 
             type="file" 
             accept="image/*"
             className="hidden" 
             ref={fileInputRef} 
             onChange={handleImageUpload} 
           />

           {!imageBase64 ? (
             <div 
               onClick={() => fileInputRef.current?.click()}
               className={`w-full p-12 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition ${
                 isDarkMode ? 'border-zinc-700 hover:border-indigo-500 bg-zinc-950 hover:bg-indigo-950/20' : 'border-slate-300 hover:border-indigo-500 bg-slate-50 hover:bg-slate-100'
               }`}
             >
               <Upload className={`w-8 h-8 mb-3 ${isDarkMode ? 'text-zinc-600' : 'text-slate-400'}`} />
               <p className={`text-sm font-medium ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>Clique para enviar uma imagem</p>
               <p className={`text-xs mt-1 ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>PNG, JPG, WEBP</p>
             </div>
           ) : (
             <div className="relative w-full rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950/50 flex justify-center items-center p-4">
               <button 
                 onClick={() => { setImageBase64(null); setReport(null); setError(null); }}
                 className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition z-10"
               >
                 <X className="w-4 h-4" />
               </button>
               <img src={imageBase64} alt="Preview" className="max-h-[400px] object-contain rounded-lg shadow-sm" />
             </div>
           )}
        </div>

        <div className="flex justify-end border-t pt-6 border-zinc-200 dark:border-zinc-800">
           <button 
             onClick={() => handleAnalyze()}
             disabled={!imageBase64 || isAnalyzing}
             className={`flex items-center gap-2 px-6 py-2.5 font-bold rounded-xl transition shadow-sm ${
               !imageBase64 || isAnalyzing 
                 ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed dark:bg-zinc-800 dark:text-zinc-500' 
                 : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20'
             }`}
           >
             {isAnalyzing ? (
               <>
                 <Loader2 className="w-4 h-4 animate-spin" />
                 Analisando...
               </>
             ) : (
               <>
                 <Sparkles className="w-4 h-4" />
                 Iniciar Análise
               </>
             )}
           </button>
        </div>
      </div>

      {/* Results Section */}
      {error && (
        <div className="mt-8 p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl flex gap-3 text-red-600 dark:text-red-400">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {report && (
        <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h3 className="text-lg font-bold mb-4 font-['Archivo'] flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-indigo-500" />
            Relatório de Compliance
          </h3>
          <div className={`p-6 rounded-2xl border shadow-sm ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-300' : 'bg-white border-slate-200 text-slate-700'}`}>
            <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap leading-relaxed">
              {report}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
