-- ============================================================
-- Gallery Platform — Supabase 스키마
-- Supabase 대시보드 → SQL Editor 에 붙여넣고 Run (전체 한 번에)
-- ============================================================


-- ── 1. exhibitions 테이블 생성 ───────────────────────────────
-- 전시회 기본 정보 (제목, 소개글) 저장
-- id는 UUID 자동 생성, 생성/수정 시간 자동 기록

CREATE TABLE IF NOT EXISTS exhibitions (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  title       TEXT        NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);


-- ── 2. artworks 테이블 생성 ─────────────────────────────────
-- 전시회에 속한 개별 작품 정보 저장
-- exhibition_id로 exhibitions와 연결, 전시 삭제 시 작품도 자동 삭제
-- slot_order: SetupScreen에서의 작품 순서 (0~11), 슬롯 위치 결정에 사용

CREATE TABLE IF NOT EXISTS artworks (
  id             UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  exhibition_id  UUID        NOT NULL REFERENCES exhibitions(id) ON DELETE CASCADE,
  slot_order     INTEGER     NOT NULL,
  title          TEXT,
  description    TEXT,
  image_url      TEXT        NOT NULL,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- exhibition_id 기준 조회 속도 향상을 위한 인덱스
CREATE INDEX IF NOT EXISTS artworks_exhibition_id_idx ON artworks(exhibition_id);


-- ── 3. updated_at 자동 갱신 트리거 ──────────────────────────
-- exhibitions 행이 UPDATE될 때 updated_at을 현재 시각으로 자동 갱신

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER exhibitions_updated_at
  BEFORE UPDATE ON exhibitions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();


-- ── 4. RLS 활성화 ───────────────────────────────────────────
-- RLS(Row Level Security)를 켜서 아래 정책 없이는 아무도 접근 못하게 함
-- 활성화만 하면 기본적으로 전부 차단 → 아래 정책으로 허용 범위 지정

ALTER TABLE exhibitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE artworks    ENABLE ROW LEVEL SECURITY;


-- ── 5. RLS 정책 — exhibitions ───────────────────────────────
-- 현재는 로그인 없이 전체 공개 (회원가입 연동 전 임시)
-- 나중에 "본인 전시만 수정 가능"으로 교체 예정

-- 누구나 전시 목록/상세 조회 가능 (갤러리 URL 공유용)
CREATE POLICY "public read exhibitions"
  ON exhibitions FOR SELECT USING (true);

-- 누구나 전시 생성 가능 (로그인 연동 전 임시)
CREATE POLICY "public insert exhibitions"
  ON exhibitions FOR INSERT WITH CHECK (true);

-- 누구나 전시 수정 가능 (로그인 연동 전 임시)
CREATE POLICY "public update exhibitions"
  ON exhibitions FOR UPDATE USING (true);


-- ── 6. RLS 정책 — artworks ──────────────────────────────────

-- 누구나 작품 조회 가능
CREATE POLICY "public read artworks"
  ON artworks FOR SELECT USING (true);

-- 누구나 작품 추가 가능 (전시 저장 시 사용)
CREATE POLICY "public insert artworks"
  ON artworks FOR INSERT WITH CHECK (true);

-- 누구나 작품 삭제 가능 (전시 수정 시 기존 작품 재삽입용)
CREATE POLICY "public delete artworks"
  ON artworks FOR DELETE USING (true);


-- ── 7. flowers 테이블 — 방명록 꽃 선물 ──────────────────────
-- 전시별 방문자가 남긴 꽃 + 메시지 저장
-- rotation 없음 — 프론트에서 id 해시로 안정 생성

CREATE TABLE IF NOT EXISTS flowers (
  id            UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  exhibition_id UUID        NOT NULL REFERENCES exhibitions(id) ON DELETE CASCADE,
  type          TEXT        NOT NULL,  -- rose | tulip | cherry | sunflower | chrysanthemum | bouquet
  message       TEXT,                  -- 선택 메시지 (null 허용)
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS flowers_exhibition_id_idx ON flowers(exhibition_id);

-- RLS
ALTER TABLE flowers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read flowers"   ON flowers FOR SELECT USING (true);
CREATE POLICY "public insert flowers" ON flowers FOR INSERT WITH CHECK (true);

-- ── 8. Storage 버킷 ─────────────────────────────────────────
-- SQL로는 버킷 생성 불가 → 대시보드에서 수동으로 생성
--
-- Storage → New bucket
--   Name : gallery-images
--   Public bucket : ON  ← 이미지 URL을 공개적으로 접근 가능하게
--
-- 버킷 생성 후 Policies 탭에서 아래 정책 추가:
--   INSERT : true  (누구나 이미지 업로드 가능, 임시)
--   SELECT : true  (공개 읽기, Public bucket이면 자동 적용)
