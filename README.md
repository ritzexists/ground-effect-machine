# GEM: Ground Effect Machine

An interactive web editor and live viewer for GEM presentations, featuring a Monaco-based IDE and visual slide editor.

## Features

- **Monaco IDE**: Full-featured code editor with syntax highlighting.
- **Visual Editor**: Drag-and-drop interface for positioning slides in 3D space.
- **Real-time Preview**: Instant feedback as you edit your presentation.
- **Export to HTML**: Download your presentation as a standalone HTML file powered by impress.js.

## Syntax

GEM uses a reStructuredText-like syntax for defining slides and their 3D attributes.

### Slide Separator

Use four dashes on a line by themselves to separate slides:

```
----
```

### Slide Attributes

Attributes are defined at the top of each slide using the `:key: value` syntax:

```
:data-x: 1000
:data-y: 500
:data-z: -1000
:data-rotate-x: 45
:data-rotate-y: 90
:data-rotate-z: 180
:data-scale: 2
```

## Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```
