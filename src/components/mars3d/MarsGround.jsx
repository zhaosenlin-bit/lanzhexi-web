import { useMemo } from "react";
import * as THREE from "three";

// 程序化地表纹理: 大片不规则的红土/岩石
function buildGroundTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const ctx = c.getContext("2d");
  // 底色
  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#b8541f");
  grad.addColorStop(1, "#7a2d12");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);
  // 散落的暗石头
  for (let i = 0; i < 600; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 2 + Math.random() * 8;
    ctx.fillStyle = "rgba(" + (40 + Math.random() * 60) + "," + (20 + Math.random() * 20) + "," + (8 + Math.random() * 14) + "," + (0.5 + Math.random() * 0.4) + ")";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // 风化痕迹
  ctx.strokeStyle = "rgba(255,180,120,0.18)";
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 80; i++) {
    ctx.beginPath();
    let x = Math.random() * 1024;
    let y = Math.random() * 1024;
    ctx.moveTo(x, y);
    for (let j = 0; j < 6; j++) {
      x += (Math.random() - 0.5) * 80;
      y += (Math.random() - 0.5) * 40;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

export default function MarsGround({ size = 80, position = [0, -2.5, 0] }) {
  const texture = useMemo(() => buildGroundTexture(), []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={position} receiveShadow>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial map={texture} roughness={1} metalness={0} />
    </mesh>
  );
}
