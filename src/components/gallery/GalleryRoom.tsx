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

/** 체커보드 바닥 텍스처 (2색 or 멀티컬러 대리석) */
function CheckerFloorMaterial({
  primaryColor,
  secondaryColor,
  colors,
}: {
  primaryColor: string;
  secondaryColor: string;
  colors?: string[];
}) {
  const colorKey = colors?.join(',') ?? '';

  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");

    if (isMarble && colors) {
      // ── 멀티컬러 대리석 타일 ──
      const cols = Math.ceil(Math.sqrt(colors.length));
      const rows = Math.ceil(colors.length / cols);
      const tp   = 256; // 타일당 픽셀
      canvas.width  = cols * tp;
      canvas.height = rows * tp;
      const ctx = canvas.getContext("2d")!;

      colors.forEach((color, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x   = col * tp;
        const y   = row * tp;

        // 베이스 색
        ctx.fillStyle = color;
        ctx.fillRect(x, y, tp, tp);

        // 소프트 하이라이트 (광택 느낌)
        const grad = ctx.createRadialGradient(
          x + tp / 2, y + tp / 2, 0,
          x + tp / 2, y + tp / 2, tp * 0.65,
        );
        grad.addColorStop(0, 'rgba(255,255,255,0.32)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, tp, tp);

        // 대리석 결 — 타일마다 미세하게 다른 흰 곡선
        const s  = idx * 7919;
        const sx  = x + ((s % 100) / 100) * tp * 0.25;
        const sy  = y + (((s * 3) % 100) / 100) * tp;
        const ex  = x + tp * 0.65 + ((s % 80) / 80) * tp * 0.25;
        const ey  = y + (((s * 7) % 100) / 100) * tp;
        const cpx = x + tp / 2 + (((s * 11) % 60) / 60 - 0.5) * tp * 0.4;
        const cpy = y + tp / 2 + (((s * 13) % 60) / 60 - 0.5) * tp * 0.3;
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.20)';
        ctx.lineWidth   = 1.4;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(cpx, cpy, ex, ey);
        ctx.stroke();
        // 보조 결
        ctx.strokeStyle = 'rgba(255,255,255,0.10)';
        ctx.lineWidth   = 0.8;
        ctx.beginPath();
        ctx.moveTo(x + tp * 0.4, y + tp * 0.1);
        ctx.quadraticCurveTo(cpx - 20, cpy + 20, x + tp * 0.8, y + tp * 0.85);
        ctx.stroke();
        ctx.restore();

        // 그라우트 선 (타일 경계)
        ctx.fillStyle = 'rgba(185,175,205,0.38)';
        ctx.fillRect(x, y + tp - 2, tp, 2);
        ctx.fillRect(x + tp - 2, y, 2, tp);
      });

      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(6 / cols, 13 / rows); // 타일 1개 ≈ 2m × 2m
      return tex;
    }

    // ── 2색 체커보드 (기존) ──
    const size = 512;
    canvas.width  = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const tileCount = 8;
    const tileSize  = size / tileCount;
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
  }, [primaryColor, secondaryColor, colorKey]);

  return <meshStandardMaterial map={texture} roughness={0.45} metalness={0} />;
}

function FloorMaterial({ floor }: { floor: ThemeFloor }) {
  if (floor.type === 'checkerboard') {
    return (
      <CheckerFloorMaterial
        primaryColor={floor.primaryColor}
        secondaryColor={floor.secondaryColor ?? '#dfe6e9'}
        colors={floor.colors}
      />
    );
  }
  if (floor.type === 'plain') {
    return <meshStandardMaterial color={floor.primaryColor} roughness={0.18} metalness={0.0} />;
  }
  return <WoodFloorMaterial primaryColor={floor.primaryColor} grainColor={floor.grainColor ?? 'rgba(90,60,30,0.18)'} />;
}

/** 버블 벽지 텍스처 생성 */
function createBubbleWallTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // 크림 배경 그라데이션
  const bg = ctx.createLinearGradient(0, 0, size, size);
  bg.addColorStop(0, "#fef6f0"); bg.addColorStop(1, "#fdf4f2");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, size, size);

  // [cx%, cy%, r%, R, G, B, opacity]
  const bubbles: [number, number, number, number, number, number, number][] = [
    // 왼쪽 클러스터
    [0.05, 0.72, 0.14, 245, 190, 200, 0.42],
    [0.18, 0.88, 0.17, 205, 178, 232, 0.38],
    [0.04, 0.45, 0.10, 162, 218, 210, 0.35],
    [0.25, 0.80, 0.08, 245, 190, 200, 0.30],
    [0.12, 0.25, 0.05, 205, 178, 232, 0.50],
    [0.35, 0.15, 0.03, 205, 178, 232, 0.55],
    // 중앙 (희박)
    [0.43, 0.58, 0.025, 162, 218, 210, 0.40],
    [0.52, 0.73, 0.028, 245, 230, 150, 0.42],
    [0.60, 0.35, 0.022, 205, 178, 232, 0.45],
    // 오른쪽 클러스터
    [0.79, 0.62, 0.13, 190, 205, 240, 0.40],
    [0.91, 0.72, 0.16, 205, 178, 232, 0.42],
    [0.86, 0.40, 0.11, 240, 185, 205, 0.36],
    [0.97, 0.55, 0.12, 245, 230, 150, 0.38],
    [0.79, 0.22, 0.055, 245, 230, 150, 0.52],
    [0.91, 0.15, 0.030, 205, 178, 232, 0.48],
    [0.72, 0.48, 0.045, 162, 218, 210, 0.38],
    [0.67, 0.78, 0.032, 190, 205, 240, 0.42],
    [0.30, 0.45, 0.025, 245, 190, 200, 0.38],
  ];

  bubbles.forEach(([cx, cy, r, R, G, B, opacity]) => {
    const x = cx * size, y = cy * size, radius = r * size;
    const grad = ctx.createRadialGradient(
      x - radius * 0.25, y - radius * 0.25, 0, x, y, radius,
    );
    grad.addColorStop(0, `rgba(${R},${G},${B},${Math.min(1, opacity * 1.4)})`);
    grad.addColorStop(0.55, `rgba(${R},${G},${B},${opacity})`);
    grad.addColorStop(1, `rgba(${R},${G},${B},0)`);
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = grad; ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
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

  // 버블 벽지 텍스처 (wallPattern === 'bubbles' 일 때만 생성)
  const bubbleTex = useMemo(() => {
    if (r.wallPattern !== 'bubbles') return null;
    const base = createBubbleWallTexture();
    // 짧은 벽 (W=12m): 2 반복
    const short = base.clone();
    short.repeat.set(2, 0.75); short.needsUpdate = true;
    // 긴 벽 (D=26m): 4 반복
    const long = base.clone();
    long.repeat.set(4, 0.75); long.needsUpdate = true;
    return { short, long };
  }, [r.wallPattern]);

  const wallMat = (tex: THREE.Texture | undefined, rough = 0.88) =>
    tex
      ? <meshStandardMaterial map={tex} roughness={rough} />
      : <meshStandardMaterial color={r.wall} roughness={0.9} />;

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
        {wallMat(bubbleTex?.short)}
      </mesh>

      {/* ── 앞벽 ── */}
      <mesh position={[0, H / 2, D / 2]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[W, H]} />
        {wallMat(bubbleTex?.short)}
      </mesh>

      {/* ── 왼쪽 벽 (3조각) ── */}
      <mesh position={[-W / 2, H / 2, 1.85]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[22.3, H]} />
        {wallMat(bubbleTex?.long)}
      </mesh>
      <mesh position={[-W / 2, H / 2, -11.85]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[2.3, H]} />
        {wallMat(bubbleTex?.long)}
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
        {wallMat(bubbleTex?.long)}
      </mesh>

      {/* ── 천장 빔 ── */}
      {beamZs.map((z, i) => {
        const beamColor = r.beamColors
          ? r.beamColors[i % r.beamColors.length]
          : r.beam;
        return (
          <mesh key={`beam-${z}`} position={[0, H - 0.14, z]} castShadow receiveShadow>
            <boxGeometry args={[W, 0.28, 0.28]} />
            <meshStandardMaterial color={beamColor} roughness={0.6} />
          </mesh>
        );
      })}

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
