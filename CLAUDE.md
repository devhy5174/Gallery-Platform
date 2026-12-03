# Gallery Platform — 프로젝트 가이드

## 프로젝트 개요

누구나 자신만의 3D 온라인 전시회를 만들 수 있는 셀프서비스 플랫폼.
사진 최대 20장(기본 12 + 추가 8)을 업로드하면 3D 갤러리에 자동 배치된다.
Supabase 연동·결제(10만원)·회원가입·고객별 URL 기반 완성.

**제작 기간**: 2026-11-26 ~ 2026-12-03 (약 8일)

---

## 기술 스택

- React 19 + TypeScript + Vite
- Three.js + React Three Fiber + Drei
- React Router v7 (SPA 라우팅)
- Supabase (DB + Storage)
- 순수 CSS (CSS 변수 기반 디자인 시스템, `src/index.css`)

---

## 화면 흐름

```
LandingPage → SignupPage / CheckoutPage
                  ↓
           CreatePage (SetupScreen)
                  ↓
           ViewPage → EntryScreen → Gallery → MediaRoom
```

`main.tsx` → React Router; `CreatePage` / `ViewPage`가 Supabase API 경유.

---

## 파일 구조

```
src/
├── App.tsx                         # 레거시 단일 화면 흐름 (현재 미사용)
├── main.tsx                        # React Router 엔트리
├── index.css                       # 글로벌 CSS 변수 (디자인 시스템)
│
├── types/index.ts                  # AppScreen, ArtworkItem, ExhibitionData
├── utils/slotMapper.ts             # 업로드 순서 → 최대 20슬롯 균등 배치 + generateViewpoints()
├── lib/
│   ├── supabase.ts                 # Supabase 클라이언트
│   └── api.ts                     # 전시·작품·꽃·방명록 CRUD
├── data/
│   └── musicList.ts               # 배경음악 목록 + 라이선스 정보
├── dev/
│   └── mockExhibition.ts          # DEV_MODE 목 데이터
│
├── pages/
│   ├── LandingPage.tsx / .css     # 소개 + CTA
│   ├── CreatePage.tsx             # 전시 생성 흐름 (SetupScreen 호스트)
│   ├── ViewPage.tsx               # 전시 감상 흐름 (Entry→Gallery→MediaRoom 호스트)
│   ├── SignupPage.tsx             # 회원가입
│   └── CheckoutPage.tsx           # 결제
│
├── themes/                        # 테마 시스템
│   ├── types.ts                   # ThemeConfig, ThemeRoom, ThemeLights, ThemeDecor, ThemeFloor
│   ├── ThemeContext.tsx            # ThemeContext + useTheme()
│   ├── registry.ts                # getTheme(id) — 테마 ID → config 조회
│   ├── default/config.ts          # 기본 테마 (아이보리·나무·스팟 조명)
│   └── colorful/
│       ├── config.ts              # 컬러풀 테마 설정값
│       └── styles.css             # CSS 변수 override + 버튼·HUD 색상
│
├── components/
│   ├── auth/
│   │   └── SignupScreen.tsx / .css
│   ├── entry/
│   │   └── EntryScreen.tsx / .css # 전시 입장 화면 (제목·소개·테마·BGM 선택)
│   ├── payment/
│   │   └── PaymentScreen.tsx / .css
│   │
│   ├── setup/
│   │   ├── SetupScreen.tsx        # 전시 설정 — 제목·소개·사진 업로드·테마·BGM 선택
│   │   └── SetupScreen.css
│   │
│   ├── gallery/
│   │   ├── Gallery.tsx            # 갤러리 메인 — Canvas + HUD + BGM 조율
│   │   ├── Gallery.css
│   │   ├── GalleryArtworks.tsx    # 슬롯 위치 + 액자 렌더링 + BackWallSign
│   │   ├── GalleryControls.tsx    # PC 1인칭 조작 (WASD + 뷰포인트 애니메이션)
│   │   ├── GalleryControlsMobile.tsx  # 모바일 조작 (바닥탭·드래그·D패드)
│   │   ├── GalleryHUD.tsx         # 오버레이 UI (PC/모바일 공통)
│   │   ├── GalleryRoom.tsx        # 벽·바닥·천장·창문 메시 + 테마 적용
│   │   ├── GalleryLights.tsx      # 조명 — SpotLights / CoveLights (테마별)
│   │   ├── GalleryBgm.tsx         # BGM 재생 (loop + 볼륨 페이드)
│   │   ├── GalleryFlowerTable.tsx # 방명록 테이블 씬 (슬랩 테이블·카펫·꽃병·책)
│   │   ├── ArtworkModal.tsx       # 작품 상세 팝업
│   │   ├── FlowerModal.tsx / .css # 꽃 선물 모달
│   │   ├── GuestbookModal.tsx / .css # 방명록 모달
│   │   ├── FloorRipple.tsx        # 바닥 클릭 리플 애니메이션
│   │   ├── VaseDecor.tsx          # 꽃병 3D 오브젝트
│   │   ├── MobileJoystick.tsx / .css
│   │   ├── artworkData.ts         # ArtworkData 인터페이스
│   │   ├── artDrawings.ts         # 절차적 텍스처 (캔버스 드로잉)
│   │   ├── bgmStore.ts            # BGM 재생 상태 모듈 store
│   │   ├── dpadStore.ts           # D패드 방향키 상태 모듈 store
│   │   └── constants.ts           # ROOM, COLORS, CAMERA_INITIAL 등
│   │
│   ├── mediaroom/
│   │   ├── MediaRoom.tsx          # 미디어룸 메인 (테마 주입 포함)
│   │   ├── MediaRoomScene.tsx     # 3D 씬 + 슬라이드쇼 로직 (테마 적용)
│   │   ├── MediaRoomHUD.tsx       # 미디어룸 HUD
│   │   ├── MediaRoom.css
│   │   └── constants.ts
│   │
│   └── guestbook/
│       └── FlowerGuestbook.tsx / .css  # 꽃 방명록 (공개 감상용)
│
public/
└── music/                         # 배경음악 MP3 파일
    ├── TRACKS.md                  # 트랙 목록 + 추가 방법
    └── *.mp3                      # 소문자 파일명으로 등록
```

---

## 핵심 데이터 흐름

```
사용자 업로드 (File)
  → URL.createObjectURL(file) = blob URL   [CreatePage 세션 한정]
  → ArtworkItem[] (types/index.ts)
  → Supabase Storage 업로드 → 공개 URL
  → assignSlots() (slotMapper.ts)
  → ArtworkData[] (슬롯 ID: "left-7", "right-1" 등)
  → Gallery / MediaRoom에 props로 주입
```

### 슬롯 배치 순서 (시각적 중요도 순, 최대 20점)

| 순서   | 슬롯 ID                                          | 위치                      |
| ------ | ------------------------------------------------ | ------------------------- |
| 1      | back-main                                        | 뒷벽 메인 (대형, 2×2.6m)  |
| 2      | left-7                                           | 왼쪽 가운데               |
| 3      | right-7                                          | 오른쪽 가운데             |
| 4      | front-2                                          | 앞벽 중앙                 |
| 5~8    | left-1, right-1, left-n5, right-n5               | 좌우벽                    |
| 9~10   | front-1, front-3                                 | 앞벽 좌우                 |
| 11~12  | back-left-1, back-right-1                        | 뒷벽 사이드               |
| 13~16  | left-11, left-4, right-11, right-4               | 좌우벽 추가               |
| 17~18  | right-n8, right-n11                              | 오른쪽벽 추가             |
| 19~20  | front-mid-left, front-mid-right                  | 앞벽 보조                 |

벽면별 균등 배분: `evenSpread(n, min, max)` → `(max-min)/(n+1)` 간격으로 자동 계산 (`slotMapper.ts`)

### 뷰포인트 (모바일/PC 투어)

`generateViewpoints(artworks)` → 배치된 슬롯 기준 동적 생성 (slotMapper.ts)
투어 순서: 왼쪽벽 → 앞벽 → 오른쪽벽 → 뒷벽

---

## 테마 시스템

```
ThemeId: 'default' | 'colorful'

ThemeConfig {
  id, label
  frameColors?: string[]       # 액자 색상 사이클
  fonts?: ThemeFonts           # heading/sans — CanvasTexture 텍스트용
  room: ThemeRoom              # 벽·바닥·천장·보·벤치 등 색상 + wallPattern + beamColors
  lights: ThemeLights          # 조명 색·강도 + mode: 'spot' | 'cove'
  decor: ThemeDecor            # 화분·테이블·카펫·책 색상 (carpetColor?: string 포함)
}
```

- **default**: 아이보리 벽 + 나무 바닥 + 스팟 조명 + 스톤 슬랩 테이블 + 크림 카펫
- **colorful**: 대형 파스텔 원형 벽지 + 흰 바닥 + 코브 조명 + Jua 폰트 + 파스텔 액자 + 라벤더 카펫

벽지 원형 패턴: `createBubbleWallTexture()` — 타일 경계 seamless를 위해 9방향 반복 드로우.

테마 CSS는 `[data-theme="id"]` 셀렉터로 변수 override (`src/themes/colorful/styles.css`).
ThemeContext는 R3F Canvas 안에서도 `useTheme()`으로 접근 가능.

---

## 배경음악 (BGM)

- 트랙 목록: `src/data/musicList.ts` (id, name, desc, file, license)
- 파일 위치: `public/music/*.mp3` (소문자 파일명)
- SetupScreen에서 드롭다운으로 선택 + 미리듣기 가능
- `ExhibitionData.bgm` → `GalleryBgm`이 loop 재생
- 추가 방법: `public/music/TRACKS.md` 참조

---

## 모바일 조작 (GalleryControlsMobile)

- **바닥 탭**: 해당 위치로 자동 이동
- **드래그**: 시점 회전 (`euler += dx`)
- **D패드**: 꾹 눌러 연속 이동 (dpadStore 경유)
- **작품 탭**: ArtworkModal 오픈
- **투어 모드 (artworkIdx >= 0)**: 드래그·바닥탭·D패드 전부 잠금

| 상태                      | 드래그 | 바닥탭 | D패드 |
| ------------------------- | ------ | ------ | ----- |
| 자유 이동                 | ✅     | ✅     | ✅    |
| 투어 중 (artworkIdx >= 0) | ❌     | ❌     | ❌    |
| 모달 열림                 | ❌     | ❌     | ❌    |

---

## PC 조작 (GalleryControls)

- **WASD / 방향키**: 이동
- **마우스**: 시점 (PointerLockControls)
- **투어 모드**: PointerLockControls 비활성, 카메라 뷰포인트 애니메이션 (ease-out cubic)
- **바닥 클릭**: 해당 위치로 이동 + 리플 애니메이션

---

## CSS 디자인 시스템 (`src/index.css`)

```css
--bg: #f7f3eb        /* 아이보리 배경 */
--surface: #fffcf7
--text-h: #292724
--primary: #76563e   /* 갈색 */
--accent: #a64b3c    /* 붉은 인장색 */
--border: #ddd0bd
--sans: Pretendard / Noto Sans KR
--heading: Noto Serif KR / Nanum Myeongjo
```

---

## Supabase 스키마

```sql
exhibitions (id, slug, title, description, theme_id, bgm, created_at, user_id)
artworks    (id, exhibition_id, slot_id, image_url, title, description, order_index)
flowers     (id, exhibition_id, sender_name, flower_type, message, created_at)
guestbook   (id, exhibition_id, name, message, created_at)
```

`exhibitions.theme_id` 와 `exhibitions.bgm` 컬럼이 테마·음악 선택을 저장한다.

---

## 아직 구현 안 된 것 (다음 단계)

- [ ] 결제 실제 연동 (PortOne / Toss Payments)
- [ ] 추가 테마 — 문인화, 유치원·학교, 픽셀 등 (`colorful` 하나만 완성)
- [ ] 전시 수정 화면 (SetupScreen으로 돌아가 편집)
- [ ] 모바일 SetupScreen 드래그 순서 변경 UX
- [ ] 작품 설명 TTS / 오디오 가이드

---

## 개발 원칙

- 기존 soon-gallery 코드를 최대한 재사용한다
- 불필요한 외부 라이브러리 추가 금지
- 요청한 기능만 구현하고 범위를 임의로 확장하지 않는다
- 새 기능 추가 시 soon-gallery와의 동기화 여부를 항상 확인한다
