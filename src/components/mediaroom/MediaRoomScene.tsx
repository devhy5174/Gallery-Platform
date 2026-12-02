/**
 * MediaRoomScene
 * 미디어 룸 3D 씬
 * - 천장 빔프로젝터 모델 + 뒷벽에 직접 투사
 * - 벤치 클릭 시 앉기 애니메이션
 */

import { useRef, useEffect, useState, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import { ROOM, CAMERA_POS, CAMERA_TARGET } from "./constants";
import { drawInkArt } from "../gallery/artDrawings";
import type { ArtworkData } from "../gallery/artworkData";
import { useTheme } from "../../themes/ThemeContext";

const W = ROOM.width;
const D = ROOM.depth;
const H = ROOM.height;

/** 투사 중심 (OrbitControls 타겟 & 카메라 복귀 기준) */
const STAND_POS  = new THREE.Vector3(...CAMERA_POS);
const STAND_FOV  = 65;
const SEATED_FOV = 50;

// 작품 투사 크기 (4:5 세로 비율)
const ART_H = H - 0.4;          // 3.2
const ART_W = ART_H * (4 / 5);  // 2.56

// ─────────────────────────────────────────────────────────────
/** 슬라이드쇼 — 뒷벽에 직접 투사 */

function ArtworkDisplay({
  artworks,
  currentIndex,
  isThankYou,
  onAutoAdvance,
  isAutoPlay,
  artH,
  artW,
  centerY,
}: {
  artworks: ArtworkData[];
  currentIndex: number;
  isThankYou: boolean;
  onAutoAdvance: () => void;
  isAutoPlay: boolean;
  artH: number;
  artW: number;
  centerY: number;
}) {
  const { room } = useTheme();
  const matRef   = useRef<THREE.MeshBasicMaterial>(null);
  const canvasRef  = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);
  /** artwork.id → 로딩 완료된 HTMLImageElement 캐시 */
  const imgCache = useRef<Map<string, HTMLImageElement>>(new Map());

  const opacity        = useRef(1);
  const phase          = useRef<"show" | "fade-out" | "fade-in">("show");
  const showTimer      = useRef(0);
  const targetIndex    = useRef(currentIndex);
  const displayedIndex = useRef(currentIndex);

  // 전체 작품 이미지 프리로딩
  useEffect(() => {
    artworks.forEach((artwork) => {
      if (!artwork.imageUrl) return;
      const img = new Image();
      img.onload = () => imgCache.current.set(artwork.id, img);
      img.onerror = () => {};
      img.src = artwork.imageUrl;
    });
  }, [artworks]);

  // 초기 텍스처 생성
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width  = 800;
    canvas.height = 1000;
    canvasRef.current = canvas;
    const ctx = canvas.getContext("2d")!;
    drawInkArt(ctx, 800, 1000, artworks[currentIndex]?.artType ?? "mountain");
    const tex = new THREE.CanvasTexture(canvas);
    textureRef.current = tex;
    if (matRef.current) {
      matRef.current.map = tex;
      matRef.current.needsUpdate = true;
    }
  }, []);

  // 외부 index 변경 → 페이드 트리거
  useEffect(() => {
    if (currentIndex !== displayedIndex.current) {
      targetIndex.current = currentIndex;
      if (phase.current === "show") phase.current = "fade-out";
      showTimer.current = 0;
    }
  }, [currentIndex]);

  // 감사합니다 화면 → 페이드 트리거 (특수 index -1 사용)
  const THANK_YOU_IDX = -1;
  useEffect(() => {
    targetIndex.current = isThankYou ? THANK_YOU_IDX : currentIndex;
    if (phase.current === "show") phase.current = "fade-out";
    showTimer.current = 0;
  }, [isThankYou]);

  const updateTexture = (idx: number) => {
    if (!canvasRef.current || !textureRef.current) return;
    const ctx = canvasRef.current.getContext("2d")!;
    if (idx === THANK_YOU_IDX) return; // 프레임 숨겨져 있으므로 불필요
    {
      const artwork = artworks[idx];
      if (!artwork) return;
      const img = imgCache.current.get(artwork.id);
      if (img) {
        ctx.clearRect(0, 0, 800, 1000);
        const scale = Math.min(800 / img.naturalWidth, 1000 / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.drawImage(img, (800 - dw) / 2, (1000 - dh) / 2, dw, dh);
      } else {
        drawInkArt(ctx, 800, 1000, artwork.artType);
      }
    }
    textureRef.current.needsUpdate = true;
    displayedIndex.current = idx;
  };

  useFrame((_, delta) => {
    if (!matRef.current) return;

    if (phase.current === "show") {
      opacity.current = 1;
      if (isAutoPlay) {
        showTimer.current += delta;
        if (showTimer.current > 8) {
          phase.current   = "fade-out";
          showTimer.current = 0;
          onAutoAdvance();
        }
      }
    } else if (phase.current === "fade-out") {
      opacity.current = Math.max(0, opacity.current - delta * 2.5);
      if (opacity.current <= 0) {
        updateTexture(targetIndex.current);
        phase.current = "fade-in";
      }
    } else {
      opacity.current = Math.min(1, opacity.current + delta * 2.5);
      if (opacity.current >= 1) {
        phase.current   = "show";
        showTimer.current = 0;
      }
    }

    matRef.current.opacity = opacity.current;
  });

  const frameT = 0.1;
  const frameD = 0.08;

  return (
    <group position={[0, centerY, -6.97]} visible={!isThankYou}>
      {/* 베이지 배킹 패널 */}
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[artW + frameT * 2 + 0.5, artH + frameT * 2 + 0.5]} />
        <meshStandardMaterial color={room.ceiling} roughness={0.9} />
      </mesh>
      {/* 원목 액자 */}
      <mesh>
        <boxGeometry args={[artW + frameT * 2, artH + frameT * 2, frameD]} />
        <meshStandardMaterial color={room.frameWood} roughness={0.5} />
      </mesh>
      {/* 작품 */}
      <mesh position={[0, 0, frameD / 2 + 0.003]}>
        <planeGeometry args={[artW, artH]} />
        <meshBasicMaterial ref={matRef} transparent opacity={1} />
      </mesh>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
/** 감사합니다 — 벽에 직접 텍스트 투영 */
function ThankYouWall({ visible, centerY }: { visible: boolean; centerY: number }) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const opacity = useRef(0);

  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 400;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, 800, 400);
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(41, 39, 36, 0.9)";
    ctx.font = "300 96px Georgia, serif";
    ctx.fillText("감사합니다", 400, 180);
    ctx.font = "300 38px sans-serif";
    ctx.fillStyle = "rgba(100, 80, 60, 0.75)";
    ctx.fillText("Thank you", 400, 250);
    return new THREE.CanvasTexture(canvas);
  }, []);

  useFrame((_, delta) => {
    if (!matRef.current) return;
    opacity.current = THREE.MathUtils.clamp(
      opacity.current + (visible ? 1 : -1) * delta * 1.5,
      0, 1,
    );
    matRef.current.opacity = opacity.current;
  });

  return (
    <mesh position={[0, centerY, -6.95]}>
      <planeGeometry args={[4.0, 2.0]} />
      <meshStandardMaterial
        ref={matRef}
        map={texture}
        transparent
        opacity={0}
        roughness={0.9}
        depthWrite={false}
      />
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────
/** 천장 빔프로젝터 */
function Projector({ wallH: wH }: { wallH: number }) {
  return (
    <group position={[0, wH - 0.06, -1.9]}>
      {/* 천장 마운트 암 */}
      <mesh position={[0, 0.09, 0]}>
        <boxGeometry args={[0.07, 0.18, 0.07]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.4} />
      </mesh>
      {/* 본체 */}
      <mesh>
        <boxGeometry args={[0.36, 0.13, 0.5]} />
        <meshStandardMaterial color="#1f1f1f" roughness={0.25} metalness={0.55} />
      </mesh>
      {/* 렌즈 하우징 */}
      <mesh position={[0, -0.01, -0.28]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.052, 0.072, 0.1, 20]} />
        <meshStandardMaterial color="#0d0d0d" roughness={0.1} metalness={0.85} />
      </mesh>
      {/* 렌즈 유리 */}
      <mesh position={[0, -0.01, -0.34]}>
        <circleGeometry args={[0.044, 20]} />
        <meshBasicMaterial color="#2255cc" transparent opacity={0.85} />
      </mesh>
      {/* 측면 환기구 */}
      {([-0.19, 0.19] as number[]).map((x) => (
        <mesh key={x} position={[x, 0, 0.02]}>
          <boxGeometry args={[0.01, 0.09, 0.38]} />
          <meshStandardMaterial color="#2d2d2d" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/** 프로젝터 빔 (투명 사각뿔) */
function ProjectorBeam() {
  // 렌즈 위치 → 작품 중심까지 비스듬히 내려오는 빛
  // 렌즈: [0, 3.5, -2.2]  작품: [0, 1.8, -6.98]
  // 중간점: [0, 2.65, -4.59]  회전각(x): ~atan2(4.78, 1.7) ≈ 1.23 rad
  return (
    <mesh
      position={[0, 2.65, -4.59]}
      rotation={[1.23, 0, 0]}
      renderOrder={-1}
    >
      {/* segments=4 → 사각뿔 모양 */}
      <coneGeometry args={[ART_W * 0.52, 5.0, 4, 1, true]} />
      <meshBasicMaterial
        color="#fffce8"
        transparent
        opacity={0.04}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

// ─────────────────────────────────────────────────────────────
/** 나무 벤치 — 클릭 시 앉기 */
function Bench({
  position,
  onSit,
  isSeated,
}: {
  position: [number, number, number];
  onSit: () => void;
  isSeated: boolean;
}) {
  const { room } = useTheme();
  const [hovered, setHovered] = useState(false);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  // Html 컴포넌트 첫 마운트 시 React root 초기화 충돌 방지 — 한 프레임 뒤에 표시
  const [hintReady, setHintReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setHintReady(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <group position={position}>
      {/* 앉기 전에만 보이는 안내 문구 — hintReady로 초기 충돌 방지 */}
      {hintReady && !isSeated && (
        <Html center position={[0, 0.95, 0]} style={{ pointerEvents: "none" }}>
          <div style={{
            color: "rgba(200,180,155,0.9)",
            fontSize: "11px",
            letterSpacing: "1.2px",
            whiteSpace: "nowrap",
            textAlign: "center",
            lineHeight: "1.6",
            userSelect: "none",
            textShadow: "0 1px 4px rgba(0,0,0,0.5)",
          }}>
            클릭하여 앉기<br />
            <span style={{ fontSize: "10px", opacity: 0.75 }}>작품 감상</span>
          </div>
        </Html>
      )}

      {/* 호버 시 하이라이트 힌트 */}
      {hintReady && hovered && !isSeated && (
        <Html center position={[0, 1.15, 0]} style={{ pointerEvents: "none" }}>
          <div style={{
            background: "rgba(41,39,36,0.78)",
            color: "rgba(255,252,247,0.92)",
            padding: "4px 10px",
            fontSize: "12px",
            borderRadius: "4px",
            whiteSpace: "nowrap",
            letterSpacing: "1px",
          }}>
            앉기
          </div>
        </Html>
      )}

      <mesh
        position={[0, 0.44, 0]}
        castShadow
        receiveShadow
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
          setHovered(true);
          if (matRef.current) matRef.current.emissiveIntensity = 0.14;
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
          setHovered(false);
          if (matRef.current) matRef.current.emissiveIntensity = 0;
        }}
        onClick={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "auto";
          setHovered(false);
          onSit();
        }}
      >
        <boxGeometry args={[2.2, 0.07, 0.42]} />
        <meshStandardMaterial
          ref={matRef}
          color={room.bench}
          roughness={0.55}
          emissive="#ffffff"
          emissiveIntensity={0}
        />
      </mesh>

      {(
        [[-0.9, -0.17], [0.9, -0.17], [-0.9, 0.17], [0.9, 0.17]] as [number, number][]
      ).map(([x, z], i) => (
        <mesh key={i} position={[x, 0.2, z]} castShadow>
          <boxGeometry args={[0.055, 0.42, 0.055]} />
          <meshStandardMaterial color={room.benchLeg} roughness={0.65} />
        </mesh>
      ))}
    </group>
  );
}

// ─────────────────────────────────────────────────────────────
interface Props {
  artworks: ArtworkData[];
  currentIndex: number;
  isThankYou?: boolean;
  onAutoAdvance: () => void;
  isAutoPlay: boolean;
  seatedAt: [number, number, number] | null;
  onBenchSit: (pos: [number, number, number]) => void;
}

export default function MediaRoomScene({
  artworks,
  currentIndex,
  isThankYou = false,
  onAutoAdvance,
  isAutoPlay,
  seatedAt,
  onBenchSit,
}: Props) {
  const { room } = useTheme();
  const { camera, size } = useThree();
  const controlsRef = useRef<any>(null);

  // PC(가로>세로)이면 방·그림 더 크게
  const isDesktop = size.width > size.height;
  const wallH   = isDesktop ? 5.0 : H;
  const artH    = isDesktop ? wallH - 0.8 : ART_H;
  const artW    = artH * (4 / 5);
  const centerY = wallH / 2;
  const screenPos = useMemo(
    () => new THREE.Vector3(0, wallH / 2, -6.98),
    [wallH],
  );

  const isFirstMount = useRef(true);
  // ease-out cubic 고정 duration 애니메이션 (lerp threshold-snap 방지)
  const camAnim = useRef<{
    startPos: THREE.Vector3;
    targetPos: THREE.Vector3;
    startFov: number;
    targetFov: number;
    elapsed: number;
    duration: number;
  } | null>(null);

  /**
   * 프로젝터 스포트라이트 — 프로젝터 위치에서 뒷벽 작품을 조준
   * primitive로 target을 scene에 추가해야 Three.js가 인식
   */
  const spotlight = useMemo(() => {
    const light = new THREE.SpotLight("#fff8f0", isDesktop ? 80 : 55);
    light.angle      = isDesktop ? 0.45 : 0.38;
    light.penumbra   = 0.35;
    light.castShadow = true;
    light.target.position.set(0, centerY, -6.98);
    return light;
  }, [isDesktop, centerY]);

  // seatedAt 변경 → 카메라 애니메이션 시작
  useEffect(() => {
    if (isFirstMount.current) { isFirstMount.current = false; return; }
    const cam = camera as THREE.PerspectiveCamera;
    if (controlsRef.current) controlsRef.current.enabled = false;
    camAnim.current = {
      startPos: camera.position.clone(),
      targetPos: seatedAt ? new THREE.Vector3(...seatedAt) : STAND_POS.clone(),
      startFov: cam.fov,
      targetFov: seatedAt ? SEATED_FOV : STAND_FOV,
      elapsed: 0,
      duration: 1.0,
    };
  }, [seatedAt]);

  useFrame((_, delta) => {
    if (!camAnim.current) return;

    camAnim.current.elapsed += delta;
    const t = Math.min(camAnim.current.elapsed / camAnim.current.duration, 1);
    const ease = 1 - Math.pow(1 - t, 3); // ease-out cubic

    camera.position.lerpVectors(camAnim.current.startPos, camAnim.current.targetPos, ease);
    camera.lookAt(screenPos);

    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = THREE.MathUtils.lerp(camAnim.current.startFov, camAnim.current.targetFov, ease);
    cam.updateProjectionMatrix();

    if (t >= 1) {
      // t=1에서 이미 정확한 위치 — 스냅 없음
      camAnim.current = null;
      if (controlsRef.current) {
        controlsRef.current.target.copy(screenPos);
        controlsRef.current.enabled = true;
        controlsRef.current.update();
      }
    }
  });

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        target={CAMERA_TARGET}
        enablePan={false}
        enableZoom={false}
        enableRotate={false}
        minAzimuthAngle={-Math.PI / 3}
        maxAzimuthAngle={Math.PI / 3}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 1.8}
        dampingFactor={0.08}
        enableDamping
      />

      {/* ── 조명 ── */}
      <ambientLight intensity={0.25} color="#fff4e0" />

      {/* 프로젝터에서 뒷벽으로 향하는 스포트라이트 */}
      <primitive object={spotlight} position={[0, wallH - 0.14, -1.9]} />
      <primitive object={spotlight.target} />

      {/* 좌석 쪽 간접 조명 */}
      <pointLight position={[0, wallH - 0.3, 2]} intensity={3} distance={8} color="#ffe8c0" />

      {/* ── 방 구조 ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color={room.floor.primaryColor} roughness={0.4} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, wallH, 0]}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color={room.ceiling} roughness={0.95} />
      </mesh>
      <mesh position={[0, wallH / 2, -D / 2]} receiveShadow>
        <planeGeometry args={[W, wallH]} />
        <meshStandardMaterial color={room.wall} roughness={0.88} />
      </mesh>
      <mesh position={[0, wallH / 2, D / 2]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[W, wallH]} />
        <meshStandardMaterial color={room.wall} roughness={0.9} />
      </mesh>
      <mesh position={[-W / 2, wallH / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[D, wallH]} />
        <meshStandardMaterial color={room.wall} roughness={0.9} />
      </mesh>
      <mesh position={[W / 2, wallH / 2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[D, wallH]} />
        <meshStandardMaterial color={room.wall} roughness={0.9} />
      </mesh>

      {/* 걸레받이 */}
      {[-W / 2 + 0.04, W / 2 - 0.04].map((x) => (
        <mesh key={x} position={[x, 0.12, 0]}>
          <boxGeometry args={[0.07, 0.24, D]} />
          <meshStandardMaterial color={room.baseboard} roughness={0.65} />
        </mesh>
      ))}

      {/* ── 빔프로젝터 ── */}
      <Projector wallH={wallH} />
      <ProjectorBeam />

      {/* ── 작품 투사 (뒷벽 직접) ── */}
      <ArtworkDisplay
        artworks={artworks}
        currentIndex={currentIndex}
        isThankYou={isThankYou}
        onAutoAdvance={onAutoAdvance}
        isAutoPlay={isAutoPlay}
        artH={artH}
        artW={artW}
        centerY={centerY}
      />
      <ThankYouWall visible={isThankYou} centerY={centerY} />

      {/* ── 벤치 ── */}
      <Bench position={[0, 0, 1.5]} onSit={() => onBenchSit([0, 1.0, 1.9])} isSeated={seatedAt !== null} />
      <Bench position={[0, 0, 3.8]} onSit={() => onBenchSit([0, 1.0, 4.2])} isSeated={seatedAt !== null} />
    </>
  );
}
