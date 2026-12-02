import type { ThemeConfig } from '../types';

export const colorfulTheme: ThemeConfig = {
  id: 'colorful',
  label: '🎨 컬러풀',
  frameColors: [
    '#ff6b6b', // 빨강
    '#ffd93d', // 노랑
    '#6bcb77', // 초록
    '#4d96ff', // 파랑
    '#c77dff', // 보라
    '#ff9f43', // 주황
  ],
  room: {
    wall:      '#fef9f0',
    ceiling:   '#eef6ff',
    beam:      '#ffd93d',
    track:     '#ff9f43',
    baseboard: '#c77dff',
    bench:     '#6bcb77',
    benchLeg:  '#4d96ff',
    frameWood: '#ff6b6b',
    floor: {
      type: 'checkerboard',
      primaryColor:   '#ffeaa7',
      secondaryColor: '#dfe6e9',
    },
  },
  lights: {
    ambientColor:     '#fffde7',
    ambientIntensity: 0.55,
    hemisphereColor:  '#e3f2fd',
    spotColor:        '#fffde7',
    pointColor:       '#fff9e0',
    pointIntensity:   14,
  },
  decor: {
    vaseBody:     '#ffd93d',   // 노랑 항아리
    vaseNeck:     '#ffb347',   // 주황 목
    vaseBranch:   '#6bcb77',   // 초록 가지
    blossomColor: '#ff6b6b',   // 빨강 꽃잎
    tableTop:     '#6bcb77',   // 초록 테이블 상판
    tableLeg:     '#4d96ff',   // 파랑 다리
    plateColor:   '#ffeaa7',   // 연노랑 접시
    bookCover:    '#c77dff',   // 보라 책표지
    bookPage:     '#fffde7',   // 연노랑 페이지
    stemColor:    '#6bcb77',   // 초록 줄기
    lightHousing: '#ffd93d',   // 노랑 조명 하우징
  },
};
