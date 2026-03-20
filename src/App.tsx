
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Editor } from './components/Editor';
import { Preview } from './components/Preview';
import { VisualEditor } from './components/VisualEditor';
import { parseHovercraft, presentationToHovercraft, generateImpressHTML } from './lib/hovercraftParser';
import { Code, LayoutDashboard, Download, Presentation as PresIcon, HelpCircle, X, GripVertical } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const DEFAULT_CONTENT = `
:data-x: 0
:data-y: 0

GEM Presentation
================

An interactive web editor and live viewer.

----

:data-x: 1500
:data-y: 0
:data-z: -1000
:data-rotate-y: 90
:data-scale: 2

3D Features
-----------

* Monaco IDE
* Visual Editor
* Real-time Preview
* Export to HTML

----

:data-x: 3000
:data-y: 1000
:data-z: 0
:data-rotate-x: 45
:data-rotate-z: 45

Get Started
-----------

Edit the content on the left and watch the preview on the right!
`;

export default function App() {
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [editorWidth, setEditorWidth] = useState(50); // percentage
  const [isDragging, setIsDragging] = useState(false);
  const [editorMode, setEditorMode] = useState<'ide' | 'visual'>('ide');
  const [showHelp, setShowHelp] = useState(false);

  const presentation = useMemo(() => parseHovercraft(content), [content]);
  const previewHTML = useMemo(() => generateImpressHTML(presentation), [presentation]);

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      setContent(value);
    }
  };

  const handleVisualChange = (newPresentation: any) => {
    const newContent = presentationToHovercraft(newPresentation);
    setContent(newContent);
  };

  const exportHTML = () => {
    const blob = new Blob([previewHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'presentation.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  useEffect(() => {
    if (!isDragging) return;
    const handleMouseMove = (e: MouseEvent) => {
      const newWidth = (e.clientX / window.innerWidth) * 100;
      setEditorWidth(Math.min(Math.max(newWidth, 20), 80)); // Constrain between 20% and 80%
    };
    const handleMouseUp = () => setIsDragging(false);
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    
    // Add a class to body to prevent text selection while dragging
    document.body.style.userSelect = 'none';
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = '';
    };
  }, [isDragging]);

  return (
    <div className="flex flex-col h-screen bg-neutral-50 text-neutral-900 font-sans overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-neutral-200 shadow-sm z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-600 rounded-lg text-white">
            <PresIcon size={20} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-800">GEM: Ground Effect Machine</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowHelp(true)}
            className="p-2 text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100 rounded-lg transition-colors"
            title="Help"
          >
            <HelpCircle size={20} />
          </button>

          <button
            onClick={exportHTML}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-semibold shadow-sm"
          >
            <Download size={18} /> Export HTML
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 overflow-hidden relative">
        {/* Editor Section */}
        <div
          style={{ width: `${editorWidth}%` }}
          className="flex flex-col h-full bg-white relative z-0"
        >
          <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-200 bg-neutral-50 shrink-0">
            <div className="flex bg-neutral-200/50 p-1 rounded-lg border border-neutral-200/60">
              <button
                onClick={() => setEditorMode('ide')}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                  editorMode === 'ide' ? "bg-white text-emerald-600 shadow-sm" : "text-neutral-500 hover:text-neutral-800"
                )}
              >
                <Code size={14} /> Source
              </button>
              <button
                onClick={() => setEditorMode('visual')}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                  editorMode === 'visual' ? "bg-white text-emerald-600 shadow-sm" : "text-neutral-500 hover:text-neutral-800"
                )}
              >
                <LayoutDashboard size={14} /> Visual
              </button>
            </div>
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
              Editor
            </span>
          </div>
          
          <div className="flex-1 overflow-hidden">
            {editorMode === 'ide' ? (
              <Editor value={content} onChange={handleEditorChange} />
            ) : (
              <VisualEditor presentation={presentation} onChange={handleVisualChange} />
            )}
          </div>
        </div>

        {/* Resizable Handle */}
        <div
          onMouseDown={handleMouseDown}
          className={cn(
            "w-3 cursor-col-resize flex items-center justify-center bg-neutral-100 border-x border-neutral-200 hover:bg-emerald-100 hover:border-emerald-300 transition-colors z-20 shrink-0",
            isDragging && "bg-emerald-100 border-emerald-300"
          )}
        >
          <GripVertical size={14} className="text-neutral-400" />
        </div>

        {/* Preview Section */}
        <div
          style={{ width: `${100 - editorWidth}%` }}
          className="flex flex-col h-full bg-neutral-900 relative z-0"
        >
          <div className="absolute top-4 right-4 z-10 pointer-events-none">
            <span className="px-3 py-1 bg-black/50 text-white/80 text-xs font-medium rounded-full backdrop-blur-sm border border-white/10 shadow-lg">
              Live Preview
            </span>
          </div>
          <div className="flex-1 overflow-hidden">
            <Preview html={previewHTML} />
          </div>
        </div>
      </main>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-6">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
              <h2 className="text-xl font-bold text-neutral-800">GEM Syntax Help</h2>
              <button onClick={() => setShowHelp(false)} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-6 text-sm text-neutral-600 leading-relaxed">
              <section>
                <h3 className="font-bold text-neutral-800 mb-2">Slide Separator</h3>
                <p>Use four dashes on a line by themselves to separate slides:</p>
                <pre className="bg-neutral-100 p-3 rounded-lg mt-2 font-mono text-xs">----</pre>
              </section>
              
              <section>
                <h3 className="font-bold text-neutral-800 mb-2">Slide Attributes (3D Positioning)</h3>
                <p>Attributes are defined at the top of each slide using the <code>:key: value</code> syntax:</p>
                <pre className="bg-neutral-100 p-3 rounded-lg mt-2 font-mono text-xs">
                  :data-x: 1000<br/>
                  :data-y: 500<br/>
                  :data-z: -1000<br/>
                  :data-rotate-x: 45<br/>
                  :data-rotate-y: 90<br/>
                  :data-rotate-z: 180<br/>
                  :data-scale: 2
                </pre>
              </section>

              <section>
                <h3 className="font-bold text-neutral-800 mb-2">Content Styling</h3>
                <p>Basic reStructuredText/Markdown support:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li><code>Title\n=====</code> for H1</li>
                  <li><code>Title\n-----</code> for H2</li>
                  <li><code>**bold**</code> and <code>*italic*</code></li>
                  <li><code>* item</code> for lists</li>
                </ul>
              </section>
            </div>
            <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-100 flex justify-end">
              <button
                onClick={() => setShowHelp(false)}
                className="px-6 py-2 bg-neutral-800 text-white rounded-lg hover:bg-neutral-900 transition-colors font-semibold"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="px-6 py-2 bg-white border-t border-neutral-200 text-[10px] text-neutral-400 flex justify-between items-center shrink-0">
        <div>GEM: Ground Effect Machine v1.0.0</div>
        <div className="flex gap-4">
          <span>Slides: {presentation.slides.length}</span>
          <span>Mode: {editorMode.toUpperCase()}</span>
        </div>
      </footer>
    </div>
  );
}
