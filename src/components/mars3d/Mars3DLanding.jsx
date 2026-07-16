import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import MarsGround from "./MarsGround.jsx";
import StarField from "./StarField.jsx";
import LandingPad3D from "./LandingPad3D.jsx";
import "./mars3d.css";

// Landing 阶段: 船内视角。相机跟随飞船位置，看向正前方落点。
export default function Mars3DLanding({ altitude = 0, lateral = 0, chuteOpen = false, thruster = false, fuel = 0 }) {
  return (
    <div className="mars3d-layer mars3d-landing">
      <Canvas shadows camera={{ position: [0, 2.2, 7], fov: 68 }} dpr={[1, 2]}>
        <color attach="background" args={["#1a0904"]} />
        <ambientLight intensity={0.45} />
        <directionalLight position={[6, 4, 4]} intensity={1.2} color={"#ffb077"} castShadow />
        <directionalLight position={[-4, 2, -3]} intensity={0.3} color={"#3a1808"} />
        <StarField />
        <ShipCamera altitude={altitude} lateral={lateral} />
        <MarsGround size={120} position={[0, -2.5, 0]} />
        <LandingPad3D position={[0, -2.4, 0]} />
        <Cockpit thruster={thruster} fuel={fuel} chuteOpen={chuteOpen} />
      </Canvas>
    </div>
  );
}

function ShipCamera({ altitude, lateral }) {
  const { camera } = useThree();
  const lookAtRef = useRef(new THREE.Vector3());

  useFrame((_, dt) => {
    const altitudeRatio = THREE.MathUtils.clamp(altitude / 4200, 0, 1);
    const x = THREE.MathUtils.clamp(lateral * 0.012, -3.8, 3.8);
    const y = -1.55 + altitudeRatio * 3.8;
    const z = 5.6;

    camera.position.lerp(new THREE.Vector3(x, y, z), 1 - Math.exp(-dt * 4));
    lookAtRef.current.set(x * 0.55, -2.25, -5.5 + altitudeRatio * 2.2);
    camera.lookAt(lookAtRef.current);
  });

  return null;
}

function Cockpit({ thruster, fuel, chuteOpen }) {
  return (
    <group position={[0, 0, 5.9]}>
      <mesh position={[0, 0.2, -0.85]}>
        <sphereGeometry args={[2.8, 24, 18, 0, Math.PI * 2, 0, Math.PI / 2.6]} />
        <meshStandardMaterial color="#2b1710" roughness={0.98} metalness={0.04} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, 1.55, -0.4]}>
        <torusGeometry args={[2.55, 0.16, 12, 32, Math.PI]} />
        <meshStandardMaterial color="#4e2b1c" roughness={0.9} metalness={0.1} />
      </mesh>
      <mesh position={[-2.25, -0.05, -0.35]} rotation={[0, 0, 0.18]}>
        <boxGeometry args={[0.5, 3.4, 0.35]} />
        <meshStandardMaterial color="#3b2318" roughness={0.95} />
      </mesh>
      <mesh position={[2.25, -0.05, -0.35]} rotation={[0, 0, -0.18]}>
        <boxGeometry args={[0.5, 3.4, 0.35]} />
        <meshStandardMaterial color="#3b2318" roughness={0.95} />
      </mesh>
      <mesh position={[0, -1.85, -0.5]}>
        <boxGeometry args={[3.3, 0.4, 0.4]} />
        <meshStandardMaterial color="#382016" roughness={0.95} />
      </mesh>
      <mesh position={[0, -2.35, -1.65]} rotation={[-0.35, 0, 0]}>
        <boxGeometry args={[2.8, 0.9, 0.18]} />
        <meshStandardMaterial color="#24120c" roughness={0.9} metalness={0.08} />
      </mesh>
      <mesh position={[-0.88, -2.12, -1.55]} rotation={[-0.22, 0, 0]}>
        <boxGeometry args={[0.64, 0.24, 0.04]} />
        <meshBasicMaterial color="#7de4ff" />
      </mesh>
      <mesh position={[0, -2.12, -1.55]} rotation={[-0.22, 0, 0]}>
        <boxGeometry args={[0.72, 0.24, 0.04]} />
        <meshBasicMaterial color={thruster && fuel > 0 ? "#ffd060" : "#9cc74f"} />
      </mesh>
      <mesh position={[0.94, -2.12, -1.55]} rotation={[-0.22, 0, 0]}>
        <boxGeometry args={[0.58, 0.24, 0.04]} />
        <meshBasicMaterial color={chuteOpen ? "#ffb077" : "#905446"} />
      </mesh>
      <mesh position={[-1.74, -1.72, -0.62]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshBasicMaterial color="#7de4ff" />
      </mesh>
      <mesh position={[1.74, -1.72, -0.62]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshBasicMaterial color={thruster && fuel > 0 ? "#ffd060" : "#6a3120"} />
      </mesh>
      {chuteOpen && (
        <mesh position={[0, 2.2, -2.6]}>
          <sphereGeometry args={[0.18, 12, 12]} />
          <meshBasicMaterial color="#ffb077" />
        </mesh>
      )}
      {thruster && fuel > 0 && (
        <mesh position={[0, -2.15, -0.8]}>
          <sphereGeometry args={[0.12, 10, 10]} />
          <meshBasicMaterial color="#ffd060" />
        </mesh>
      )}
    </group>
  );
}
