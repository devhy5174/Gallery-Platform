# 배경음악 트랙 목록

파일을 추가할 때 아래 표에 기재하고, `src/data/musicList.ts`에도 항목을 추가하세요.

## 등록된 트랙

| 파일명 | 표시 이름 | 설명 | 출처 · 라이선스 |
|---|---|---|---|
| `pastelgallery.mp3` | 파스텔 갤러리 | Pastel Gallery | AI-generated music · Google Flow |
| `brightsteps.mp3` | 브라이트 스텝 | Bright Steps | AI-generated music · Google Flow |
| `modernlight.mp3` | 모던 라이트 | Modern Light | AI-generated music · Google Flow |
| `lofitoybox.mp3` | 로파이 토이박스 | Lofi Toybox | Music by Lofium · Pixabay |
| `beautyofemptyspace.mp3` | 뷰티 오브 엠프티 스페이스 | Beauty of Empty Space | AI-generated music · Google Flow |

## 트랙 추가 방법

1. MP3 파일을 이 폴더(`public/music/`)에 넣기 — **파일명은 소문자+영문만**
2. `src/data/musicList.ts` 에 항목 추가:
   ```ts
   {
     id: 'uniqueid',
     name: '한국어 표시 이름',
     desc: 'English subtitle',
     file: 'filename.mp3',
     license: '출처 · 라이선스',
   }
   ```
3. 위 표에도 기재

## 라이선스 출처

- **Google Flow (AI 생성)**: 상업적 이용 가능, 별도 저작권 없음
- **Pixabay**: 무료 상업 이용 가능, 저작자 표기 권장
