import type { ThemeConfig } from '../types';

export const colorfulTheme: ThemeConfig = {
  id: 'colorful',
  label: '🎨 컬러풀',
  fonts: {
    heading: "'Jua', 'Noto Sans KR', sans-serif",
    sans:    "'Jua', 'Noto Sans KR', sans-serif",
  },
  frameColors: [
    '#a080c8', // 보라
    '#6ec4c0', // 민트/틸
    '#f0c840', // 골드
    '#f0a0b0', // 핑크
    '#f5b080', // 피치
    '#c0a8e8', // 라벤더
  ],
  room: {
    wall:      '#fdf4f0',
    wallPattern: 'bubbles' as const,
    ceiling:   '#fdfaf8',   // 거의 흰 천장
    beam:      '#a080c8',
    beamColors: [
      '#8b5ec8', // 보라
      '#2ab5b0', // 틸
      '#e8b830', // 골드
      '#d85a4a', // 코랄
    ],
    track:     '#2a2a2a',   // 다크 레일 (이미지 검은 레일)
    baseboard: '#d8c8f0',   // 라벤더 걸레받이
    bench:     '#6bbf72',   // 초록 벤치 (이미지 그린 벤치)
    benchLeg:  '#c8a870',   // 우드 톤 다리
    frameWood: '#a080c8',   // 보라 액자 (기본)
    floor: {
      type: 'plain',
      primaryColor: '#f7f5f8',  // 눈 편한 소프트 화이트
    },
  },
  lights: {
    ambientColor:     '#fff8f5',
    ambientIntensity: 0.85,    // 전체적으로 밝게
    hemisphereColor:  '#f0e8ff',
    spotColor:        '#fff8f0',
    pointColor:       '#fffdf8', // 발광 스트립 + 포인트 색
    pointIntensity:   10,
    mode:             'cove',   // 천장 테두리 발광 모드
  },
  decor: {
    vaseBody:     '#f5f0ea',   // 크림 화이트 화병 받침 (이미지 흰 받침대)
    vaseNeck:     '#ede6de',   // 약간 어두운 크림
    vaseBranch:   '#8aaa76',   // 초록 가지
    blossomColor: '#f5d020',   // 노랑 꽃 (이미지 오른쪽 노랑 꽃)
    tableTop:     '#d4a870',   // 우드 테이블 상판 (이미지 테이블)
    tableLeg:     '#c09060',   // 진한 우드 다리
    plateColor:   '#f5f0e8',   // 흰 접시
    bookCover:    '#6a50a0',   // 딥 보라 책표지
    bookPage:     '#fdf8f0',   // 크림 페이지
    stemColor:    '#6a9860',   // 초록 줄기
    carpetColor:  '#f0ebff',   // 라벤더 카펫
    lightHousing: '#2a2a2a',   // 다크 조명 하우징 (이미지 검은 레일 조명)
  },
};
