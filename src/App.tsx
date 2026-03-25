import { useState, useEffect, useRef } from 'react';
import { usePyodide } from './hooks/usePyodide';
import { Editor, OnMount } from '@monaco-editor/react';
import { Play, Download, Image as ImageIcon, Code, LayoutTemplate, Loader2, Trash2, Copy, Palette, HelpCircle, X, Upload, Pen, Save, Trash, Monitor, Spline } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { Joyride, EventData, STATUS, Step } from 'react-joyride';

import { VisualEditor } from './components/VisualEditor';
import { ThemeEditor } from './components/ThemeEditor';
import { SvgEditorModal } from './components/SvgEditorModal';

const DEFAULT_RST = `
:title: My Presentation
:css: custom.css
:js-body: custom.js

----

My Presentation
===============

Welcome to prezentprogramo!

----

:data-x: r1000
:data-y: r0

Slide 2
-------

* Item 1
* Item 2
* Item 3

----

:data-z: r1000
:data-rotate-y: 90

Slide 3
-------

This is a 3D transition!
`;

const DEFAULT_THEME = {
  backgroundColor: '#002b36',
  textColor: '#839496',
  fontFamily: "'Inter', sans-serif",
  headingColor: '#93a1a1',
  fontSize: '28px',
  lineHeight: '1.6',
  slidePadding: '60px',
  headingWeight: '700',
  bodyWeight: '400',
  headingMargin: '0 0 40px 0',
  borderRadius: '8px',
  boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
  codeBackground: '#073642',
  codeTextColor: '#839496',
  codePadding: '15px',
  codeFontFamily: "'JetBrains Mono', monospace",
  syntax_hll: '#ffffcc',
  syntax_c: '#408090',
  syntax_err: '#FF0000',
  syntax_k: '#007020',
  syntax_o: '#666666',
  syntax_cm: '#408090',
  syntax_cp: '#007020',
  syntax_c1: '#408090',
  syntax_cs: '#408090',
  syntax_gd: '#A00000',
  syntax_gr: '#FF0000',
  syntax_gh: '#000080',
  syntax_gi: '#00A000',
  syntax_go: '#303030',
  syntax_gp: '#c65d09',
  syntax_gu: '#800080',
  syntax_gt: '#0040D0',
  syntax_kc: '#007020',
  syntax_kd: '#007020',
  syntax_kn: '#007020',
  syntax_kp: '#007020',
  syntax_kr: '#007020',
  syntax_kt: '#902000',
  syntax_m: '#208050',
  syntax_s: '#4070a0',
  syntax_na: '#4070a0',
  syntax_nb: '#007020',
  syntax_nc: '#0e84b5',
  syntax_no: '#60add5',
  syntax_nd: '#555555',
  syntax_ni: '#d55537',
  syntax_ne: '#007020',
  syntax_nf: '#06287e',
  syntax_nl: '#002070',
  syntax_nn: '#0e84b5',
  syntax_nt: '#062873',
  syntax_nv: '#bb60d5',
  syntax_ow: '#007020',
  syntax_w: '#bbbbbb',
  syntax_mf: '#208050',
  syntax_mh: '#208050',
  syntax_mi: '#208050',
  syntax_mo: '#208050',
  syntax_sb: '#4070a0',
  syntax_sc: '#4070a0',
  syntax_sd: '#4070a0',
  syntax_s2: '#4070a0',
  syntax_se: '#4070a0',
  syntax_sh: '#4070a0',
  syntax_si: '#70a0d0',
  syntax_sx: '#c65d09',
  syntax_sr: '#235388',
  syntax_s1: '#4070a0',
  syntax_ss: '#517918',
  syntax_bp: '#007020',
  syntax_vc: '#bb60d5',
  syntax_vg: '#bb60d5',
  syntax_vi: '#bb60d5',
  syntax_il: '#208050',
  syntax_ge: '',
  syntax_gs: '',
  syntax_bold: ['syntax_k', 'syntax_gh', 'syntax_kc', 'syntax_kd', 'syntax_kn', 'syntax_kr', 'syntax_nc', 'syntax_nd', 'syntax_ni', 'syntax_nl', 'syntax_nn', 'syntax_nt', 'syntax_ow', 'syntax_se', 'syntax_gu', 'syntax_gp', 'syntax_gs'],
  syntax_italic: ['syntax_c', 'syntax_cm', 'syntax_c1', 'syntax_cs', 'syntax_sd', 'syntax_si', 'syntax_ge'],
  backgroundImage: '',
  foregroundImage: '',
};

const SYNTAX_ITEMS = [
  { cls: 'hll', key: 'syntax_hll', bg: true },
  { cls: 'c', key: 'syntax_c' },
  { cls: 'err', key: 'syntax_err', border: true },
  { cls: 'k', key: 'syntax_k' },
  { cls: 'o', key: 'syntax_o' },
  { cls: 'cm', key: 'syntax_cm' },
  { cls: 'cp', key: 'syntax_cp' },
  { cls: 'c1', key: 'syntax_c1' },
  { cls: 'cs', key: 'syntax_cs' },
  { cls: 'gd', key: 'syntax_gd' },
  { cls: 'ge', key: 'syntax_ge', noColor: true },
  { cls: 'gr', key: 'syntax_gr' },
  { cls: 'gh', key: 'syntax_gh' },
  { cls: 'gi', key: 'syntax_gi' },
  { cls: 'go', key: 'syntax_go' },
  { cls: 'gp', key: 'syntax_gp' },
  { cls: 'gs', key: 'syntax_gs', noColor: true },
  { cls: 'gu', key: 'syntax_gu' },
  { cls: 'gt', key: 'syntax_gt' },
  { cls: 'kc', key: 'syntax_kc' },
  { cls: 'kd', key: 'syntax_kd' },
  { cls: 'kn', key: 'syntax_kn' },
  { cls: 'kp', key: 'syntax_kp' },
  { cls: 'kr', key: 'syntax_kr' },
  { cls: 'kt', key: 'syntax_kt' },
  { cls: 'm', key: 'syntax_m' },
  { cls: 's', key: 'syntax_s' },
  { cls: 'na', key: 'syntax_na' },
  { cls: 'nb', key: 'syntax_nb' },
  { cls: 'nc', key: 'syntax_nc' },
  { cls: 'no', key: 'syntax_no' },
  { cls: 'nd', key: 'syntax_nd' },
  { cls: 'ni', key: 'syntax_ni' },
  { cls: 'ne', key: 'syntax_ne' },
  { cls: 'nf', key: 'syntax_nf' },
  { cls: 'nl', key: 'syntax_nl' },
  { cls: 'nn', key: 'syntax_nn' },
  { cls: 'nt', key: 'syntax_nt' },
  { cls: 'nv', key: 'syntax_nv' },
  { cls: 'ow', key: 'syntax_ow' },
  { cls: 'w', key: 'syntax_w' },
  { cls: 'mf', key: 'syntax_mf' },
  { cls: 'mh', key: 'syntax_mh' },
  { cls: 'mi', key: 'syntax_mi' },
  { cls: 'mo', key: 'syntax_mo' },
  { cls: 'sb', key: 'syntax_sb' },
  { cls: 'sc', key: 'syntax_sc' },
  { cls: 'sd', key: 'syntax_sd' },
  { cls: 's2', key: 'syntax_s2' },
  { cls: 'se', key: 'syntax_se' },
  { cls: 'sh', key: 'syntax_sh' },
  { cls: 'si', key: 'syntax_si' },
  { cls: 'sx', key: 'syntax_sx' },
  { cls: 'sr', key: 'syntax_sr' },
  { cls: 's1', key: 'syntax_s1' },
  { cls: 'ss', key: 'syntax_ss' },
  { cls: 'bp', key: 'syntax_bp' },
  { cls: 'vc', key: 'syntax_vc' },
  { cls: 'vg', key: 'syntax_vg' },
  { cls: 'vi', key: 'syntax_vi' },
  { cls: 'il', key: 'syntax_il' },
];

function generateThemeCss(settings: any) {
  const syntaxRules = SYNTAX_ITEMS.map(item => {
    const color = settings[item.key];
    const isBold = settings.syntax_bold?.includes(item.key);
    const isItalic = settings.syntax_italic?.includes(item.key);
    
    let rules = '';
    if (!item.noColor && color) {
      if (item.bg) rules += `background-color: ${color}; `;
      else if (item.border) rules += `border: 1px solid ${color}; `;
      else rules += `color: ${color}; `;
    }
    if (isBold) rules += 'font-weight: bold; ';
    if (isItalic) rules += 'font-style: italic; ';
    if (item.key === 'syntax_cs') rules += 'background-color: #fff0f0; ';

    return `.highlight .${item.cls} { ${rules} }`;
  }).join('\n  ');

  return `/* --- THEME BEGIN --- */
body {
  background-color: ${settings.backgroundColor};
  color: ${settings.textColor};
  font-family: ${settings.fontFamily};
  font-size: ${settings.fontSize};
  line-height: ${settings.lineHeight};
}
.step {
  padding: ${settings.slidePadding};
  border-radius: ${settings.borderRadius};
  box-shadow: ${settings.boxShadow};
  background-color: ${settings.backgroundColor};
}
h1, h2, h3, h4, h5, h6 {
  color: ${settings.headingColor};
  font-weight: ${settings.headingWeight};
  margin-bottom: ${settings.headingMargin};
}
p, li, span, div {
  font-weight: ${settings.bodyWeight};
}
pre, code {
  background-color: ${settings.codeBackground} !important;
  color: ${settings.codeTextColor} !important;
  padding: ${settings.codePadding};
  font-family: ${settings.codeFontFamily} !important;
  border-radius: 4px;
}

/* Syntax Highlighting */
${syntaxRules}
/* --- THEME END --- */`;
}

function parseThemeFromCss(css: string, currentSettings: any) {
  const themeMatch = css.match(/\/\* --- THEME BEGIN --- \*\/([\s\S]*?)\/\* --- THEME END --- \*\//);
  if (!themeMatch) return currentSettings;

  const themeBlock = themeMatch[1];
  const newSettings = { ...currentSettings };

  const extract = (selector: string, prop: string, key: string) => {
    const regex = new RegExp(`${selector}\\s*{[^}]*?${prop}:\\s*([^;!]+?)(?:\\s*!important)?\\s*;`, 'i');
    const match = themeBlock.match(regex);
    if (match) newSettings[key] = match[1].trim();
  };

  extract('body', 'background-color', 'backgroundColor');
  extract('body', 'color', 'textColor');
  extract('body', 'font-family', 'fontFamily');
  extract('body', 'font-size', 'fontSize');
  extract('body', 'line-height', 'lineHeight');
  extract('.step', 'padding', 'slidePadding');
  extract('.step', 'border-radius', 'borderRadius');
  extract('.step', 'box-shadow', 'boxShadow');
  extract('h1, h2, h3, h4, h5, h6', 'color', 'headingColor');
  extract('h1, h2, h3, h4, h5, h6', 'font-weight', 'headingWeight');
  extract('h1, h2, h3, h4, h5, h6', 'margin-bottom', 'headingMargin');
  extract('p, li, span, div', 'font-weight', 'bodyWeight');
  extract('pre, code', 'background-color', 'codeBackground');
  extract('pre, code', 'color', 'codeTextColor');
  extract('pre, code', 'padding', 'codePadding');
  extract('pre, code', 'font-family', 'codeFontFamily');

  // Parse syntax colors
  const bold: string[] = [];
  const italic: string[] = [];

  SYNTAX_ITEMS.forEach(item => {
    const regex = new RegExp(`\\.highlight\\s+\\.${item.cls}\\s*{([^}]*)}`, 'i');
    const match = themeBlock.match(regex);
    if (match) {
      const rules = match[1];
      if (!item.noColor) {
        const colorProp = item.bg ? 'background-color' : (item.border ? 'border' : 'color');
        const colorMatch = rules.match(new RegExp(`${colorProp}:\\s*([^;]+);`, 'i'));
        if (colorMatch) {
          let val = colorMatch[1].trim();
          if (item.border) val = val.replace(/1px solid /i, '');
          newSettings[item.key] = val;
        }
      }
      if (rules.includes('font-weight: bold')) bold.push(item.key);
      if (rules.includes('font-style: italic')) italic.push(item.key);
    }
  });

  newSettings.syntax_bold = bold;
  newSettings.syntax_italic = italic;

  return newSettings;
}

export default function App() {
  const { pyodide, isLoading, error } = usePyodide();
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const editorRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    // Register restructuredtext language if not exists
    if (!monaco.languages.getLanguages().some(l => l.id === 'restructuredtext')) {
      monaco.languages.register({ id: 'restructuredtext' });
    }

    // Register completion provider for Hovercraft and RST
    monaco.languages.registerCompletionItemProvider('restructuredtext', {
      provideCompletionItems: (model, position) => {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };

        const suggestions = [
          // Hovercraft Header Fields
          {
            label: ':title:',
            kind: monaco.languages.CompletionItemKind.Field,
            insertText: ':title: ${1:Presentation Title}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'The title of the presentation'
          },
          {
            label: ':css:',
            kind: monaco.languages.CompletionItemKind.Field,
            insertText: ':css: ${1:custom.css}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'Path to a custom CSS file'
          },
          {
            label: ':js:',
            kind: monaco.languages.CompletionItemKind.Field,
            insertText: ':js: ${1:script.js}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'Path to a custom JS file'
          },
          // Hovercraft Slide Attributes
          {
            label: ':data-x:',
            kind: monaco.languages.CompletionItemKind.Property,
            insertText: ':data-x: ${1:0}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'X position of the slide (absolute or relative with r)'
          },
          {
            label: ':data-y:',
            kind: monaco.languages.CompletionItemKind.Property,
            insertText: ':data-y: ${1:0}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'Y position of the slide'
          },
          {
            label: ':data-z:',
            kind: monaco.languages.CompletionItemKind.Property,
            insertText: ':data-z: ${1:0}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'Z position of the slide'
          },
          {
            label: ':data-rotate:',
            kind: monaco.languages.CompletionItemKind.Property,
            insertText: ':data-rotate: ${1:0}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'Rotation of the slide in degrees'
          },
          {
            label: ':data-rotate-x:',
            kind: monaco.languages.CompletionItemKind.Property,
            insertText: ':data-rotate-x: ${1:0}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'Rotation around the X axis'
          },
          {
            label: ':data-rotate-y:',
            kind: monaco.languages.CompletionItemKind.Property,
            insertText: ':data-rotate-y: ${1:0}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'Rotation around the Y axis'
          },
          {
            label: ':data-scale:',
            kind: monaco.languages.CompletionItemKind.Property,
            insertText: ':data-scale: ${1:1}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'Scale of the slide'
          },
          {
            label: ':class:',
            kind: monaco.languages.CompletionItemKind.Property,
            insertText: ':class: ${1:my-class}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'CSS class for the slide'
          },
          // Snippets
          {
            label: 'slide',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: '----\n\n${1:Slide Title}\n${1:===========}\n\n${0}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'Create a new slide with a separator'
          },
          {
            label: 'image',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: '.. image:: images/${1:filename}\n   :width: ${2:100%}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'Insert an image directive'
          },
          {
            label: 'code',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: '.. code:: ${1:python}\n\n   ${0}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'Insert a code block'
          },
          {
            label: 'note',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: '.. note::\n\n   ${0}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'Insert a note directive'
          },
          {
            label: 'substep',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: '.. class:: substep\n\n   ${0}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'Make content appear after the slide itself has appeared'
          },
          {
            label: 'math',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: '.. math::\n\n   ${0}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range: range,
            documentation: 'Insert a mathematical formula block'
          }
        ];
        return { suggestions };
      }
    });

    // Register folding provider for RST slides
    monaco.languages.registerFoldingRangeProvider('restructuredtext', {
      provideFoldingRanges: (model) => {
        const ranges = [];
        const lines = model.getLineCount();
        let start = 1;
        
        for (let i = 1; i <= lines; i++) {
          const content = model.getLineContent(i);
          // RST slides are separated by ----
          if (content.trim() === '----' || i === lines) {
            if (i > start + 1) {
              ranges.push({
                start: start,
                end: i === lines ? i : i - 1,
                kind: monaco.languages.FoldingRangeKind.Region
              });
            }
            start = i + 1;
          }
        }
        return ranges;
      }
    });
  };

  const insertImageAtCursor = (filename: string) => {
    if (editorRef.current) {
      const editor = editorRef.current;
      const selection = editor.getSelection();
      const text = `\n.. image:: images/${filename}\n   :width: 100%\n`;
      const op = { range: selection, text: text, forceMoveMarkers: true };
      editor.executeEdits("my-source", [op]);
    }
  };

  const handleCodeEditorImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        const arrayBuffer = event.target.result as ArrayBuffer;
        const uint8Array = new Uint8Array(arrayBuffer);
        setMediaFiles(prev => [
          ...prev.filter(f => f.name !== file.name),
          { name: file.name, data: uint8Array, type: file.type }
        ]);
        insertImageAtCursor(file.name);
      }
    };
    reader.readAsArrayBuffer(file);
    // Reset input
    e.target.value = '';
  };

  const [activeTab, setActiveTab] = useState<'code' | 'visual' | 'media' | 'theme'>('code');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showDataModal, setShowDataModal] = useState(false);
  const [showDisplayModal, setShowDisplayModal] = useState(false);
  const [showSvgEditorModal, setShowSvgEditorModal] = useState(false);
  const [displayTab, setDisplayTab] = useState<'screen' | 'projection' | 'print' | 'preview' | 'console'>('print');
  const [autosave, setAutosave] = useState(() => {
    const saved = localStorage.getItem('gem_autosave');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [themeSettings, setThemeSettings] = useState(() => {
    const saved = localStorage.getItem('gem_theme');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Merge with defaults to ensure all new keys are present
      return { ...DEFAULT_THEME, ...parsed };
    }
    return DEFAULT_THEME;
  });

  const [rstContent, setRstContent] = useState(() => {
    const saved = localStorage.getItem('gem_rst');
    return saved || DEFAULT_RST;
  });

  const [customCss, setCustomCss] = useState(() => {
    const saved = localStorage.getItem('gem_custom_css');
    return saved || generateThemeCss(DEFAULT_THEME) + '\n\n/* Add your custom CSS here */\n';
  });

  const [customJs, setCustomJs] = useState(() => {
    const saved = localStorage.getItem('gem_custom_js');
    return saved || '// Add your custom JavaScript here\nconsole.log("Presentation loaded!");\n';
  });

  const [screenCss, setScreenCss] = useState(() => localStorage.getItem('gem_screen_css') || '/* Screen styles */\n');
  const [projectionCss, setProjectionCss] = useState(() => localStorage.getItem('gem_projection_css') || '/* Projection styles */\n');
  const [printCss, setPrintCss] = useState(() => localStorage.getItem('gem_print_css') || '/* Print styles */\n@media print {\n  .step {\n    opacity: 1 !important;\n    position: relative !important;\n    display: block !important;\n  }\n}\n');
  const [previewCss, setPreviewCss] = useState(() => localStorage.getItem('gem_preview_css') || '/* Preview styles */\n');
  const [consoleCss, setConsoleCss] = useState(() => localStorage.getItem('gem_console_css') || '/* Presenter console styles */\n#impress-console {\n  background: #002b36;\n  color: #839496;\n}\n');

  const [editorMode, setEditorMode] = useState<'rst' | 'css' | 'js'>('rst');

  const isUpdatingFromTheme = useRef(false);
  const isUpdatingFromCss = useRef(false);

  useEffect(() => {
    if (isUpdatingFromCss.current) {
      isUpdatingFromCss.current = false;
      return;
    }
    
    isUpdatingFromTheme.current = true;
    setCustomCss(prev => {
      const themeBlock = generateThemeCss(themeSettings);
      if (prev.includes('/* --- THEME BEGIN --- */')) {
        return prev.replace(/\/\* --- THEME BEGIN --- \*\/[\s\S]*?\/\* --- THEME END --- \*\//, themeBlock);
      }
      return themeBlock + '\n\n' + prev;
    });
  }, [themeSettings]);

  useEffect(() => {
    if (isUpdatingFromTheme.current) {
      isUpdatingFromTheme.current = false;
      return;
    }

    isUpdatingFromCss.current = true;
    const newSettings = parseThemeFromCss(customCss, themeSettings);
    // Deep compare to avoid unnecessary updates
    if (JSON.stringify(newSettings) !== JSON.stringify(themeSettings)) {
      setThemeSettings(newSettings);
    }
  }, [customCss]);

  const [mediaFiles, setMediaFiles] = useState<{name: string, data: Uint8Array, type: string}[]>(() => {
    const saved = localStorage.getItem('gem_media');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((f: any) => ({
          ...f,
          data: new Uint8Array(atob(f.data).split('').map(c => c.charCodeAt(0)))
        }));
      } catch (e) {
        console.error("Failed to load media from localStorage", e);
        return [];
      }
    }
    return [];
  });

  // Persistence effects
  useEffect(() => {
    localStorage.setItem('gem_autosave', JSON.stringify(autosave));
  }, [autosave]);

  useEffect(() => {
    if (autosave) {
      localStorage.setItem('gem_rst', rstContent);
    }
  }, [rstContent, autosave]);

  useEffect(() => {
    if (autosave) {
      localStorage.setItem('gem_theme', JSON.stringify(themeSettings));
    }
  }, [themeSettings, autosave]);

  useEffect(() => {
    if (autosave) {
      localStorage.setItem('gem_custom_css', customCss);
    }
  }, [customCss, autosave]);

  useEffect(() => {
    if (autosave) {
      localStorage.setItem('gem_custom_js', customJs);
    }
  }, [customJs, autosave]);

  useEffect(() => {
    if (autosave) {
      localStorage.setItem('gem_screen_css', screenCss);
    }
  }, [screenCss, autosave]);

  useEffect(() => {
    if (autosave) {
      localStorage.setItem('gem_projection_css', projectionCss);
    }
  }, [projectionCss, autosave]);

  useEffect(() => {
    if (autosave) {
      localStorage.setItem('gem_print_css', printCss);
    }
  }, [printCss, autosave]);

  useEffect(() => {
    if (autosave) {
      localStorage.setItem('gem_preview_css', previewCss);
    }
  }, [previewCss, autosave]);

  useEffect(() => {
    if (autosave) {
      localStorage.setItem('gem_console_css', consoleCss);
    }
  }, [consoleCss, autosave]);

  useEffect(() => {
    if (autosave) {
      try {
        const toSave = mediaFiles.map(f => ({
          ...f,
          data: btoa(String.fromCharCode.apply(null, Array.from(f.data)))
        }));
        localStorage.setItem('gem_media', JSON.stringify(toSave));
      } catch (e) {
        console.warn("Media too large for localStorage, skipping media save", e);
      }
    }
  }, [mediaFiles, autosave]);

  const handleClear = () => {
    if (confirm("Are you sure you want to clear the current presentation? This will reset everything to defaults.")) {
      setRstContent(DEFAULT_RST);
      setMediaFiles([]);
      setThemeSettings(DEFAULT_THEME);
      setScreenCss('/* Screen styles */\n');
      setProjectionCss('/* Projection styles */\n');
      setPrintCss('/* Print styles */\n@media print {\n  .step {\n    opacity: 1 !important;\n    position: relative !important;\n    display: block !important;\n  }\n}\n');
      setPreviewCss('/* Preview styles */\n');
      setConsoleCss('/* Presenter console styles */\n#impress-console {\n  background: #002b36;\n  color: #839496;\n}\n');
      localStorage.removeItem('gem_rst');
      localStorage.removeItem('gem_media');
      localStorage.removeItem('gem_theme');
      localStorage.removeItem('gem_screen_css');
      localStorage.removeItem('gem_projection_css');
      localStorage.removeItem('gem_print_css');
      localStorage.removeItem('gem_preview_css');
      localStorage.removeItem('gem_console_css');
      setShowDataModal(false);
    }
  };

  const [isEditorOpen, setIsEditorOpen] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const [runTour, setRunTour] = useState(false);

  useEffect(() => {
    const hasCompletedTour = localStorage.getItem('gem_tour_completed');
    if (!hasCompletedTour) {
      setRunTour(true);
    }
  }, []);

  const handleJoyrideCallback = (data: EventData) => {
    const { status } = data;
    const finishedStatuses: string[] = [STATUS.FINISHED, STATUS.SKIPPED];
    if (finishedStatuses.includes(status)) {
      setRunTour(false);
      localStorage.setItem('gem_tour_completed', 'true');
    }
  };

  const tourSteps: Step[] = [
    {
      target: '.tour-header-title',
      content: 'Welcome to G.E.M.: Ground Effect Machine! Let\'s take a quick tour of the interface.',
      skipBeacon: true,
    },
    {
      target: '.tour-code-editor',
      content: 'Write your presentation using reStructuredText (RST) here.',
    },
    {
      target: '.tour-insert-image',
      content: 'Quickly upload and insert images directly into your slides from the editor.',
    },
    {
      target: '.tour-visual-editor',
      content: 'Prefer a visual approach? Edit your slides block-by-block here.',
    },
    {
      target: '.tour-media-manager',
      content: 'Upload images and videos here, then copy their RST links to use in your slides.',
    },
    {
      target: '.tour-theme-editor',
      content: 'Customize the look of your presentation with custom colors and fonts.',
    },
    {
      target: '.tour-run-preview',
      content: 'Click here to generate and update the live preview of your presentation.',
    },
    {
      target: '.tour-preview-area',
      content: 'See your presentation come to life here in real-time.',
    },
    {
      target: '.tour-configure-displays',
      content: 'Configure advanced display settings like print CSS, presenter console, and base overrides.',
    },
    {
      target: '.tour-export',
      content: 'When you are ready, export your presentation as a ZIP file to host it anywhere.',
    },
    {
      target: '.tour-help',
      content: 'Need help or want to restart this tour? Click here to open the Help & FAQ.',
    }
  ];

  const handleGenerate = async () => {
    if (!pyodide) return;
    setIsGenerating(true);
    try {
      // Ensure base directory exists
      try {
        pyodide.FS.mkdir('/tmp');
      } catch (e) {}
      try {
        pyodide.FS.mkdir('/tmp/presentation');
      } catch (e) {}
      
      // Write media files to pyodide FS
      try {
        pyodide.FS.mkdir('/tmp/presentation/images');
      } catch (e) {
        // Ignore if exists
      }
      for (const file of mediaFiles) {
        pyodide.FS.writeFile(`/tmp/presentation/images/${file.name}`, file.data);
      }
      
      // Write custom.css if needed
      pyodide.FS.writeFile('/tmp/presentation/custom.css', customCss);
      
      // Write display CSS files
      pyodide.FS.writeFile('/tmp/presentation/screen.css', screenCss);
      pyodide.FS.writeFile('/tmp/presentation/projection.css', projectionCss);
      pyodide.FS.writeFile('/tmp/presentation/print.css', printCss);
      pyodide.FS.writeFile('/tmp/presentation/preview.css', previewCss);
      pyodide.FS.writeFile('/tmp/presentation/console.css', consoleCss);
      
      // Write custom.js if needed
      pyodide.FS.writeFile('/tmp/presentation/custom.js', customJs);

      const generateFn = pyodide.globals.get('generate_presentation');
      
      let finalRst = rstContent;
      
      // Ensure display CSS files are referenced in RST if they have content
      if (screenCss.trim() && !finalRst.includes(':css-screen: screen.css')) {
        finalRst = ':css-screen: screen.css\n' + finalRst;
      }
      if (projectionCss.trim() && !finalRst.includes(':css-projection: projection.css')) {
        finalRst = ':css-projection: projection.css\n' + finalRst;
      }
      if (printCss.trim() && !finalRst.includes(':css-print: print.css')) {
        finalRst = ':css-print: print.css\n' + finalRst;
      }
      if (previewCss.trim() && !finalRst.includes(':css-preview: preview.css')) {
        finalRst = ':css-preview: preview.css\n' + finalRst;
      }
      if (consoleCss.trim() && !finalRst.includes(':css-console: console.css')) {
        finalRst = ':css-console: console.css\n' + finalRst;
      }
      
      // Ensure custom.js is referenced in RST if it has content
      if (customJs.trim() && !finalRst.includes(':js-body: custom.js') && !finalRst.includes(':js: custom.js')) {
        // Add to header (before first ----)
        if (finalRst.includes('----')) {
          const parts = finalRst.split('----');
          parts[0] = parts[0].trim() + '\n:js-body: custom.js\n\n';
          finalRst = parts.join('----');
        } else {
          finalRst = ':js-body: custom.js\n\n' + finalRst;
        }
      }

      if (themeSettings.backgroundImage) {
        finalRst = `.. image:: ${themeSettings.backgroundImage}\n   :class: bg\n\n` + finalRst;
      }
      if (themeSettings.foregroundImage) {
        finalRst = `.. image:: ${themeSettings.foregroundImage}\n   :class: fg\n\n` + finalRst;
      }

      const html = generateFn(finalRst);
      setPreviewHtml(html);
    } catch (err) {
      console.error("Generation error:", err);
      alert("Error generating presentation. See console for details.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = async () => {
    if (!pyodide) return;
    try {
      // Re-generate to ensure output is fresh
      await handleGenerate();
      
      const zip = new JSZip();
      
      // Read output directory from Pyodide
      const outputDir = '/tmp/presentation/output';
      const readDirRecursive = (dir: string, zipFolder: JSZip) => {
        const items = pyodide.FS.readdir(dir);
        for (const item of items) {
          if (item === '.' || item === '..') continue;
          const fullPath = `${dir}/${item}`;
          const stat = pyodide.FS.stat(fullPath);
          if (pyodide.FS.isDir(stat.mode)) {
            const newFolder = zipFolder.folder(item);
            if (newFolder) readDirRecursive(fullPath, newFolder);
          } else {
            const data = pyodide.FS.readFile(fullPath);
            zipFolder.file(item, data);
          }
        }
      };
      
      readDirRecursive(outputDir, zip);
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, 'presentation.zip');
    } catch (err) {
      console.error("Export error:", err);
      alert("Error exporting presentation.");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const arrayBuffer = event.target.result as ArrayBuffer;
          const uint8Array = new Uint8Array(arrayBuffer);
          setMediaFiles(prev => [
            ...prev.filter(f => f.name !== file.name),
            { name: file.name, data: uint8Array, type: file.type }
          ]);
        }
      };
      reader.readAsArrayBuffer(file);
    });
  };

  const removeMedia = (name: string) => {
    setMediaFiles(prev => prev.filter(f => f.name !== name));
  };

  const copyMediaLink = (name: string) => {
    navigator.clipboard.writeText(`.. image:: images/${name}`);
  };

  const copySvgPath = (file: {name: string, data: Uint8Array}) => {
    try {
      const decoder = new TextDecoder();
      const svgText = decoder.decode(file.data);
      const parser = new DOMParser();
      const doc = parser.parseFromString(svgText, 'image/svg+xml');
      const path = doc.querySelector('path');
      if (path) {
        const d = path.getAttribute('d');
        if (d) {
          navigator.clipboard.writeText(d);
          alert('SVG path data (d attribute) copied to clipboard!');
        } else {
          alert('No "d" attribute found in the first <path> element.');
        }
      } else {
        alert('No <path> element found in the SVG file.');
      }
    } catch (err) {
      console.error("Error parsing SVG:", err);
      alert("Failed to parse SVG file.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-solarized-base03">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-solarized-blue mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-solarized-base1">Loading Pyodide Environment...</h2>
          <p className="text-solarized-base01 mt-2">Downloading Python packages (this may take a minute)</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-solarized-base03">
        <div className="text-center max-w-lg p-6 bg-solarized-base02 rounded-lg shadow-lg border border-solarized-red">
          <h2 className="text-xl font-semibold text-solarized-red mb-2">Initialization Error</h2>
          <p className="text-solarized-base0">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-solarized-base03 font-sans text-solarized-base0">
      <Joyride
        steps={tourSteps}
        run={runTour}
        continuous
        onEvent={handleJoyrideCallback}
        options={{
          primaryColor: '#268bd2',
          backgroundColor: '#073642',
          textColor: '#839496',
          arrowColor: '#073642',
          showProgress: true,
          buttons: ['back', 'close', 'primary', 'skip'],
        }}
      />

      {showSvgEditorModal && (
        <SvgEditorModal isOpen={showSvgEditorModal} onClose={() => setShowSvgEditorModal(false)} />
      )}

      {showDisplayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-solarized-base02 border border-solarized-base01 rounded-xl shadow-2xl w-full max-w-4xl h-[80vh] overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-solarized-base01 bg-solarized-base03">
              <h2 className="text-lg font-bold text-solarized-base1 flex items-center space-x-2">
                <Monitor size={20} className="text-solarized-blue" />
                <span>Configure Displays</span>
              </h2>
              <button onClick={() => setShowDisplayModal(false)} className="text-solarized-base01 hover:text-solarized-red transition-colors">
                <X size={24} />
              </button>
            </div>
            <div className="flex flex-1 overflow-hidden">
              <div className="w-48 bg-solarized-base03 border-r border-solarized-base01 overflow-y-auto p-2 space-y-1">
                {[
                  { id: 'screen', name: 'Screen CSS', icon: <Monitor size={14} /> },
                  { id: 'projection', name: 'Projection CSS', icon: <LayoutTemplate size={14} /> },
                  { id: 'print', name: 'Print CSS', icon: <Download size={14} /> },
                  { id: 'preview', name: 'Preview CSS', icon: <ImageIcon size={14} /> },
                  { id: 'console', name: 'Console CSS', icon: <Code size={14} /> },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setDisplayTab(tab.id as any)}
                    className={`w-full flex items-center space-x-2 px-3 py-2 rounded text-xs font-medium transition-colors ${displayTab === tab.id ? 'bg-solarized-blue text-white' : 'text-solarized-base0 hover:bg-solarized-base02'}`}
                  >
                    {tab.icon}
                    <span>{tab.name}</span>
                  </button>
                ))}
              </div>
              <div className="flex-1 bg-solarized-base03 relative">
                <Editor
                  height="100%"
                  language="css"
                  theme="vs-dark"
                  value={
                    displayTab === 'screen' ? screenCss :
                    displayTab === 'projection' ? projectionCss :
                    displayTab === 'print' ? printCss :
                    displayTab === 'preview' ? previewCss :
                    consoleCss
                  }
                  onChange={(val) => {
                    if (displayTab === 'screen') setScreenCss(val || '');
                    else if (displayTab === 'projection') setProjectionCss(val || '');
                    else if (displayTab === 'print') setPrintCss(val || '');
                    else if (displayTab === 'preview') setPreviewCss(val || '');
                    else setConsoleCss(val || '');
                  }}
                  options={{
                    minimap: { enabled: false },
                    wordWrap: 'on',
                    fontSize: 14,
                  }}
                />
              </div>
            </div>
            <div className="p-4 border-t border-solarized-base01 bg-solarized-base03 flex justify-end space-x-3">
              <button 
                onClick={() => setShowDisplayModal(false)}
                className="px-6 py-2 bg-solarized-blue text-white rounded-lg font-medium hover:bg-opacity-90 transition-all"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {showDataModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-solarized-base02 border border-solarized-base01 rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-4 border-b border-solarized-base01 bg-solarized-base03">
              <h2 className="text-lg font-bold text-solarized-base1 flex items-center space-x-2">
                <Save size={20} className="text-solarized-blue" />
                <span>Data Management</span>
              </h2>
              <button onClick={() => setShowDataModal(false)} className="text-solarized-base01 hover:text-solarized-red transition-colors">
                <X size={24} />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between p-4 bg-solarized-base03 rounded-lg border border-solarized-base01">
                <div>
                  <h3 className="text-solarized-base1 font-medium">Autosave</h3>
                  <p className="text-xs text-solarized-base01">Persist changes to local storage</p>
                </div>
                <button 
                  onClick={() => setAutosave(!autosave)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${autosave ? 'bg-solarized-blue' : 'bg-solarized-base01'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${autosave ? 'left-7' : 'left-1'}`} />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <button 
                  onClick={() => {
                    handleExport();
                    setShowDataModal(false);
                  }}
                  className="flex items-center justify-center space-x-2 w-full py-3 bg-solarized-blue text-white rounded-lg font-medium hover:bg-opacity-90 transition-all"
                >
                  <Download size={18} />
                  <span>Export to ZIP</span>
                </button>
                
                <button 
                  onClick={handleClear}
                  className="flex items-center justify-center space-x-2 w-full py-3 bg-solarized-base03 border border-solarized-red text-solarized-red rounded-lg font-medium hover:bg-solarized-red hover:text-white transition-all"
                >
                  <Trash size={18} />
                  <span>Clear Presentation</span>
                </button>
              </div>
            </div>
            <div className="p-4 bg-solarized-base03 border-t border-solarized-base01 text-center">
              <p className="text-[10px] text-solarized-base01 uppercase tracking-widest">G.E.M. Storage Engine v1.0</p>
            </div>
          </div>
        </div>
      )}

      {showHelp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-solarized-base03 border border-solarized-base01 rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-solarized-base01">
              <h2 className="text-xl font-bold text-solarized-base1">Help & FAQ</h2>
              <button onClick={() => setShowHelp(false)} className="text-solarized-base0 hover:text-solarized-red">
                <X size={24} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 text-solarized-base0 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-solarized-base1 mb-2">Frequently Asked Questions</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-solarized-blue">What is G.E.M.?</h4>
                    <p className="text-sm mt-1">Ground Effect Machine is a presentation generator based on Hovercraft and Prezentprogramo. It allows you to create impressive 3D presentations using simple reStructuredText (RST).</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-solarized-blue">How do I add images?</h4>
                    <p className="text-sm mt-1">Upload your images in the Media Manager tab. Once uploaded, click the copy icon next to the file name to copy the RST image directive, then paste it into your slide content.</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-solarized-blue">How do I change the theme?</h4>
                    <p className="text-sm mt-1">Navigate to the Theme Editor tab to customize the background color, text color, heading color, and font family of your presentation.</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-solarized-blue">How do I position slides in 3D space?</h4>
                    <p className="text-sm mt-1">Use attributes like <code>:data-x:</code>, <code>:data-y:</code>, <code>:data-z:</code>, and <code>:data-rotate-y:</code> at the beginning of a slide block to position it. Use <code>r1000</code> for relative positioning.</p>
                  </div>
                </div>
              </div>
              
              <div className="pt-4 border-t border-solarized-base01">
                <h3 className="text-lg font-semibold text-solarized-base1 mb-4">Interactive Tour</h3>
                <button 
                  onClick={() => {
                    setShowHelp(false);
                    setRunTour(true);
                  }}
                  className="bg-solarized-blue hover:bg-opacity-80 text-solarized-base3 px-4 py-2 rounded-md font-medium transition-colors"
                >
                  Restart UI Tour
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex items-center justify-between bg-solarized-base02 px-4 py-3 shadow-md z-10 border-b border-solarized-base01">
        <div className="flex items-center space-x-4">
          <h1 className="text-lg font-bold text-solarized-base1 tour-header-title">
            <span className="hidden lg:inline">Ground Effect Machine</span>
            <span className="lg:hidden">G.E.M.</span>
          </h1>
        </div>
        <div className="flex items-center space-x-3">
          {!isEditorOpen && (
            <button
              onClick={() => setIsEditorOpen(true)}
              className="flex items-center justify-center space-x-2 bg-solarized-blue hover:bg-opacity-80 text-solarized-base3 w-10 h-10 md:w-auto md:h-auto md:px-4 md:py-2 rounded-md font-medium transition-colors"
              title="Open Editor"
            >
              <Pen size={18} />
              <span className="hidden md:inline">Edit Presentation</span>
            </button>
          )}
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="tour-run-preview flex items-center justify-center space-x-2 bg-solarized-blue hover:bg-opacity-80 text-solarized-base3 w-10 h-10 md:w-auto md:h-auto md:px-4 md:py-2 rounded-md font-medium transition-colors disabled:opacity-50"
            title="Run Preview"
          >
            {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Play size={18} />}
            <span className="hidden md:inline">Run Preview</span>
          </button>
          <button
            onClick={() => setShowDisplayModal(true)}
            className="tour-configure-displays flex items-center justify-center space-x-2 bg-solarized-base01 hover:bg-opacity-80 text-solarized-base3 w-10 h-10 md:w-auto md:h-auto md:px-4 md:py-2 rounded-md font-medium transition-colors"
            title="Configure Displays"
          >
            <Monitor size={18} />
            <span className="hidden md:inline">Configure Displays</span>
          </button>
          <button
            onClick={() => setShowDataModal(true)}
            className="tour-export flex items-center justify-center space-x-2 bg-solarized-base01 hover:bg-opacity-80 text-solarized-base3 w-10 h-10 md:w-auto md:h-auto md:px-4 md:py-2 rounded-md font-medium transition-colors"
            title="Data Management"
          >
            <Save size={18} />
            <span className="hidden md:inline">Data Management</span>
          </button>
          <button
            onClick={() => setShowHelp(true)}
            className="tour-help flex items-center justify-center space-x-2 bg-solarized-base01 hover:bg-opacity-80 text-solarized-base3 w-10 h-10 md:w-auto md:h-auto md:px-4 md:py-2 rounded-md font-medium transition-colors"
            title="Help"
          >
            <HelpCircle size={18} />
            <span className="hidden md:inline">Help</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Editor Area */}
        <div className={`
          ${isEditorOpen ? 'flex-1' : 'w-0'} 
          flex flex-col border-r border-solarized-base01 bg-solarized-base03 
          transition-all duration-300 overflow-hidden z-20 
          fixed inset-0 md:relative md:inset-auto
          ${!isEditorOpen && 'md:w-0'}
        `}>
          <div className="flex border-b border-solarized-base01 bg-solarized-base02 items-center justify-between">
            <div className="flex overflow-x-auto">
              <button
                onClick={() => setActiveTab('code')}
                className={`tour-code-editor flex items-center space-x-2 px-4 py-2 text-sm font-medium whitespace-nowrap ${activeTab === 'code' ? 'bg-solarized-base03 border-t-2 border-t-solarized-blue text-solarized-blue' : 'text-solarized-base0 hover:bg-solarized-base01 hover:text-solarized-base2'}`}
                title="Code Editor"
              >
                <Code size={16} />
                <span className="hidden sm:inline">Code Editor</span>
              </button>
              <button
                onClick={() => setActiveTab('visual')}
                className={`tour-visual-editor flex items-center space-x-2 px-4 py-2 text-sm font-medium whitespace-nowrap ${activeTab === 'visual' ? 'bg-solarized-base03 border-t-2 border-t-solarized-blue text-solarized-blue' : 'text-solarized-base0 hover:bg-solarized-base01 hover:text-solarized-base2'}`}
                title="Visual Editor"
              >
                <LayoutTemplate size={16} />
                <span className="hidden sm:inline">Visual Editor</span>
              </button>
              <button
                onClick={() => setActiveTab('media')}
                className={`tour-media-manager flex items-center space-x-2 px-4 py-2 text-sm font-medium whitespace-nowrap ${activeTab === 'media' ? 'bg-solarized-base03 border-t-2 border-t-solarized-blue text-solarized-blue' : 'text-solarized-base0 hover:bg-solarized-base01 hover:text-solarized-base2'}`}
                title="Media Manager"
              >
                <ImageIcon size={16} />
                <span className="hidden sm:inline">Media Manager</span>
              </button>
              <button
                onClick={() => setActiveTab('theme')}
                className={`tour-theme-editor flex items-center space-x-2 px-4 py-2 text-sm font-medium whitespace-nowrap ${activeTab === 'theme' ? 'bg-solarized-base03 border-t-2 border-t-solarized-blue text-solarized-blue' : 'text-solarized-base0 hover:bg-solarized-base01 hover:text-solarized-base2'}`}
                title="Theme Editor"
              >
                <Palette size={16} />
                <span className="hidden sm:inline">Theme Editor</span>
              </button>
            </div>
            <button 
              onClick={() => setIsEditorOpen(false)}
              className="p-2 text-solarized-base0 hover:text-solarized-red"
              title="Collapse Editor"
            >
              <X size={20} />
            </button>
          </div>
          
          <div className="flex-1 flex flex-col overflow-hidden">
            {activeTab === 'code' && (
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="bg-solarized-base02 p-2 border-b border-solarized-base01 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="flex bg-solarized-base03 rounded p-0.5 border border-solarized-base01 mr-2">
                      <button
                        onClick={() => setEditorMode('rst')}
                        className={`px-3 py-1 text-[10px] uppercase font-bold rounded transition-all ${editorMode === 'rst' ? 'bg-solarized-blue text-white' : 'text-solarized-base01 hover:text-solarized-base1'}`}
                      >
                        RST
                      </button>
                      <button
                        onClick={() => setEditorMode('css')}
                        className={`px-3 py-1 text-[10px] uppercase font-bold rounded transition-all ${editorMode === 'css' ? 'bg-solarized-blue text-white' : 'text-solarized-base01 hover:text-solarized-base1'}`}
                      >
                        CSS
                      </button>
                      <button
                        onClick={() => setEditorMode('js')}
                        className={`px-3 py-1 text-[10px] uppercase font-bold rounded transition-all ${editorMode === 'js' ? 'bg-solarized-blue text-white' : 'text-solarized-base01 hover:text-solarized-base1'}`}
                      >
                        JS
                      </button>
                    </div>
                    {editorMode === 'rst' && (
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="tour-insert-image flex items-center space-x-1 px-2 py-1 bg-solarized-base03 hover:bg-solarized-base01 text-solarized-base1 text-xs rounded border border-solarized-base01 transition-colors"
                        title="Upload and insert image"
                      >
                        <Upload size={14} />
                        <span>Insert Image</span>
                      </button>
                    )}
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleCodeEditorImageUpload} 
                  />
                </div>
                <div className="flex-1">
                  {editorMode === 'rst' ? (
                    <Editor
                      height="100%"
                      language="restructuredtext"
                      path="presentation.rst"
                      value={rstContent}
                      onChange={(val) => setRstContent(val || '')}
                      onMount={handleEditorDidMount}
                      theme="vs-dark"
                      options={{
                        minimap: { enabled: false },
                        wordWrap: 'on',
                        fontSize: 14,
                        suggest: { showSnippets: true },
                      }}
                    />
                  ) : editorMode === 'css' ? (
                    <Editor
                      height="100%"
                      language="css"
                      path="custom.css"
                      value={customCss}
                      onChange={(val) => setCustomCss(val || '')}
                      theme="vs-dark"
                      options={{
                        minimap: { enabled: false },
                        wordWrap: 'on',
                        fontSize: 14,
                      }}
                    />
                  ) : (
                    <Editor
                      height="100%"
                      language="javascript"
                      path="custom.js"
                      value={customJs}
                      onChange={(val) => setCustomJs(val || '')}
                      theme="vs-dark"
                      options={{
                        minimap: { enabled: false },
                        wordWrap: 'on',
                        fontSize: 14,
                      }}
                    />
                  )}
                </div>
              </div>
            )}
            {activeTab === 'visual' && (
              <VisualEditor 
                rstContent={rstContent} 
                onChange={setRstContent} 
                onUploadImage={(filename, data, type) => {
                  setMediaFiles(prev => [
                    ...prev.filter(f => f.name !== filename),
                    { name: filename, data, type }
                  ]);
                }}
                themeSettings={themeSettings}
                customCss={customCss}
                onCustomCssChange={(newCss) => {
                  isUpdatingFromCss.current = true;
                  setCustomCss(newCss);
                }}
              />
            )}
            {activeTab === 'media' && (
              <div className="p-6 h-full overflow-y-auto bg-solarized-base03 text-solarized-base0">
                <h2 className="text-xl font-semibold text-solarized-base1 mb-4 flex items-center space-x-2">
                  <ImageIcon size={20} />
                  <span>Media Manager</span>
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <label className="block cursor-pointer bg-solarized-base02 border-2 border-dashed border-solarized-base01 rounded-lg p-8 text-center hover:bg-solarized-base01 transition-colors">
                    <span className="text-solarized-base1">Upload Media</span>
                    <input 
                      type="file" 
                      multiple 
                      accept="image/*,video/*" 
                      className="hidden" 
                      onChange={handleFileUpload}
                    />
                  </label>
                  <button
                    onClick={() => setShowSvgEditorModal(true)}
                    className="block cursor-pointer bg-solarized-base02 border-2 border-dashed border-solarized-base01 rounded-lg p-8 text-center hover:bg-solarized-base01 transition-colors text-solarized-base1"
                  >
                    SVG Path Editor
                  </button>
                </div>
                
                <div className="mt-6 space-y-3">
                  {mediaFiles.map((file, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-solarized-base02 rounded-md border border-solarized-base01 group">
                      <span className="text-solarized-base1 truncate w-64" title={file.name}>{file.name}</span>
                      <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {file.name.toLowerCase().endsWith('.svg') && (
                          <button onClick={() => copySvgPath(file)} className="p-1.5 text-solarized-base0 hover:text-solarized-blue bg-solarized-base03 rounded" title="Copy SVG Path (d attribute)">
                            <Spline size={16} />
                          </button>
                        )}
                        <button onClick={() => copyMediaLink(file.name)} className="p-1.5 text-solarized-base0 hover:text-solarized-blue bg-solarized-base03 rounded" title="Copy RST Link">
                          <Copy size={16} />
                        </button>
                        <button onClick={() => removeMedia(file.name)} className="p-1.5 text-solarized-base0 hover:text-solarized-red bg-solarized-base03 rounded" title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                  {mediaFiles.length === 0 && (
                    <p className="text-sm text-solarized-base01 text-center mt-8">No media uploaded yet.</p>
                  )}
                </div>
              </div>
            )}
            {activeTab === 'theme' && (
              <ThemeEditor 
                settings={themeSettings} 
                onChange={setThemeSettings} 
                mediaFiles={mediaFiles}
              />
            )}
          </div>
        </div>

        {/* Preview Area */}
        <div className="tour-preview-area flex-1 bg-solarized-base02 flex flex-col relative">
          <div className="absolute top-0 left-0 right-0 p-2 bg-solarized-base03/90 text-solarized-base1 text-xs flex justify-between items-center z-10 border-b border-solarized-base01">
            <span>Live Preview</span>
            {isGenerating && <span className="flex items-center"><Loader2 size={12} className="animate-spin mr-1" /> Updating...</span>}
          </div>
          {previewHtml ? (
            <iframe
              ref={iframeRef}
              srcDoc={previewHtml}
              className="w-full h-full border-none bg-white"
              title="Presentation Preview"
              sandbox="allow-scripts allow-same-origin"
            />
          ) : (
            <div className="flex-1 flex items-center justify-center text-solarized-base01">
              <div className="text-center">
                <Play size={48} className="mx-auto mb-4 opacity-20" />
                <p>Click "Run Preview" to generate the presentation</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
