import React, { useState, useRef } from 'react';
import { X, Copy, Trash2, Pencil } from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

export const SvgEditorModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [points, setPoints] = useState<Point[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);

  if (!isOpen) return null;

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setPoints([...points, { x, y }]);
  };

  const pointsToPath = (pts: Point[]) => {
    if (pts.length === 0) return '';
    return `M ${pts.map(p => `${p.x},${p.y}`).join(' L ')}`;
  };

  const copyPath = () => {
    const path = pointsToPath(points);
    navigator.clipboard.writeText(path);
    alert('Path copied to clipboard!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-solarized-base02 border border-solarized-base01 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between p-4 border-b border-solarized-base01 bg-solarized-base03">
          <h2 className="text-lg font-bold text-solarized-base1 flex items-center space-x-2">
            <Pencil size={20} className="text-solarized-blue" />
            <span>SVG Path Editor</span>
          </h2>
          <button onClick={onClose} className="text-solarized-base01 hover:text-solarized-red transition-colors">
            <X size={24} />
          </button>
        </div>
        <div className="p-4">
          <svg
            ref={svgRef}
            viewBox="0 0 500 300"
            className="w-full h-64 bg-solarized-base03 border border-solarized-base01 rounded-lg cursor-crosshair"
            onClick={handleSvgClick}
          >
            {points.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="4" fill="#268bd2" />
            ))}
            {points.length > 1 && (
              <path d={pointsToPath(points)} fill="none" stroke="#839496" strokeWidth="2" />
            )}
          </svg>
          <div className="mt-4 flex items-center justify-between bg-solarized-base03 p-3 rounded border border-solarized-base01">
            <code className="text-xs text-solarized-base1 truncate max-w-[300px]">{pointsToPath(points)}</code>
            <div className="flex space-x-2">
              <button onClick={() => setPoints([])} className="p-2 text-solarized-base0 hover:text-solarized-red" title="Clear">
                <Trash2 size={18} />
              </button>
              <button onClick={copyPath} className="p-2 text-solarized-base0 hover:text-solarized-blue" title="Copy Path">
                <Copy size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
