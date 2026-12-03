/**
 * GalleryFlowerTable
 * 갤러리 중앙 방명록 테이블
 * - 왼쪽: 백자 접시 + 꽃들
 * - 오른쪽: 방명록 책자
 */

import { useMemo } from "react";
import * as THREE from "three";
import { TABLE_POSITION } from "./constants";
import type { FlowerEntry, FlowerType } from "../../types";
import { useTheme } from "../../themes/ThemeContext";

// ── 색상 ────────────────────────────────────────────────────

const FLOWER_COLORS: Record<FlowerType, string> = {
  rose:          "#e74c3c",
  tulip:         "#f06292",
  cherry:        "#ffb7c5",
  sunflower:     "#f4d03f",
  chrysanthemum: "#f9e79f",
  bouquet:       "#9b59b6",
};
const STEM_COLOR = "#5d8a52";
const TABLE_TOP  = "#e8ddd0";   // 벤치 상판
const TABLE_LEG  = "#c8b59a";   // 벤치 다리
const CELADON    = "#f2ede6";   // 백자 항아리 동일

// ── 치수 ────────────────────────────────────────────────────

const TABLE_W        = 1.8;
const TABLE_D        = 0.68;
const TABLE_BOX_H    = 0.07;
const TABLE_CENTER_Y = 0.85;
const TABLE_SURFACE  = TABLE_CENTER_Y + TABLE_BOX_H / 2;  // 0.885

// 접시: 테이블 왼쪽 / 책: 오른쪽
const TX = TABLE_POSITION[0];
const TZ = TABLE_POSITION[2];
const PLATE_CX   = TX - 0.38;
const PLATE_CZ   = TZ;
const PLATE_R    = 0.34;
const PLATE_Y    = TABLE_SURFACE;
const FLOWER_Y   = PLATE_Y + 0.006;

const MAX_3D_FLOWERS = 24;

// ── 위치 계산 ────────────────────────────────────────────────

function flowerPos(id: string): [number, number, number] {
  let h1 = 0, h2 = 0;
  for (let i = 0; i < id.length; i++) {
    h1 = Math.imul(h1 ^ id.charCodeAt(i), 0x9e3779b9) >>> 0;
    h2 = Math.imul(h2 ^ (id.charCodeAt(i) + 7), 0x6c62272e) >>> 0;
  }
  const r     = 0.05 + (h1 % 1000) / 1000 * (PLATE_R * 0.76);
  const angle = (h2 % 1000) / 1000 * Math.PI * 2;
  return [
    PLATE_CX + Math.cos(angle) * r,
    FLOWER_Y,
    PLATE_CZ + Math.sin(angle) * r,
  ];
}

// ── 꽃 한 송이 ──────────────────────────────────────────────

function Flower({ flower, stemColor }: { flower: FlowerEntry; stemColor: string }) {
  const [px, py, pz] = flowerPos(flower.id);
  const stemH = 0.20;
  const headR = 0.060;
  const color = FLOWER_COLORS[flower.type];
  const lean  = flower.rotation * 0.07;

  return (
    <group position={[px, py, pz]} rotation={[0, flower.rotation * 0.09, lean]}>
      <mesh position={[0, stemH / 2, 0]} castShadow>
        <cylinderGeometry args={[0.015, 0.019, stemH, 6]} />
        <meshStandardMaterial color={stemColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, stemH - 0.01, 0]} rotation={[0, flower.rotation * 0.2, 0]}>
        <cylinderGeometry args={[headR * 1.12, headR * 0.52, headR * 0.36, 5, 1, true]} />
        <meshStandardMaterial color={color} roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, stemH + headR * 0.72, 0]} castShadow>
        <sphereGeometry args={[headR, 10, 8]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
    </group>
  );
}

// ── 백자 접시 ────────────────────────────────────────────────

function CeladonPlate({ color }: { color: string }) {
  const plateGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.00, 0.000),
      new THREE.Vector2(0.26, 0.000),
      new THREE.Vector2(0.30, 0.006),
      new THREE.Vector2(0.33, 0.018),
      new THREE.Vector2(0.345, 0.034),
      new THREE.Vector2(0.348, 0.050),
      new THREE.Vector2(0.335, 0.058),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  return (
    <mesh position={[PLATE_CX, PLATE_Y, PLATE_CZ]} castShadow receiveShadow>
      <primitive object={plateGeo} attach="geometry" />
      <meshStandardMaterial color={color} roughness={0.28} metalness={0.06} side={THREE.DoubleSide} />
    </mesh>
  );
}

// ── 방명록 책 ────────────────────────────────────────────────

function GuestbookBook({ coverColor, pageColor }: { coverColor: string; pageColor: string }) {
  const BOOK_CX = TX + 0.44;
  const BOOK_Y  = TABLE_SURFACE;

  const gb = { guestbookId: "guestbook" };   // 모든 책 메시에 공통 userData

  return (
    <group position={[BOOK_CX, BOOK_Y, TZ]}>
      {/* 뒷표지 */}
      <mesh position={[0, 0.004, 0]} receiveShadow userData={gb}>
        <boxGeometry args={[0.26, 0.008, 0.20]} />
        <meshStandardMaterial color={coverColor} roughness={0.6} />
      </mesh>
      {/* 페이지 블록 */}
      <mesh position={[0, 0.012, 0]} userData={gb}>
        <boxGeometry args={[0.242, 0.020, 0.188]} />
        <meshStandardMaterial color={pageColor} roughness={0.9} />
      </mesh>
      {/* 앞표지 */}
      <mesh position={[0, 0.024, 0]} rotation={[-0.06, 0, 0]} castShadow userData={gb}>
        <boxGeometry args={[0.26, 0.007, 0.202]} />
        <meshStandardMaterial color={coverColor} roughness={0.58} />
      </mesh>
      {/* 책등 */}
      <mesh position={[-0.126, 0.014, 0]} userData={gb}>
        <boxGeometry args={[0.010, 0.038, 0.202]} />
        <meshStandardMaterial color="#2a1e14" roughness={0.65} />
      </mesh>
      {/* 금장 테두리 */}
      <mesh position={[0, 0.031, 0]} rotation={[-0.06, 0, 0]} userData={gb}>
        <boxGeometry args={[0.258, 0.001, 0.200]} />
        <meshStandardMaterial color="#c9a84c" roughness={0.3} metalness={0.6} />
      </mesh>
      {/* 책갈피 리본 */}
      <mesh position={[0.04, 0.010, 0.095]} rotation={[0.1, 0, 0]} userData={gb}>
        <boxGeometry args={[0.012, 0.045, 0.004]} />
        <meshStandardMaterial color="#a64b3c" roughness={0.7} />
      </mesh>
    </group>
  );
}

// ── 카펫 ────────────────────────────────────────────────────

function Carpet({ color }: { color: string }) {
  return (
    <mesh position={[TX, 0.003, TZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[2.9, 1.8]} />
      <meshStandardMaterial color={color} roughness={0.96} />
    </mesh>
  );
}

// ── 테이블 ───────────────────────────────────────────────────

function Table({ topColor, legColor }: { topColor: string; legColor: string }) {
  const legW = 0.36;
  const legD = TABLE_D - 0.02;
  const legH = TABLE_CENTER_Y - TABLE_BOX_H / 2;   // 0.815
  const legX = TABLE_W / 2 - legW / 2 - 0.02;      // 0.70

  return (
    <group position={[TX, 0, TZ]}>
      {/* 상판 슬랩 */}
      <mesh position={[0, TABLE_CENTER_Y, 0]} castShadow receiveShadow>
        <boxGeometry args={[TABLE_W, TABLE_BOX_H, TABLE_D]} />
        <meshStandardMaterial color={topColor} roughness={0.40} metalness={0.02} />
      </mesh>
      {/* 왼쪽 판 다리 */}
      <mesh position={[-legX, legH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[legW, legH, legD]} />
        <meshStandardMaterial color={legColor} roughness={0.45} metalness={0.02} />
      </mesh>
      {/* 오른쪽 판 다리 */}
      <mesh position={[legX, legH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[legW, legH, legD]} />
        <meshStandardMaterial color={legColor} roughness={0.45} metalness={0.02} />
      </mesh>
    </group>
  );
}

// ── 메인 ─────────────────────────────────────────────────────

interface Props {
  flowers: FlowerEntry[];
}

export default function GalleryFlowerTable({ flowers }: Props) {
  const { decor } = useTheme();
  const displayFlowers = useMemo(
    () => flowers.slice(-MAX_3D_FLOWERS),
    [flowers],
  );

  return (
    <group>
      <Carpet color={decor.carpetColor ?? "#e3ddd5"} />
      <Table topColor={decor.tableTop} legColor={decor.tableLeg} />
      <CeladonPlate color={decor.plateColor} />
      <GuestbookBook coverColor={decor.bookCover} pageColor={decor.bookPage} />
      {displayFlowers.map((f) => (
        <Flower key={f.id} flower={f} stemColor={decor.stemColor} />
      ))}
    </group>
  );
}
