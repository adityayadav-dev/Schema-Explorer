import { useState, useCallback, useMemo } from "react";
import Editor from "@monaco-editor/react";
import { sampleSchema } from "../utils/sampleSchema";

interface EditorPanelProps {
  value: string;
  onChange: (val: string) => void;
  error: string | undefined;
  selectedPath: string | null;
}

export default function EditorPanel({
  value,
  onChange,
  error,
  selectedPath,
}: EditorPanelProps) {
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileUpload = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result as string;
        onChange(text);
      };
      reader.readAsText(file);
    };
    input.click();
  }, [onChange]);

  const handleLoadSample = useCallback(() => {
    onChange(sampleSchema);
    setFileName(null);
  }, [onChange]);

  const lineNumber = useMemo(() => {
    if (!selectedPath) return null;
    // Try to find the line number for the path in the editor
    const lines = value.split("\n");
    // Simple heuristic: search for the last segment of the path as a key
    const segments = selectedPath.split("/").filter(Boolean);
    const lastSeg = segments[segments.length - 1];
    if (!lastSeg || lastSeg === "#") return null;
    const idx = lines.findIndex((l) => l.includes(`"${lastSeg}"`));
    return idx >= 0 ? idx + 1 : null;
  }, [selectedPath, value]);

  return (
    <div className="editor-panel">
      <div className="panel-header">
        <h3>📝 JSON Schema Editor</h3>
        <div className="editor-actions">
          <button className="btn btn-sm" onClick={handleLoadSample}>
            Load Example
          </button>
          <button className="btn btn-sm" onClick={handleFileUpload}>
            Upload JSON
          </button>
        </div>
      </div>

      {fileName && <div className="file-badge">📄 {fileName}</div>}

      {error && (
        <div className="error-banner">
          <span>⚠️ {error}</span>
        </div>
      )}

      {selectedPath && lineNumber && (
        <div className="path-badge">
          🔗 <code>{selectedPath}</code> — line {lineNumber}
        </div>
      )}

      <div className="editor-wrapper">
        <Editor
          height="100%"
          defaultLanguage="json"
          value={value}
          onChange={(val) => onChange(val ?? "")}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            wordWrap: "on",
            tabSize: 2,
            automaticLayout: true,
          }}
        />
      </div>
    </div>
  );
}
