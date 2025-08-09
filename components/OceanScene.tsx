import { OrbitControls } from "@react-three/drei";
import { useEffect, useState } from "react";
import OceanBackground from "./OceanBackground";
import OceanGraph3D from "./OceanGraph3D";
import { CameraFocus } from "./CameraFocus"; // added for camera focus
import type { TopicGraph, TopicNode } from "@/types/graph";
import { DustLayer } from "@/components/DustLayer";
import { articlesApi, projectsApi, categoriesApi, authApi, usersApi, topicGraphApi } from '@/src/infrastructure/api';

export const mockSuiGraph: TopicGraph = {
  nodes: [
    {
      id: "sui_overview",
      label: "Overview",
      title: "Sui Overview",
      shortDesc: "Core features and architecture of the Sui blockchain",
      longDesc: `
Sui is a high-performance, low-fee, and scalable blockchain built on a DAG-based consensus.
It uses an object-centric data model and the Move smart-contract language for safe, parallel execution.
      `.trim(),
      toc: [
        { name: "Key Concepts", link: "#key-concepts" },
        { name: "Architecture", link: "#architecture" }
      ],
      logoUrl: "/logo.svg",
      difficulty: 1,
      pos: [0, 0, 0],
    },
    {
      id: "sui_move",
      label: "Move",
      title: "Move Programming Language",
      shortDesc: "Sui’s native smart-contract language",
      longDesc: `
Move is designed for asset safety and resource tracking. On Sui, it enables fine-grained access
control, parallel transaction execution, and efficient on-chain state management.
      `.trim(),
      toc: [
        { name: "Syntax", link: "#move-syntax" },
        { name: "Resource Types", link: "#resource-types" }
      ],
      logoUrl: "/logo.svg",
      difficulty: 3,
      pos: [12, 4, -8],
    },
    {
      id: "sui_objects",
      label: "Objects",
      title: "Object Model",
      shortDesc: "How Sui represents state as Move objects",
      longDesc: `
Every piece of state is a Move object with a unique ID. This enables concurrent transaction
processing and simpler verification, since each object’s lineage is explicitly tracked.
      `.trim(),
      logoUrl: "/assets/object.png",
      difficulty: 2,
      pos: [-10, -2, 6],
    },
    {
      id: "sui_consensus",
      label: "Consensus",
      title: "Narwhal & Tusk Consensus",
      shortDesc: "DAG-based data availability + BFT agreement",
      longDesc: `
Sui separates data availability (via Narwhal’s DAG propagation) from ordering (via Tusk’s BFT),
achieving high throughput without sacrificing finality guarantees.
      `.trim(),
      logoUrl: "/assets/consensus.png",
      difficulty: 4,
      pos: [8, -6, -12],
    },
    {
      id: "sui_transactions",
      label: "Transactions",
      title: "Transaction Flow",
      shortDesc: "From submission to finality on Sui",
      longDesc: `
Transactions reference one or more objects. Validators first gossip transaction data via Narwhal,
then run Tusk to agree on certified transaction order before execution.
      `.trim(),
      logoUrl: "/assets/transactions.png",
      difficulty: 3,
      pos: [-6, 10, -4],
    },
    {
      id: "sui_governance",
      label: "Governance",
      title: "On-chain Governance",
      shortDesc: "How parameters and upgrades are managed",
      longDesc: `
Sui’s stakeholders can vote on protocol upgrades and parameter changes through on-chain proposals,
ensuring decentralized evolution of the network.
      `.trim(),
      logoUrl: "/assets/governance.png",
      difficulty: 2,
      pos: [14, 12, 2],
    }
  ],
  links: [
    { source: "sui_overview", target: "sui_move" },
    { source: "sui_overview", target: "sui_objects" },
    { source: "sui_overview", target: "sui_consensus" },
    { source: "sui_move", target: "sui_objects" },
    { source: "sui_objects", target: "sui_transactions" },
    { source: "sui_consensus", target: "sui_transactions" },
    { source: "sui_consensus", target: "sui_governance" },
    { source: "sui_transactions", target: "sui_governance" }
  ]
};


interface OceanSceneProps {
  setActiveId: (id: string | null) => void;
  setActiveNode: (node: TopicNode | null) => void;
  focusPos: [number, number, number] | null;
  setFocusPos: (pos: [number, number, number] | null) => void;
}

export default function OceanScene({
  setActiveId,
  setActiveNode,
  focusPos,
  setFocusPos,
}: OceanSceneProps) {
  const [graph, setGraph] = useState<TopicGraph | null>(null);

  useEffect(() => {
    let isMounted = true;
    topicGraphApi.v1TopicGraphGet({})
      .then((response) => {
        const data = response.data.data;
        console.log('TopicGraph API response:', data);
        
        // Transform the mock data structure to match expected TopicGraph interface
        if (data && data.nodes && data.edges) {
          const transformedGraph: TopicGraph = {
            nodes: data.nodes.map((node: any) => ({
              id: node.id,
              label: node.name,
              title: node.name,
              shortDesc: node.description,
              longDesc: node.description,
              toc: [],
              logoUrl: '/logo.svg',
              difficulty: node.level || 1,
              pos: node.position ? [node.position.x, node.position.y, node.position.z] : [0, 0, 0],
            })),
            links: data.edges.map((edge: any) => ({
              source: edge.source,
              target: edge.target,
            })),
          };
          
          if (isMounted) {
            console.log('Transformed TopicGraph:', transformedGraph);
            setGraph(transformedGraph);
          }
        } else if (isMounted) {
          console.warn('Using fallback mockSuiGraph');
          setGraph(mockSuiGraph);
        }
      })
      .catch((error) => {
        console.error('Failed to fetch topic graph:', error);
        if (isMounted) {
          console.warn('Using fallback mockSuiGraph due to error');
          setGraph(mockSuiGraph);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      {/* Lighting for 3D objects */}
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -5]} intensity={0.5} color="#4080ff" />
      
      {/* Subtle background elements - disabled to remove white circle effect */}
      {/* <DustLayer url="/assets/nebula2.webp" position={[-200, -50, -200]} scale={80} opacity={0.03} rotSpeed={0.0001} />
      <DustLayer url="/assets/nebula4.png" position={[150, -30, 150]} scale={60} opacity={0.02} rotSpeed={-0.0001} /> */}
      <OceanBackground />
      {graph && (
        <OceanGraph3D
          graph={graph}
          focusPos={focusPos}
          setFocusPos={setFocusPos}
          setActiveId={setActiveId}
          setActiveNode={setActiveNode}
        />
      )}
      {/* Camera focus control */}
      <CameraFocus
        target={focusPos}
        distance={12} // closer camera distance for better view
        speed={0.05}  // smoother movement
        randomize={false} // disable randomization for consistent view
      />
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enableZoom
        enablePan={false}
        minDistance={6}
        maxDistance={90}
        rotateSpeed={0.45}
        zoomSpeed={0.67}
        maxPolarAngle={Math.PI * 0.93}
        minPolarAngle={Math.PI * 0.22}
      />
    </>
  );
}
