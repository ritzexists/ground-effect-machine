import React, { useRef, useState, useEffect } from 'react';
import { Upload, Bold, Italic, List, ListOrdered, Heading1, Heading2, Plus, Trash2, X, ChevronDown, ChevronRight, Play, Sigma } from 'lucide-react';

interface Slide {
  id: number;
  attributes: Record<string, string>;
  content: string;
}

interface VisualEditorProps {
  rstContent: string;
  onChange: (newContent: string) => void;
  onUploadImage: (filename: string, data: Uint8Array, type: string) => void;
  themeSettings: any;
  customCss: string;
  onCustomCssChange: (newCss: string) => void;
}

// Simple HTML to RST
const htmlToRst = (html: string): string => {
  const temp = document.createElement('div');
  temp.innerHTML = html;
  
  let rst = '';
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      rst += node.textContent;
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const tag = el.tagName.toLowerCase();
      
      if (tag === 'b' || tag === 'strong') {
        rst += '**';
        Array.from(el.childNodes).forEach(walk);
        rst += '**';
      } else if (tag === 'i' || tag === 'em') {
        rst += '*';
        Array.from(el.childNodes).forEach(walk);
        rst += '*';
      } else if (tag === 'h1') {
        const start = rst.length;
        Array.from(el.childNodes).forEach(walk);
        const text = rst.substring(start);
        rst += '\n' + '='.repeat(Math.max(text.length, 3)) + '\n';
      } else if (tag === 'h2') {
        const start = rst.length;
        Array.from(el.childNodes).forEach(walk);
        const text = rst.substring(start);
        rst += '\n' + '-'.repeat(Math.max(text.length, 3)) + '\n';
      } else if (tag === 'li') {
        const parent = el.parentElement;
        const prefix = (parent && parent.tagName.toLowerCase() === 'ol') ? '1. ' : '* ';
        rst += prefix;
        Array.from(el.childNodes).forEach(walk);
        rst += '\n';
      } else if (el.classList.contains('substep')) {
        rst += '\n.. class:: substep\n\n   ';
        const contentNodes = Array.from(el.childNodes).filter(n => !(n instanceof HTMLElement && n.classList.contains('substep-marker')));
        contentNodes.forEach(walk);
        rst += '\n';
      } else if (el.classList.contains('math-pill')) {
        const content = el.querySelector('.math-content')?.textContent || '';
        rst += `:math:\`${content}\``;
      } else if (tag === 'div' || tag === 'p' || tag === 'br') {
        Array.from(el.childNodes).forEach(walk);
        rst += '\n';
      } else {
        Array.from(el.childNodes).forEach(walk);
      }
    }
  };
  
  Array.from(temp.childNodes).forEach(walk);
  return rst.trim().replace(/\n{3,}/g, '\n\n');
};

// Simple RST to HTML
const rstToHtml = (rst: string): string => {
  if (!rst) return '';
  let html = rst
    .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.*?)\*/g, '<i>$1</i>')
    .replace(/^(.*?)\n={3,}$/gm, '<h1>$1</h1>')
    .replace(/^(.*?)\n-{3,}$/gm, '<h2>$1</h2>')
    .replace(/^\* (.*?)$/gm, '<li>$1</li>')
    .replace(/^\d+\. (.*?)$/gm, '<ol><li>$1</li></ol>')
    .replace(/\.\. class:: substep\n\n\s+(.*?)$/gm, '<div class="substep" style="display: flex; align-items: center; gap: 4px; color: #268bd2; font-style: italic;"><span class="substep-marker">▶</span> $1</div>')
    .replace(/:math:`(.*?)`/g, '<span class="math-pill" style="display: inline-flex; align-items: center; background: #073642; border: 1px solid #268bd2; border-radius: 999px; padding: 0 8px; margin: 0 2px; color: #268bd2;"><span style="font-family: serif; margin-right: 4px;">π</span><span class="math-content" style="font-family: monospace;">$1</span></span>')
    .replace(/\n/g, '<br>');
  
  // Clean up nested lists (very basic)
  html = html.replace(/<\/ol><br><ol>/g, '');
  
  return html;
};

function RichTextEditor({ initialContent, onChange }: { initialContent: string, onChange: (val: string) => void }) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState(() => rstToHtml(initialContent));

  useEffect(() => {
    // Only update if the content is significantly different to avoid cursor jumps
    const currentRst = htmlToRst(editorRef.current?.innerHTML || '');
    if (currentRst !== initialContent) {
      setHtml(rstToHtml(initialContent));
    }
  }, [initialContent]);

  const handleInput = () => {
    if (editorRef.current) {
      const newRst = htmlToRst(editorRef.current.innerHTML);
      onChange(newRst);
    }
  };

  const exec = (cmd: string, val?: string) => {
    document.execCommand(cmd, false, val);
    handleInput();
  };

  return (
    <div className="border border-solarized-base01 rounded-md overflow-hidden bg-solarized-base03">
      <div className="bg-solarized-base02 p-1 border-b border-solarized-base01 flex items-center space-x-1">
        <button onClick={() => exec('bold')} className="p-1.5 hover:bg-solarized-base01 text-solarized-base0 rounded" title="Bold"><Bold size={14} /></button>
        <button onClick={() => exec('italic')} className="p-1.5 hover:bg-solarized-base01 text-solarized-base0 rounded" title="Italic"><Italic size={14} /></button>
        <button onClick={() => exec('insertUnorderedList')} className="p-1.5 hover:bg-solarized-base01 text-solarized-base0 rounded" title="Bullet List"><List size={14} /></button>
        <button onClick={() => exec('insertOrderedList')} className="p-1.5 hover:bg-solarized-base01 text-solarized-base0 rounded" title="Numbered List"><ListOrdered size={14} /></button>
        <div className="w-px h-4 bg-solarized-base01 mx-1" />
        <button onClick={() => exec('formatBlock', 'h1')} className="p-1.5 hover:bg-solarized-base01 text-solarized-base0 rounded" title="Heading 1"><Heading1 size={14} /></button>
        <button onClick={() => exec('formatBlock', 'h2')} className="p-1.5 hover:bg-solarized-base01 text-solarized-base0 rounded" title="Heading 2"><Heading2 size={14} /></button>
        <div className="w-px h-4 bg-solarized-base01 mx-1" />
        <button 
          onClick={() => {
            const selection = window.getSelection();
            if (selection && selection.rangeCount > 0) {
              const range = selection.getRangeAt(0);
              const div = document.createElement('div');
              div.className = 'substep';
              div.style.display = 'flex';
              div.style.alignItems = 'center';
              div.style.gap = '4px';
              div.style.color = '#268bd2';
              div.style.fontStyle = 'italic';
              div.innerHTML = '<span class="substep-marker">▶</span> ';
              const text = document.createTextNode(selection.toString() || 'Substep content');
              div.appendChild(text);
              range.deleteContents();
              range.insertNode(div);
              handleInput();
            }
          }} 
          className="p-1.5 hover:bg-solarized-base01 text-solarized-base0 rounded" 
          title="Insert Substep"
        >
          <Play size={14} />
        </button>
        <button 
          onClick={() => {
            const selection = window.getSelection();
            if (selection && selection.rangeCount > 0) {
              const range = selection.getRangeAt(0);
              const span = document.createElement('span');
              span.className = 'math-pill';
              span.style.display = 'inline-flex';
              span.style.alignItems = 'center';
              span.style.background = '#073642';
              span.style.border = '1px solid #268bd2';
              span.style.borderRadius = '999px';
              span.style.padding = '0 8px';
              span.style.margin = '0 2px';
              span.style.color = '#268bd2';
              span.innerHTML = '<span style="font-family: serif; margin-right: 4px;">π</span><span class="math-content" style="font-family: monospace;">' + (selection.toString() || 'e=mc^2') + '</span>';
              range.deleteContents();
              range.insertNode(span);
              handleInput();
            }
          }} 
          className="p-1.5 hover:bg-solarized-base01 text-solarized-base0 rounded" 
          title="Insert Math"
        >
          <Sigma size={14} />
        </button>
      </div>
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        dangerouslySetInnerHTML={{ __html: html }}
        className="p-3 min-h-[120px] text-solarized-base0 text-sm focus:outline-none prose prose-invert max-w-none"
      />
    </div>
  );
}

const PREZENT_ATTRIBUTES = [
  'data-x', 'data-y', 'data-z', 
  'data-rotate', 'data-rotate-x', 'data-rotate-y', 'data-rotate-z',
  'data-scale', 'title', 'class', 'id',
  'data-perspective', 'data-transition-duration'
];

const STYLABLE_PROPS = [
  { name: 'Background Color', key: 'backgroundColor', prop: 'background-color' },
  { name: 'Text Color', key: 'textColor', prop: 'color' },
  { name: 'Font Family', key: 'fontFamily', prop: 'font-family' },
  { name: 'Heading Color', key: 'headingColor', prop: 'color', selector: 'h1, h2, h3, h4, h5, h6' },
  { name: 'Font Size', key: 'fontSize', prop: 'font-size' },
  { name: 'Line Height', key: 'lineHeight', prop: 'line-height' },
  { name: 'Slide Padding', key: 'slidePadding', prop: 'padding' },
  { name: 'Border Radius', key: 'borderRadius', prop: 'border-radius' },
  { name: 'Box Shadow', key: 'boxShadow', prop: 'box-shadow' },
];

export function VisualEditor({ rstContent, onChange, onUploadImage, themeSettings, customCss, onCustomCssChange }: VisualEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const targetSlideId = useRef<number | null>(null);
  const [addingAttrTo, setAddingAttrTo] = useState<number | null>(null);
  const [newAttrKey, setNewAttrKey] = useState('');
  const [expandedAttrs, setExpandedAttrs] = useState<Record<number, boolean>>({});
  const [expandedStyles, setExpandedStyles] = useState<Record<number, boolean>>({});
  const [addingStyleTo, setAddingStyleTo] = useState<number | null>(null);

  const toggleAttributes = (id: number) => {
    setExpandedAttrs(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleStyles = (id: number) => {
    setExpandedStyles(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || targetSlideId.current === null) return;
    
    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        const arrayBuffer = event.target.result as ArrayBuffer;
        const uint8Array = new Uint8Array(arrayBuffer);
        onUploadImage(file.name, uint8Array, file.type);
        
        // Append image directive to the slide content
        const imageDirective = `\n\n.. image:: images/${file.name}\n   :width: 100%`;
        handleContentChange(targetSlideId.current!, slides.find(s => s.id === targetSlideId.current!)?.content + imageDirective);
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const triggerUpload = (id: number) => {
    targetSlideId.current = id;
    fileInputRef.current?.click();
  };
  // Simple parser
  const parseSlides = (rst: string): Slide[] => {
    const blocks = rst.split(/^\s*----\s*$/m);
    return blocks.map((block, i) => {
      const lines = block.trim().split('\n');
      const attributes: Record<string, string> = {};
      const contentLines: string[] = [];
      
      let inAttributes = true;
      for (const line of lines) {
        if (inAttributes && line.startsWith(':') && line.includes(': ')) {
          const parts = line.split(': ');
          const key = parts[0].substring(1);
          const value = parts[1];
          attributes[key] = value;
        } else {
          inAttributes = false;
          contentLines.push(line);
        }
      }
      
      return {
        id: i,
        attributes,
        content: contentLines.join('\n').trim()
      };
    });
  };

  const serializeSlides = (slides: Slide[]): string => {
    return slides.map(slide => {
      let block = '';
      for (const [key, value] of Object.entries(slide.attributes)) {
        block += `:${key}: ${value}\n`;
      }
      if (Object.keys(slide.attributes).length > 0) {
        block += '\n';
      }
      block += slide.content;
      return block;
    }).join('\n\n----\n\n');
  };

  const slides = parseSlides(rstContent);

  const handleContentChange = (id: number, newContent: string) => {
    const newSlides = slides.map(s => s.id === id ? { ...s, content: newContent } : s);
    onChange(serializeSlides(newSlides));
  };

  const handleAttributeChange = (id: number, key: string, newValue: string) => {
    const newSlides = slides.map(s => {
      if (s.id === id) {
        const newAttrs = { ...s.attributes };
        if (newValue === '') {
          delete newAttrs[key];
        } else {
          newAttrs[key] = newValue;
        }
        return { ...s, attributes: newAttrs };
      }
      return s;
    });
    onChange(serializeSlides(newSlides));
  };

  const addSlide = (afterId?: number) => {
    const newSlide = { id: Date.now(), attributes: {}, content: "New Slide\n---------" };
    if (afterId !== undefined) {
      const index = slides.findIndex(s => s.id === afterId);
      const newSlides = [...slides];
      newSlides.splice(index + 1, 0, newSlide);
      onChange(serializeSlides(newSlides));
    } else {
      const newSlides = [...slides, newSlide];
      onChange(serializeSlides(newSlides));
    }
  };

  const removeSlide = (id: number) => {
    if (slides.length <= 1) return;
    const newSlides = slides.filter(s => s.id !== id);
    onChange(serializeSlides(newSlides));
  };

  const applyStyleOverride = (slideId: number, propKey: string, value: string) => {
    const prop = STYLABLE_PROPS.find(p => p.key === propKey);
    if (!prop) return;

    // Generate a class name
    const cleanValue = value.replace(/[^a-z0-9]/gi, '-').toLowerCase();
    const className = `style-${prop.key.toLowerCase()}-${cleanValue}`;

    // Add to CSS if not exists
    if (!customCss.includes(`.${className}`)) {
      const newRule = `\n.${className} { ${prop.prop}: ${value} !important; }\n`;
      if (prop.selector) {
        // Also add the base class rule if it's a heading color
        onCustomCssChange(customCss + newRule + `.${className} h1, .${className} h2, .${className} h3 { ${prop.prop}: ${value} !important; }\n`);
      } else {
        onCustomCssChange(customCss + newRule);
      }
    }

    // Add class to slide, replacing any existing override for this property
    const slide = slides.find(s => s.id === slideId);
    if (slide) {
      const currentClasses = (slide.attributes['class'] || '').split(' ');
      const prefix = `style-${prop.key.toLowerCase()}-`;
      const filteredClasses = currentClasses.filter(c => c && !c.startsWith(prefix));
      const newClasses = [...filteredClasses, className].join(' ').trim();
      handleAttributeChange(slideId, 'class', newClasses);
    }
    setAddingStyleTo(null);
  };

  const removeStyleOverride = (slideId: number, className: string) => {
    const slide = slides.find(s => s.id === slideId);
    if (slide) {
      const currentClasses = slide.attributes['class'] || '';
      const newClasses = currentClasses.split(' ').filter(c => c !== className).join(' ');
      handleAttributeChange(slideId, 'class', newClasses);
    }
  };

  return (
    <div className="p-4 h-full overflow-y-auto bg-solarized-base03">
      <div className="max-w-3xl mx-auto space-y-6">
        {slides.map((slide, i) => (
          <div key={slide.id} className="bg-solarized-base02 border border-solarized-base01 rounded-lg shadow-sm overflow-hidden">
            <div className="bg-solarized-base03 px-4 py-2 border-b border-solarized-base01 flex justify-between items-center">
              <span className="font-semibold text-solarized-base1">Slide {i + 1}</span>
              <button 
                onClick={() => removeSlide(slide.id)}
                className="text-solarized-red hover:opacity-80 text-sm font-medium"
                disabled={slides.length <= 1}
              >
                Delete
              </button>
            </div>
            
            <div className="p-4 space-y-4">
              {/* Attributes */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <button 
                    onClick={() => toggleAttributes(slide.id)}
                    className="flex items-center space-x-1 text-xs font-semibold text-solarized-base01 uppercase hover:text-solarized-base1 transition-colors"
                  >
                    {expandedAttrs[slide.id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    <span>Attributes ({Object.keys(slide.attributes).filter(k => k !== 'class' && k !== 'id').length})</span>
                  </button>
                  <div className="flex items-center space-x-2">
                    {addingAttrTo === slide.id ? (
                      <div className="flex items-center space-x-1 animate-in fade-in slide-in-from-right-2 duration-200">
                        <select
                          autoFocus
                          value={newAttrKey}
                          onChange={(e) => {
                            const key = e.target.value;
                            if (key) {
                              handleAttributeChange(slide.id, key, "0");
                              setAddingAttrTo(null);
                              setNewAttrKey('');
                              // Auto-expand if it was collapsed
                              if (!expandedAttrs[slide.id]) toggleAttributes(slide.id);
                            }
                          }}
                          className="w-32 border border-solarized-base01 bg-solarized-base03 text-solarized-base0 rounded px-2 py-0.5 text-xs focus:outline-none focus:border-solarized-blue"
                        >
                          <option value="">Select Attribute</option>
                          {PREZENT_ATTRIBUTES.filter(attr => !slide.attributes[attr] && attr !== 'class' && attr !== 'id').map(attr => (
                            <option key={attr} value={attr}>{attr}</option>
                          ))}
                        </select>
                        <button 
                          onClick={() => setAddingAttrTo(null)}
                          className="p-1 bg-solarized-base01 text-white rounded hover:bg-opacity-80 transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => setAddingAttrTo(slide.id)}
                        className="flex items-center space-x-1 text-xs text-solarized-blue hover:opacity-80"
                      >
                        <Plus size={12} />
                        <span>Add Attribute</span>
                      </button>
                    )}
                  </div>
                </div>
                
                {expandedAttrs[slide.id] && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar animate-in slide-in-from-top-2 duration-200">
                    {Object.entries(slide.attributes).filter(([k]) => k !== 'class' && k !== 'id').length === 0 ? (
                      <div className="col-span-full py-2 text-center border border-dashed border-solarized-base01 rounded text-xs text-solarized-base01 italic">
                        No attributes defined
                      </div>
                    ) : (
                      Object.entries(slide.attributes).filter(([k]) => k !== 'class' && k !== 'id').map(([key, value]) => (
                        <div key={key} className="grid grid-cols-[minmax(60px,90px)_1fr_auto] items-center gap-2 group p-1 hover:bg-solarized-base03 rounded transition-colors">
                          <span className="text-[10px] font-mono text-solarized-base01 truncate leading-none" title={key}>{key}:</span>
                          <input
                            type="text"
                            value={value}
                            onChange={(e) => handleAttributeChange(slide.id, key, e.target.value)}
                            className="w-full border border-solarized-base01 bg-solarized-base03 text-solarized-base0 rounded px-2 py-1 text-xs focus:outline-none focus:border-solarized-blue min-w-0"
                          />
                          <button 
                            onClick={() => handleAttributeChange(slide.id, key, '')}
                            className="opacity-0 group-hover:opacity-100 p-1 text-solarized-base01 hover:text-solarized-red transition-opacity shrink-0"
                            title="Remove attribute"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Custom Style */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <button 
                    onClick={() => toggleStyles(slide.id)}
                    className="flex items-center space-x-1 text-xs font-semibold text-solarized-base01 uppercase hover:text-solarized-base1 transition-colors"
                  >
                    {expandedStyles[slide.id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    <span>Custom Style</span>
                  </button>
                </div>
                
                {expandedStyles[slide.id] && (
                  <div className="space-y-2 p-2 border border-solarized-base01 rounded bg-solarized-base03 animate-in slide-in-from-top-2 duration-200">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-bold text-solarized-base01 uppercase">Overrides</span>
                      {addingStyleTo === slide.id ? (
                        <div className="flex items-center space-x-1">
                          <select 
                            autoFocus
                            className="text-[10px] bg-solarized-base02 border border-solarized-base01 rounded px-1 py-0.5 text-solarized-base1"
                            onChange={(e) => {
                              const key = e.target.value;
                              if (key) {
                                const val = prompt(`Enter value for ${STYLABLE_PROPS.find(p => p.key === key)?.name}:`, themeSettings[key]);
                                if (val) applyStyleOverride(slide.id, key, val);
                                setAddingStyleTo(null);
                              }
                            }}
                            value=""
                          >
                            <option value="" disabled>Select Property...</option>
                            {STYLABLE_PROPS.map(p => (
                              <option key={p.key} value={p.key}>{p.name}</option>
                            ))}
                          </select>
                          <button onClick={() => setAddingStyleTo(null)} className="text-solarized-base01 hover:text-solarized-red"><X size={12} /></button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => setAddingStyleTo(slide.id)}
                          className="text-[10px] text-solarized-blue hover:underline"
                        >
                          + Add Override
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1 mb-2">
                      {(slide.attributes['class'] || '').split(' ').filter(c => c.startsWith('style-')).map(c => (
                        <div key={c} className="flex items-center space-x-1 bg-solarized-base02 border border-solarized-base01 px-1.5 py-0.5 rounded text-[9px] text-solarized-base1">
                          <span>{c.replace('style-', '').replace(/-/g, ' ')}</span>
                          <button 
                            onClick={() => removeStyleOverride(slide.id, c)}
                            className="text-solarized-base01 hover:text-solarized-red"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-[60px_1fr] items-center gap-2">
                      <span className="text-[10px] font-mono text-solarized-base01">Class:</span>
                      <input
                        type="text"
                        placeholder="e.g. my-custom-class"
                        value={slide.attributes['class'] || ''}
                        onChange={(e) => handleAttributeChange(slide.id, 'class', e.target.value)}
                        className="w-full border border-solarized-base01 bg-solarized-base02 text-solarized-base0 rounded px-2 py-1 text-xs focus:outline-none focus:border-solarized-blue"
                      />
                    </div>
                    <div className="grid grid-cols-[60px_1fr] items-center gap-2">
                      <span className="text-[10px] font-mono text-solarized-base01">ID:</span>
                      <input
                        type="text"
                        placeholder="e.g. slide-id"
                        value={slide.attributes['id'] || ''}
                        onChange={(e) => handleAttributeChange(slide.id, 'id', e.target.value)}
                        className="w-full border border-solarized-base01 bg-solarized-base02 text-solarized-base0 rounded px-2 py-1 text-xs focus:outline-none focus:border-solarized-blue"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Content */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-semibold text-solarized-base01 uppercase">Content</span>
                  <div className="flex items-center space-x-3">
                    <button 
                      onClick={() => triggerUpload(slide.id)}
                      className="tour-visual-add-image flex items-center space-x-1 text-xs text-solarized-blue hover:opacity-80"
                    >
                      <Upload size={12} />
                      <span>+ Add Image</span>
                    </button>
                    <button 
                      onClick={() => addSlide(slide.id)}
                      className="flex items-center space-x-1 text-xs text-solarized-blue hover:opacity-80"
                      title="Insert Slide After"
                    >
                      <Plus size={12} />
                      <span>Enter New Slide</span>
                    </button>
                  </div>
                </div>
                <RichTextEditor 
                  initialContent={slide.content} 
                  onChange={(val) => handleContentChange(slide.id, val)} 
                />
              </div>
            </div>
          </div>
        ))}
        
        <button 
          onClick={() => addSlide()}
          className="w-full py-3 border-2 border-dashed border-solarized-base01 rounded-lg text-solarized-base0 font-medium hover:bg-solarized-base02 hover:border-solarized-base0 transition-colors"
        >
          + Add New Slide
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleFileChange} 
        />
      </div>
    </div>
  );
}
