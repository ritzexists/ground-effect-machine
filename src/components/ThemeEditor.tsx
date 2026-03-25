import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Bold, Italic } from 'lucide-react';

interface ThemeSettings {
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  headingColor: string;
  fontSize: string;
  lineHeight: string;
  slidePadding: string;
  headingWeight: string;
  bodyWeight: string;
  headingMargin: string;
  borderRadius: string;
  boxShadow: string;
  codeBackground: string;
  codeTextColor: string;
  codePadding: string;
  codeFontFamily: string;
  syntax_hll: string;
  syntax_c: string;
  syntax_err: string;
  syntax_k: string;
  syntax_o: string;
  syntax_cm: string;
  syntax_cp: string;
  syntax_c1: string;
  syntax_cs: string;
  syntax_gd: string;
  syntax_gr: string;
  syntax_gh: string;
  syntax_gi: string;
  syntax_go: string;
  syntax_gp: string;
  syntax_gu: string;
  syntax_gt: string;
  syntax_kc: string;
  syntax_kd: string;
  syntax_kn: string;
  syntax_kp: string;
  syntax_kr: string;
  syntax_kt: string;
  syntax_m: string;
  syntax_s: string;
  syntax_na: string;
  syntax_nb: string;
  syntax_nc: string;
  syntax_no: string;
  syntax_nd: string;
  syntax_ni: string;
  syntax_ne: string;
  syntax_nf: string;
  syntax_nl: string;
  syntax_nn: string;
  syntax_nt: string;
  syntax_nv: string;
  syntax_ow: string;
  syntax_w: string;
  syntax_mf: string;
  syntax_mh: string;
  syntax_mi: string;
  syntax_mo: string;
  syntax_sb: string;
  syntax_sc: string;
  syntax_sd: string;
  syntax_s2: string;
  syntax_se: string;
  syntax_sh: string;
  syntax_si: string;
  syntax_sx: string;
  syntax_sr: string;
  syntax_s1: string;
  syntax_ss: string;
  syntax_bp: string;
  syntax_vc: string;
  syntax_vg: string;
  syntax_vi: string;
  syntax_il: string;
  syntax_ge: string;
  syntax_gs: string;
  syntax_bold: string[];
  syntax_italic: string[];
  backgroundImage: string;
  foregroundImage: string;
}

interface ThemeEditorProps {
  settings: ThemeSettings;
  onChange: (settings: ThemeSettings) => void;
  mediaFiles: { name: string; data: Uint8Array; type: string }[];
}

const FONTS = [
  { name: 'Sans Serif', value: 'sans-serif' },
  { name: 'Serif', value: 'serif' },
  { name: 'Monospace', value: 'monospace' },
  { name: 'Inter', value: "'Inter', sans-serif" },
  { name: 'Roboto', value: "'Roboto', sans-serif" },
  { name: 'Space Grotesk', value: "'Space Grotesk', sans-serif" },
  { name: 'Outfit', value: "'Outfit', sans-serif" },
  { name: 'Playfair Display', value: "'Playfair Display', serif" },
];

const CODE_FONTS = [
  { name: 'Monospace', value: 'monospace' },
  { name: 'JetBrains Mono', value: "'JetBrains Mono', monospace" },
  { name: 'Fira Code', value: "'Fira Code', monospace" },
  { name: 'IBM Plex Mono', value: "'IBM Plex Mono', monospace" },
  { name: 'Source Code Pro', value: "'Source Code Pro', monospace" },
];

export function ThemeEditor({ settings, onChange, mediaFiles }: ThemeEditorProps) {
  const [syntaxExpanded, setSyntaxExpanded] = useState(false);

  const handleChange = (key: keyof ThemeSettings, value: any) => {
    onChange({ ...settings, [key]: value });
  };

  const toggleStyle = (styleKey: 'syntax_bold' | 'syntax_italic', tokenKey: string) => {
    const current = settings[styleKey] || [];
    const next = current.includes(tokenKey) 
      ? current.filter(k => k !== tokenKey)
      : [...current, tokenKey];
    handleChange(styleKey, next);
  };

  // Helper to parse box shadow string
  // Format: x y blur spread color
  const parseBoxShadow = (shadow: string) => {
    if (!shadow || shadow === 'none') {
      return { x: 0, y: 0, blur: 0, spread: 0, color: '#000000', opacity: 0.5 };
    }
    
    const parts = shadow.split(' ');
    // Very basic parser, assuming "0px 10px 30px 0px rgba(0,0,0,0.5)"
    // or similar standard formats
    const x = parseInt(parts[0]) || 0;
    const y = parseInt(parts[1]) || 0;
    const blur = parseInt(parts[2]) || 0;
    const spread = parts.length > 4 ? parseInt(parts[3]) || 0 : 0;
    const colorPart = parts[parts.length - 1];
    
    let color = '#000000';
    let opacity = 0.5;
    
    if (colorPart.startsWith('rgba')) {
      const match = colorPart.match(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/);
      if (match) {
        const r = parseInt(match[1]).toString(16).padStart(2, '0');
        const g = parseInt(match[2]).toString(16).padStart(2, '0');
        const b = parseInt(match[3]).toString(16).padStart(2, '0');
        color = `#${r}${g}${b}`;
        opacity = parseFloat(match[4]);
      }
    } else if (colorPart.startsWith('#')) {
      color = colorPart;
      opacity = 1;
    }

    return { x, y, blur, spread, color, opacity };
  };

  const shadow = parseBoxShadow(settings.boxShadow);

  const updateShadow = (updates: Partial<ReturnType<typeof parseBoxShadow>>) => {
    const s = { ...shadow, ...updates };
    const r = parseInt(s.color.slice(1, 3), 16);
    const g = parseInt(s.color.slice(3, 5), 16);
    const b = parseInt(s.color.slice(5, 7), 16);
    const newShadow = `${s.x}px ${s.y}px ${s.blur}px ${s.spread}px rgba(${r}, ${g}, ${b}, ${s.opacity})`;
    handleChange('boxShadow', newShadow);
  };

  return (
    <div className="p-6 space-y-8 bg-solarized-base03 text-solarized-base0 h-full overflow-y-auto pb-20">
      <h2 className="text-xl font-semibold text-solarized-base1 mb-4">Theme Settings</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
        {/* Global Images Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-solarized-blue uppercase tracking-wider">Global Images</h3>
          
          <datalist id="media-list">
            {mediaFiles.map(f => (
              <option key={f.name} value={`images/${f.name}`} />
            ))}
          </datalist>

          <div>
            <label className="block text-xs font-medium mb-1 text-solarized-base01">Background Image URL</label>
            <div className="flex flex-col space-y-2">
              <div className="flex space-x-2">
                <input 
                  type="text" 
                  list="media-list"
                  value={settings.backgroundImage}
                  onChange={(e) => handleChange('backgroundImage', e.target.value)}
                  placeholder="e.g. images/bg.png"
                  className="flex-1 bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 text-xs text-solarized-base1"
                />
                {mediaFiles.length > 0 ? (
                  <select 
                    className="bg-solarized-base02 border border-solarized-base01 rounded px-1 py-1 text-[10px] text-solarized-base1 max-w-[120px]"
                    onChange={(e) => {
                      if (e.target.value) handleChange('backgroundImage', `images/${e.target.value}`);
                    }}
                    value=""
                  >
                    <option value="" disabled>Pick from media...</option>
                    {mediaFiles.map(f => (
                      <option key={f.name} value={f.name}>{f.name}</option>
                    ))}
                  </select>
                ) : (
                  <div className="text-[10px] text-solarized-base01 italic flex items-center px-2 border border-solarized-base01 rounded bg-solarized-base03">
                    No media uploaded
                  </div>
                )}
              </div>
              <p className="text-[10px] text-solarized-base01">Appears behind all slides. Use `:class: bg` in RST.</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1 text-solarized-base01">Foreground Image URL</label>
            <div className="flex flex-col space-y-2">
              <div className="flex space-x-2">
                <input 
                  type="text" 
                  list="media-list"
                  value={settings.foregroundImage}
                  onChange={(e) => handleChange('foregroundImage', e.target.value)}
                  placeholder="e.g. images/fg.png"
                  className="flex-1 bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 text-xs text-solarized-base1"
                />
                {mediaFiles.length > 0 ? (
                  <select 
                    className="bg-solarized-base02 border border-solarized-base01 rounded px-1 py-1 text-[10px] text-solarized-base1 max-w-[120px]"
                    onChange={(e) => {
                      if (e.target.value) handleChange('foregroundImage', `images/${e.target.value}`);
                    }}
                    value=""
                  >
                    <option value="" disabled>Pick from media...</option>
                    {mediaFiles.map(f => (
                      <option key={f.name} value={f.name}>{f.name}</option>
                    ))}
                  </select>
                ) : (
                  <div className="text-[10px] text-solarized-base01 italic flex items-center px-2 border border-solarized-base01 rounded bg-solarized-base03">
                    No media uploaded
                  </div>
                )}
              </div>
              <p className="text-[10px] text-solarized-base01">Appears in front of all slides. Use `:class: fg` in RST.</p>
            </div>
          </div>
        </div>

        {/* Colors Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-solarized-blue uppercase tracking-wider">Colors</h3>
          
          <div>
            <label className="block text-xs font-medium mb-1 text-solarized-base01">Background Color</label>
            <div className="flex items-center space-x-2">
              <input 
                type="color" 
                value={settings.backgroundColor}
                onChange={(e) => handleChange('backgroundColor', e.target.value)}
                className="w-8 h-8 rounded border border-solarized-base01 bg-transparent cursor-pointer"
              />
              <input 
                type="text" 
                value={settings.backgroundColor}
                onChange={(e) => handleChange('backgroundColor', e.target.value)}
                className="bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 flex-1 text-xs text-solarized-base1"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1 text-solarized-base01">Text Color</label>
            <div className="flex items-center space-x-2">
              <input 
                type="color" 
                value={settings.textColor}
                onChange={(e) => handleChange('textColor', e.target.value)}
                className="w-8 h-8 rounded border border-solarized-base01 bg-transparent cursor-pointer"
              />
              <input 
                type="text" 
                value={settings.textColor}
                onChange={(e) => handleChange('textColor', e.target.value)}
                className="bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 flex-1 text-xs text-solarized-base1"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1 text-solarized-base01">Heading Color</label>
            <div className="flex items-center space-x-2">
              <input 
                type="color" 
                value={settings.headingColor}
                onChange={(e) => handleChange('headingColor', e.target.value)}
                className="w-8 h-8 rounded border border-solarized-base01 bg-transparent cursor-pointer"
              />
              <input 
                type="text" 
                value={settings.headingColor}
                onChange={(e) => handleChange('headingColor', e.target.value)}
                className="bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 flex-1 text-xs text-solarized-base1"
              />
            </div>
          </div>
        </div>

        {/* Global Layout Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-solarized-blue uppercase tracking-wider">Global Layout</h3>
          
          <div>
            <label className="block text-xs font-medium mb-1 text-solarized-base01">Font Family</label>
            <div className="space-y-2">
              <select 
                value={settings.fontFamily}
                onChange={(e) => handleChange('fontFamily', e.target.value)}
                className="w-full bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 text-xs text-solarized-base1"
              >
                {FONTS.map(f => (
                  <option key={f.value} value={f.value}>{f.name}</option>
                ))}
              </select>
              <div 
                className="p-2 bg-solarized-base02 rounded border border-solarized-base01 text-sm truncate"
                style={{ fontFamily: settings.fontFamily }}
              >
                The quick brown fox jumps over the lazy dog.
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1 text-solarized-base01">Base Font Size</label>
              <input 
                type="text" 
                value={settings.fontSize}
                onChange={(e) => handleChange('fontSize', e.target.value)}
                placeholder="e.g. 24px"
                className="w-full bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 text-xs text-solarized-base1"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-solarized-base01">Line Height</label>
              <input 
                type="text" 
                value={settings.lineHeight}
                onChange={(e) => handleChange('lineHeight', e.target.value)}
                placeholder="e.g. 1.5"
                className="w-full bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 text-xs text-solarized-base1"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1 text-solarized-base01">Slide Padding</label>
            <input 
              type="text" 
              value={settings.slidePadding}
              onChange={(e) => handleChange('slidePadding', e.target.value)}
              placeholder="e.g. 40px"
              className="w-full bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 text-xs text-solarized-base1"
            />
          </div>
        </div>

        {/* Typography Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-solarized-blue uppercase tracking-wider">Typography</h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1 text-solarized-base01">Heading Weight</label>
              <select 
                value={settings.headingWeight}
                onChange={(e) => handleChange('headingWeight', e.target.value)}
                className="w-full bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 text-xs text-solarized-base1"
              >
                <option value="300">Light</option>
                <option value="400">Normal</option>
                <option value="600">Semi-Bold</option>
                <option value="700">Bold</option>
                <option value="900">Black</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-solarized-base01">Body Weight</label>
              <select 
                value={settings.bodyWeight}
                onChange={(e) => handleChange('bodyWeight', e.target.value)}
                className="w-full bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 text-xs text-solarized-base1"
              >
                <option value="300">Light</option>
                <option value="400">Normal</option>
                <option value="600">Semi-Bold</option>
                <option value="700">Bold</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1 text-solarized-base01">Heading Margin Bottom</label>
            <input 
              type="text" 
              value={settings.headingMargin}
              onChange={(e) => handleChange('headingMargin', e.target.value)}
              placeholder="e.g. 20px"
              className="w-full bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 text-xs text-solarized-base1"
            />
          </div>
        </div>

        {/* Visual Accents Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-solarized-blue uppercase tracking-wider">Visual Accents</h3>
          
          <div>
            <label className="block text-xs font-medium mb-1 text-solarized-base01">Slide Border Radius</label>
            <input 
              type="text" 
              value={settings.borderRadius}
              onChange={(e) => handleChange('borderRadius', e.target.value)}
              placeholder="e.g. 10px"
              className="w-full bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 text-xs text-solarized-base1"
            />
          </div>

          <div className="space-y-3 p-3 bg-solarized-base02 rounded border border-solarized-base01">
            <label className="block text-xs font-bold text-solarized-base1 uppercase tracking-tight">Slide Box Shadow</label>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-medium mb-1 text-solarized-base01 uppercase">Offset X</label>
                <input 
                  type="range" min="-50" max="50" value={shadow.x}
                  onChange={(e) => updateShadow({ x: parseInt(e.target.value) })}
                  className="w-full h-1 bg-solarized-base03 rounded-lg appearance-none cursor-pointer accent-solarized-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium mb-1 text-solarized-base01 uppercase">Offset Y</label>
                <input 
                  type="range" min="-50" max="50" value={shadow.y}
                  onChange={(e) => updateShadow({ y: parseInt(e.target.value) })}
                  className="w-full h-1 bg-solarized-base03 rounded-lg appearance-none cursor-pointer accent-solarized-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium mb-1 text-solarized-base01 uppercase">Blur</label>
                <input 
                  type="range" min="0" max="100" value={shadow.blur}
                  onChange={(e) => updateShadow({ blur: parseInt(e.target.value) })}
                  className="w-full h-1 bg-solarized-base03 rounded-lg appearance-none cursor-pointer accent-solarized-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium mb-1 text-solarized-base01 uppercase">Spread</label>
                <input 
                  type="range" min="-50" max="50" value={shadow.spread}
                  onChange={(e) => updateShadow({ spread: parseInt(e.target.value) })}
                  className="w-full h-1 bg-solarized-base03 rounded-lg appearance-none cursor-pointer accent-solarized-blue"
                />
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <label className="block text-[10px] font-medium mb-1 text-solarized-base01 uppercase">Shadow Color</label>
                <div className="flex items-center space-x-2">
                  <input 
                    type="color" value={shadow.color}
                    onChange={(e) => updateShadow({ color: e.target.value })}
                    className="w-6 h-6 rounded border border-solarized-base01 bg-transparent cursor-pointer"
                  />
                  <input 
                    type="text" value={shadow.color}
                    onChange={(e) => updateShadow({ color: e.target.value })}
                    className="bg-solarized-base03 border border-solarized-base01 rounded px-2 py-0.5 flex-1 text-[10px] text-solarized-base1"
                  />
                </div>
              </div>
              <div className="w-24">
                <label className="block text-[10px] font-medium mb-1 text-solarized-base01 uppercase">Opacity</label>
                <input 
                  type="range" min="0" max="1" step="0.01" value={shadow.opacity}
                  onChange={(e) => updateShadow({ opacity: parseFloat(e.target.value) })}
                  className="w-full h-1 bg-solarized-base03 rounded-lg appearance-none cursor-pointer accent-solarized-blue"
                />
              </div>
            </div>
            
            <div className="text-[10px] font-mono text-solarized-base01 bg-solarized-base03 p-1 rounded border border-solarized-base01 truncate">
              {settings.boxShadow}
            </div>
          </div>
        </div>

        {/* Code Blocks Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-solarized-blue uppercase tracking-wider">Code Blocks</h3>
          
          <div>
            <label className="block text-xs font-medium mb-1 text-solarized-base01">Code Background</label>
            <div className="flex items-center space-x-2">
              <input 
                type="color" 
                value={settings.codeBackground}
                onChange={(e) => handleChange('codeBackground', e.target.value)}
                className="w-8 h-8 rounded border border-solarized-base01 bg-transparent cursor-pointer"
              />
              <input 
                type="text" 
                value={settings.codeBackground}
                onChange={(e) => handleChange('codeBackground', e.target.value)}
                className="bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 flex-1 text-xs text-solarized-base1"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1 text-solarized-base01">Code Text Color</label>
            <div className="flex items-center space-x-2">
              <input 
                type="color" 
                value={settings.codeTextColor}
                onChange={(e) => handleChange('codeTextColor', e.target.value)}
                className="w-8 h-8 rounded border border-solarized-base01 bg-transparent cursor-pointer"
              />
              <input 
                type="text" 
                value={settings.codeTextColor}
                onChange={(e) => handleChange('codeTextColor', e.target.value)}
                className="bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 flex-1 text-xs text-solarized-base1"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1 text-solarized-base01">Code Font Family</label>
            <div className="space-y-2">
              <select 
                value={settings.codeFontFamily}
                onChange={(e) => handleChange('codeFontFamily', e.target.value)}
                className="w-full bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 text-xs text-solarized-base1"
              >
                {CODE_FONTS.map(f => (
                  <option key={f.value} value={f.value}>{f.name}</option>
                ))}
              </select>
              <div 
                className="p-2 bg-solarized-base02 rounded border border-solarized-base01 text-[10px] truncate"
                style={{ fontFamily: settings.codeFontFamily }}
              >
                const gem = () =&gt; "Ground Effect Machine";
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1 text-solarized-base01">Code Padding</label>
            <input 
              type="text" 
              value={settings.codePadding}
              onChange={(e) => handleChange('codePadding', e.target.value)}
              placeholder="e.g. 15px"
              className="w-full bg-solarized-base02 border border-solarized-base01 rounded px-2 py-1 text-xs text-solarized-base1"
            />
          </div>
        </div>

        {/* Syntax Highlighting Section */}
        <div className="space-y-4 col-span-full">
          <button 
            onClick={() => setSyntaxExpanded(!syntaxExpanded)}
            className="flex items-center space-x-2 w-full text-left group"
          >
            <div className="flex-1 h-px bg-solarized-base01 group-hover:bg-solarized-blue transition-colors"></div>
            <div className="flex items-center space-x-1 text-sm font-bold text-solarized-blue uppercase tracking-wider">
              {syntaxExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              <span>Syntax Highlighting</span>
            </div>
            <div className="flex-1 h-px bg-solarized-base01 group-hover:bg-solarized-blue transition-colors"></div>
          </button>
          
          {syntaxExpanded && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
              {[
                { label: 'Highlight', key: 'syntax_hll' },
                { label: 'Comment', key: 'syntax_c' },
                { label: 'Error', key: 'syntax_err' },
                { label: 'Keyword', key: 'syntax_k' },
                { label: 'Operator', key: 'syntax_o' },
                { label: 'Comment (Multi)', key: 'syntax_cm' },
                { label: 'Comment (Pre)', key: 'syntax_cp' },
                { label: 'Comment (Single)', key: 'syntax_c1' },
                { label: 'Comment (Spec)', key: 'syntax_cs' },
                { label: 'Deleted', key: 'syntax_gd' },
                { label: 'Error (Gen)', key: 'syntax_gr' },
                { label: 'Heading', key: 'syntax_gh' },
                { label: 'Inserted', key: 'syntax_gi' },
                { label: 'Output', key: 'syntax_go' },
                { label: 'Prompt', key: 'syntax_gp' },
                { label: 'Subheading', key: 'syntax_gu' },
                { label: 'Traceback', key: 'syntax_gt' },
                { label: 'Keyword (Const)', key: 'syntax_kc' },
                { label: 'Keyword (Decl)', key: 'syntax_kd' },
                { label: 'Keyword (NS)', key: 'syntax_kn' },
                { label: 'Keyword (Pseudo)', key: 'syntax_kp' },
                { label: 'Keyword (Res)', key: 'syntax_kr' },
                { label: 'Keyword (Type)', key: 'syntax_kt' },
                { label: 'Number', key: 'syntax_m' },
                { label: 'String', key: 'syntax_s' },
                { label: 'Attribute', key: 'syntax_na' },
                { label: 'Builtin', key: 'syntax_nb' },
                { label: 'Class', key: 'syntax_nc' },
                { label: 'Constant', key: 'syntax_no' },
                { label: 'Decorator', key: 'syntax_nd' },
                { label: 'Entity', key: 'syntax_ni' },
                { label: 'Exception', key: 'syntax_ne' },
                { label: 'Function', key: 'syntax_nf' },
                { label: 'Label', key: 'syntax_nl' },
                { label: 'Namespace', key: 'syntax_nn' },
                { label: 'Tag', key: 'syntax_nt' },
                { label: 'Variable', key: 'syntax_nv' },
                { label: 'Operator (Word)', key: 'syntax_ow' },
                { label: 'Whitespace', key: 'syntax_w' },
                { label: 'Float', key: 'syntax_mf' },
                { label: 'Hex', key: 'syntax_mh' },
                { label: 'Integer', key: 'syntax_mi' },
                { label: 'Octal', key: 'syntax_mo' },
                { label: 'Backtick', key: 'syntax_sb' },
                { label: 'Char', key: 'syntax_sc' },
                { label: 'Docstring', key: 'syntax_sd' },
                { label: 'Double Quote', key: 'syntax_s2' },
                { label: 'Escape', key: 'syntax_se' },
                { label: 'Heredoc', key: 'syntax_sh' },
                { label: 'Interpolation', key: 'syntax_si' },
                { label: 'Other String', key: 'syntax_sx' },
                { label: 'Regex', key: 'syntax_sr' },
                { label: 'Single Quote', key: 'syntax_s1' },
                { label: 'Symbol', key: 'syntax_ss' },
                { label: 'Builtin (Pseudo)', key: 'syntax_bp' },
                { label: 'Variable (Class)', key: 'syntax_vc' },
                { label: 'Variable (Global)', key: 'syntax_vg' },
                { label: 'Variable (Inst)', key: 'syntax_vi' },
                { label: 'Integer (Long)', key: 'syntax_il' },
                { label: 'Emphasis', key: 'syntax_ge' },
                { label: 'Strong', key: 'syntax_gs' },
              ].map((item) => (
                <div key={item.key} className="flex flex-col space-y-1 bg-solarized-base03/50 p-1.5 rounded border border-solarized-base01/50">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] font-medium text-solarized-base01 uppercase truncate" title={item.label}>{item.label}</label>
                    <div className="flex items-center space-x-1">
                      <button 
                        onClick={() => toggleStyle('syntax_bold', item.key)}
                        className={`p-0.5 rounded transition-colors ${settings.syntax_bold?.includes(item.key) ? 'bg-solarized-blue text-solarized-base3' : 'text-solarized-base01 hover:bg-solarized-base02'}`}
                        title="Bold"
                      >
                        <Bold size={10} />
                      </button>
                      <button 
                        onClick={() => toggleStyle('syntax_italic', item.key)}
                        className={`p-0.5 rounded transition-colors ${settings.syntax_italic?.includes(item.key) ? 'bg-solarized-blue text-solarized-base3' : 'text-solarized-base01 hover:bg-solarized-base02'}`}
                        title="Italic"
                      >
                        <Italic size={10} />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <input 
                      type="color" 
                      value={settings[item.key as keyof ThemeSettings] as string || '#000000'}
                      onChange={(e) => handleChange(item.key as keyof ThemeSettings, e.target.value)}
                      className="w-5 h-5 rounded border border-solarized-base01 bg-transparent cursor-pointer shrink-0"
                    />
                    <input 
                      type="text" 
                      value={settings[item.key as keyof ThemeSettings] as string || '#000000'}
                      onChange={(e) => handleChange(item.key as keyof ThemeSettings, e.target.value)}
                      className="bg-solarized-base02 border border-solarized-base01 rounded px-1 py-0.5 w-14 text-[9px] text-solarized-base1 focus:outline-none focus:border-solarized-blue"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
