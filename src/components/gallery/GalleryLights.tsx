/**
 * GalleryLights
 * 갤러리 조명
 * - RailSpot: 레일에 달린 스팟 유닛 (하우징 시각 모델 + 작품 조준 광원 통합)
 * - 하우징이 작품 방향으로 기울어져 자연스러운 갤러리 느낌
 */

import { useMemo, Fragment } from "react";
import * as THREE from "three";
import { ROOM } from "./constants";
import { useTheme } from "../../themes/ThemeContext";
import type { ThemeLights } from "../../themes/types";
import type { ArtworkData } from "./artworkData";

const H = ROOM.height; // 4.5

// 레일 → 작품까지 기울기 각도 계산
// 레일 x=±2.5, 작품 x=±5.93, 레일 y=4.4, 작품 y=2.1
// dx=3.43, dy=2.3 → atan(3.43/2.3) ≈ 56° ≈ 0.978 rad
const TILT = Math.atan2(3.43, 2.3); // ~0.978 rad

/** 레일 스팟 유닛 — 하우징 + 광원 통합 */
function RailSpot({
  position,
  targetPos,
  tiltDir,
  intensity = 50,
  housingColor,
}: {
  position: [number, number, number];
  targetPos: [number, number, number];
  tiltDir: 1 | -1;
  intensity?: number;
  housingColor: string;
}) {
  const light = useMemo(() => {
    const l = new THREE.SpotLight("#fff6e8", intensity ?? 75);
    l.angle    = 0.35;
    l.penumbra = 0.5;
    l.distance = 12;
    l.target.position.set(...targetPos);
    return l;
  }, []);

  const tiltZ = tiltDir * TILT;

  return (
    <>
      {/* ── 하우징 시각 모델 (기울어진 스팟) ── */}
      <group position={position}>
        <mesh>
          <boxGeometry args={[0.09, 0.07, 0.09]} />
          <meshStandardMaterial color={housingColor} roughness={0.3} metalness={0.6} />
        </mesh>

        {/* 조명 몸체 + 헤드 — tiltDir 방향으로 기울임 */}
        <group rotation={[0, 0, tiltZ]}>
          {/* 연결 스템 */}
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.1, 8]} />
            <meshStandardMaterial color="#222" roughness={0.4} metalness={0.6} />
          </mesh>
          {/* 조명 몸체 (원통) */}
          <mesh position={[0, -0.22, 0]}>
            <cylinderGeometry args={[0.052, 0.058, 0.17, 10]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.25} metalness={0.75} />
          </mesh>
          {/* 조명 헤드 (콘) */}
          <mesh position={[0, -0.33, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.058, 0.09, 10]} />
            <meshStandardMaterial color="#111" roughness={0.2} metalness={0.8} />
          </mesh>
          {/* 렌즈 (발광점 표시) */}
          <mesh position={[0, -0.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.044, 10]} />
            <meshBasicMaterial color="#ffe8b0" />
          </mesh>
        </group>
      </group>

      {/* ── 실제 광원 — primitive + target으로 정확한 조준 ── */}
      <primitive object={light} position={position} />
      <primitive object={light.target} />
    </>
  );
}

/** 장식용 레일 하우징 (광원 없음 — 레일 밀도 채우기) */
function DecorLight({
  position,
  tiltDir,
  housingColor,
}: {
  position: [number, number, number];
  tiltDir: 1 | -1;
  housingColor: string;
}) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[0.09, 0.07, 0.09]} />
        <meshStandardMaterial color={housingColor} roughness={0.3} metalness={0.6} />
      </mesh>
      <group rotation={[0, 0, tiltDir * TILT * 0.5]}>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.1, 8]} />
          <meshStandardMaterial color="#222" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[0.052, 0.058, 0.17, 10]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.25} metalness={0.75} />
        </mesh>
        <mesh position={[0, -0.33, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.058, 0.09, 10]} />
          <meshStandardMaterial color="#111" roughness={0.2} metalness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 뒷벽 그림 전용 스팟 — 앞에서 뒤를 향해 기울어진 하우징
 * z=-10 천장에서 z=-12.9 뒷벽 그림으로 조준
 */
function BackWallSpot({
  position,
  targetPos,
  intensity = 60,
  reverse = false,
  housingColor,
}: {
  position: [number, number, number];
  targetPos: [number, number, number];
  intensity?: number;
  reverse?: boolean;
  housingColor: string;
}) {
  const light = useMemo(() => {
    const l = new THREE.SpotLight("#fff8f0", intensity);
    l.angle    = 0.3;
    l.penumbra = 0.5;
    l.distance = 10;
    l.target.position.set(...targetPos);
    return l;
  }, []);

  const tiltX = Math.atan2(2.9, 2.55) * (reverse ? -1 : 1);

  return (
    <>
      <group position={position}>
        <mesh>
          <boxGeometry args={[0.09, 0.07, 0.09]} />
          <meshStandardMaterial color={housingColor} roughness={0.3} metalness={0.6} />
        </mesh>
        <group rotation={[tiltX, 0, 0]}>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.1, 8]} />
            <meshStandardMaterial color="#222" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0, -0.22, 0]}>
            <cylinderGeometry args={[0.052, 0.058, 0.17, 10]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.25} metalness={0.75} />
          </mesh>
          <mesh position={[0, -0.33, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.058, 0.09, 10]} />
            <meshStandardMaterial color="#111" roughness={0.2} metalness={0.8} />
          </mesh>
          <mesh position={[0, -0.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.044, 10]} />
            <meshBasicMaterial color="#ffe8b0" />
          </mesh>
        </group>
      </group>
      <primitive object={light} position={position} />
      <primitive object={light.target} />
    </>
  );
}

/** 천장 테두리 발광 조명 모드 (컬러풀 등) */
function CoveLights({ lights }: { lights: ThemeLights }) {
  const ceilY  = H - 0.1;
  const stripY = H - 0.06;
  const W = ROOM.width;
  const D = ROOM.depth;

  // 양쪽 벽 z 위치 (4곳)
  const sideZs  = [-10, -3, 4, 10] as const;
  // 앞/뒷벽 x 위치 (3곳)
  const endXs   = [-3, 0, 3]       as const;

  return (
    <>
      <ambientLight intensity={lights.ambientIntensity} color={lights.ambientColor} />
      <hemisphereLight args={[lights.hemisphereColor, "#d0c8e8", 0.5]} />

      {/* ── 천장 테두리 발광 스트립 (emissive mesh) ── */}
      {/* 왼쪽 벽 */}
      <mesh position={[-W / 2 + 0.01, stripY, 0]}>
        <boxGeometry args={[0.04, 0.12, D]} />
        <meshStandardMaterial color={lights.pointColor} emissive={lights.pointColor} emissiveIntensity={1.8} />
      </mesh>
      {/* 오른쪽 벽 */}
      <mesh position={[W / 2 - 0.01, stripY, 0]}>
        <boxGeometry args={[0.04, 0.12, D]} />
        <meshStandardMaterial color={lights.pointColor} emissive={lights.pointColor} emissiveIntensity={1.8} />
      </mesh>
      {/* 뒷벽 */}
      <mesh position={[0, stripY, -D / 2 + 0.01]}>
        <boxGeometry args={[W, 0.12, 0.04]} />
        <meshStandardMaterial color={lights.pointColor} emissive={lights.pointColor} emissiveIntensity={1.8} />
      </mesh>
      {/* 앞벽 */}
      <mesh position={[0, stripY, D / 2 - 0.01]}>
        <boxGeometry args={[W, 0.12, 0.04]} />
        <meshStandardMaterial color={lights.pointColor} emissive={lights.pointColor} emissiveIntensity={1.8} />
      </mesh>

      {/* ── 퍼리미터 포인트 라이트 ── */}
      {sideZs.map((z) => (
        <Fragment key={`cove${z}`}>
          <pointLight position={[-W / 2 + 0.5, ceilY, z]} intensity={lights.pointIntensity} distance={8} color={lights.pointColor} />
          <pointLight position={[ W / 2 - 0.5, ceilY, z]} intensity={lights.pointIntensity} distance={8} color={lights.pointColor} />
        </Fragment>
      ))}
      {endXs.map((x) => (
        <Fragment key={`covee${x}`}>
          <pointLight position={[x, ceilY, -D / 2 + 1]} intensity={lights.pointIntensity * 0.8} distance={6} color={lights.pointColor} />
          <pointLight position={[x, ceilY,  D / 2 - 1]} intensity={lights.pointIntensity * 0.8} distance={6} color={lights.pointColor} />
        </Fragment>
      ))}
      {/* 중앙 보조 채움 라이트 */}
      {([8, 1, -6] as const).map((z) => (
        <pointLight key={`fill${z}`} position={[0, ceilY, z]} intensity={lights.pointIntensity * 0.4} distance={10} color={lights.pointColor} />
      ))}
    </>
  );
}

export default function GalleryLights({ artworks = [] }: { artworks?: ArtworkData[] }) {
  const { lights, decor } = useTheme();
  const ceilY = H - 0.1;

  if (lights.mode === 'cove') return <CoveLights lights={lights} />;

  const leftAws  = artworks.filter(aw => aw.id.startsWith('left-'));
  const rightAws = artworks.filter(aw => aw.id.startsWith('right-'));
  const frontAws = artworks.filter(aw => aw.id.startsWith('front-'));
  const backAws  = artworks.filter(aw => aw.id.startsWith('back-'));

  return (
    <>
      <ambientLight intensity={lights.ambientIntensity} color={lights.ambientColor} />
      <hemisphereLight args={[lights.hemisphereColor, "#c9a87c", 0.25]} />

      {/* ── 왼쪽 벽 — 작품 위치에 맞춰 레일 스팟 ── */}
      {leftAws.map(aw => (
        <RailSpot
          key={aw.id}
          position={[-2.5, ceilY, aw.position[2]]}
          targetPos={aw.position}
          tiltDir={1}
          housingColor={decor.lightHousing}
        />
      ))}

      {/* ── 오른쪽 벽 ── */}
      {rightAws.map(aw => (
        <RailSpot
          key={aw.id}
          position={[2.5, ceilY, aw.position[2]]}
          targetPos={aw.position}
          tiltDir={-1}
          housingColor={decor.lightHousing}
        />
      ))}

      {/* ── 앞벽 ── */}
      {frontAws.map(aw => (
        <BackWallSpot
          key={aw.id}
          reverse
          position={[aw.position[0], ceilY, 10]}
          targetPos={aw.position}
          housingColor={decor.lightHousing}
        />
      ))}

      {/* ── 뒷벽 ── */}
      {backAws.map(aw => {
        if (aw.id === 'back-main') {
          // 대형 작품은 좌/중/우 3개 스팟으로 고르게 비춤
          const [ax, ay, az] = aw.position;
          return (
            <Fragment key={aw.id}>
              <BackWallSpot position={[ax - 1.1, ceilY, -10]} targetPos={[ax - 1.1, ay, az]} housingColor={decor.lightHousing} />
              <BackWallSpot position={[ax,       ceilY, -10]} targetPos={aw.position}         housingColor={decor.lightHousing} />
              <BackWallSpot position={[ax + 1.1, ceilY, -10]} targetPos={[ax + 1.1, ay, az]} housingColor={decor.lightHousing} />
            </Fragment>
          );
        }
        return (
          <BackWallSpot
            key={aw.id}
            position={[aw.position[0], ceilY, -10]}
            targetPos={aw.position}
            intensity={45}
            housingColor={decor.lightHousing}
          />
        );
      })}

      {/* ── 중앙 채움 포인트 라이트 (전체 공간 기본 밝기) ── */}
      {[-8, -1, 6].map((z) => (
        <pointLight key={`c${z}`} position={[0, ceilY, z]} intensity={lights.pointIntensity} distance={12} color={lights.pointColor} />
      ))}
      <pointLight position={[0, ceilY, 0]} intensity={lights.pointIntensity + 4} distance={5} color={lights.pointColor} />
    </>
  );
}
