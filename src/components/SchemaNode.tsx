import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { SchemaNodeData } from "../utils/schemaParser";

export default function SchemaNodeComponent({ data, selected }: NodeProps) {
  const d = data as unknown as SchemaNodeData;
  const props = d.properties ? Object.entries(d.properties) : [];

  return (
    <div className={`schema-node ${selected ? "selected" : ""} ${d.isRef ? "ref-node" : ""}`}>
      <Handle type="target" position={Position.Top} />

      <div className="node-header">
        <span className="node-title">{d.label}</span>
        <span className="node-type-badge">{d.type ?? "any"}</span>
      </div>

      {d.description && (
        <div className="node-description">{d.description}</div>
      )}

      {props.length > 0 && (
        <div className="node-properties">
          {props.slice(0, 6).map(([key, val]) => {
            const v = val as Record<string, unknown>;
            const propType = v?.$ref
              ? "→ $ref"
              : v?.type === "array"
              ? `${(v.items as Record<string, unknown>)?.$ref ? "→ $ref[]" : "array"}`
              : (v?.type as string) ?? "any";
            const isRequired = d.required?.includes(key);
            return (
              <div className="node-prop" key={key}>
                <span className={`prop-name ${isRequired ? "required" : ""}`}>
                  {key}
                  {isRequired && <span className="asterisk">*</span>}
                </span>
                <span className="prop-type">{propType}</span>
              </div>
            );
          })}
          {props.length > 6 && (
            <div className="node-prop more">+{props.length - 6} more</div>
          )}
        </div>
      )}

      {d.enumValues && (
        <div className="node-enum">
          enum: {d.enumValues.slice(0, 4).map(String).join(" | ")}
          {d.enumValues.length > 4 && " | ..."}
        </div>
      )}

      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
