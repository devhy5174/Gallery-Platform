/**
 * FloorRipple
 * 바닥 클릭/탭 시 퍼지는 원형 리플 — key prop으로 매번 새 인스턴스
 */

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface Props {
  x: number;
  z: number;
}

const DURATION = 0.72;
const MAX_SCALE = 3.2;

export default function FloorRipple({ x, z }: Props) {
  const outerRef = useRef<THREE.Mesh>(null);
  const outerMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const innerMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const elapsed = useRef(0);

  useFrame((_, delta) => {
    elapsed.current = Math.min(elapsed.current + delta, DURATION);
    const t = elapsed.current / DURATION;
    const ease = 1 - Math.pow(1 - t, 2.5);

    if (outerRef.current) {
      const s = 0.1 + ease * MAX_SCALE;
      outerRef.current.scale.setScalar(s);
    }
    if (outerMatRef.current) {
      outerMatRef.current.opacity = (1 - t) * 0.65;
    }

    if (innerRef.current) {
      const s = 0.05 + ease * MAX_SCALE * 0.55;
      innerRef.current.scale.setScalar(s);
    }
    if (innerMatRef.current) {
      innerMatRef.current.opacity = (1 - Math.min(t * 1.6, 1)) * 0.45;
    }
  });

  return (
    <group position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]}>
      {/* 바깥 고리 */}
      <mesh ref={outerRef}>
        <ringGeometry args={[0.7, 1.0, 40]} />
        <meshBasicMaterial
          ref={outerMatRef}
          color="#f0dfc0"
          transparent
          opacity={0.65}
          depthWrite={false}
        />
      </mesh>
      {/* 안쪽 채움 */}
      <mesh ref={innerRef}>
        <ringGeometry args={[0.0, 0.72, 36]} />
        <meshBasicMaterial
          ref={innerMatRef}
          color="#ffffff"
          transparent
          opacity={0.45}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
