import React, { useRef, useEffect } from 'react';
import { Bold, Italic, Underline, List, ListOrdered, Link as LinkIcon, Paperclip, Type, PaintBucket, ImageIcon } from 'lucide-react';

interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
  isDarkMode?: boolean;
  minimal?: boolean;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({ content, onChange, isDarkMode, minimal }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  
  // Ref to track if component just mounted
  const isMounted = useRef(false);

  useEffect(() => {
    // Only set innerHTML on first mount if there is content
    if (!isMounted.current && editorRef.current) {
      if (content) {
        editorRef.current.innerHTML = content;
      }
      isMounted.current = true;
    }
  }, [content]);

  // Handle external content changes (e.g. switching cards)
  useEffect(() => {
    if (editorRef.current && isMounted.current) {
       if (editorRef.current.innerHTML !== content && document.activeElement !== editorRef.current) {
           editorRef.current.innerHTML = content;
       }
    }
  }, [content]);


  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const exec = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      editorRef.current.focus();
      handleInput();
    }
  };

  const handleFileUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*'; // Allow images right away
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const urlToFake = URL.createObjectURL(file);
        let htmlToInsert = '';
        if (file.type.startsWith('image/')) {
          htmlToInsert = `<div><br/><img src="${urlToFake}" alt="${file.name}" style="max-width: 100%; border-radius: 8px; margin-top: 8px; margin-bottom: 8px;" /><br/></div>`;
        } else {
          htmlToInsert = `<div><a href="${urlToFake}" target="_blank" style="color: #6366f1; text-decoration: underline; font-weight: bold;">📎 ${file.name}</a></div><br/>`;
        }
        exec('insertHTML', htmlToInsert);
      }
    };
    input.click();
  };

  const buttonClass = `p-1.5 rounded transition ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200' : 'hover:bg-slate-200 text-slate-600 hover:text-slate-900'}`;

  return (
    <div className={`border rounded-xl overflow-hidden flex flex-col w-full focus-within:border-indigo-500 transition-colors ${isDarkMode ? 'border-zinc-800 bg-transparent text-zinc-100' : 'border-slate-200 bg-transparent text-slate-800'}`}>
      <div className={`flex flex-wrap items-center gap-1 p-1.5 border-b ${isDarkMode ? 'border-zinc-800 bg-zinc-900/40' : 'border-slate-200 bg-slate-50'}`}>
        <button type="button" onClick={() => exec('bold')} className={buttonClass} title="Negrito"><Bold className="w-4 h-4" /></button>
        <button type="button" onClick={() => exec('italic')} className={buttonClass} title="Itálico"><Italic className="w-4 h-4" /></button>
        <button type="button" onClick={() => exec('underline')} className={buttonClass} title="Sublinhado"><Underline className="w-4 h-4" /></button>
        
        {!minimal && (
          <>
            <div className={`w-px h-5 mx-1 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-300'}`}></div>
            
            <label className="relative cursor-pointer flex items-center justify-center p-1.5" title="Cor do Texto">
              <Type className={`w-4 h-4 ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`} />
              <input type="color" className="absolute opacity-0 w-full h-full cursor-pointer" onChange={(e) => exec('foreColor', e.target.value)} />
            </label>
            
            <label className="relative cursor-pointer flex items-center justify-center p-1.5" title="Cor de Fundo">
              <PaintBucket className={`w-4 h-4 ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`} />
              <input type="color" className="absolute opacity-0 w-full h-full cursor-pointer" onChange={(e) => exec('hiliteColor', e.target.value)} />
            </label>
    
            <div className={`w-px h-5 mx-1 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-300'}`}></div>
    
            <button type="button" onClick={() => exec('insertOrderedList')} className={buttonClass} title="Lista Numerada"><ListOrdered className="w-4 h-4" /></button>
            <button type="button" onClick={() => exec('insertUnorderedList')} className={buttonClass} title="Lista com Marcadores"><List className="w-4 h-4" /></button>
            
            <div className={`w-px h-5 mx-1 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-300'}`}></div>
            
            <button type="button" onClick={() => {
              const url = prompt('Cole a URL do link:');
              if (url) exec('createLink', url);
            }} className={buttonClass} title="Inserir Link"><LinkIcon className="w-4 h-4" /></button>
            
            <button type="button" onClick={handleFileUpload} className={buttonClass} title="Inserir Imagem"><ImageIcon className="w-4 h-4" /></button>
          </>
        )}
      </div>
      
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        className="p-3 min-h-[140px] max-h-[400px] overflow-y-auto outline-none text-sm leading-relaxed [&_ul]:list-disc [&_ul]:list-inside [&_ul]:pl-2 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:list-inside [&_ol]:pl-2 [&_ol]:my-2 [&_li]:mb-1.5 [&_a]:text-indigo-500 [&_a]:underline"
      />
    </div>
  );
};
