import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

// 太阳能板: 倾斜的暗蓝面板 + 金属杆
export function SolarPanel3D({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.7, 0]} rotation={[0.25, 0, 0]} castShadow>
        <boxGeometry args={[1.4, 0.05, 1.0]} />
        <meshStandardMaterial color={"#1a2456"} metalness={0.4} roughness={0.3} emissive={"#1a3870"} emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.7, 8]} />
        <meshStandardMaterial color={"#888"} metalness={0.7} />
      </mesh>
    </group>
  );
}

// 抗辐射居住舱: 半球 + 圆筒
export function Habitat3D({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.6, 0.6, 0.8, 24]} />
        <meshStandardMaterial color={"#e8d5b8"} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow>
        <sphereGeometry args={[0.6, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={"#c4a87c"} roughness={0.6} metalness={0.2} />
      </mesh>
      {/* 天线 */}
      <mesh position={[0.4, 1.1, 0.4]}>
        <cylinderGeometry args={[0.02, 0.02, 0.5, 6]} />
        <meshStandardMaterial color={"#aaa"} />
      </mesh>
      <mesh position={[0.4, 1.35, 0.4]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshBasicMaterial color={"#ff5040"} />
      </mesh>
    </group>
  );
}

// 地下融冰机: 透明水晶塔
export function IceTower3D({ position = [0, 0, 0] }) {
  const ref = useRef();
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 0.3; });
  return (
    <group position={position}>
      <mesh ref={ref} position={[0, 0.7, 0]} castShadow>
        <coneGeometry args={[0.4, 1.4, 6]} />
        <meshStandardMaterial color={"#bfe8ff"} transparent opacity={0.7} emissive={"#3a8fd0"} emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.1, 16]} />
        <meshStandardMaterial color={"#456"} metalness={0.6} />
      </mesh>
    </group>
  );
}

// 深空发射平台: 平台 + 火箭
export function LaunchPad3D({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.9, 1.1, 0.3, 8]} />
        <meshStandardMaterial color={"#3a3a3a"} metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.0, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.3, 1.6, 16]} />
        <meshStandardMaterial color={"#f3f0e8"} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.95, 0]} castShadow>
        <coneGeometry args={[0.25, 0.5, 16]} />
        <meshStandardMaterial color={"#c4451e"} />
      </mesh>
    </group>
  );
}
