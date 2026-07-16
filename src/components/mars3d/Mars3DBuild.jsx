import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import MarsGround from "./MarsGround.jsx";
import StarField from "./StarField.jsx";
import { SolarPanel3D, IceTower3D, Habitat3D, LaunchPad3D } from "./Buildings3D.jsx";
import "./mars3d.css";

// Build 阶段: 3D 火星基地, 玩家可拖拽相机环视
// 根据 built 状态显示对应建筑 (位置固定在地面)
export default function Mars3DBuild({ built = { solar: false, ice: false, hab: false, launchpad: false } }) {
  return (
    <div className="mars3d-layer mars3d-build">
      <Canvas shadows camera={{ position: [6, 3, 6], fov: 50 }} dpr={[1, 2]}>
        <color attach="background" args={["#1a0904"]} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[8, 6, 5]} intensity={1.4} color={"#ffb077"} castShadow />
        <directionalLight position={[-5, 3, -3]} intensity={0.4} color={"#3a1808"} />
        <StarField />
        <MarsGround size={60} position={[0, -1.5, 0]} />
        {/* 太阳能板 (始终占位, 未建时变暗) */}
        <group position={[-2.4, -1.5, 0]}>
          <SolarPanel3D />
        </group>
        {built.solar && <SunGlow position={[-2.4, 0.2, 0]} />}
        {/* 融冰机 */}
        {built.ice && <IceTower3D position={[2.4, -1.5, 0]} />}
        {/* 居住舱 */}
        {built.hab && <Habitat3D position={[0, -1.5, -2.4]} />}
        {/* 发射平台 */}
        {built.launchpad && <LaunchPad3D position={[0, -1.5, 2.6]} />}
        <OrbitControls
          enablePan={false}
          minDistance={5}
          maxDistance={14}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.2}
          autoRotate
          autoRotateSpeed={0.3}
        />
      </Canvas>
    </div>
  );
}

function SunGlow({ position }) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[0.18, 12, 12]} />
      <meshBasicMaterial color={"#ffd060"} />
    </mesh>
  );
}
