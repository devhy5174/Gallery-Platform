/**
 * slotMapper
 * 사용자 업로드 순서 → 갤러리 슬롯 ID 자동 매핑
 * 최대 20장, 시각적 중요도 순서로 배치
 * 각 벽면 사용 가능 길이를 N+1 등분하여 균등 배치
 */

import type { ArtworkItem } from "../types";
import type { ArtworkData } from "../components/gallery/artworkData";

export interface Viewpoint {
  artworkId: string;
  position: [number, number, number];
  lookAt: [number, number, number];
}

// ─── 슬롯 배치 순서 (시각적 중요도 순, 12점까지 기존 배치 유지) ───

export const SLOT_ORDER = [
  // ── 기본 12점 ─────────────────────────────────────────────────
  "back-main",       //  1. 뒷벽 메인 (대형, 가장 눈에 띄는)
  "left-7",          //  2. 왼쪽 가운데
  "right-7",         //  3. 오른쪽 가운데
  "front-2",         //  4. 앞벽 중앙
  "left-1",          //  5. 왼쪽
  "right-1",         //  6. 오른쪽
  "left-n5",         //  7. 왼쪽 뒤
  "right-n5",        //  8. 오른쪽 뒤
  "front-1",         //  9. 앞벽 왼쪽
  "front-3",         // 10. 앞벽 오른쪽
  "back-left-1",     // 11. 뒷벽 사이드 왼쪽
  "back-right-1",    // 12. 뒷벽 사이드 오른쪽
  // ── 추가 8점 (13~20) ──────────────────────────────────────────
  "left-11",         // 13. 왼쪽 벽 앞쪽 추가
  "right-11",        // 14. 오른쪽 벽 앞쪽 추가
  "left-4",          // 15. 왼쪽 벽 중간 채우기
  "right-4",         // 16. 오른쪽 벽 중간 채우기
  "right-n11",       // 17. 오른쪽 벽 뒤쪽 추가
  "right-n8",        // 18. 오른쪽 벽 뒤쪽 채우기
  "front-mid-left",  // 19. 앞벽 채우기 왼쪽
  "front-mid-right", // 20. 앞벽 채우기 오른쪽
] as const;

export const MAX_ARTWORKS = SLOT_ORDER.length; // 20

// ─── 벽면 균등 배분 설정 ────────────────────────────────────────

type WallKey = 'left' | 'right' | 'front';

interface WallSpread {
  rotation: [number, number, number];
  maxW: number;
  maxH: number;
  fixedX?: number;
  fixedZ?: number;
  fixedY: number;
  spreadAxis: 'x' | 'z';
  spreadMin: number;   // 사용 가능 범위 시작 (벽 모서리·문 여유 포함)
  spreadMax: number;   // 사용 가능 범위 끝
}

const WALL_SPREAD: Record<WallKey, WallSpread> = {
  left: {
    rotation: [0, Math.PI / 2, 0],
    maxW: 1.4, maxH: 1.4,
    fixedX: -5.93, fixedY: 2.1,
    spreadAxis: 'z',
    spreadMin: -7.0,   // 왼쪽 벽 문(z≈-10) 여유를 두고 제한
    spreadMax: 11.5,
  },
  right: {
    rotation: [0, -Math.PI / 2, 0],
    maxW: 1.4, maxH: 1.4,
    fixedX: 5.93, fixedY: 2.1,
    spreadAxis: 'z',
    spreadMin: -11.5,
    spreadMax: 11.5,
  },
  front: {
    rotation: [0, Math.PI, 0],
    maxW: 1.4, maxH: 1.4,
    fixedZ: 12.9, fixedY: 2.1,
    spreadAxis: 'x',
    spreadMin: -5.2,
    spreadMax: 5.2,
  },
};

// back-main 반폭 (2.4 + border 0.055*2) / 2 = 1.255
const BACK_MAIN_HALF = 1.255;
const BACK_SIDE_X = (5.2 + BACK_MAIN_HALF) / 2; // ≈ 3.23 (뒷벽 사이드 균등 중심)

/** 슬롯 ID → 벽면 키 */
function slotWall(id: string): WallKey | 'back-main' | 'back-side' {
  if (id === 'back-main') return 'back-main';
  if (id.startsWith('back-')) return 'back-side';
  if (id.startsWith('left'))  return 'left';
  if (id.startsWith('right')) return 'right';
  return 'front';
}

/** N개를 [min, max] 범위에 균등 배치 (양 끝 여백 = spacing) */
function evenSpread(n: number, min: number, max: number): number[] {
  if (n === 0) return [];
  if (n === 1) return [(min + max) / 2];
  const spacing = (max - min) / (n + 1);
  return Array.from({ length: n }, (_, i) => min + (i + 1) * spacing);
}

// ─── assignSlots ────────────────────────────────────────────────

/** ArtworkItem[] → ArtworkData[] (슬롯 ID + 벽면 균등 배분 위치 계산) */
export function assignSlots(items: ArtworkItem[]): ArtworkData[] {
  const count = Math.min(items.length, MAX_ARTWORKS);
  const slotIds = SLOT_ORDER.slice(0, count) as string[];

  // 벽별로 슬롯 ID 모으기 (SLOT_ORDER 순서 유지)
  const groups: Record<string, string[]> = {
    left: [], right: [], front: [], 'back-main': [], 'back-side': [],
  };
  for (const id of slotIds) {
    groups[slotWall(id)].push(id);
  }

  // 위치/회전 맵
  const posMap = new Map<string, [number, number, number]>();
  const rotMap = new Map<string, [number, number, number]>();
  const szMap  = new Map<string, { maxW: number; maxH: number }>();

  // 뒷벽 메인 — 고정
  if (groups['back-main'].length) {
    posMap.set('back-main', [0, 1.5, -12.9]);
    rotMap.set('back-main', [0, 0, 0]);
    szMap.set('back-main', { maxW: 2.4, maxH: 2.6 });
  }

  // 뒷벽 사이드 — back-main 옆 균등 (최대 2개, 좌우 대칭)
  for (const id of groups['back-side']) {
    const x = id.startsWith('back-left') ? -BACK_SIDE_X : BACK_SIDE_X;
    posMap.set(id, [x, 1.85, -12.9]);
    rotMap.set(id, [0, 0, 0]);
    szMap.set(id, { maxW: 1.4, maxH: 1.4 });
  }

  // 왼쪽·오른쪽·앞벽 — 균등 배분
  for (const wallKey of ['left', 'right', 'front'] as WallKey[]) {
    const cfg = WALL_SPREAD[wallKey];
    const ids = groups[wallKey];
    const coords = evenSpread(ids.length, cfg.spreadMin, cfg.spreadMax);
    ids.forEach((id, i) => {
      const sv = coords[i];
      const pos: [number, number, number] = cfg.spreadAxis === 'z'
        ? [cfg.fixedX!, cfg.fixedY, sv]
        : [sv, cfg.fixedY, cfg.fixedZ!];
      posMap.set(id, pos);
      rotMap.set(id, cfg.rotation);
      szMap.set(id, { maxW: cfg.maxW, maxH: cfg.maxH });
    });
  }

  return slotIds.map((id, i) => ({
    id,
    title:       items[i].title || `작품 ${i + 1}`,
    titleEn:     "",
    description: items[i].description,
    artType:     "mountain",
    imageUrl:    items[i].imageUrl,
    position:    posMap.get(id)!,
    rotation:    rotMap.get(id)!,
    maxW:        szMap.get(id)!.maxW,
    maxH:        szMap.get(id)!.maxH,
  }));
}

// ─── generateViewpoints ─────────────────────────────────────────

/** 배치된 ArtworkData 기준 투어 뷰포인트 동적 생성 */
export function generateViewpoints(artworks: ArtworkData[]): Viewpoint[] {
  // 벽면 우선순위 정렬 → 같은 벽은 position 기준 자연 순서
  const wallPriority = (id: string) => {
    const w = slotWall(id);
    if (w === 'left')       return 0;
    if (w === 'front')      return 1;
    if (w === 'right')      return 2;
    if (w === 'back-side')  return 3;
    return 4; // back-main 마지막
  };

  const sorted = [...artworks].sort((a, b) => {
    const pa = wallPriority(a.id), pb = wallPriority(b.id);
    if (pa !== pb) return pa - pb;
    const wall = slotWall(a.id);
    const [ax, , az] = a.position;
    const [bx, , bz] = b.position;
    // 왼쪽 벽: z 오름차순 (뒤→앞)
    if (wall === 'left')  return az - bz;
    // 앞벽: x 오름차순 (왼→오른)
    if (wall === 'front') return ax - bx;
    // 오른쪽 벽: z 내림차순 (앞→뒤)
    if (wall === 'right') return bz - az;
    // 뒷벽 사이드: x 오름차순
    return ax - bx;
  });

  return sorted.map((aw) => {
    const [ax, , az] = aw.position;
    const [, ry] = aw.rotation;
    const STAND_DIST_SIDE = 2.4;
    const STAND_DIST_FRONT = 3.5;

    let pos: [number, number, number];
    let look: [number, number, number];

    if (Math.abs(ry - Math.PI / 2) < 0.01) {
      // 왼쪽 벽: 오른쪽에서 바라봄
      pos  = [ax + STAND_DIST_SIDE, 1.7, az];
      look = [ax, 1.7, az];
    } else if (Math.abs(ry + Math.PI / 2) < 0.01) {
      // 오른쪽 벽: 왼쪽에서 바라봄
      pos  = [ax - STAND_DIST_SIDE, 1.7, az];
      look = [ax, 1.7, az];
    } else if (Math.abs(Math.abs(ry) - Math.PI) < 0.01) {
      // 앞벽: 안쪽(-z 방향)에서 바라봄
      pos  = [ax, 1.7, az - STAND_DIST_FRONT];
      look = [ax, 1.7, az];
    } else {
      // 뒷벽: 앞쪽(+z 방향)에서 바라봄
      pos  = [ax, 1.7, az + STAND_DIST_FRONT];
      look = [ax, 1.7, az];
    }

    return { artworkId: aw.id, position: pos, lookAt: look };
  });
}
