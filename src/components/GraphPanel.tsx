import { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  applyNodeChanges,
  applyEdgeChanges,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import SchemaNodeComponent from "./SchemaNode";
import DetailPanel from "./DetailPanel";
import type { SchemaNodeData } from "../utils/schemaParser";

interface GraphPanelProps {
  nodes: Node[];
  edges: Edge[];
  onNodeSelect: (path: string | null) => void;
}

export default function GraphPanel({
  nodes: initialNodes,
  edges: initialEdges,
  onNodeSelect,
}: GraphPanelProps) {
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);
  const [selectedNode, setSelectedNode] = useState<SchemaNodeData | null>(null);
  const [hoveredEdge, setHoveredEdge] = useState<{
    label: string;
    x: number;
    y: number;
  } | null>(null);

  // Sync when initialNodes/initialEdges change
  useMemo(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
    setSelectedNode(null);
  }, [initialNodes, initialEdges]);

  const nodeTypes = useMemo(() => ({ schemaNode: SchemaNodeComponent }), []);

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      const data = node.data as unknown as SchemaNodeData;
      setSelectedNode(data);
      onNodeSelect(data.schemaPath);
    },
    [onNodeSelect]
  );

  const onEdgeMouseEnter = useCallback(
    (event: React.MouseEvent, edge: Edge) => {
      const info =
        (edge.data as Record<string, string>)?.relationship ?? edge.label ?? "";
      setHoveredEdge({
        label: String(info),
        x: event.clientX,
        y: event.clientY,
      });
    },
    []
  );

  const onEdgeMouseLeave = useCallback(() => {
    setHoveredEdge(null);
  }, []);

  return (
    <div className="graph-panel">
      <div className="panel-header">
        <h3>🔗 Schema Graph</h3>
        <span className="node-count">
          {nodes.length} nodes · {edges.length} edges
        </span>
      </div>

      <div className="graph-wrapper">
        {nodes.length === 0 ? (
          <div className="empty-graph">
            <p>No schema to visualize</p>
            <p className="hint">Paste a valid JSON Schema in the editor</p>
          </div>
        ) : (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            onEdgeMouseEnter={onEdgeMouseEnter}
            onEdgeMouseLeave={onEdgeMouseLeave}
            fitView
            fitViewOptions={{ padding: 0.3 }}
            defaultEdgeOptions={{
              style: { stroke: "#58a6ff", strokeWidth: 2 },
              labelStyle: { fill: "#8b949e", fontSize: 11 },
            }}
          >
            <Background color="#30363d" gap={20} />
            <Controls />
            <MiniMap
              nodeColor="#1f6feb"
              maskColor="rgba(0,0,0,0.6)"
              style={{ background: "#0d1117" }}
            />
          </ReactFlow>
        )}

        {hoveredEdge && (
          <div
            className="edge-tooltip"
            style={{ left: hoveredEdge.x + 12, top: hoveredEdge.y - 30 }}
          >
            {hoveredEdge.label}
          </div>
        )}
      </div>

      <DetailPanel
        node={selectedNode}
        onClose={() => {
          setSelectedNode(null);
          onNodeSelect(null);
        }}
      />
    </div>
  );
}
