import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// 程序化火星纹理: 用 canvas 2d 画一个粗糙的红土感 + 极冠
function buildMarsTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d");
  // 底色: 火星红橙
  const grad = ctx.createRadialGradient(256, 200, 30, 256, 256, 280);
  grad.addColorStop(0, "#f08554");
  grad.addColorStop(0.5, "#c25a2c");
  grad.addColorStop(1, "#7d2a14");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  // 暗斑 (syrtis-major / marineris 简版)
  for (let i = 0; i < 80; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 8 + Math.random() * 30;
    ctx.fillStyle = "rgba(60,22,10," + (0.25 + Math.random() * 0.4) + ")";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // 极冠 (白)
  ctx.fillStyle = "rgba(245,235,225,0.85)";
  ctx.beginPath();
  ctx.ellipse(256, 40, 200, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(256, 472, 200, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // 裂纹
  ctx.strokeStyle = "rgba(40,15,8,0.35)";
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 30; i++) {
    ctx.beginPath();
    let x = Math.random() * 512;
    let y = Math.random() * 512;
    ctx.moveTo(x, y);
    for (let j = 0; j < 5; j++) {
      x += (Math.random() - 0.5) * 60;
      y += (Math.random() - 0.5) * 60;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export default function MarsSphere({ radius = 1.4, position = [0, 0, 0], rotateSpeed = 0.12, emissive = 0.18 }) {
  const ref = useRef();
  const texture = useMemo(() => buildMarsTexture(), []);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += rotateSpeed * dt;
  });
  return (
    <mesh ref={ref} position={position} castShadow receiveShadow>
      <sphereGeometry args={[radius, 64, 64]} />
      <meshStandardMaterial
        map={texture}
        roughness={0.95}
        metalness={0.02}
        emissive={"#3a0f04"}
        emissiveIntensity={emissive}
      />
      {/* 微弱的大气层光晕 */}
      <mesh>
        <sphereGeometry args={[radius * 1.04, 32, 32]} />
        <meshBasicMaterial color={"#ff7a3c"} transparent opacity={0.08} side={THREE.BackSide} />
      </mesh>
    </mesh>
  );
}
