/**
 * GalleryRoom
 * 갤러리 방 구조 — 바닥, 벽, 천장, 천장 빔, 레일 트랙, 걸레받이, 벤치
 */

import { useMemo } from "react";
import * as THREE from "three";
import { ROOM, COLORS } from "./constants";
import VaseDecor from "./VaseDecor";
import { useTheme } from "../../themes/ThemeContext";
import type { ThemeFloor } from "../../themes/types";

const W = ROOM.width;
const D = ROOM.depth;
const H = ROOM.height;

/** 원목 바닥 텍스처 */
function WoodFloorMaterial({ primaryColor, grainColor }: { primaryColor: string; grainColor: string }) {
  const texture = useMemo(() => {
    const size = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = primaryColor;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = grainColor;
    ctx.lineWidth = 1.5;
    const plankWidth = size / 6;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(i * plankWidth, 0);
      ctx.lineTo(i * plankWidth, size);
      ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const alpha = (Math.random() * 0.06 - 0.03);
      ctx.fillStyle = alpha > 0 ? `rgba(255,230,180,${alpha})` : `rgba(0,0,0,${Math.abs(alpha)})`;
      ctx.fillRect(i * plankWidth + 1, 0, plankWidth - 2, size);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 13);
    return tex;
  }, [primaryColor, grainColor]);
  return <meshStandardMaterial map={texture} roughness={0.35} metalness={0} />;
}

/** 체커보드 바닥 텍스처 */
function CheckerFloorMaterial({ primaryColor, secondaryColor }: { primaryColor: string; secondaryColor: string }) {
  const texture = useMemo(() => {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const tileCount = 8;
    const tileSize = size / tileCount;
    for (let row = 0; row < tileCount; row++) {
      for (let col = 0; col < tileCount; col++) {
        ctx.fillStyle = (row + col) % 2 === 0 ? primaryColor : secondaryColor;
        ctx.fillRect(col * tileSize, row * tileSize, tileSize, tileSize);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 13);
    return tex;
  }, [primaryColor, secondaryColor]);
  return <meshStandardMaterial map={texture} roughness={0.5} metalness={0} />;
}

function FloorMaterial({ floor }: { floor: ThemeFloor }) {
  if (floor.type === 'checkerboard') {
    return <CheckerFloorMaterial primaryColor={floor.primaryColor} secondaryColor={floor.secondaryColor ?? '#dfe6e9'} />;
  }
  return <WoodFloorMaterial primaryColor={floor.primaryColor} grainColor={floor.grainColor ?? 'rgba(90,60,30,0.18)'} />;
}

/** 미디어 룸 문 위 사인 */
function DoorSign() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 96;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#f3e9dc";
    ctx.fillRect(0, 0, 320, 96);
    ctx.strokeStyle = "#b9916a";
    ctx.lineWidth = 2;
    ctx.strokeRect(6, 6, 308, 84);
    ctx.fillStyle = "#6b5240";
    ctx.font = "500 36px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("미디어 룸", 160, 46);
    ctx.font = "400 20px sans-serif";
    ctx.fillStyle = "#a08060";
    ctx.fillText("Media Room", 160, 76);
    return new THREE.CanvasTexture(canvas);
  }, []);

  return (
    <mesh position={[-5.92, 2.86, -10]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[1.1, 0.33]} />
      <meshBasicMaterial map={texture} transparent />
    </mesh>
  );
}

/** 갤러리 벤치 */
function Bench({ position }: { position: [number, number, number] }) {
  const { room } = useTheme();
  return (
    <group position={position}>
      <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 0.07, 0.42]} />
        <meshStandardMaterial color={room.bench} roughness={0.55} />
      </mesh>
      {(
        [[-0.78, -0.17], [0.78, -0.17], [-0.78, 0.17], [0.78, 0.17]] as [number, number][]
      ).map(([x, z], i) => (
        <mesh key={i} position={[x, 0.2, z]} castShadow>
          <boxGeometry args={[0.055, 0.42, 0.055]} />
          <meshStandardMaterial color={room.benchLeg} roughness={0.65} />
        </mesh>
      ))}
    </group>
  );
}


export default function GalleryRoom() {
  const theme = useTheme();
  const r = theme.room;
  const beamZs = [-10, -5, 0, 5, 10];

  return (
    <group>
      {/* ── 바닥 ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <FloorMaterial floor={r.floor} />
      </mesh>

      {/* ── 천장 ── */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H, 0]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color={r.ceiling} roughness={0.95} />
      </mesh>

      {/* ── 뒷벽 ── */}
      <mesh position={[0, H / 2, -D / 2]} receiveShadow>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial color={r.wall} roughness={0.9} />
      </mesh>

      {/* ── 앞벽 ── */}
      <mesh position={[0, H / 2, D / 2]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial color={r.wall} roughness={0.9} />
      </mesh>

      {/* ── 왼쪽 벽 (3조각) ── */}
      <mesh position={[-W / 2, H / 2, 1.85]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[22.3, H]} />
        <meshStandardMaterial color={r.wall} roughness={0.9} />
      </mesh>
      <mesh position={[-W / 2, H / 2, -11.85]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[2.3, H]} />
        <meshStandardMaterial color={r.wall} roughness={0.9} />
      </mesh>
      <mesh position={[-W / 2, 3.45, -10]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[1.4, 2.1]} />
        <meshStandardMaterial color={r.wall} roughness={0.9} />
      </mesh>

      {/* 문 프레임 */}
      <mesh position={[-5.95, 1.2, -9.26]} castShadow>
        <boxGeometry args={[0.1, 2.4, 0.14]} />
        <meshStandardMaterial color={r.frameWood} roughness={0.6} />
      </mesh>
      <mesh position={[-5.95, 1.2, -10.74]} castShadow>
        <boxGeometry args={[0.1, 2.4, 0.14]} />
        <meshStandardMaterial color={r.frameWood} roughness={0.6} />
      </mesh>
      <mesh position={[-5.95, 2.46, -10]} castShadow>
        <boxGeometry args={[0.1, 0.14, 1.62]} />
        <meshStandardMaterial color={r.frameWood} roughness={0.6} />
      </mesh>

      <pointLight position={[-5.6, 1.5, -10]} intensity={6} distance={5} color="#ffe0a0" />
      <DoorSign />

      {/* ── 오른쪽 벽 ── */}
      <mesh position={[W / 2, H / 2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[D, H]} />
        <meshStandardMaterial color={r.wall} roughness={0.9} />
      </mesh>

      {/* ── 천장 빔 ── */}
      {beamZs.map((z) => (
        <mesh key={`beam-${z}`} position={[0, H - 0.14, z]} castShadow receiveShadow>
          <boxGeometry args={[W, 0.28, 0.28]} />
          <meshStandardMaterial color={r.beam} roughness={0.75} />
        </mesh>
      ))}

      {/* ── 레일 트랙 ── */}
      {[-2.5, 2.5].map((x) => (
        <mesh key={`rail-${x}`} position={[x, H - 0.04, 0]} receiveShadow>
          <boxGeometry args={[0.07, 0.07, D]} />
          <meshStandardMaterial color={r.track} roughness={0.3} metalness={0.85} />
        </mesh>
      ))}

      {/* ── 걸레받이 ── */}
      <mesh position={[-W / 2 + 0.04, 0.12, 0]}>
        <boxGeometry args={[0.07, 0.24, D]} />
        <meshStandardMaterial color={r.baseboard} roughness={0.65} />
      </mesh>
      <mesh position={[W / 2 - 0.04, 0.12, 0]}>
        <boxGeometry args={[0.07, 0.24, D]} />
        <meshStandardMaterial color={r.baseboard} roughness={0.65} />
      </mesh>

      {/* ── 벤치 ── */}
      <Bench position={[0, 0, 0]} />

      {/* ── 화병 데코 ── */}
      <VaseDecor position={[1.5, 0, 0.5]} compact plumBlossom />
      <VaseDecor position={[5.3, 0, 11.5]} />
      <VaseDecor position={[-5.3, 0, 11.5]} />
      <VaseDecor position={[5.6, 0, -8.5]} />
    </group>
  );
}
