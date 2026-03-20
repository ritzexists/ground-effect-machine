
export interface Slide {
  id: string;
  content: string;
  attributes: Record<string, string>;
}

export interface Presentation {
  slides: Slide[];
  globalAttributes: Record<string, string>;
}

export function parseHovercraft(text: string): Presentation {
  const slides: Slide[] = [];
  const globalAttributes: Record<string, string> = {};

  // Split by slide separator
  const rawSlides = text.split(/\n----\n/);

  rawSlides.forEach((rawSlide, index) => {
    const lines = rawSlide.split('\n');
    const attributes: Record<string, string> = {};
    const contentLines: string[] = [];

    let inAttributes = true;

    for (const line of lines) {
      const attrMatch = line.match(/^:([\w-]+):\s*(.*)$/);
      if (attrMatch && inAttributes) {
        const key = attrMatch[1];
        const value = attrMatch[2];
        attributes[key] = value;
      } else if (line.trim() === '' && inAttributes && contentLines.length === 0) {
        // Skip empty lines between attributes and content
        continue;
      } else {
        inAttributes = false;
        contentLines.push(line);
      }
    }

    slides.push({
      id: `slide-${index}`,
      content: contentLines.join('\n').trim(),
      attributes,
    });
  });

  return { slides, globalAttributes };
}

export function presentationToHovercraft(presentation: Presentation): string {
  return presentation.slides
    .map((slide) => {
      const attrLines = Object.entries(slide.attributes)
        .map(([key, value]) => `:${key}: ${value}`)
        .join('\n');
      
      const content = slide.content.trim();
      
      if (attrLines) {
        return `${attrLines}\n\n${content}`;
      }
      return content;
    })
    .join('\n\n----\n\n');
}

export function generateImpressHTML(presentation: Presentation): string {
  const slidesHTML = presentation.slides
    .map((slide, index) => {
      const attrString = Object.entries(slide.attributes)
        .map(([key, value]) => `${key}="${value}"`)
        .join(' ');
      
      // Simple conversion for reST-like headers to HTML
      let content = slide.content
        .replace(/^=+\n(.+)\n=+$/gm, '<h1 id="slide-title">$1</h1>') // Title with over/underline
        .replace(/^(.+)\n=+$/gm, '<h1 id="slide-title">$1</h1>')    // H1
        .replace(/^(.+)\n-+$/gm, '<h2 id="slide-subtitle">$1</h2>')    // H2
        .replace(/^(.+)\n~+$/gm, '<h3 id="slide-h3">$1</h3>')    // H3
        .replace(/\*\*(.+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+)\*/g, '<em>$1</em>')
        .replace(/^\* (.+)$/gm, '<li>$1</li>')     // List items
        .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>') // Wrap lists
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br/>');

      if (!content.startsWith('<h') && !content.startsWith('<ul')) {
        content = `<p>${content}</p>`;
      }

      // Ensure each step has an ID so impress.js can target it
      const idStr = slide.attributes.id ? '' : `id="step-${index}"`;

      return `<div class="step step-level-1" step="${index}" ${idStr} ${attrString}>${content}</div>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>GEM Presentation</title>
  <meta charset="UTF-8">
  <meta name="generator" content="prezentprogramo 1.0 https://github.com/yoosofan/prezentprogramo">
  <link rel="stylesheet" href="/css/hovercraft.css" media="all">
  <link rel="stylesheet" href="/css/highlight.css" media="all">
  <style>
    /* Add some basic styling so it looks good out of the box */
    body { font-family: sans-serif; background: #222; color: #fff; }
    .step { width: 1000px; padding: 40px; }
    h1 { color: #34d399; font-size: 3em; }
    h2 { color: #6ee7b7; font-size: 2em; }
    p, li { font-size: 1.5em; line-height: 1.5; }
  </style>
</head>
<body class="impress-not-supported">
  <div id="impress-help"></div>
  <div id="impress" data-width="1600">
    ${slidesHTML}
  </div>
  <script type="text/javascript" src="/js/impress.js"></script>
  <script type="text/javascript" src="/js/gotoSlide.js"></script>
  <script type="text/javascript" src="/js/hovercraft.js"></script>
  <script>
    // Communication with parent window for live preview sync
    window.addEventListener('message', function(event) {
      if (event.data.type === 'GOTO_SLIDE') {
        const el = document.getElementById(event.data.slideId);
        if (el && window.impress) {
          window.impress().goto(el);
        }
      }
    });
    
    document.addEventListener('impress:stepenter', function(event) {
      window.parent.postMessage({ type: 'SLIDE_CHANGED', slideId: event.target.id }, '*');
    });
  </script>
</body>
</html>`;
}


