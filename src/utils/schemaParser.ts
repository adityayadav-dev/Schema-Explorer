import type { Node, Edge } from "@xyflow/react";

export interface SchemaNodeData {
  label: string;
  schemaPath: string;
  type?: string;
  properties?: Record<string, unknown>;
  required?: string[];
  description?: string;
  enumValues?: unknown[];
  isRef?: boolean;
  raw: Record<string, unknown>;
}

export interface ParseResult {
  nodes: Node[];
  edges: Edge[];
  error?: string;
}

let nodeIdCounter = 0;

function nextId(): string {
  return `node-${nodeIdCounter++}`;
}

export function parseSchema(raw: string): ParseResult {
  nodeIdCounter = 0;

  let schema: Record<string, unknown>;
  try {
    schema = JSON.parse(raw);
  } catch {
    return { nodes: [], edges: [], error: "Invalid JSON — check your syntax." };
  }

  if (typeof schema !== "object" || schema === null || Array.isArray(schema)) {
    return { nodes: [], edges: [], error: "Schema must be a JSON object." };
  }

  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const defsMap = new Map<string, string>(); // $defs path -> nodeId

  // First pass: create nodes for $defs / definitions
  const defs =
    (schema.$defs as Record<string, unknown>) ??
    (schema.definitions as Record<string, unknown>);
  const defsKey = schema.$defs ? "$defs" : "definitions";

  if (defs && typeof defs === "object") {
    for (const [name, defSchema] of Object.entries(defs)) {
      if (typeof defSchema !== "object" || defSchema === null) continue;
      const def = defSchema as Record<string, unknown>;
      const id = nextId();
      const refPath = `#/${defsKey}/${name}`;
      defsMap.set(refPath, id);

      nodes.push({
        id,
        type: "schemaNode",
        position: { x: 0, y: 0 },
        data: {
          label: name,
          schemaPath: refPath,
          type: (def.type as string) ?? "object",
          properties: def.properties as Record<string, unknown> | undefined,
          required: def.required as string[] | undefined,
          description: def.description as string | undefined,
          enumValues: def.enum as unknown[] | undefined,
          isRef: false,
          raw: def,
        },
      });
    }
  }

  // Second pass: create root node
  const rootId = nextId();
  const title = (schema.title as string) ?? "Root";

  nodes.push({
    id: rootId,
    type: "schemaNode",
    position: { x: 0, y: 0 },
    data: {
      label: title,
      schemaPath: "#",
      type: (schema.type as string) ?? "object",
      properties: schema.properties as Record<string, unknown> | undefined,
      required: schema.required as string[] | undefined,
      description: schema.description as string | undefined,
      enumValues: schema.enum as unknown[] | undefined,
      isRef: false,
      raw: schema,
    },
  });

  // Third pass: create property nodes and edges from root properties
  if (schema.properties && typeof schema.properties === "object") {
    const props = schema.properties as Record<string, unknown>;
    processProperties(props, rootId, "#/properties", nodes, edges, defsMap);
  }

  // Fourth pass: create edges from $defs properties to other $defs
  for (const node of [...nodes]) {
    const data = node.data as unknown as SchemaNodeData;
    if (data.properties && typeof data.properties === "object") {
      processProperties(
        data.properties as Record<string, unknown>,
        node.id,
        `${data.schemaPath}/properties`,
        nodes,
        edges,
        defsMap
      );
    }
  }

  // Auto layout — simple grid
  applySimpleLayout(nodes, edges, rootId);

  return { nodes, edges };
}

function processProperties(
  props: Record<string, unknown>,
  parentId: string,
  basePath: string,
  nodes: Node[],
  edges: Edge[],
  defsMap: Map<string, string>
) {
  for (const [propName, propSchema] of Object.entries(props)) {
    if (typeof propSchema !== "object" || propSchema === null) continue;
    const prop = propSchema as Record<string, unknown>;
    const propPath = `${basePath}/${propName}`;

    // If it's a $ref, create an edge to the definition
    if (prop.$ref && typeof prop.$ref === "string") {
      const targetId = defsMap.get(prop.$ref);
      if (targetId) {
        edges.push({
          id: `edge-${parentId}-${targetId}-${propName}`,
          source: parentId,
          target: targetId,
          label: propName,
          type: "smoothstep",
          data: { relationship: `$ref → ${prop.$ref}`, propertyName: propName },
        });
      }
      continue;
    }

    // If items has a $ref (array of refs)
    if (prop.type === "array" && prop.items && typeof prop.items === "object") {
      const items = prop.items as Record<string, unknown>;
      if (items.$ref && typeof items.$ref === "string") {
        const targetId = defsMap.get(items.$ref);
        if (targetId) {
          edges.push({
            id: `edge-${parentId}-${targetId}-${propName}`,
            source: parentId,
            target: targetId,
            label: `${propName}[]`,
            type: "smoothstep",
            data: {
              relationship: `array items $ref → ${items.$ref}`,
              propertyName: propName,
            },
          });
        }
        continue;
      }
    }

    // For nested objects, create a sub-node
    if (prop.type === "object" && prop.properties) {
      const id = nextId();
      nodes.push({
        id,
        type: "schemaNode",
        position: { x: 0, y: 0 },
        data: {
          label: propName,
          schemaPath: propPath,
          type: "object",
          properties: prop.properties as Record<string, unknown>,
          required: prop.required as string[] | undefined,
          description: prop.description as string | undefined,
          isRef: false,
          raw: prop,
        },
      });
      edges.push({
        id: `edge-${parentId}-${id}`,
        source: parentId,
        target: id,
        label: propName,
        type: "smoothstep",
        data: { relationship: "nested object", propertyName: propName },
      });
    }
  }
}

function applySimpleLayout(nodes: Node[], edges: Edge[], rootId: string) {
  if (nodes.length === 0) return;

  const NODE_WIDTH = 260;
  const NODE_HEIGHT = 180;
  const H_GAP = 80;
  const V_GAP = 100;

  // Build adjacency
  const children = new Map<string, string[]>();
  for (const edge of edges) {
    if (!children.has(edge.source)) children.set(edge.source, []);
    children.get(edge.source)!.push(edge.target);
  }

  // BFS for levels
  const levels = new Map<string, number>();
  const queue: string[] = [rootId];
  levels.set(rootId, 0);

  while (queue.length > 0) {
    const current = queue.shift()!;
    const level = levels.get(current)!;
    for (const child of children.get(current) ?? []) {
      if (!levels.has(child)) {
        levels.set(child, level + 1);
        queue.push(child);
      }
    }
  }

  // Assign unconnected nodes to level 1
  for (const node of nodes) {
    if (!levels.has(node.id)) {
      levels.set(node.id, 1);
    }
  }

  // Group by level
  const levelGroups = new Map<number, string[]>();
  for (const [id, level] of levels) {
    if (!levelGroups.has(level)) levelGroups.set(level, []);
    levelGroups.get(level)!.push(id);
  }

  // Position
  for (const [level, ids] of levelGroups) {
    const totalWidth = ids.length * NODE_WIDTH + (ids.length - 1) * H_GAP;
    const startX = -totalWidth / 2;

    ids.forEach((id, i) => {
      const node = nodes.find((n) => n.id === id);
      if (node) {
        node.position = {
          x: startX + i * (NODE_WIDTH + H_GAP),
          y: level * (NODE_HEIGHT + V_GAP),
        };
      }
    });
  }
}
