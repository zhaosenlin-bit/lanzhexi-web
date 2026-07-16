import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import MarsSphere from "./MarsSphere.jsx";
import StarField from "./StarField.jsx";
import "./mars3d.css";

// Entry 阶段: 火星肖像 (可拖拽旋转)
export default function Mars3DEntry() {
  return (
    <div className="mars3d-layer mars3d-entry">
      <Canvas shadows camera={{ position: [0, 0.6, 4.2], fov: 45 }} dpr={[1, 2]}>
        <color attach="background" args={["#0a0303"]} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[5, 3, 5]} intensity={1.6} color={"#ffb077"} castShadow />
        <directionalLight position={[-3, -1, -2]} intensity={0.4} color={"#5a3018"} />
        <StarField />
        <MarsSphere radius={1.5} position={[0, 0, 0]} rotateSpeed={0.18} emissive={0.22} />
        <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.6} />
      </Canvas>
    </div>
  );
}
