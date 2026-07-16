import { Stars } from "@react-three/drei";

export default function StarField({ radius = 200, depth = 60, count = 4000, factor = 4, fade = true, saturation = 0 }) {
  return (
    <Stars
      radius={radius}
      depth={depth}
      count={count}
      factor={factor}
      saturation={saturation}
      fade={fade}
      speed={0.4}
    />
  );
}
