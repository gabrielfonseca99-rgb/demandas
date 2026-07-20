import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Download, Plus, AlignLeft, AlignCenter, AlignRight, Upload, X, Briefcase, Palette, Type, Image as ImageIcon, Settings, LayoutTemplate, RefreshCw } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { generateId } from '../../utils/helpers';
import { ImageSelectorModal } from '../ImageSelectorModal';
import { RichTextEditor } from '../RichTextEditor';
import * as htmlToImage from 'html-to-image';

const formatHtmlForInline = (html: string) => {
  if (!html) return '';
  return html
    .replace(/<p[^>]*>/g, '')
    .replace(/<\/p>/g, '<br/>')
    .replace(/<div[^>]*>/g, '')
    .replace(/<\/div>/g, '<br/>')
    .replace(/(<br\/>)+$/g, '');
};

const BRAND_INITIALS: Record<string, string> = {
  gcr: 'GG',
  copicont: 'GC',
  tavares: 'TS',
  lcr: 'LCR',
  lopes: 'LM',
};

const STYLE_OPTIONS = [
  { id: 'text-bg-color', label: 'Texto + Cor' },
  { id: 'bg-image', label: 'Imagem Fundo' },
] as const;

const TEXTURE_OPTIONS = [
  { id: 'noise', label: 'Noise' },
  { id: 'lines', label: 'Linhas' },
  { id: 'dots', label: 'Pontilhismo' },
  { id: 'gradient', label: 'Degradê' },
  { id: 'glass', label: 'Glass' },
  { id: 'grayscale', label: 'P&B' },
  { id: 'sepia', label: 'Sepia' },
] as const;

const hexToRgba = (hex: string, opacity: number): string => {
  if (!hex) return 'transparent';
  if (!/^#([0-9A-F]{3}){1,2}$/i.test(hex)) return hex;
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  } else if (hex.length === 7) {
    r = parseInt(hex.slice(1, 3), 16);
    g = parseInt(hex.slice(3, 5), 16);
    b = parseInt(hex.slice(5, 7), 16);
  }
  return `rgba(${r}, ${g}, ${b}, ${opacity / 100})`;
};

const ColorPickerUI = ({ label, color, opacity, onChangeColor, onChangeOpacity, brandColors, isDarkMode, className }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
        document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className={className || "mb-4"}>
      <label className={`block ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'} text-[10px] font-bold uppercase tracking-widest mb-1.5`}>{label}</label>
      <div className="relative" ref={pickerRef}>
        <div className={`flex items-center rounded-lg border ${isDarkMode ? 'bg-[#1e1e24] border-zinc-800' : 'bg-white border-slate-200'} h-9 w-full`}>
          <button 
            type="button"
            className="flex-1 flex items-center justify-center gap-2 px-2 h-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors rounded-l-lg overflow-hidden"
            onClick={() => setIsOpen(!isOpen)}
          >
            <div className="w-5 h-5 shrink-0 rounded border border-black/10 flex items-center justify-center overflow-hidden bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMklEQVQ4T2P8////fwY8gHGgMv4/5cEyZkYGNMCobDQGjBowaHnwP3E5/p/24DIdyhgAFoQqxYx41+YAAAAASUVORK5CYII=')]" >
               <div className="w-full h-full" style={{ backgroundColor: color || 'transparent' }}></div>
            </div>
          </button>
          
          <div className={`w-px h-5 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-200'}`}></div>
          
          <div className="flex items-center px-2 h-full gap-1 w-16 shrink-0">
            <input 
              type="number" 
              value={opacity} 
              onChange={(e) => onChangeOpacity(Math.max(0, Math.min(100, Number(e.target.value))))}
              className={`w-full text-xs bg-transparent border-none p-0 focus:ring-0 text-right ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'} font-medium outline-none`}
            />
            <span className={`text-xs ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'} font-medium`}>%</span>
          </div>
        </div>

        {isOpen && (
          <div className={`absolute top-full left-0 mt-2 p-3 rounded-xl border shadow-xl z-50 w-full max-w-[260px] ${isDarkMode ? 'bg-[#151822] border-zinc-800' : 'bg-white border-slate-200'}`}>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => { onChangeColor(''); setIsOpen(false); }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border-2 transition ${!color ? 'border-indigo-500 text-indigo-500 bg-indigo-500/10' : isDarkMode ? 'border-zinc-700 text-zinc-400' : 'border-slate-300'} hover:border-indigo-400`}
              >Nenhum</button>
              {brandColors.map((c: string) => (
                <button
                  key={c}
                  onClick={() => { onChangeColor(c); setIsOpen(false); }}
                  className={`w-8 h-8 rounded-full border-2 transition ${color === c ? 'border-indigo-500 scale-110 shadow-md' : isDarkMode ? 'border-zinc-700' : 'border-slate-300'} hover:scale-110`}
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const ReelsGenerator: React.FC = () => {
  const { brands, generatorBrandId, setGeneratorBrandId, setCards, globalImages, setGlobalImages, isDarkMode } = useApp();
  const previewRef = useRef<HTMLDivElement>(null);

  const [activeMenu, setActiveMenu] = useState<'brands' | 'templates' | 'style' | 'text' | 'images'>('brands');

  const [storyStyle, setStoryStyle] = useState('text-bg-color');
  const [storyTitle, setStoryTitle] = useState('Seu texto aqui');
  const [storySubtitle, setStorySubtitle] = useState('');
  const [ctaText, setCtaText] = useState('');
  
  const [storyTitleSize, setStoryTitleSize] = useState(24);
  const [subtitleSize, setSubtitleSize] = useState(14);
  const [ctaSize, setCtaSize] = useState(12);
  const [storyTitleColor, setStoryTitleColor] = useState('#FFFFFF');
  const [storyTitleOpacity, setStoryTitleOpacity] = useState(100);
  const [titleBgColor, setTitleBgColor] = useState('');
  const [titleBgOpacity, setTitleBgOpacity] = useState(100);
  const [globalBgColor, setGlobalBgColor] = useState('');
  const [globalBgOpacity, setGlobalBgOpacity] = useState(100);
  const [subtitleColor, setSubtitleColor] = useState('#FFFFFF');
  const [subtitleOpacity, setSubtitleOpacity] = useState(100);
  const [subtitleBgColor, setSubtitleBgColor] = useState('');
  const [subtitleBgOpacity, setSubtitleBgOpacity] = useState(100);
  const [ctaColor, setCtaColor] = useState('#FFFFFF');
  const [ctaOpacity, setCtaOpacity] = useState(100);
  const [ctaBgColor, setCtaBgColor] = useState('');
  const [ctaBgOpacity, setCtaBgOpacity] = useState(100);
  const [enableTextShadow, setEnableTextShadow] = useState(true);
  
  const [storyTextures, setStoryTextures] = useState<Record<string, number>>({});
  
  const [textVerticalPosition, setTextVerticalPosition] = useState(50);
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('center');
  
  const [uploadedBgImage, setUploadedBgImage] = useState<string | null>(null);
  
  const [overlayImage, setOverlayImage] = useState<string | null>(null);
  const [overlayImagePosition, setOverlayImagePosition] = useState(50);
  const [overlayImageX, setOverlayImageX] = useState(50);
  const [overlayImageScale, setOverlayImageScale] = useState(100);
  
  const [ctaPosition, setCtaPosition] = useState(85);
  
  const [gradientType, setGradientType] = useState('bottom');
  const [gradientColor, setGradientColor] = useState('#000000');
  const [gradientPosition, setGradientPosition] = useState(50);
  
  const [isBgSelectorOpen, setIsBgSelectorOpen] = useState(false);
  const [isOverlaySelectorOpen, setIsOverlaySelectorOpen] = useState(false);
  
  const [selectedLogoIndex, setSelectedLogoIndex] = useState<number | null>(null);
  const [logoPosition, setLogoPosition] = useState<'top' | 'bottom'>('top');

  const selectedBrand = brands.find(b => b.id === generatorBrandId) || brands[0];

  const brandColorsForSelection = [
    selectedBrand.primaryColor,
    selectedBrand.secondaryColor,
    selectedBrand.backgroundColor,
    selectedBrand.textColor,
    '#ffffff',
    '#000000',
    ...(selectedBrand.colorTokens?.map(ct => ct.hex) || [])
  ].filter((v, i, a) => a.indexOf(v) === i && !!v);

  // Theme helpers
  const labelCls = `block ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'} text-[10.5px] font-bold uppercase tracking-widest`;
  const inputCls = `w-full px-3 py-2.5 ${isDarkMode ? 'bg-zinc-800/50 border-zinc-800 text-zinc-100 placeholder-zinc-600' : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400'} border rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all outline-none`;
  const inactiveBtnCls = isDarkMode ? 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 border-zinc-800' : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border-slate-200';

  const getBackgroundStyle = (): React.CSSProperties => {
    switch (storyStyle) {
      case 'brand-colors':
        return { background: `linear-gradient(135deg, ${selectedBrand.primaryColor}, ${selectedBrand.secondaryColor})` };
      case 'minimalist':
        return { background: '#f8f9fa', color: '#111' };
      case 'bg-image':
        return { background: `linear-gradient(180deg, ${selectedBrand.primaryColor}99, ${selectedBrand.backgroundColor})` };
      case 'text-bg-color':
      default:
        return { background: globalBgColor ? hexToRgba(globalBgColor, globalBgOpacity) : selectedBrand.backgroundColor };
    }
  };

  const resetStory = () => {
    if (!window.confirm('Tem certeza que deseja começar do zero e apagar o template atual?')) return;
    setStoryStyle('solid');
    setStoryTitle('');
    setStorySubtitle('');
    setCtaText('');
    setStoryTitleColor('#FFFFFF');
    setStoryTitleOpacity(100);
    setTitleBgColor('');
    setTitleBgOpacity(100);
    setGlobalBgColor('');
    setGlobalBgOpacity(100);
    setSubtitleColor('#FFFFFF');
    setSubtitleOpacity(100);
    setSubtitleBgColor('');
    setSubtitleBgOpacity(100);
    setCtaColor('#FFFFFF');
    setCtaOpacity(100);
    setCtaBgColor('');
    setCtaBgOpacity(100);
    setEnableTextShadow(true);
    setStoryTextures({});
    setTextVerticalPosition(50);
    setTextAlign('center');
    setUploadedBgImage(null);
    setOverlayImage(null);
    setOverlayImagePosition(50);
    setOverlayImageX(50);
    setOverlayImageScale(100);
    setCtaPosition(85);
    setGradientType('bottom');
    setGradientColor('#000000');
    setGradientPosition(50);
    setSelectedLogoIndex(null);
    setLogoPosition('top');
  };

  const handleDownload = async () => {
    if (!previewRef.current) return;
    try {
      const dataUrl = await htmlToImage.toPng(previewRef.current, {
        quality: 1,
        pixelRatio: 2,
        skipFonts: true,
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `story-${generatorBrandId}-${Date.now()}.png`;
      a.click();
    } catch (err) {
      console.error('Failed to generate image', err);
      alert('Erro ao gerar a imagem. Verifique se as imagens anexadas permitem download.');
    }
  };

  const applyTemplate = (templateId: string) => {
    const brandFirstName = selectedBrand.name.split(' ')[0];
    
    // Custom Lopes Templates
    if (templateId.startsWith('lopes-t')) {
      setStoryStyle(templateId);
      setTextAlign('center');
      if (templateId === 'lopes-t1') {
        setStoryTitle('O maior erro&lt;br&gt;ao investir&lt;br&gt;no exterior:');
        setStoryTitleColor('#FFFFFF');
        setGlobalBgColor('#EA0B3F');
        setStoryTitleSize(32);
      } else if (templateId === 'lopes-t3') {
        setStoryTitle('Seu patrimônio&lt;br&gt;ainda depende de&lt;br&gt;um único país?');
        setStoryTitleColor('#EA0B3F');
        setGlobalBgColor('#FFFFFF');
        setStoryTitleSize(32);
      } else if (templateId === 'lopes-t4') {
        setStoryTitle('Seu patrimônio&lt;br&gt;ainda depende de&lt;br&gt;um único país?');
        setStoryTitleColor('#FFFFFF');
        setGlobalBgColor('#EA0B3F');
        setStoryTitleSize(32);
      } else if (templateId === 'lopes-t5') {
        setStoryTitle('Por que investidores&lt;br&gt;brasileiros estão&lt;br&gt;de olho na Itália?');
        setStoryTitleColor('#FFFFFF');
        setGlobalBgColor('#EA0B3F');
        setStoryTitleSize(32);
      } else if (templateId === 'lopes-t6') {
        setStoryTitle('O futuro do seu&lt;br&gt;patrimônio &lt;span style="color:#EA0B3F"&gt;não&lt;/span&gt;&lt;br&gt;&lt;span style="color:#EA0B3F"&gt;tem fronteiras.&lt;/span&gt;');
        setStoryTitleColor('#FFFFFF');
        setGlobalBgColor('');
        setStoryTitleSize(36);
      }
      return;
    }

    if (templateId === 'news') {
      setStoryTitle(`${brandFirstName} News`);
      setStoryTitleColor('#FFFFFF');
      setTitleBgColor('#EF4444'); // Red background
      setStorySubtitle('Confira as novidades dessa semana!');
      setCtaText('Arraste Para Cima');
      setTextAlign('left');
      setTextVerticalPosition(70);
      setGlobalBgColor('#111111');
      setStoryStyle('text-bg-color');
    } else if (templateId === 'promotion') {
      setStoryTitle('SUPER OFERTA\n50% OFF');
      setStoryTitleColor(selectedBrand.textColor || '#FFFFFF');
      setTitleBgColor(selectedBrand.primaryColor || '#4F46E5');
      setStorySubtitle('Só hoje!');
      setCtaText('COMPRE AGORA');
      setTextAlign('center');
      setTextVerticalPosition(50);
      setStoryStyle('brand-colors');
    } else if (templateId === 'quote') {
      setStoryTitle('“A inspiração existe, mas ela precisa te encontrar trabalhando.”');
      setStoryTitleColor(selectedBrand.primaryColor || '#FFFFFF');
      setTitleBgColor('');
      setStorySubtitle('- Pablo Picasso');
      setSubtitleColor('#888888');
      setSubtitleBgColor('');
      setCtaText('');
      setGlobalBgColor('#111111');
      setTextAlign('center');
      setTextVerticalPosition(40);
      setStoryStyle('text-bg-color');
    }
    setActiveMenu('text');
  };

  const menuButtons = [
    { id: 'brands', icon: Briefcase, label: 'Marcas' },
    { id: 'style', icon: Palette, label: 'Estilo do Story' },
    { id: 'text', icon: Type, label: 'Ajuste de Texto' },
    { id: 'images', icon: ImageIcon, label: 'Imagens e Logos' },
    { id: 'templates', icon: LayoutTemplate, label: 'Templates' },
  ] as const;

  return (
    <div className={`flex flex-col md:flex-row h-full min-h-screen ${isDarkMode ? 'bg-[#0f111a]' : 'bg-slate-50'}`}>
      
      {/* 1. Left Sidebar Navigation (Icons) */}
      <div className={`w-20 shrink-0 flex flex-col items-center py-6 border-r ${isDarkMode ? 'bg-[#151822] border-zinc-800/50' : 'bg-white border-slate-200'}`}>
        <div className="flex flex-col gap-4">
          {menuButtons.map((btn) => {
            const Icon = btn.icon;
            const isActive = activeMenu === btn.id;
            return (
              <button
                key={btn.id}
                onClick={() => setActiveMenu(btn.id)}
                title={btn.label}
                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 scale-105'
                    : isDarkMode ? 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <Icon className="w-5 h-5" />
              </button>
            )
          })}
        </div>
      </div>

      {/* 2. Active Menu Control Panel */}
      <div className={`w-80 shrink-0 overflow-y-auto border-r p-6 pb-20 ${isDarkMode ? 'bg-[#151822] border-zinc-800/50' : 'bg-white border-slate-200'}`}>
        
        {/* BRAND MENU */}
        <div className={activeMenu === 'brands' ? 'block space-y-6' : 'hidden'}>
          <h3 className={`text-sm font-bold font-['Archivo'] mb-6 ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>Marcas</h3>
          <div className="space-y-3">
            {brands.map(b => (
              <button
                key={b.id}
                onClick={() => setGeneratorBrandId(b.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                  generatorBrandId === b.id
                    ? `border-indigo-500 bg-indigo-50/10`
                    : inactiveBtnCls
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-sm" style={{ backgroundColor: b.primaryColor }}>
                    {BRAND_INITIALS[b.id] || b.id.toUpperCase().slice(0, 2)}
                  </div>
                  <span className={`text-sm font-semibold ${generatorBrandId === b.id ? (isDarkMode ? 'text-zinc-100' : 'text-slate-900') : (isDarkMode ? 'text-zinc-300' : 'text-slate-600')}`}>
                    {b.name}
                  </span>
                </div>
                {generatorBrandId === b.id && <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />}
              </button>
            ))}
          </div>
        </div>

        {/* TEMPLATES MENU */}
        <div className={activeMenu === 'templates' ? 'block space-y-6' : 'hidden'}>
          <h3 className={`text-sm font-bold font-['Archivo'] mb-6 ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>Templates Prontos</h3>
          
          {generatorBrandId === 'lopes' ? (
            <div className="space-y-4">
              <div className={`p-4 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-800/20' : 'border-slate-200 bg-slate-50'}`}>
                <h4 className={`text-sm font-bold mb-2 ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`}>Caixa Central</h4>
                <button onClick={() => applyTemplate('lopes-t1')} className={`w-full py-2.5 px-4 text-xs font-bold rounded-lg transition-colors border ${isDarkMode ? 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700 hover:text-white' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}`}>
                  Aplicar Layout
                </button>
              </div>
              <div className={`p-4 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-800/20' : 'border-slate-200 bg-slate-50'}`}>
                <h4 className={`text-sm font-bold mb-2 ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`}>Curva Inferior (Branco)</h4>
                <button onClick={() => applyTemplate('lopes-t3')} className={`w-full py-2.5 px-4 text-xs font-bold rounded-lg transition-colors border ${isDarkMode ? 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700 hover:text-white' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}`}>
                  Aplicar Layout
                </button>
              </div>
              <div className={`p-4 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-800/20' : 'border-slate-200 bg-slate-50'}`}>
                <h4 className={`text-sm font-bold mb-2 ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`}>Curva Inferior (Vermelho)</h4>
                <button onClick={() => applyTemplate('lopes-t4')} className={`w-full py-2.5 px-4 text-xs font-bold rounded-lg transition-colors border ${isDarkMode ? 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700 hover:text-white' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}`}>
                  Aplicar Layout
                </button>
              </div>
              <div className={`p-4 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-800/20' : 'border-slate-200 bg-slate-50'}`}>
                <h4 className={`text-sm font-bold mb-2 ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`}>Bloco Inferior (Reto)</h4>
                <button onClick={() => applyTemplate('lopes-t5')} className={`w-full py-2.5 px-4 text-xs font-bold rounded-lg transition-colors border ${isDarkMode ? 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700 hover:text-white' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}`}>
                  Aplicar Layout
                </button>
              </div>
              <div className={`p-4 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-800/20' : 'border-slate-200 bg-slate-50'}`}>
                <h4 className={`text-sm font-bold mb-2 ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`}>Texto Livre com Sombra</h4>
                <button onClick={() => applyTemplate('lopes-t6')} className={`w-full py-2.5 px-4 text-xs font-bold rounded-lg transition-colors border ${isDarkMode ? 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700 hover:text-white' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}`}>
                  Aplicar Layout
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className={`p-4 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-800/20' : 'border-slate-200 bg-slate-50'}`}>
                <h4 className={`text-sm font-bold mb-2 ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`}>Notícias & Atualizações</h4>
                <button
                  onClick={() => applyTemplate('news')}
                  className={`w-full py-2.5 px-4 text-xs font-bold rounded-lg transition-colors border ${isDarkMode ? 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700 hover:text-white hover:border-zinc-500' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}`}
                >
                  Aplicar Template "News"
                </button>
              </div>
  
              <div className={`p-4 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-800/20' : 'border-slate-200 bg-slate-50'}`}>
                <h4 className={`text-sm font-bold mb-2 ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`}>Ofertas & Promoções</h4>
                <button
                  onClick={() => applyTemplate('promotion')}
                  className={`w-full py-2.5 px-4 text-xs font-bold rounded-lg transition-colors border ${isDarkMode ? 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700 hover:text-white hover:border-zinc-500' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}`}
                >
                  Aplicar Template "Oferta"
                </button>
              </div>
  
              <div className={`p-4 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-800/20' : 'border-slate-200 bg-slate-50'}`}>
                <h4 className={`text-sm font-bold mb-2 ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`}>Frase / Citação</h4>
                <button
                  onClick={() => applyTemplate('quote')}
                  className={`w-full py-2.5 px-4 text-xs font-bold rounded-lg transition-colors border ${isDarkMode ? 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700 hover:text-white hover:border-zinc-500' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}`}
                >
                  Aplicar Template "Citação"
                </button>
              </div>
            </div>
          )}
        </div>

        {/* STYLE MENU */}
        <div className={activeMenu === 'style' ? 'block space-y-6' : 'hidden'}>
          <h3 className={`text-sm font-bold font-['Archivo'] mb-6 ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>Estilo do Story</h3>
          
          <div>
            <label className={`${labelCls} mb-3`}>Layout Base</label>
            <div className="grid grid-cols-2 gap-2">
              {STYLE_OPTIONS.map(s => (
                <button
                  key={s.id}
                  onClick={() => setStoryStyle(s.id)}
                  className={`p-3 rounded-xl text-xs font-semibold border transition-all ${
                    storyStyle === s.id ? 'border-indigo-500 bg-indigo-500/10 text-indigo-500' : inactiveBtnCls
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <label className={`${labelCls} mb-3`}>Texturas</label>
            <div className="flex flex-col gap-2">
              {TEXTURE_OPTIONS.map(s => {
                const isActive = s.id in storyTextures;
                const opacity = storyTextures[s.id] ?? 30;

                let bgStyle: React.CSSProperties = {};
                switch(s.id) {
                    case 'noise': bgStyle = { backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")', backgroundSize: 'cover' }; break;
                    case 'lines': bgStyle = { backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(120,120,120,0.3) 10px, rgba(120,120,120,0.3) 12px)' }; break;
                    case 'dots': bgStyle = { backgroundImage: 'radial-gradient(rgba(120,120,120,0.4) 1px, transparent 1px)', backgroundSize: '8px 8px' }; break;
                    case 'gradient': bgStyle = { background: 'linear-gradient(to right, transparent, rgba(120,120,120,0.6))' }; break;
                    case 'glass': bgStyle = { backdropFilter: 'blur(4px)', backgroundColor: 'rgba(255,255,255,0.1)' }; break;
                    case 'grayscale': bgStyle = { backgroundColor: isDarkMode ? '#444' : '#ccc' }; break;
                    case 'sepia': bgStyle = { backgroundColor: '#c5a982' }; break;
                }

                return (
                  <div key={s.id} className={`relative flex flex-col rounded-xl border transition-all overflow-hidden ${isActive ? 'border-indigo-500' : isDarkMode ? 'border-zinc-800' : 'border-slate-200'}`}>
                    <button
                      onClick={() => {
                        if (isActive) {
                          setStoryTextures(prev => {
                            const next = { ...prev };
                            delete next[s.id];
                            return next;
                          });
                        } else {
                          setStoryTextures(prev => ({ ...prev, [s.id]: 30 }));
                        }
                      }}
                      className="relative w-full h-12 flex items-center justify-center pointer-events-auto"
                    >
                      <div className="absolute inset-0 pointer-events-none opacity-40" style={bgStyle} />
                      <span className={`relative z-10 text-[11px] font-bold px-2.5 py-1 rounded-md shadow-sm transition-all ${isActive ? 'bg-indigo-600 text-white' : isDarkMode ? 'bg-zinc-800/90 text-zinc-300' : 'bg-white/90 text-slate-700'}`}>
                        {s.label}
                      </span>
                    </button>
                    {isActive && (
                       <div className={`px-4 pb-4 pt-3 flex flex-col gap-4 relative z-10 ${isDarkMode ? 'bg-zinc-900/50 border-t border-zinc-800' : 'bg-slate-50 border-t border-slate-200'}`}>
                         
                         {s.id === 'gradient' && (
                           <>
                             <div>
                               <div className="flex justify-between items-center mb-1.5">
                                 <label className="text-[10px] font-bold uppercase text-slate-500">Direção</label>
                               </div>
                               <select 
                                 value={gradientType} 
                                 onChange={e => setGradientType(e.target.value)} 
                                 className={`w-full text-xs rounded-lg py-1.5 px-2 border outline-none ${isDarkMode ? 'bg-[#151822] text-zinc-200 border-zinc-700' : 'bg-white text-slate-800 border-slate-300'}`}
                               >
                                 <option value="top">Superior</option>
                                 <option value="bottom">Inferior</option>
                                 <option value="left">Lateral Esquerda</option>
                                 <option value="right">Lateral Direita</option>
                                 <option value="radial">Radial (Centro)</option>
                               </select>
                             </div>
                             
                             <div>
                               <div className="flex justify-between items-center mb-1.5">
                                   <label className="text-[10px] font-bold uppercase text-slate-500">Posição</label>
                                   <span className="text-[10px] font-mono text-slate-500">{gradientPosition}%</span>
                               </div>
                               <input type="range" min={0} max={100} value={gradientPosition} onChange={e => setGradientPosition(Number(e.target.value))} className="w-full accent-indigo-500" />
                             </div>
                             
                             <div className="-mx-1">
                               <ColorPickerUI
                                label="Cor"
                                color={gradientColor}
                                opacity={opacity}
                                onChangeColor={setGradientColor}
                                onChangeOpacity={(op) => setStoryTextures(prev => ({ ...prev, gradient: op }))}
                                brandColors={brandColorsForSelection}
                                isDarkMode={isDarkMode}
                               />
                             </div>
                           </>
                         )}
                         
                         {s.id !== 'gradient' && (
                           <div>
                             <div className="flex justify-between items-center mb-1.5">
                                 <label className="text-[10px] font-bold uppercase text-slate-500">Opacidade (%)</label>
                                 <span className="text-[10px] font-mono text-slate-500">{opacity}%</span>
                             </div>
                             <input type="range" min={1} max={100} value={opacity} onChange={e => setStoryTextures(prev => ({ ...prev, [s.id]: Number(e.target.value) }))} className="w-full accent-indigo-500" />
                           </div>
                         )}
                       </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {(storyStyle === 'text-bg-color' || storyStyle.startsWith('lopes-t')) && (
            <ColorPickerUI
              label="Cor Fundo"
              color={globalBgColor}
              opacity={globalBgOpacity}
              onChangeColor={setGlobalBgColor}
              onChangeOpacity={setGlobalBgOpacity}
              brandColors={brandColorsForSelection}
              isDarkMode={isDarkMode}
            />
          )}
        </div>

        {/* TEXT SETTINGS MENU */}
        <div className={activeMenu === 'text' ? 'block space-y-6' : 'hidden'}>
          <h3 className={`text-sm font-bold font-['Archivo'] mb-6 ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>Ajustes de Texto</h3>

          <div>
             <label className={`${labelCls} mb-3`}>Alinhamento</label>
             <div className="flex gap-2">
               <button onClick={() => setTextAlign('left')} className={`flex-1 flex justify-center py-2.5 rounded-xl border transition ${textAlign === 'left' ? 'border-indigo-500 text-indigo-500 bg-indigo-500/10' : inactiveBtnCls}`}>
                 <AlignLeft className="w-4 h-4" />
               </button>
               <button onClick={() => setTextAlign('center')} className={`flex-1 flex justify-center py-2.5 rounded-xl border transition ${textAlign === 'center' ? 'border-indigo-500 text-indigo-500 bg-indigo-500/10' : inactiveBtnCls}`}>
                 <AlignCenter className="w-4 h-4" />
               </button>
               <button onClick={() => setTextAlign('right')} className={`flex-1 flex justify-center py-2.5 rounded-xl border transition ${textAlign === 'right' ? 'border-indigo-500 text-indigo-500 bg-indigo-500/10' : inactiveBtnCls}`}>
                 <AlignRight className="w-4 h-4" />
               </button>
             </div>
          </div>
          
          <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800/50">
             <div>
               <div className="flex justify-between items-center">
                 <label className={labelCls}>Tamanho do Título</label>
                 <div className="flex items-center gap-1">
                   <input type="number" min="10" max="200" value={storyTitleSize} onChange={e => setStoryTitleSize(Number(e.target.value))} className={`w-16 text-sm text-center rounded-xl p-1.5 border outline-none ${isDarkMode ? 'bg-[#151822] text-zinc-200 border-zinc-700' : 'bg-white text-slate-800 border-slate-300'}`} />
                   <span className={`text-[10px] uppercase font-bold ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>px</span>
                 </div>
               </div>
             </div>
             
             <div>
               <div className="flex justify-between items-center">
                 <label className={labelCls}>Tamanho do Subtítulo</label>
                 <div className="flex items-center gap-1">
                   <input type="number" min="8" max="150" value={subtitleSize} onChange={e => setSubtitleSize(Number(e.target.value))} className={`w-16 text-sm text-center rounded-xl p-1.5 border outline-none ${isDarkMode ? 'bg-[#151822] text-zinc-200 border-zinc-700' : 'bg-white text-slate-800 border-slate-300'}`} />
                   <span className={`text-[10px] uppercase font-bold ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>px</span>
                 </div>
               </div>
             </div>
             
             <div>
               <div className="flex justify-between items-center">
                 <label className={labelCls}>Tamanho do CTA</label>
                 <div className="flex items-center gap-1">
                   <input type="number" min="8" max="100" value={ctaSize} onChange={e => setCtaSize(Number(e.target.value))} className={`w-16 text-sm text-center rounded-xl p-1.5 border outline-none ${isDarkMode ? 'bg-[#151822] text-zinc-200 border-zinc-700' : 'bg-white text-slate-800 border-slate-300'}`} />
                   <span className={`text-[10px] uppercase font-bold ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>px</span>
                 </div>
               </div>
             </div>
          </div>

          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800/50">
             <div className="flex items-center gap-3">
               <input 
                 type="checkbox" 
                 id="enableTextShadow" 
                 checked={enableTextShadow} 
                 onChange={(e) => setEnableTextShadow(e.target.checked)}
                 className="w-4 h-4 text-indigo-600 rounded bg-zinc-800 border-zinc-700"
               />
               <label htmlFor="enableTextShadow" className={`text-xs font-semibold cursor-pointer ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>
                 Sombra no Texto
               </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <ColorPickerUI
              label="Título"
              color={storyTitleColor}
              opacity={storyTitleOpacity}
              onChangeColor={setStoryTitleColor}
              onChangeOpacity={setStoryTitleOpacity}
              brandColors={brandColorsForSelection}
              isDarkMode={isDarkMode}
              className="w-full"
            />
            <ColorPickerUI
              label="Fundo Título"
              color={titleBgColor}
              opacity={titleBgOpacity}
              onChangeColor={setTitleBgColor}
              onChangeOpacity={setTitleBgOpacity}
              brandColors={brandColorsForSelection}
              isDarkMode={isDarkMode}
              className="w-full"
            />
          </div>

          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800/50">
            <div className="grid grid-cols-2 gap-3 mb-4">
              <ColorPickerUI
                label="Subtítulo"
                color={subtitleColor}
                opacity={subtitleOpacity}
                onChangeColor={setSubtitleColor}
                onChangeOpacity={setSubtitleOpacity}
                brandColors={brandColorsForSelection}
                isDarkMode={isDarkMode}
                className="w-full"
              />
              <ColorPickerUI
                label="Fundo Subtítulo"
                color={subtitleBgColor}
                opacity={subtitleBgOpacity}
                onChangeColor={setSubtitleBgColor}
                onChangeOpacity={setSubtitleBgOpacity}
                brandColors={brandColorsForSelection}
                isDarkMode={isDarkMode}
                className="w-full"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800/50">
            <div className="grid grid-cols-2 gap-3 mb-4">
              <ColorPickerUI
                label="CTA"
                color={ctaColor}
                opacity={ctaOpacity}
                onChangeColor={setCtaColor}
                onChangeOpacity={setCtaOpacity}
                brandColors={brandColorsForSelection}
                isDarkMode={isDarkMode}
                className="w-full"
              />
              <ColorPickerUI
                label="Fundo CTA"
                color={ctaBgColor}
                opacity={ctaBgOpacity}
                onChangeColor={setCtaBgColor}
                onChangeOpacity={setCtaBgOpacity}
                brandColors={brandColorsForSelection}
                isDarkMode={isDarkMode}
                className="w-full"
              />
            </div>
          </div>
        </div>

        {/* IMAGES & LOGOS MENU */}
        <div className={activeMenu === 'images' ? 'block space-y-6' : 'hidden'}>
          <h3 className={`text-sm font-bold font-['Archivo'] mb-6 ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>Imagens e Logos</h3>
          
          {/* Logo Selection */}
          {selectedBrand.logos && selectedBrand.logos.length > 0 && (
            <div>
              <label className={`${labelCls} mb-3`}>Logomarca</label>
              <div className="flex gap-2 overflow-x-auto pb-2">
                 <button
                   onClick={() => setSelectedLogoIndex(null)}
                   className={`shrink-0 px-3 py-2 border rounded-xl text-xs font-semibold transition flex items-center justify-center ${selectedLogoIndex === null ? 'border-indigo-500 bg-indigo-500/10 text-indigo-500' : inactiveBtnCls}`}
                 >Sem Logo</button>
                 {selectedBrand.logos.map((logo, idx) => (
                   <button
                     key={idx}
                     onClick={() => setSelectedLogoIndex(idx)}
                     className={`shrink-0 w-16 h-12 border rounded-xl flex items-center justify-center p-1 transition relative ${selectedLogoIndex === idx ? 'border-indigo-500 bg-indigo-500/10' : inactiveBtnCls}`}
                   >
                     <img src={logo} alt={`Logo ${idx}`} className="max-w-full max-h-full object-contain" />
                   </button>
                 ))}
              </div>
              {selectedLogoIndex !== null && (
                 <div className="flex gap-2 mt-3">
                   <button onClick={() => setLogoPosition('top')} className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition ${logoPosition === 'top' ? 'border-indigo-500 bg-indigo-500 text-white' : inactiveBtnCls}`}>Topo</button>
                   <button onClick={() => setLogoPosition('bottom')} className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition ${logoPosition === 'bottom' ? 'border-indigo-500 bg-indigo-500 text-white' : inactiveBtnCls}`}>Rodapé</button>
                 </div>
              )}
            </div>
          )}

          {/* Background Image Upload */}
          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800/50">
             <label className={`${labelCls} mb-3`}>Imagem de Fundo (Background)</label>
             <button
               onClick={() => setIsBgSelectorOpen(true)}
               className={`w-full flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold rounded-xl transition cursor-pointer border-2 border-dashed ${uploadedBgImage ? 'border-indigo-500 text-indigo-500 bg-indigo-500/10' : inactiveBtnCls}`}
             >
               <Upload className="w-4 h-4" /> {uploadedBgImage ? 'Alterar Fundo' : 'Upload Imagem Fundo'}
             </button>
             {uploadedBgImage && (
               <div className="mt-2 text-right">
                 <button onClick={() => setUploadedBgImage(null)} className="text-[10.5px] font-bold text-red-500 hover:text-red-400">REMOVER FUNDO</button>
               </div>
             )}
          </div>

          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800/50">
             <label className={`${labelCls} mb-3`}>Imagem Extra (Overlay / Adesivo)</label>
             <div className="flex gap-2 items-center">
               <button
                 onClick={() => setIsOverlaySelectorOpen(true)}
                 className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl border transition cursor-pointer ${inactiveBtnCls}`}
               >
                 <Plus className="w-4 h-4" /> {overlayImage ? 'Alterar Adesivo' : '+ Adesivo'}
               </button>
               {overlayImage && (
                 <button onClick={() => setOverlayImage(null)} className="p-2.5 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition"><X className="w-4 h-4" /></button>
               )}
             </div>
             {overlayImage && (
               <div className="mt-4">
                 <div className="flex justify-between items-center mb-2">
                     <label className={labelCls}>Tamanho (Adesivo)</label>
                     <span className={`text-[10px] font-mono ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>{overlayImageScale}%</span>
                 </div>
                 <input type="range" min={10} max={300} value={overlayImageScale} onChange={e => setOverlayImageScale(Number(e.target.value))} className="w-full accent-indigo-500" />
               </div>
             )}
          </div>
        </div>

      </div>

      {/* 3. Main Center Area: Text Inputs & Big Preview */}
      <div className="flex-1 overflow-y-auto flex flex-col items-center">
        
        {/* Top bar styling inside center container */}
        <div className="w-full px-8 py-6 border-b border-zinc-200 dark:border-zinc-800/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-indigo-500/10 rounded-xl">
               <Sparkles className="w-5 h-5 text-indigo-500" />
             </div>
             <h2 className={`text-xl font-bold font-['Archivo'] ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>Gerador de Capas</h2>
          </div>
          
          <div className="flex items-center gap-3">
             <button
               onClick={handleDownload}
               className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-indigo-500/30"
             >
               <Download className="w-4 h-4" /> Baixar Capa
             </button>
          </div>
        </div>

        <div className="w-full max-w-[1200px] p-8 flex flex-col xl:flex-row gap-12 justify-center items-start">
          
          {/* Main Controls - Text Input */}
          <div className="flex-1 w-full max-w-lg space-y-6">
            <h3 className={`text-sm font-bold font-['Archivo'] uppercase tracking-widest text-indigo-500`}>Conteúdo</h3>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className={labelCls}>Título da Chamada</label>
              </div>
              <RichTextEditor content={storyTitle} onChange={setStoryTitle} isDarkMode={isDarkMode} minimal />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className={labelCls}>Subtítulo</label>
              </div>
              <RichTextEditor content={storySubtitle} onChange={setStorySubtitle} isDarkMode={isDarkMode} minimal />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className={labelCls}>CTA</label>
              </div>
              <input 
                type="text" 
                value={ctaText} 
                onChange={e => setCtaText(e.target.value)} 
                placeholder="Ex: SAIBA MAIS" 
                className={inputCls} 
              />
            </div>
            
            <div className={`p-4 rounded-xl flex items-center gap-4 ${isDarkMode ? 'bg-zinc-800/30 text-zinc-400' : 'bg-indigo-50 text-indigo-800/80'}`}>
               <Settings className="w-6 h-6 shrink-0 opacity-50" />
               <p className="text-xs">Use a barra lateral esquerda para personalizar cores, alinhar textos, adicionar fundos, logomarcas e alterar os tamanhos do seu story.</p>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                  <label className={labelCls}>Posição Vertical (CTA)</label>
                  <span className={`text-[10px] font-mono ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>{ctaPosition}%</span>
              </div>
              <input type="range" min={0} max={100} value={ctaPosition} onChange={e => setCtaPosition(Number(e.target.value))} className="w-full accent-indigo-500" />
            </div>
          </div>

          {/* Canvas Wrapper - Scaled up */}
          <div className="flex-1 w-full flex justify-center pb-20 sticky top-8 self-start pt-4">
            <div className="relative transform origin-top hover:scale-[1.02] transition-transform duration-500">
               {/* Phone Frame wrapper */}
               <div className="w-[320px] h-[568px] sm:w-[360px] sm:h-[640px] rounded-[36px] border-[8px] border-[#222] bg-[#111] overflow-hidden shadow-2xl relative ring-1 ring-zinc-700/50">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#222] rounded-b-2xl z-50 flex justify-center items-center">
                    <div className="w-12 h-1.5 rounded-full bg-[#111] opacity-50" />
                  </div>
                  
                  {/* Generated Story Canvas */}
                  <div
                    ref={previewRef}
                    className="w-full h-full flex flex-col justify-start relative overflow-hidden"
                    style={{ ...getBackgroundStyle(), fontFamily: selectedBrand.fontFamily }}
                  >
                    {/* Background Image */}
                    {(storyStyle === 'bg-image' || storyStyle.startsWith('lopes-t')) && uploadedBgImage && (
                      <img src={uploadedBgImage} className="absolute inset-0 w-full h-full object-cover" alt="Background" />
                    )}

                    {storyStyle.startsWith('lopes-t') ? (
                       <>
                         {storyStyle === 'lopes-t1' && (
                           <div className="absolute inset-0 z-20 flex flex-col justify-center items-center px-6">
                              <div 
                                 className="w-full rounded-[24px] p-8 flex items-center justify-center text-center shadow-xl"
                                 style={{ backgroundColor: globalBgColor || '#EF4444' }}
                              >
                                  <div 
                                    className="font-bold whitespace-pre-wrap leading-[1.2]"
                                    style={{ 
                                      fontFamily: selectedBrand.fontFamilyTitle || selectedBrand.fontFamily, 
                                      fontSize: `${storyTitleSize}px`, 
                                      color: storyTitleColor 
                                    }}
                                    dangerouslySetInnerHTML={{ __html: formatHtmlForInline(storyTitle) }}
                                  />
                              </div>
                           </div>
                         )}

                         {storyStyle === 'lopes-t3' && (
                           <div className="absolute bottom-0 left-0 w-full h-[55%] z-20">
                               <div className="absolute -top-[120px] left-0 w-full h-[120px] overflow-hidden pointer-events-none">
                                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full absolute bottom-0" style={{ fill: globalBgColor || '#FFFFFF' }}>
                                      <path d="M0,100 C25,20 75,20 100,100 Z" />
                                  </svg>
                               </div>
                               <div 
                                  className="w-full h-full pb-10 px-8 flex flex-col justify-start items-center"
                                  style={{ backgroundColor: globalBgColor || '#FFFFFF' }}
                               >
                                  <div 
                                    className="font-bold text-center whitespace-pre-wrap leading-[1.2]"
                                    style={{ 
                                      fontFamily: selectedBrand.fontFamilyTitle || selectedBrand.fontFamily, 
                                      fontSize: `${storyTitleSize}px`, 
                                      color: storyTitleColor 
                                    }}
                                    dangerouslySetInnerHTML={{ __html: formatHtmlForInline(storyTitle) }}
                                  />
                               </div>
                           </div>
                         )}

                         {storyStyle === 'lopes-t4' && (
                           <div className="absolute bottom-0 left-0 w-full h-[55%] z-20">
                               <div className="absolute -top-[120px] left-0 w-full h-[120px] overflow-hidden pointer-events-none">
                                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full absolute bottom-0" style={{ fill: globalBgColor || '#EA0B3F' }}>
                                      <path d="M0,100 C25,20 75,20 100,100 Z" />
                                  </svg>
                               </div>
                               <div 
                                  className="w-full h-full pb-10 px-8 flex flex-col justify-start items-center"
                                  style={{ backgroundColor: globalBgColor || '#EA0B3F' }}
                               >
                                  <div 
                                    className="font-bold text-center whitespace-pre-wrap leading-[1.2]"
                                    style={{ 
                                      fontFamily: selectedBrand.fontFamilyTitle || selectedBrand.fontFamily, 
                                      fontSize: `${storyTitleSize}px`, 
                                      color: storyTitleColor 
                                    }}
                                    dangerouslySetInnerHTML={{ __html: formatHtmlForInline(storyTitle) }}
                                  />
                               </div>
                           </div>
                         )}

                         {storyStyle === 'lopes-t5' && (
                           <div className="absolute bottom-0 left-0 w-full h-[52%] z-20 flex flex-col justify-start pt-14 items-center px-8 pb-10 rounded-t-[20px]" style={{ backgroundColor: globalBgColor || '#EA0B3F' }}>
                              <div 
                                className="font-bold text-center whitespace-pre-wrap leading-[1.2]"
                                style={{ 
                                  fontFamily: selectedBrand.fontFamilyTitle || selectedBrand.fontFamily, 
                                  fontSize: `${storyTitleSize}px`, 
                                  color: storyTitleColor 
                                }}
                                dangerouslySetInnerHTML={{ __html: formatHtmlForInline(storyTitle) }}
                              />
                           </div>
                         )}

                         {storyStyle === 'lopes-t6' && (
                           <div className="absolute inset-0 z-20 flex flex-col justify-center items-center px-8 bg-black/40">
                              <div 
                                className="font-bold text-center whitespace-pre-wrap leading-[1.2] drop-shadow-xl"
                                style={{ 
                                  fontFamily: selectedBrand.fontFamilyTitle || selectedBrand.fontFamily, 
                                  fontSize: `${storyTitleSize}px`, 
                                  color: storyTitleColor 
                                }}
                                dangerouslySetInnerHTML={{ __html: formatHtmlForInline(storyTitle) }}
                              />
                           </div>
                         )}

                         {selectedLogoIndex !== null && selectedBrand.logos && (
                            <div className="absolute bottom-10 w-full left-0 px-6 flex justify-center z-30">
                              <img src={selectedBrand.logos[selectedLogoIndex]} className="max-h-12 max-w-[60%] object-contain drop-shadow-md" alt="Logo" />
                            </div>
                         )}
                       </>
                    ) : (
                       <>

                    {/* Texture Overlays */}
                    {('noise' in storyTextures) && (
                      <div className="absolute inset-0 z-[5] pointer-events-none mix-blend-overlay" style={{ opacity: (storyTextures['noise'] ?? 30) / 100, backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
                    )}
                    {('lines' in storyTextures) && (
                      <div className="absolute inset-0 z-[5] pointer-events-none mix-blend-overlay" style={{ opacity: (storyTextures['lines'] ?? 30) / 100, backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 12px, #000 12px, #000 13px)' }} />
                    )}
                    {('dots' in storyTextures) && (
                      <div className="absolute inset-0 z-[5] pointer-events-none mix-blend-overlay" style={{ opacity: (storyTextures['dots'] ?? 30) / 100, backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '6px 6px' }} />
                    )}
                    {('gradient' in storyTextures) && (
                      <div className="absolute inset-0 z-[5] pointer-events-none" style={{ 
                        opacity: (storyTextures['gradient'] ?? 30) / 100,
                        background: gradientType === 'radial' 
                          ? `radial-gradient(circle, ${hexToRgba(gradientColor, 0)} ${gradientPosition}%, ${gradientColor} 100%)`
                          : `linear-gradient(to ${gradientType === 'top' ? 'top' : gradientType === 'bottom' ? 'bottom' : gradientType === 'left' ? 'left' : 'right'}, ${hexToRgba(gradientColor, 0)} ${gradientPosition}%, ${gradientColor} 100%)`
                      }} />
                    )}
                    {('glass' in storyTextures) && (
                      <div className="absolute inset-0 z-[5] pointer-events-none backdrop-blur-md bg-white/10 border border-white/20" style={{ opacity: Math.max(0.1, (storyTextures['glass'] ?? 30) / 100) }} />
                    )}
                    {('grayscale' in storyTextures) && (
                      <div className="absolute inset-0 z-[5] pointer-events-none" style={{ backdropFilter: 'grayscale(100%)', WebkitBackdropFilter: 'grayscale(100%)' }} />
                    )}
                    {('sepia' in storyTextures) && (
                      <div className="absolute inset-0 z-[5] pointer-events-none" style={{ backdropFilter: 'sepia(100%)', WebkitBackdropFilter: 'sepia(100%)' }} />
                    )}

                    {/* Top Logo */}
                    {selectedLogoIndex !== null && selectedBrand.logos && logoPosition === 'top' && (
                      <div className="absolute top-10 w-full left-0 px-6 flex justify-center z-10">
                        <img src={selectedBrand.logos[selectedLogoIndex]} className="max-h-14 max-w-[80%] object-contain drop-shadow-md" alt="Logo Top" />
                      </div>
                    )}

                    {/* Bottom Logo */}
                    {selectedLogoIndex !== null && selectedBrand.logos && logoPosition === 'bottom' && (
                      <div className="absolute bottom-24 w-full left-0 px-6 flex justify-center z-10">
                        <img src={selectedBrand.logos[selectedLogoIndex]} className="max-h-12 max-w-[60%] object-contain drop-shadow-md" alt="Logo Bottom" />
                      </div>
                    )}

                    {/* Overlay Image */}
                    {overlayImage && (
                      <div 
                        className="absolute flex justify-center z-30 cursor-move hover:ring-2 hover:ring-indigo-500/50 rounded-xl transition-all"
                        style={{ 
                          top: `${overlayImagePosition}%`, 
                          left: `${overlayImageX}%`, 
                          transform: `translate(-50%, -50%) scale(${overlayImageScale / 100})`
                        }}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          const startY = e.clientY;
                          const startX = e.clientX;
                          const initialPosY = overlayImagePosition;
                          const initialPosX = overlayImageX;
                          const containerHeight = previewRef.current?.clientHeight || 1;
                          const containerWidth = previewRef.current?.clientWidth || 1;
                          
                          const onMouseMove = (moveEvent: MouseEvent) => {
                            const deltaY = moveEvent.clientY - startY;
                            const deltaX = moveEvent.clientX - startX;
                            setOverlayImagePosition(Math.max(0, Math.min(100, initialPosY + (deltaY / containerHeight) * 100)));
                            setOverlayImageX(Math.max(0, Math.min(100, initialPosX + (deltaX / containerWidth) * 100)));
                          };
                          const onMouseUp = () => {
                            document.removeEventListener('mousemove', onMouseMove);
                            document.removeEventListener('mouseup', onMouseUp);
                          };
                          document.addEventListener('mousemove', onMouseMove);
                          document.addEventListener('mouseup', onMouseUp);
                        }}
                      >
                        <img src={overlayImage} className="max-w-full max-h-[180px] object-contain drop-shadow-2xl pointer-events-none" alt="Overlay" />
                      </div>
                    )}

                    {/* Main Text Content wrapper */}
                    <div 
                      className="w-full flex flex-col absolute left-0 px-6 z-40 cursor-move hover:ring-2 hover:ring-indigo-500/50 rounded-xl transition-all py-2"
                      style={{ 
                        top: `${textVerticalPosition}%`, 
                        transform: 'translateY(-50%)',
                        textAlign: textAlign 
                      }}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        const startY = e.clientY;
                        const initialPosY = textVerticalPosition;
                        const containerHeight = previewRef.current?.clientHeight || 1;
                        
                        const onMouseMove = (moveEvent: MouseEvent) => {
                          const deltaY = moveEvent.clientY - startY;
                          setTextVerticalPosition(Math.max(0, Math.min(100, initialPosY + (deltaY / containerHeight) * 100)));
                        };
                        const onMouseUp = () => {
                          document.removeEventListener('mousemove', onMouseMove);
                          document.removeEventListener('mouseup', onMouseUp);
                        };
                        document.addEventListener('mousemove', onMouseMove);
                        document.addEventListener('mouseup', onMouseUp);
                      }}
                    >
                       {storyTitle && (
                         <div className="w-full" style={{ textAlign: textAlign }}>
                           <span 
                             className={`font-bold break-words whitespace-pre-wrap [&_p]:inline [&_div]:inline [&_ul]:block [&_ol]:block inline`} 
                             style={{ 
                               fontFamily: selectedBrand.fontFamilyTitle || selectedBrand.fontFamily,
                               fontSize: `${storyTitleSize}px`, 
                               lineHeight: titleBgColor ? '1.6' : '1.3',
                               color: hexToRgba(storyTitleColor, storyTitleOpacity),
                               ...(titleBgColor ? {
                                 backgroundColor: hexToRgba(titleBgColor, titleBgOpacity),
                                 padding: '0.2em 0.4em',
                                 borderRadius: '0.3em',
                                 boxDecorationBreak: 'clone',
                                 WebkitBoxDecorationBreak: 'clone'
                               } : {}),
                               ...(enableTextShadow ? { textShadow: '0 2px 8px rgba(0,0,0,0.6)' } : {})
                             }}
                             dangerouslySetInnerHTML={{ __html: formatHtmlForInline(storyTitle) }}
                           />
                         </div>
                       )}

                       {storySubtitle && (
                         <div className="w-full mt-2" style={{ textAlign: textAlign }}>
                           <span 
                             className={`font-medium text-sm break-words [&_p]:inline [&_div]:inline [&_ul]:block [&_ol]:block inline`}
                             style={{ 
                               fontFamily: selectedBrand.fontFamilySubtitle || selectedBrand.fontFamily,
                               fontSize: `${subtitleSize}px`,
                               lineHeight: subtitleBgColor ? '1.6' : '1.3',
                               color: hexToRgba(subtitleColor, subtitleOpacity),
                               ...(subtitleBgColor ? {
                                 backgroundColor: hexToRgba(subtitleBgColor, subtitleBgOpacity),
                                 padding: '0.2em 0.4em',
                                 borderRadius: '0.3em',
                                 boxDecorationBreak: 'clone',
                                 WebkitBoxDecorationBreak: 'clone'
                               } : {}),
                               ...(enableTextShadow ? { textShadow: '0 2px 6px rgba(0,0,0,0.6)' } : {})
                             }}
                             dangerouslySetInnerHTML={{ __html: formatHtmlForInline(storySubtitle) }}
                           />
                         </div>
                       )}
                    </div>

                    {/* CTA instruction */}
                    {ctaText && (
                       <div 
                         className="w-full absolute left-0 flex flex-col items-center z-40 drop-shadow-md cursor-move" 
                         style={{ top: `${ctaPosition}%`, transform: 'translateY(-50%)' }}
                         onMouseDown={(e) => {
                             const el = e.currentTarget;
                             const parent = el.parentElement;
                             if (!parent) return;
                             const startY = e.clientY;
                             const startPos = ctaPosition;
                             
                             const onMouseMove = (moveEvent: MouseEvent) => {
                               const deltaY = moveEvent.clientY - startY;
                               const percentMoved = (deltaY / parent.clientHeight) * 100;
                               setCtaPosition(Math.max(0, Math.min(100, startPos + percentMoved)));
                             };
                             const onMouseUp = () => {
                               document.removeEventListener('mousemove', onMouseMove);
                               document.removeEventListener('mouseup', onMouseUp);
                             };
                             document.addEventListener('mousemove', onMouseMove);
                             document.addEventListener('mouseup', onMouseUp);
                         }}
                       >
                         <p 
                           className="font-bold uppercase tracking-widest text-xs"
                           style={{ 
                             fontFamily: selectedBrand.fontFamilyCta || selectedBrand.fontFamily,
                             color: hexToRgba(ctaColor, ctaOpacity),
                             ...(ctaBgColor ? {
                               backgroundColor: hexToRgba(ctaBgColor, ctaBgOpacity),
                               padding: '0.5em 1em',
                               borderRadius: '0.4em'
                             } : {}),
                             ...(enableTextShadow && !ctaBgColor ? { textShadow: '0 2px 6px rgba(0,0,0,0.6)' } : {})
                           }}
                         >{ctaText}</p>
                       </div>
                    )}
                   </>
                  )}
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
      
      {isBgSelectorOpen && (
        <ImageSelectorModal
          onClose={() => setIsBgSelectorOpen(false)}
          onSelect={(url) => {
            setUploadedBgImage(url);
            setStoryStyle('bg-image');
          }}
        />
      )}

      {isOverlaySelectorOpen && (
        <ImageSelectorModal
          onClose={() => setIsOverlaySelectorOpen(false)}
          onSelect={(url) => setOverlayImage(url)}
        />
      )}
    </div>
  );
};
