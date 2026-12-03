import type { ThemeConfig } from '../types';

export const defaultTheme: ThemeConfig = {
  id: 'default',
  label: '전통 갤러리',
  room: {
    wall:      '#f3e9dc',
    ceiling:   '#f7f2e9',
    beam:      '#3d2b1f',
    track:     '#1c1c1c',
    baseboard: '#b9916a',
    bench:     '#e8ddd0',
    benchLeg:  '#c8b59a',
    frameWood: '#8b6845',
    floor: {
      type: 'wood',
      primaryColor: '#c4a06e',
      grainColor: 'rgba(90,60,30,0.18)',
    },
  },
  lights: {
    ambientColor:     '#fff4e0',
    ambientIntensity: 0.35,
    hemisphereColor:  '#fff4e0',
    spotColor:        '#fff6e8',
    pointColor:       '#fff6e8',
    pointIntensity:   10,
  },
  decor: {
    vaseBody:     '#e8e0d4',
    vaseNeck:     '#d4ccc4',
    vaseBranch:   '#1e1206',
    blossomColor: '#ffe4ee',
    tableTop:     '#d4cdc5',
    tableLeg:     '#cbc4bc',
    carpetColor:  '#e5e0d8',
    plateColor:   '#f2ede6',
    bookCover:    '#3d2b1f',
    bookPage:     '#faf5ec',
    stemColor:    '#5d8a52',
    lightHousing: '#1a1a1a',
  },
};
