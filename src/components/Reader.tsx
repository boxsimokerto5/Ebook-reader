import React, { useEffect, useRef, useState } from 'react';
import ePub, { Rendition } from 'epubjs';
import { ChevronLeft, ChevronRight, Settings, X, List, Type, Moon, Sun, Coffee } from 'lucide-react';
import { Book, ReaderSettings } from '../types';
import { cn } from '../lib/utils';

interface ReaderProps {
  book: Book;
  onClose: () => void;
  onProgress: (cfi: string) => void;
}

export default function Reader({ book, onClose, onProgress }: ReaderProps) {
  const viewerRef = useRef<HTMLDivElement>(null);
  const renditionRef = useRef<Rendition | null>(null);
  const [settings, setSettings] = useState<ReaderSettings>({
    fontSize: 100,
    theme: 'light',
    fontFamily: 'serif',
  });
  const [showSettings, setShowSettings] = useState(false);
  const [showToc, setShowToc] = useState(false);
  const [toc, setToc] = useState<any[]>([]);
  const [location, setLocation] = useState<string | null>(book.progress || null);
  const [title, setTitle] = useState(book.title);

  useEffect(() => {
    if (!viewerRef.current) return;

    const epub = ePub(book.data);
    const rendition = epub.renderTo(viewerRef.current, {
      width: '100%',
      height: '100%',
      flow: 'paginated',
      manager: 'default',
    });

    renditionRef.current = rendition;

    const displayPromise = location ? rendition.display(location) : rendition.display();
    
    displayPromise.then(() => {
      applySettings(settings);
    });

    epub.loaded.navigation.then((nav) => {
      setToc(nav.toc);
    });

    rendition.on('relocated', (location: any) => {
      const cfi = location.start.cfi;
      setLocation(cfi);
      onProgress(cfi);
    });

    const handleResize = () => {
      if (renditionRef.current) {
        renditionRef.current.resize();
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      epub.destroy();
    };
  }, [book.id]);

  const applySettings = (newSettings: ReaderSettings) => {
    if (!renditionRef.current) return;
    
    renditionRef.current.themes.fontSize(`${newSettings.fontSize}%`);
    
    const themeStyles = {
      body: {
        background: 'transparent !important',
        color: newSettings.theme === 'dark' ? '#e0e0e0' : 
               newSettings.theme === 'sepia' ? '#5b4636' : '#1a1a1a',
        'font-family': newSettings.fontFamily === 'serif' ? '"Libre Baskerville", serif' : 'Inter, sans-serif',
      }
    };

    renditionRef.current.themes.register('custom', themeStyles);
    renditionRef.current.themes.select('custom');
  };

  useEffect(() => {
    applySettings(settings);
  }, [settings]);

  const next = () => renditionRef.current?.next();
  const prev = () => renditionRef.current?.prev();

  return (
    <div className={cn(
      "fixed inset-0 z-50 flex flex-col transition-colors duration-300",
      settings.theme === 'dark' ? 'bg-[#121212] text-[#e0e0e0]' : 
      settings.theme === 'sepia' ? 'bg-[#f4ecd8] text-[#5b4636]' : 'bg-white text-[#1a1a1a]'
    )}>
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-black/5 backdrop-blur-sm bg-inherit/80 sticky top-0 z-10">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <button onClick={onClose} className="p-2 hover:bg-black/5 rounded-full transition-colors">
            <X size={20} />
          </button>
          <h2 className="font-semibold truncate text-sm uppercase tracking-widest opacity-60">
            {book.title}
          </h2>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowToc(!showToc)}
            className={cn("p-2 rounded-full transition-colors hover:bg-black/5", showToc && "bg-black/10")}
          >
            <List size={20} />
          </button>
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={cn("p-2 rounded-full transition-colors hover:bg-black/5", showSettings && "bg-black/10")}
          >
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* Main Reader Area */}
      <div className="flex-1 relative flex justify-center overflow-hidden">
        <div 
          ref={viewerRef} 
          className="w-full max-w-3xl h-full px-4 md:px-12"
        />
        
        {/* Navigation Overlays */}
        <button 
          onClick={prev}
          className="absolute left-0 top-0 bottom-0 w-16 md:w-32 flex items-center justify-start pl-4 opacity-0 hover:opacity-100 transition-opacity"
        >
          <div className="p-3 rounded-full bg-black/5">
            <ChevronLeft size={24} />
          </div>
        </button>
        <button 
          onClick={next}
          className="absolute right-0 top-0 bottom-0 w-16 md:w-32 flex items-center justify-end pr-4 opacity-0 hover:opacity-100 transition-opacity"
        >
          <div className="p-3 rounded-full bg-black/5">
            <ChevronRight size={24} />
          </div>
        </button>
      </div>

      {/* TOC Sidebar */}
      {showToc && (
        <div className="absolute inset-y-0 left-0 w-80 bg-inherit border-r border-black/5 z-20 shadow-2xl overflow-y-auto p-6 animate-in slide-in-from-left duration-300">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-xl">Contents</h3>
            <button onClick={() => setShowToc(false)}><X size={20} /></button>
          </div>
          <div className="space-y-2">
            {toc.map((item, i) => (
              <button
                key={i}
                onClick={() => {
                  renditionRef.current?.display(item.href);
                  setShowToc(false);
                }}
                className="w-full text-left p-3 rounded-xl hover:bg-black/5 text-sm transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute bottom-20 right-6 w-72 bg-inherit border border-black/5 rounded-3xl shadow-2xl p-6 z-20 animate-in fade-in zoom-in duration-200">
          <div className="space-y-6">
            <div>
              <label className="text-xs uppercase tracking-widest opacity-50 font-bold mb-3 block">Theme</label>
              <div className="grid grid-cols-3 gap-2">
                <button 
                  onClick={() => setSettings({...settings, theme: 'light'})}
                  className={cn("h-10 rounded-xl border flex items-center justify-center transition-all", settings.theme === 'light' ? 'border-black bg-white text-black' : 'border-black/10')}
                >
                  <Sun size={18} />
                </button>
                <button 
                  onClick={() => setSettings({...settings, theme: 'sepia'})}
                  className={cn("h-10 rounded-xl border flex items-center justify-center transition-all", settings.theme === 'sepia' ? 'border-[#5b4636] bg-[#f4ecd8] text-[#5b4636]' : 'border-black/10')}
                >
                  <Coffee size={18} />
                </button>
                <button 
                  onClick={() => setSettings({...settings, theme: 'dark'})}
                  className={cn("h-10 rounded-xl border flex items-center justify-center transition-all", settings.theme === 'dark' ? 'border-white bg-[#121212] text-white' : 'border-black/10')}
                >
                  <Moon size={18} />
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-widest opacity-50 font-bold mb-3 block">Font Size</label>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setSettings({...settings, fontSize: Math.max(50, settings.fontSize - 10)})}
                  className="p-2 rounded-lg border border-black/10 hover:bg-black/5"
                >
                  <Type size={16} className="scale-75" />
                </button>
                <span className="flex-1 text-center font-mono text-sm">{settings.fontSize}%</span>
                <button 
                  onClick={() => setSettings({...settings, fontSize: Math.min(200, settings.fontSize + 10)})}
                  className="p-2 rounded-lg border border-black/10 hover:bg-black/5"
                >
                  <Type size={20} />
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-widest opacity-50 font-bold mb-3 block">Font Family</label>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => setSettings({...settings, fontFamily: 'serif'})}
                  className={cn("h-10 rounded-xl border text-sm transition-all font-serif", settings.fontFamily === 'serif' ? 'border-black bg-black text-white' : 'border-black/10')}
                >
                  Serif
                </button>
                <button 
                  onClick={() => setSettings({...settings, fontFamily: 'sans'})}
                  className={cn("h-10 rounded-xl border text-sm transition-all font-sans", settings.fontFamily === 'sans' ? 'border-black bg-black text-white' : 'border-black/10')}
                >
                  Sans
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
