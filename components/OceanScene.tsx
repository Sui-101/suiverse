import { OrbitControls } from "@react-three/drei";
import { useEffect, useState } from "react";
import OceanBackground from "./OceanBackground";
import OceanGraph3D from "./OceanGraph3D";
import { CameraFocus } from "./CameraFocus"; // added for camera focus
import type { TopicGraph, TopicNode } from "@/types/graph";
import { DustLayer } from "@/components/DustLayer";
import { clientRequest } from '@/lib/clientApi';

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
      logoUrl: "/assets/sui-logo.svg",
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
      logoUrl: "/assets/move-logo.png",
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
      logoUrl: "/assets/object-model.png",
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
    // clientRequest<TopicGraph>(`/api/topic-graph`)
    //   .then((data: TopicGraph) => {
    //     if (isMounted) setGraph(data);
    //   })
    //   .catch(() => {
    //     if (isMounted) setGraph(null);
    //   });
    setGraph(mockSuiGraph);

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
          <DustLayer url="/assets/nebula2.webp" position={[-50, -30, -95]} scale={140} opacity={0.19} rotSpeed={1} />
          <DustLayer url="/assets/nebula2.webp" position={[-150, -80, 90]} scale={440} opacity={0.2} rotSpeed={1} />
          <DustLayer url="/assets/nebula4.png" position={[80, 20, 180]} scale={156} opacity={0.24} rotSpeed={-0.0003} />
          <DustLayer url="/assets/nebula4.png" position={[180, 40, -180]} scale={356} opacity={0.24} rotSpeed={-0.0003} />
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
        distance={18} // desired camera distance
        speed={0.08}  // smooth movement
        randomize={true} // slight angle randomization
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
