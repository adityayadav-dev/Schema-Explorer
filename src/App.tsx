import { useState, useCallback, useMemo } from "react";
import EditorPanel from "./components/EditorPanel";
import GraphPanel from "./components/GraphPanel";
import { parseSchema } from "./utils/schemaParser";
import { sampleSchema } from "./utils/sampleSchema";
import "./App.css";

function App() {
  const [schemaText, setSchemaText] = useState(sampleSchema);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);

  const parseResult = useMemo(() => parseSchema(schemaText), [schemaText]);

  const handleEditorChange = useCallback((val: string) => {
    setSchemaText(val);
    setSelectedPath(null);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">
          <span className="logo-icon">⬡</span>
          <h1>Schema Explorer</h1>
        </div>
        <p className="tagline">Interactive JSON Schema Visualizer</p>
      </header>

      <main className="app-main">
        <EditorPanel
          value={schemaText}
          onChange={handleEditorChange}
          error={parseResult.error}
          selectedPath={selectedPath}
        />
        <GraphPanel
          nodes={parseResult.nodes}
          edges={parseResult.edges}
          onNodeSelect={setSelectedPath}
        />
      </main>
    </div>
  );
}

export default App;
