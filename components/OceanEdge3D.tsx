import { Line } from "@react-three/drei";

interface Props {
  sourcePos: [number, number, number];
  targetPos: [number, number, number];
}

export default function OceanEdge3D({ sourcePos, targetPos }: Props) {
  // Ensure positions are valid
  if (!sourcePos || !targetPos || sourcePos.length !== 3 || targetPos.length !== 3) {
    console.warn('Invalid positions for edge:', { sourcePos, targetPos });
    return null;
  }
  
  const mid: [number, number, number] = [
    (sourcePos[0] + targetPos[0]) / 2,
    (sourcePos[1] + targetPos[1]) / 2 + 0.7,
    (sourcePos[2] + targetPos[2]) / 2 + 1.3,
  ];
  
  return (
    <Line
      points={[sourcePos, mid, targetPos]}
      color="#5be5ff"
      lineWidth={2}
      dashed={false}
      opacity={0.25}
      transparent
      depthTest={false}
    />
  );
}
