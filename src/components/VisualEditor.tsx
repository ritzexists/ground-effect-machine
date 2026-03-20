
import React, { useState } from 'react';
import { Presentation, Slide } from '../lib/hovercraftParser';
import { Plus, Trash2, ChevronDown, ChevronUp, Settings2, FileText, Move, RotateCw, Maximize, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface VisualEditorProps {
  presentation: Presentation;
  onChange: (presentation: Presentation) => void;
}

export const VisualEditor: React.FC<VisualEditorProps> = ({ presentation, onChange }) => {
  const [activeSlideId, setActiveSlideId] = useState<string | null>(presentation.slides[0]?.id || null);

  const activeSlide = presentation.slides.find(s => s.id === activeSlideId) || presentation.slides[0];

  const updateSlide = (id: string, updates: Partial<Slide>) => {
    const newSlides = presentation.slides.map((s) =>
      s.id === id ? { ...s, ...updates } : s
    );
    onChange({ ...presentation, slides: newSlides });
  };

  const addSlide = () => {
    const newSlide: Slide = {
      id: `slide-${Date.now()}`,
      content: 'New Slide Content',
      attributes: { 'data-x': '0', 'data-y': '0' },
    };
    onChange({ ...presentation, slides: [...presentation.slides, newSlide] });
    setActiveSlideId(newSlide.id);
  };

  const removeSlide = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSlides = presentation.slides.filter((s) => s.id !== id);
    onChange({ ...presentation, slides: newSlides });
    if (activeSlideId === id) {
      setActiveSlideId(newSlides[0]?.id || null);
    }
  };

  const moveSlide = (index: number, direction: 'up' | 'down', e: React.MouseEvent) => {
    e.stopPropagation();
    const newSlides = [...presentation.slides];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < newSlides.length) {
      [newSlides[index], newSlides[targetIndex]] = [newSlides[targetIndex], newSlides[index]];
      onChange({ ...presentation, slides: newSlides });
    }
  };

  const renderInput = (label: string, icon: React.ReactNode, key: string, value: string) => (
    <div className="space-y-1.5">
      <label className="flex items-center gap-2 text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
        {icon}
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) =>
          updateSlide(activeSlide.id, {
            attributes: { ...activeSlide.attributes, [key]: e.target.value },
          })
        }
        className="w-full px-3 py-2 text-sm bg-neutral-50 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all font-mono"
        placeholder="0"
      />
    </div>
  );

  return (
    <div className="w-full h-full flex overflow-hidden bg-white">
      {/* Slide List Sidebar */}
      <div className="w-64 border-r border-neutral-200 flex flex-col bg-neutral-50/50">
        <div className="p-4 border-b border-neutral-200 flex items-center justify-between bg-white shrink-0">
          <h2 className="text-xs font-bold text-neutral-800 uppercase tracking-widest flex items-center gap-2">
            <Layers size={14} className="text-emerald-600" />
            Slides
          </h2>
          <button
            onClick={addSlide}
            className="p-1.5 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors shadow-sm"
            title="Add Slide"
          >
            <Plus size={14} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
          {presentation.slides.map((slide, index) => (
            <button
              key={slide.id}
              onClick={() => setActiveSlideId(slide.id)}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all group relative",
                activeSlideId === slide.id 
                  ? "bg-white shadow-md border border-neutral-200 ring-1 ring-black/5" 
                  : "hover:bg-neutral-100 text-neutral-500"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0 transition-colors",
                activeSlideId === slide.id ? "bg-emerald-100 text-emerald-700" : "bg-neutral-200 text-neutral-500"
              )}>
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className={cn(
                  "text-xs font-semibold truncate",
                  activeSlideId === slide.id ? "text-neutral-900" : "text-neutral-600"
                )}>
                  {slide.content.split('\n')[0] || 'Untitled Slide'}
                </div>
                <div className="text-[10px] text-neutral-400 font-mono truncate">
                  x:{slide.attributes['data-x'] || 0} y:{slide.attributes['data-y'] || 0}
                </div>
              </div>
              
              <div className="flex flex-col gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => moveSlide(index, 'up', e)}
                  disabled={index === 0}
                  className="p-0.5 hover:bg-neutral-200 rounded disabled:opacity-20"
                >
                  <ChevronUp size={12} />
                </button>
                <button
                  onClick={(e) => moveSlide(index, 'down', e)}
                  disabled={index === presentation.slides.length - 1}
                  className="p-0.5 hover:bg-neutral-200 rounded disabled:opacity-20"
                >
                  <ChevronDown size={12} />
                </button>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Slide Properties Panel */}
      <div className="flex-1 flex flex-col overflow-hidden bg-white">
        {activeSlide ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              {/* Panel Header */}
              <div className="px-8 py-6 border-b border-neutral-100 flex items-center justify-between shrink-0">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 bg-neutral-100 text-neutral-500 text-[10px] font-bold rounded uppercase tracking-widest">
                      Slide {presentation.slides.indexOf(activeSlide) + 1}
                    </span>
                    <h2 className="text-xl font-bold text-neutral-900">Properties</h2>
                  </div>
                  <p className="text-xs text-neutral-400">Configure 3D positioning and content</p>
                </div>
                
                <button
                  onClick={(e) => removeSlide(activeSlide.id, e)}
                  className="flex items-center gap-2 px-4 py-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors text-xs font-semibold"
                >
                  <Trash2 size={14} /> Delete Slide
                </button>
              </div>

              {/* Panel Content */}
              <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
                {/* Positioning Section */}
                <section className="space-y-6">
                  <div className="flex items-center gap-2 text-xs font-bold text-neutral-900 uppercase tracking-widest">
                    <Move size={14} className="text-emerald-600" />
                    Positioning
                  </div>
                  <div className="grid grid-cols-3 gap-6">
                    {renderInput('X Axis', null, 'data-x', activeSlide.attributes['data-x'] || '')}
                    {renderInput('Y Axis', null, 'data-y', activeSlide.attributes['data-y'] || '')}
                    {renderInput('Z Axis', null, 'data-z', activeSlide.attributes['data-z'] || '')}
                  </div>
                </section>

                {/* Rotation Section */}
                <section className="space-y-6">
                  <div className="flex items-center gap-2 text-xs font-bold text-neutral-900 uppercase tracking-widest">
                    <RotateCw size={14} className="text-emerald-600" />
                    Rotation
                  </div>
                  <div className="grid grid-cols-3 gap-6">
                    {renderInput('Rotate X', null, 'data-rotate-x', activeSlide.attributes['data-rotate-x'] || '')}
                    {renderInput('Rotate Y', null, 'data-rotate-y', activeSlide.attributes['data-rotate-y'] || '')}
                    {renderInput('Rotate Z', null, 'data-rotate-z', activeSlide.attributes['data-rotate-z'] || activeSlide.attributes['data-rotate'] || '')}
                  </div>
                </section>

                {/* Scale Section */}
                <section className="space-y-6">
                  <div className="flex items-center gap-2 text-xs font-bold text-neutral-900 uppercase tracking-widest">
                    <Maximize size={14} className="text-emerald-600" />
                    Scale
                  </div>
                  <div className="max-w-xs">
                    {renderInput('Multiplier', null, 'data-scale', activeSlide.attributes['data-scale'] || '')}
                  </div>
                </section>

                {/* Content Section */}
                <section className="space-y-6">
                  <div className="flex items-center gap-2 text-xs font-bold text-neutral-900 uppercase tracking-widest">
                    <FileText size={14} className="text-emerald-600" />
                    Content
                  </div>
                  <div className="space-y-2">
                    <textarea
                      value={activeSlide.content}
                      onChange={(e) => updateSlide(activeSlide.id, { content: e.target.value })}
                      rows={8}
                      className="w-full p-4 text-sm bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all resize-none leading-relaxed"
                      placeholder="Enter slide content..."
                    />
                    <p className="text-[10px] text-neutral-400 italic">Supports reStructuredText and basic Markdown</p>
                  </div>
                </section>
              </div>
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-neutral-400 space-y-4">
            <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center">
              <Layers size={32} className="text-neutral-200" />
            </div>
            <p className="text-sm font-medium">No slides found. Add one to get started.</p>
            <button
              onClick={addSlide}
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-semibold shadow-md"
            >
              Create First Slide
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
