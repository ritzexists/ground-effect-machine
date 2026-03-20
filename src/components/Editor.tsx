
import React from 'react';
import MonacoEditor from '@monaco-editor/react';
import { Bold, Italic, List, SeparatorHorizontal, Move, RotateCw, Maximize } from 'lucide-react';

interface EditorProps {
  value: string;
  onChange: (value: string | undefined) => void;
}

export const Editor: React.FC<EditorProps> = ({ value, onChange }) => {
  const insertSnippet = (snippet: string) => {
    // This is a simple implementation, ideally we'd use monaco's API to insert at cursor
    // For now, we'll just append it or provide a better way if we had the editor ref
    // But since we're using @monaco-editor/react, we can handle it via the editor instance
  };

  const toolbarButtons = [
    { icon: <SeparatorHorizontal size={14} />, label: 'Slide', snippet: '\n----\n' },
    { icon: <Move size={14} />, label: 'Position', snippet: '\n:data-x: 0\n:data-y: 0\n:data-z: 0\n' },
    { icon: <RotateCw size={14} />, label: 'Rotate', snippet: '\n:data-rotate-x: 0\n:data-rotate-y: 0\n:data-rotate-z: 0\n' },
    { icon: <Maximize size={14} />, label: 'Scale', snippet: '\n:data-scale: 1\n' },
    { icon: <Bold size={14} />, label: 'Bold', snippet: '**bold**' },
    { icon: <Italic size={14} />, label: 'Italic', snippet: '*italic*' },
    { icon: <List size={14} />, label: 'List', snippet: '\n* item' },
  ];

  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-[#1e1e1e]">
      {/* Editor Toolbar */}
      <div className="flex items-center gap-1 px-2 py-1.5 bg-[#252526] border-b border-white/5 overflow-x-auto no-scrollbar">
        {toolbarButtons.map((btn, i) => (
          <button
            key={i}
            onClick={() => {
              // Simple append for now, ideally use editor instance
              onChange(value + btn.snippet);
            }}
            className="flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium text-neutral-400 hover:text-white hover:bg-white/10 rounded transition-colors whitespace-nowrap"
            title={btn.label}
          >
            {btn.icon}
            <span>{btn.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden">
        <MonacoEditor
          height="100%"
          defaultLanguage="markdown"
          theme="vs-dark"
          value={value}
          onChange={onChange}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 20, bottom: 20 },
            wordWrap: 'on',
            lineHeight: 1.6,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            cursorBlinking: 'smooth',
            smoothScrolling: true,
            renderLineHighlight: 'all',
            scrollbar: {
              vertical: 'visible',
              horizontal: 'visible',
              useShadows: false,
              verticalScrollbarSize: 10,
              horizontalScrollbarSize: 10,
            },
          }}
        />
      </div>
    </div>
  );
};
