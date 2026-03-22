import type { SchemaNodeData } from "../utils/schemaParser";

interface DetailPanelProps {
  node: SchemaNodeData | null;
  onClose: () => void;
}

export default function DetailPanel({ node, onClose }: DetailPanelProps) {
  if (!node) return null;

  const props = node.properties ? Object.entries(node.properties) : [];

  return (
    <div className="detail-panel">
      <div className="detail-header">
        <h3>{node.label}</h3>
        <button className="btn-close" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="detail-body">
        <div className="detail-row">
          <span className="detail-label">Path</span>
          <code className="detail-value">{node.schemaPath}</code>
        </div>

        <div className="detail-row">
          <span className="detail-label">Type</span>
          <span className="detail-value badge">{node.type ?? "any"}</span>
        </div>

        {node.description && (
          <div className="detail-row">
            <span className="detail-label">Description</span>
            <span className="detail-value">{node.description}</span>
          </div>
        )}

        {node.required && node.required.length > 0 && (
          <div className="detail-row">
            <span className="detail-label">Required</span>
            <span className="detail-value">
              {node.required.map((r) => (
                <code key={r} className="req-badge">
                  {r}
                </code>
              ))}
            </span>
          </div>
        )}

        {node.enumValues && (
          <div className="detail-row">
            <span className="detail-label">Enum</span>
            <span className="detail-value">
              {node.enumValues.map((v, i) => (
                <code key={i} className="enum-badge">
                  {String(v)}
                </code>
              ))}
            </span>
          </div>
        )}

        {props.length > 0 && (
          <div className="detail-section">
            <h4>Properties ({props.length})</h4>
            <div className="detail-props-list">
              {props.map(([key, val]) => {
                const v = val as Record<string, unknown>;
                return (
                  <div className="detail-prop-row" key={key}>
                    <span className="prop-name">
                      {key}
                      {node.required?.includes(key) && (
                        <span className="asterisk">*</span>
                      )}
                    </span>
                    <span className="prop-type">
                      {v?.$ref ? String(v.$ref) : (v?.type as string) ?? "any"}
                    </span>
                    {typeof v?.description === "string" && (
                      <span className="prop-desc">
                        {v.description}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="detail-section">
          <h4>Raw Schema</h4>
          <pre className="raw-schema">
            {JSON.stringify(node.raw, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
