import React, { useRef, useState, useEffect } from 'react';
import { Upload, X, ImageIcon, Download, Loader2, LogIn } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { initAuth, googleSignIn, getAccessToken, logout } from '../../services/googleAuth';
import { listDriveImages, uploadImageToDrive, deleteDriveImage, DriveFile } from '../../services/googleDriveService';
import { User } from 'firebase/auth';

export const ImageLibrary: React.FC = () => {
  const { isDarkMode } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [needsAuth, setNeedsAuth] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [images, setImages] = useState<DriveFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Try to fetch images first (might succeed if API key is present)
    fetchImages();

    const unsubscribe = initAuth(
      (user, token) => {
        setToken(token);
        setUser(user);
        setNeedsAuth(false);
        // We might have already fetched with API key, but let's re-fetch with user token 
        // to ensure we have the right permissions for other operations.
        fetchImages();
      },
      () => {
        // Not logged in. We already tried fetchImages(). 
        // We only set needsAuth if we don't have an API key (handled in fetchImages catch).
      }
    );
    return () => unsubscribe();
  }, []);

  const fetchImages = async () => {
    setIsLoading(true);
    try {
      const files = await listDriveImages();
      setImages(files);
      setNeedsAuth(false);
    } catch (error) {
      console.error('Error fetching images:', error);
      if (error instanceof Error && error.message.includes('Not authenticated')) {
        setNeedsAuth(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
        fetchImages();
      }
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') {
        console.log('Login popup closed by user.');
      } else {
        console.error('Login failed:', err);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setToken(null);
    setUser(null);
    setImages([]);
    setNeedsAuth(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    setIsLoading(true);
    try {
      const newImages = [];
      for (const file of Array.from(files)) {
        const uploaded = await uploadImageToDrive(file);
        newImages.push(uploaded);
      }
      setImages(prev => [...newImages, ...prev]);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Falha ao fazer upload de imagens');
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeImage = async (id: string, name: string) => {
    if (window.confirm(`Tem certeza que deseja excluir a imagem "${name}" do seu Google Drive?`)) {
      try {
        await deleteDriveImage(id);
        setImages(prev => prev.filter(img => img.id !== id));
      } catch (error) {
        console.error('Delete failed:', error);
        alert('Falha ao excluir a imagem');
      }
    }
  };

  const downloadImage = (url: string | undefined, name: string) => {
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.target = '_blank';
    a.click();
  };

  const hasApiKey = !!(import.meta as any).env.VITE_GOOGLE_DRIVE_API_KEY;

  if (needsAuth) {
    return (
      <div className="p-6 md:p-10 max-w-7xl mx-auto flex flex-col items-center justify-center min-h-[60vh]">
        <div className={`p-8 rounded-2xl border-2 text-center max-w-md w-full ${isDarkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-slate-200 bg-slate-50'}`}>
          <ImageIcon className={`w-16 h-16 mx-auto mb-6 ${isDarkMode ? 'text-indigo-500' : 'text-indigo-600'}`} />
          <h2 className="text-2xl font-bold mb-3">Biblioteca no Google Drive</h2>
          
          {!hasApiKey && (
            <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 rounded-lg text-sm text-left">
              <p className="font-bold mb-2">Chave de API ausente</p>
              <p>
                Para permitir o acesso público à pasta sem precisar fazer login, configure a variável <strong>VITE_GOOGLE_DRIVE_API_KEY</strong> no painel de <strong>Secrets</strong> do AI Studio com a sua chave de API do Google Cloud.
              </p>
            </div>
          )}

          <p className={`mb-8 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Conecte sua conta do Google para acessar e salvar suas imagens diretamente no seu Google Drive.
          </p>
          <button 
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-white text-slate-800 border border-slate-300 rounded-xl hover:bg-slate-50 transition font-medium shadow-sm disabled:opacity-50"
          >
            {isLoggingIn ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                <path fill="none" d="M0 0h48v48H0z"></path>
              </svg>
            )}
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto h-full overflow-y-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'} flex items-center gap-3`}>
            <ImageIcon className="w-6 h-6 text-indigo-500" />
            Biblioteca de Imagens
          </h1>
          <p className={`mt-1 flex items-center gap-2 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            <span>Sincronizado com Google Drive</span>
            {user && (
              <>
                <span className="w-1 h-1 rounded-full bg-slate-400"></span>
                <span className="text-sm">{user.email}</span>
                <button onClick={handleLogout} className="text-xs ml-2 text-indigo-500 hover:underline">Sair</button>
              </>
            )}
          </p>
        </div>
        
        <div>
          <input 
            type="file" 
            multiple 
            accept="image/*" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleUpload} 
          />
          {user ? (
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition font-medium shadow-sm disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              Fazer Upload
            </button>
          ) : (
            <button 
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition font-medium shadow-sm disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              Entrar para Upload
            </button>
          )}
        </div>
      </div>

      {isLoading && images.length === 0 ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
        </div>
      ) : images.length === 0 ? (
        <div className={`p-12 text-center border-2 border-dashed rounded-2xl ${isDarkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-slate-200 bg-slate-50'}`}>
          <ImageIcon className={`w-12 h-12 mx-auto mb-4 ${isDarkMode ? 'text-zinc-700' : 'text-slate-300'}`} />
          <h3 className={`text-lg font-medium mb-2 ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>Nenhuma imagem no Drive</h3>
          <p className={`text-sm mb-6 max-w-sm mx-auto ${isDarkMode ? 'text-zinc-500' : 'text-slate-500'}`}>
            Faça o upload de recursos de marca, fotos de produtos ou texturas para usar nos geradores.
          </p>
          {user ? (
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-zinc-700 transition"
            >
              Selecionar Arquivos
            </button>
          ) : (
            <button 
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="px-4 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-zinc-700 transition"
            >
              Fazer Login para Upload
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {images.map(img => (
            <div key={img.id} className={`group relative rounded-xl border overflow-hidden aspect-square ${isDarkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-slate-100 border-slate-200'}`}>
              <img src={img.thumbnailLink || img.webContentLink} alt={img.name} className="w-full h-full object-cover" />
              
              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                <button 
                  onClick={() => downloadImage(img.webContentLink, img.name)}
                  className="p-2 bg-white/20 hover:bg-white/40 text-white rounded-full transition"
                  title="Download"
                >
                  <Download className="w-4 h-4" />
                </button>
                {user && (
                  <button 
                    onClick={() => removeImage(img.id, img.name)}
                    className="p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-full transition"
                    title="Excluir"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              <div className="absolute bottom-0 left-0 w-full p-2 bg-gradient-to-t from-black/80 to-transparent">
                <p className="text-[10px] text-white truncate px-1">{img.name}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className={`flex items-center justify-center rounded-xl border aspect-square ${isDarkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-slate-100 border-slate-200'}`}>
              <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
