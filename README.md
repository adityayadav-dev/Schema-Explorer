# Schema Explorer

An interactive JSON Schema visualizer built with React, TypeScript, and React Flow.

![Schema Explorer Screenshot](https://img.shields.io/badge/React-18-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Vite](https://img.shields.io/badge/Vite-8-purple)

## Features

- **Visual Graph** — Renders JSON Schema objects as interactive, draggable nodes connected by edges
- **Monaco Editor** — Full-featured JSON editor with syntax highlighting and error detection
- **Live Sync** — Graph updates in real-time as you edit the schema
- **$ref Resolution** — Automatically resolves `$ref` pointers to `$defs` / `definitions`
- **Detail Panel** — Click any node to view its type, properties, required fields, and raw JSON
- **Edge Tooltips** — Hover over edges to see relationship info
- **Upload Support** — Load schemas from `.json` files or use the built-in example
- **Dark Theme** — Developer-friendly dark UI

## Tech Stack

| Technology | Purpose |
|---|---|
| [React](https://react.dev/) | UI framework |
| [TypeScript](https://www.typescriptlang.org/) | Type safety |
| [Vite](https://vite.dev/) | Build tool & dev server |
| [React Flow](https://reactflow.dev/) | Graph rendering (zoom, pan, drag) |
| [Monaco Editor](https://microsoft.github.io/monaco-editor/) | JSON code editor |

## Acknowledgements

This project is inspired by existing JSON Schema visualization and editing tools:

- JSON Schema Studio  
  https://studio.ioflux.org/  
  https://github.com/ioflux-org/studio-json-schema  

- JSON Crack  
  https://jsoncrack.com/  
  https://github.com/AykutSarac/jsoncrack  

These tools influenced the design and approach for schema visualization and interaction in this project.

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# Clone the repo
git clone https://github.com/your-username/schema-explorer.git
cd schema-explorer

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The app will be available at `http://localhost:5173/`.

### Build for Production

```bash
npm run build
```

## Usage

1. **Paste a JSON Schema** into the editor on the left
2. The graph on the right will render nodes for each schema object and edges for `$ref` relationships
3. **Click a node** to open the detail panel with full schema info
4. **Hover an edge** to see the relationship type
5. **Zoom/pan/drag** to explore the graph
6. Use **Load Example** for a sample e-commerce order schema, or **Upload JSON** to load your own file

## Project Structure

```
src/
├── App.tsx                    # Root layout & state
├── App.css                    # All component styles
├── index.css                  # Global reset & design tokens
├── components/
│   ├── EditorPanel.tsx        # Monaco JSON editor
│   ├── GraphPanel.tsx         # React Flow canvas
│   ├── SchemaNode.tsx         # Custom graph node component
│   └── DetailPanel.tsx        # Node detail side panel
└── utils/
    ├── schemaParser.ts        # JSON Schema → nodes & edges
    └── sampleSchema.ts        # Default example schema
```

## License

MIT
