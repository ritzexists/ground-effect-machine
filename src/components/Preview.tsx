
import React, { useEffect, useRef } from 'react';

interface PreviewProps {
  html: string;
}

export const Preview: React.FC<PreviewProps> = ({ html }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(html);
        doc.close();
      }
    }
  }, [html]);

  return (
    <div className="w-full h-full overflow-hidden bg-black">
      <iframe
        ref={iframeRef}
        title="GEM Preview"
        className="w-full h-full border-none"
        sandbox="allow-scripts allow-same-origin"
      />
    </div>
  );
};
