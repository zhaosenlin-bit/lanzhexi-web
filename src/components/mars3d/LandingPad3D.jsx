import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

// 目标着陆场: 中央十字 + 圆形环
export default function LandingPad3D({ position = [0, -2.4, 0] }) {
  const ringRef = useRef();
  const pulseRef = useRef();
  useFrame((_, dt) => {
    if (ringRef.current) ringRef.current.rotation.z += dt * 0.4;
    if (pulseRef.current) {
      pulseRef.current.scale.x = 1 + Math.sin(performance.now() * 0.0022) * 0.06;
      pulseRef.current.scale.y = 1 + Math.sin(performance.now() * 0.0022) * 0.06;
    }
  });
  return (
    <group position={position}>
      <mesh>
        <cylinderGeometry args={[1.6, 1.8, 0.05, 32]} />
        <meshStandardMaterial color={"#4cd964"} emissive={"#1a4a18"} emissiveIntensity={0.6} />
      </mesh>
      <mesh ref={pulseRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[1.45, 1.9, 48]} />
        <meshBasicMaterial color={"#b8ffbe"} transparent opacity={0.42} />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.1, 1.4, 32]} />
        <meshBasicMaterial color={"#9ff0a8"} transparent opacity={0.7} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[0.18, 0.04, 1.15]} />
        <meshBasicMaterial color={"#e8ffe9"} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[0.92, 0.04, 0.18]} />
        <meshBasicMaterial color={"#e8ffe9"} />
      </mesh>
    </group>
  );
}
