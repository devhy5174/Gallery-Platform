# Gallery Platform

누구나 자신만의 **3D 온라인 전시회**를 만들 수 있는 셀프서비스 플랫폼.
사진 최대 12장을 업로드하면 3D 갤러리에 자동 배치되고, 고유 URL로 공유할 수 있다.

**제작 기간**: 2026-11-26 ~ 2026-12-03 (약 8일)

---

## 주요 기능

- **3D 갤러리** — 12슬롯 자동 배치, PC 1인칭(WASD+마우스) / 모바일(탭·드래그·D패드) 조작
- **미디어룸** — 작품 슬라이드쇼 자동 감상
- **테마 시스템** — 기본(아이보리·나무), 컬러풀(파스텔·버블 벽지·코브 조명)
- **배경음악** — 트랙 목록 중 선택 + 미리듣기
- **방명록** — 갤러리 내 테이블에서 메시지 남기기
- **꽃 선물** — 방문자가 꽃 종류·메시지 선택해 전달
- **Supabase 연동** — 전시·작품·방명록·꽃 데이터 저장·불러오기
- **결제 UI** — 10만원 전시 생성 흐름 (실제 PG 연동 예정)

---

## 기술 스택

| 영역 | 사용 기술 |
|---|---|
| Frontend | React 19 + TypeScript + Vite |
| 3D 렌더링 | Three.js + React Three Fiber + Drei |
| 라우팅 | React Router v7 |
| 백엔드/DB | Supabase (PostgreSQL + Storage) |
| 스타일 | 순수 CSS (CSS 변수 기반 디자인 시스템) |

---

## 화면 흐름

```
LandingPage
  ├── SignupPage     (회원가입)
  ├── CheckoutPage   (결제)
  └── CreatePage     (SetupScreen — 전시 설정)
         ↓
      ViewPage
         ├── EntryScreen  (전시 입장)
         ├── Gallery      (3D 갤러리)
         └── MediaRoom    (슬라이드쇼)
```

---

## 로컬 실행

```bash
npm install
npm run dev
```

Supabase 연동은 `.env` 파일에 아래 변수 필요:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

개발 중 목업 데이터로 테스트하려면 `src/dev/mockExhibition.ts`의 `DEV_MODE`를 `true`로.

---

## 배경음악 추가

`public/music/TRACKS.md` 참조. 파일을 `public/music/`에 넣고 `src/data/musicList.ts`에 항목 추가.

---

## 다음 단계

- [ ] 결제 실제 연동 (PortOne / Toss Payments)
- [ ] 추가 테마 — 문인화, 유치원·학교, 픽셀
- [ ] 전시 수정 화면
- [ ] 작품 설명 오디오 가이드
