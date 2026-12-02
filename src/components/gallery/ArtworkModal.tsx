/**
 * ArtworkModal
 * 작품 확대 감상 모달 — 이미지 비율(가로/세로) 자동 감지
 */

import { useState, useEffect, useRef } from "react";
import { drawInkArt } from "./artDrawings";
import type { ArtworkData } from "./artworkData";

interface Props {
  artwork: ArtworkData;
  onClose: () => void;
}

const MAX_DIM = 800;

function computeCanvasSize(naturalWidth: number, naturalHeight: number) {
  const ar = naturalWidth / naturalHeight;
  if (ar >= 1) {
    const w = Math.min(naturalWidth, MAX_DIM);
    return { w, h: Math.round(w / ar) };
  }
  const h = Math.min(naturalHeight, MAX_DIM);
  return { w: Math.round(h * ar), h };
}

export default function ArtworkModal({ artwork, onClose }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasSize, setCanvasSize] = useState({ w: 480, h: 600 });
  const loadedImgRef = useRef<HTMLImageElement | null>(null);

  // 이미지 로드 → 비율 감지 → 캔버스 크기 설정
  useEffect(() => {
    let cancelled = false;
    loadedImgRef.current = null;

    const ctx = canvasRef.current?.getContext("2d");

    const draw = (img: HTMLImageElement) => {
      if (cancelled) return;
      loadedImgRef.current = img;
      setCanvasSize(computeCanvasSize(img.naturalWidth, img.naturalHeight));
    };

    const fallback = () => {
      if (cancelled) return;
      setCanvasSize({ w: 480, h: 600 });
      if (ctx) drawInkArt(ctx, 480, 600, artwork.artType);
    };

    if (artwork.imageUrl) {
      const img = new Image();
      img.onload = () => draw(img);
      img.onerror = fallback;
      img.src = artwork.imageUrl;
      return () => { cancelled = true; };
    }

    // jpg → png → webp 순서로 시도
    const exts = ["jpg", "jpeg", "png", "webp"];
    let i = 0;
    const tryNext = () => {
      if (cancelled) return;
      if (i >= exts.length) { fallback(); return; }
      const img = new Image();
      img.onload = () => draw(img);
      img.onerror = tryNext;
      img.src = `${import.meta.env.BASE_URL}artworks/${artwork.artType}.${exts[i++]}`;
    };
    tryNext();

    return () => { cancelled = true; };
  }, [artwork]);

  // 캔버스 크기 확정 후 그리기
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    const img = loadedImgRef.current;
    if (!img) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const scale = Math.min(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
  }, [canvasSize]);

  // ESC 키로 모달 닫기
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.code === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const isLandscape = canvasSize.w > canvasSize.h;

  return (
    <div className="artwork-modal" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className={`artwork-modal__card${isLandscape ? " artwork-modal__card--landscape" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="artwork-modal__close" onClick={onClose} aria-label="닫기">✕</button>

        <div className="artwork-modal__frame">
          <div className="artwork-modal__frame-inner">
            <canvas
              ref={canvasRef}
              width={canvasSize.w}
              height={canvasSize.h}
              className="artwork-modal__canvas"
            />
          </div>
        </div>

        <div className="artwork-modal__info">
          <div className="artwork-modal__drag-handle" aria-hidden="true" />
          <div className="artwork-modal__seal" aria-hidden="true">순</div>
          <h2 className="artwork-modal__title">{artwork.title}</h2>
          <p className="artwork-modal__title-en">{artwork.titleEn}</p>
          <div className="artwork-modal__divider" aria-hidden="true" />
          <p className="artwork-modal__desc">{artwork.description}</p>
          <p className="artwork-modal__hint">ESC 또는 배경 클릭으로 돌아가기</p>
        </div>
      </div>
    </div>
  );
}
