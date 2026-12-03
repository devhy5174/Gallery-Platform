export interface MusicTrack {
  id: string;
  name: string;
  desc: string;
  file: string;      // public/music/ 하위 파일명
  license?: string;  // 출처 · 라이선스 (UI에 작게 표기)
}

/** public/music/ 에 동일한 파일명으로 MP3 넣으면 자동 연결 */
export const MUSIC_LIST: MusicTrack[] = [
  {
    id: 'pastelgallery',
    name: '파스텔 갤러리',
    desc: 'Pastel Gallery',
    file: 'pastelgallery.mp3',
    license: 'AI-generated music · Google Flow',
  },
  {
    id: 'brightsteps',
    name: '브라이트 스텝',
    desc: 'Bright Steps',
    file: 'brightsteps.mp3',
    license: 'AI-generated music · Google Flow',
  },
  {
    id: 'modernlight',
    name: '모던 라이트',
    desc: 'Modern Light',
    file: 'modernlight.mp3',
    license: 'AI-generated music · Google Flow',
  },
  {
    id: 'lofitoybox',
    name: '로파이 토이박스',
    desc: 'Lofi Toybox',
    file: 'lofitoybox.mp3',
    license: 'Music by Lofium · Pixabay',
  },
  {
    id: 'beautyofemptyspace',
    name: '뷰티 오브 엠프티 스페이스',
    desc: 'Beauty of Empty Space',
    file: 'beautyofemptyspace.mp3',
    license: 'AI-generated music · Google Flow',
  },
];
