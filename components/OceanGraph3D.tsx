import OceanNode3D from "./OceanNode3D";
import OceanEdge3D from "./OceanEdge3D";
import NodeInfo3D from "./NodeInfo3D";
import type { TopicGraph, TopicNode } from "@/types/graph";
import { useMemo, useState, useEffect } from "react";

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
  const [tooltipNode, setTooltipNode] = useState<TopicNode | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<[number, number, number] | null>(null);
  const [isTooltipOpen, setIsTooltipOpen] = useState(false);
  // Use provided positions or auto-arrange 3D positions on a sphere surface
  const nodePositions = useMemo(() => {
    if (!graph || !graph.nodes || graph.nodes.length === 0) return {};
    
    const N = graph.nodes.length;
    return graph.nodes.reduce<Record<string, [number, number, number]>>((acc, node, i) => {
      // Use provided position if available
      if (node.pos && node.pos.length === 3) {
        acc[node.id] = node.pos;
      } else {
        // Auto-arrange on sphere surface with moderate spacing
        const phi = Math.acos(-1 + (2 * i) / N);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const r = 8 + Math.sin(i) * 2; // Increased from 6 to 8 for better spacing
        acc[node.id] = [
          r * Math.cos(theta) * Math.sin(phi),
          r * Math.sin(theta) * Math.sin(phi),
          r * Math.cos(phi),
        ];
      }
      return acc;
    }, {});
  }, [graph]);

  // Handle node click for tooltip
  useEffect(() => {
    const handleCanvasClick = (e: MouseEvent) => {
      // If clicking on canvas (not on a node), close tooltip
      const target = e.target as HTMLElement;
      if (target.tagName === 'CANVAS') {
        setIsTooltipOpen(false);
        setTooltipNode(null);
        setTooltipPosition(null);
      }
    };

    document.addEventListener('click', handleCanvasClick);
    return () => document.removeEventListener('click', handleCanvasClick);
  }, []);

  const handleNodeClick = (node: TopicNode, position: [number, number, number]) => {
    console.log('Node clicked:', node.id, 'Position:', position);
    setTooltipNode(node);
    setTooltipPosition(position);
    setIsTooltipOpen(true);
    setActiveId(node.id);
    setActiveNode(node);
  };

  // Ensure graph and its properties exist
  if (!graph || !graph.nodes || !graph.links) {
    console.warn('OceanGraph3D: Invalid graph data', graph);
    return null;
  }
  
  console.log('OceanGraph3D rendering:', {
    nodes: graph.nodes.length,
    links: graph.links.length,
    nodePositions: Object.keys(nodePositions).length,
  });

  return (
    <group>
      {/* Links/Edges */}
      {graph.links && graph.links.map((link, i) => (
        <OceanEdge3D
          key={i}
          sourcePos={nodePositions[link.source]}
          targetPos={nodePositions[link.target]}
        />
      ))}
      {/* Nodes */}
      {graph.nodes && graph.nodes.map((node) => (
        <OceanNode3D
          key={node.id}
          node={node}
          position={nodePositions[node.id]}
          isFocused={!!(focusPos &&
            nodePositions[node.id] &&
            focusPos.every((v, idx) => v === nodePositions[node.id][idx]))
          }
          setActiveId={setActiveId}
          setActiveNode={setActiveNode}
          setFocusPos={setFocusPos}
          onClick={() => handleNodeClick(node, nodePositions[node.id])}
        />
      ))}
      
      {/* 3D Modal */}
      <NodeInfo3D
        node={tooltipNode}
        isOpen={isTooltipOpen}
        position={tooltipPosition}
        onClose={() => {
          setIsTooltipOpen(false);
          setTooltipNode(null);
          setTooltipPosition(null);
        }}
      />
    </group>
  );
}
