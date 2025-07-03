import OceanNode3D from "./OceanNode3D";
import OceanEdge3D from "./OceanEdge3D";
import type { TopicGraph, TopicNode } from "@/types/graph";
import { useMemo } from "react";

interface Props {
  graph: TopicGraph;
  focusPos: [number, number, number] | null;
  setFocusPos: (pos: [number, number, number] | null) => void;
  setActiveId: (id: string | null) => void;
  setActiveNode: (node: TopicNode | null) => void;
}

export default function OceanGraph3D({
  graph,
  focusPos,
  setFocusPos,
  setActiveId,
  setActiveNode,
}: Props) {
  // Auto-arrange 3D positions on a sphere surface
  const nodePositions = useMemo(() => {
    const N = graph.nodes.length;
    return graph.nodes.reduce<Record<string, [number, number, number]>>((acc, node, i) => {
      const phi = Math.acos(-1 + (2 * i) / N);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 15 + Math.sin(i) * 3;
      acc[node.id] = [
        r * Math.cos(theta) * Math.sin(phi),
        r * Math.sin(theta) * Math.sin(phi),
        r * Math.cos(phi),
      ];
      return acc;
    }, {});
  }, [graph.nodes]);

  return (
    <group>
      {/* Links/Edges */}
      {graph.links.map((link, i) => (
        <OceanEdge3D
          key={i}
          sourcePos={nodePositions[link.source]}
          targetPos={nodePositions[link.target]}
        />
      ))}
      {/* Nodes */}
      {graph.nodes.map((node) => (
        <OceanNode3D
          key={node.id}
          node={node}
          position={nodePositions[node.id]}
          isFocused={focusPos &&
            nodePositions[node.id] &&
            focusPos.every((v, idx) => v === nodePositions[node.id][idx])
          }
          setActiveId={setActiveId}
          setActiveNode={setActiveNode}
          setFocusPos={setFocusPos}
        />
      ))}
    </group>
  );
}
