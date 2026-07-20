import React, { useState, useEffect } from 'react';
import { X, Upload, Search, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { generateId } from '../utils/helpers';
import { listDriveImages, uploadImageToDrive, DriveFile } from '../services/googleDriveService';

interface ImageSelectorModalProps {
  onSelect: (imageUrl: string) => void;
  onClose: () => void;
}

export const ImageSelectorModal: React.FC<ImageSelectorModalProps> = ({ onSelect, onClose }) => {
  const { isDarkMode } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [images, setImages] = useState<DriveFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    setIsLoading(true);
    try {
      const files = await listDriveImages();
      setImages(files);
    } catch (error) {
      console.error('Error fetching images:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsLoading(true);
      try {
        const uploaded = await uploadImageToDrive(file);
        setImages(prev => [uploaded, ...prev]);
        onSelect(uploaded.webContentLink || '');
        onClose();
      } catch (error) {
         console.error('Failed to upload image', error);
         alert('Falha ao enviar imagem');
      } finally {
         setIsLoading(false);
      }
    }
  };

  const filteredImages = images.filter((img) => img.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
      <div className={`w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh] ${isDarkMode ? 'bg-[#151822]' : 'bg-white'}`}>
        {/* Header */}
        <div className={`px-6 py-4 flex items-center justify-between border-b ${isDarkMode ? 'border-zinc-800' : 'border-slate-200'}`}>
          <h2 className={`text-lg font-bold ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>Biblioteca de Imagens (Drive)</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition">
            <X className={`w-5 h-5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex-1 overflow-y-auto">
          <div className="flex gap-4 mb-6">
            <div className={`flex-1 flex items-center gap-2 px-4 py-2.5 rounded-xl border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-zinc-100' : 'bg-slate-50 border-slate-200 text-slate-800'} focus-within:ring-2 focus-within:ring-indigo-500/50 transition-all`}>
              <Search className="w-5 h-5 opacity-40" />
              <input 
                type="text" 
                placeholder="Buscar imagem..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-transparent border-none p-0 focus:ring-0 text-sm outline-none"
              />
            </div>
            <label className={`flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl cursor-pointer transition shadow-lg shadow-indigo-500/30 ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}>
              <Upload className="w-4 h-4" /> Enviar Nova
              <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={isLoading} />
            </label>
          </div>

          {isLoading && images.length === 0 ? (
             <div className="py-20 flex justify-center">
               <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
             </div>
          ) : images.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center opacity-50">
              <ImageIcon className="w-16 h-16 mb-4" />
              <p className="text-lg font-medium">Nenhuma imagem na biblioteca</p>
              <p className="text-sm">Faça o upload da sua primeira imagem</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
              {filteredImages.map((img) => (
                <button
                  key={img.id}
                  onClick={() => { onSelect(img.webContentLink || img.thumbnailLink || ''); onClose(); }}
                  className={`group relative aspect-square rounded-2xl overflow-hidden border-2 flex items-center justify-center ${isDarkMode ? 'border-zinc-800 bg-zinc-900 overflow-hidden hover:border-indigo-500' : 'border-slate-200 bg-slate-100 hover:border-indigo-500'} transition-all`}
                >
                  <img src={img.thumbnailLink || img.webContentLink} className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-500" alt={img.name} />
                  <div className="absolute inset-0 bg-indigo-600/0 group-hover:bg-indigo-600/10 transition-colors" />
                </button>
              ))}
              {filteredImages.length === 0 && (
                <div className="col-span-full py-10 text-center opacity-50 text-sm">
                  Nenhuma imagem encontrada para "{searchTerm}"
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
