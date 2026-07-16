import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// 3D 着陆器: 立方体身体 + 四条腿 + 顶部降落伞 (一次性展开)
export default function Lander3D({ altitude = 0, lateral = 0, chuteOpen = false, thruster = false, fuel = 0 }) {
  const groupRef = useRef();
  const chuteRef = useRef();
  const flameRef = useRef();

  useFrame((_, dt) => {
    if (!groupRef.current) return;
    // 把 4200m 的游戏高度压缩到相机内，保证开始降落时也看得见飞船。
    const y = 0.15 + (altitude / 4200) * 3.7;
    const x = THREE.MathUtils.clamp(lateral * 0.012, -3.8, 3.8);
    groupRef.current.position.set(x, y, 0);
  });

  useEffect(() => {
    if (chuteRef.current) {
      chuteRef.current.scale.set(chuteOpen ? 1 : 0.001, chuteOpen ? 1 : 0.001, chuteOpen ? 1 : 0.001);
    }
  }, [chuteOpen]);

  return (
    <group ref={groupRef} scale={1.55}>
      <pointLight color="#ffd2a3" intensity={1.6} distance={3.5} />
      <mesh>
        <sphereGeometry args={[0.7, 24, 24]} />
        <meshBasicMaterial color="#ffb077" transparent opacity={0.12} />
      </mesh>
      {/* 主体 */}
      <mesh castShadow>
        <boxGeometry args={[0.7, 0.6, 0.7]} />
        <meshStandardMaterial color={"#ffd2a3"} roughness={0.5} metalness={0.3} />
      </mesh>
      {/* 窗户 */}
      <mesh position={[0, 0.05, 0.36]}>
        <boxGeometry args={[0.4, 0.16, 0.04]} />
        <meshStandardMaterial color={"#0a1626"} emissive={"#3a78c0"} emissiveIntensity={0.6} />
      </mesh>
      {/* 四条腿 */}
      {[[-0.3, 0, -0.3], [0.3, 0, -0.3], [-0.3, 0, 0.3], [0.3, 0, 0.3]].map((p, i) => (
        <group key={i} position={p}>
          <mesh position={[-p[0] * 0.45, -0.45, -p[2] * 0.45]} rotation={[0, 0, Math.atan2(p[0], 1)]}>
            <cylinderGeometry args={[0.04, 0.04, 0.9, 8]} />
            <meshStandardMaterial color={"#888"} metalness={0.6} roughness={0.4} />
          </mesh>
        </group>
      ))}
      {/* 降落伞 */}
      <group ref={chuteRef} position={[0, 1.1, 0]}>
        <mesh>
          <coneGeometry args={[0.9, 0.7, 16, 1, true]} />
          <meshStandardMaterial color={"#ffb077"} emissive={"#ff6020"} emissiveIntensity={0.15} side={THREE.DoubleSide} roughness={0.6} />
        </mesh>
        {/* 伞绳 */}
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6]}>
              <cylinderGeometry args={[0.01, 0.01, 0.9, 4]} />
              <meshStandardMaterial color={"#fff5e0"} />
            </mesh>
          );
        })}
      </group>
      {/* 推进器火焰 */}
      <mesh ref={flameRef} position={[0, -0.6, 0]}>
        <coneGeometry args={[0.18, thruster && fuel > 0 ? 1.0 : 0.05, 8]} />
        <meshBasicMaterial color={thruster && fuel > 0 ? "#ffd060" : "#ff6020"} transparent opacity={thruster && fuel > 0 ? 0.9 : 0} />
      </mesh>
    </group>
  );
}
