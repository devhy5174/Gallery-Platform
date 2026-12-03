export type ThemeId = 'default' | 'colorful';

export interface ThemeFloor {
  type: 'wood' | 'checkerboard' | 'plain';
  primaryColor: string;
  secondaryColor?: string;   // checkerboard 두 번째 색
  grainColor?: string;       // wood 줄눈 색
  colors?: string[];         // 멀티컬러 타일 (3색 이상 — 자동 큰 타일)
}

export interface ThemeRoom {
  wall: string;
  wallPattern?: 'plain' | 'bubbles'; // 벽지 패턴 (기본 plain)
  ceiling: string;
  beam: string;
  beamColors?: string[];     // 빔마다 다른 색 (없으면 beam 단일 색)
  track: string;
  baseboard: string;
  bench: string;
  benchLeg: string;
  frameWood: string;         // 단일 프레임 색 (기본)
  floor: ThemeFloor;
}

export interface ThemeLights {
  ambientColor: string;
  ambientIntensity: number;
  hemisphereColor: string;
  spotColor: string;
  pointColor: string;
  pointIntensity: number;
  /** 'spot': 작품 조준 레일 스팟 (기본) | 'cove': 천장 테두리 발광 */
  mode?: 'spot' | 'cove';
}

export interface ThemeDecor {
  vaseBody: string;       // 항아리 몸체
  vaseNeck: string;       // 항아리 목
  vaseBranch: string;     // 나뭇가지
  blossomColor: string;   // 매화 꽃잎
  tableTop: string;       // 테이블 상판
  tableLeg: string;       // 테이블 다리
  plateColor: string;     // 접시 (백자)
  bookCover: string;      // 방명록 표지
  bookPage: string;       // 방명록 페이지
  stemColor: string;      // 꽃 줄기
  carpetColor?: string;   // 테이블 아래 카펫
  lightHousing: string;   // 조명 하우징
}

export interface ThemeFonts {
  heading: string;  // canvas ctx.font에 쓸 폰트 패밀리 문자열
  sans: string;
}

export interface ThemeConfig {
  id: ThemeId;
  label: string;
  /** 작품 액자 색 — 순서대로 반복 (없으면 frameWood 단일 색) */
  frameColors?: string[];
  /** 뒷벽 사인 등 CanvasTexture 텍스트용 폰트 (없으면 기본값 사용) */
  fonts?: ThemeFonts;
  room: ThemeRoom;
  lights: ThemeLights;
  decor: ThemeDecor;
}
