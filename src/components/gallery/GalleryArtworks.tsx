/**
 * GalleryArtworks
 * 갤러리 액자 배치 — 사용자 업로드 작품을 12 슬롯에 자동 배치
 */

import { useMemo, useState, useEffect, useCallback } from "react";
import * as THREE from "three";
import { createArtTexture } from "./artDrawings";
import { COLORS } from "./constants";
import type { ArtworkData } from "./artworkData";
import { useTheme } from "../../themes/ThemeContext";

// 슬롯 위치/회전/크기는 assignSlots()에서 ArtworkData에 직접 주입됨
// (벽면별 균등 배분 계산 → slotMapper.ts)

function computeFrameSize(ratio: number, maxW: number, maxH: number): [number, number] {
  if (ratio >= maxW / maxH) {
    return [maxW, maxW / ratio];
  }
  return [maxH * ratio, maxH];
}

// ─── 단일 액자 ───────────────────────────────────────────────────

function ArtFrame({ artwork, frameColor }: { artwork: ArtworkData; frameColor: string }) {
  const { position, rotation, maxW, maxH } = artwork;
  const frameT = 0.055;
  const frameD = 0.07;

  const canvasTex = useMemo(() => createArtTexture(artwork.artType), [artwork.artType]);
  const [texture, setTexture] = useState<THREE.Texture>(canvasTex);
  const [frameW, setFrameW] = useState(maxW);
  const [frameH, setFrameH] = useState(maxH);

  useEffect(() => {
    if (!artwork.imageUrl) { setTexture(canvasTex); return; }
    const loader = new THREE.TextureLoader();
    loader.load(
      artwork.imageUrl,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        setTexture(tex);
        const { naturalWidth: w, naturalHeight: h } = tex.image as HTMLImageElement;
        if (w && h) {
          const [fw, fh] = computeFrameSize(w / h, maxW, maxH);
          setFrameW(fw);
          setFrameH(fh);
        }
      },
      undefined,
      () => setTexture(canvasTex),
    );
  }, [artwork.imageUrl, canvasTex, maxW, maxH]);

  return (
    <group position={position} rotation={rotation}>
      {/* 액자 외곽 */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[frameW + frameT * 2, frameH + frameT * 2, frameD]} />
        <meshStandardMaterial color={frameColor} roughness={0.55} />
      </mesh>
      {/* 매트 (아이보리 여백) */}
      <mesh position={[0, 0, frameD / 2 + 0.001]}>
        <planeGeometry args={[frameW + frameT * 0.6, frameH + frameT * 0.6]} />
        <meshStandardMaterial color="#f5f0e8" roughness={0.95} />
      </mesh>
      {/* 작품 평면 — userData.artworkId 로 레이캐스트 식별 */}
      <mesh position={[0, 0, frameD / 2 + 0.003]} userData={{ artworkId: artwork.id }}>
        <planeGeometry args={[frameW, frameH]} />
        <meshStandardMaterial map={texture} roughness={0.9} />
      </mesh>
    </group>
  );
}

// ─── 뒷벽 사인 (전시 제목 표시) ─────────────────────────────────

export function BackWallSign({ title }: { title: string }) {
  const theme = useTheme();
  const headingFont = theme.fonts?.heading ?? "Georgia, serif";
  const sansFont    = theme.fonts?.sans    ?? "sans-serif";

  const buildTexture = useCallback(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 320;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, 1024, 320);

    const displayTitle = title.length > 20 ? title.slice(0, 20) + "…" : title;

    ctx.font = `500 68px ${headingFont}`;
    ctx.fillStyle = "#292724";
    ctx.textAlign = "center";
    ctx.fillText(displayTitle, 490, 110);

    ctx.fillStyle = "#a64b3c";
    ctx.beginPath();
    ctx.arc(870, 78, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f8f4ed";
    ctx.font = `bold 26px ${headingFont}`;
    ctx.fillText("전", 870, 88);

    ctx.strokeStyle = "#a0896e";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(260, 148);
    ctx.lineTo(760, 148);
    ctx.stroke();

    ctx.font = `400 36px ${sansFont}`;
    ctx.fillStyle = "#8b7360";
    ctx.textAlign = "center";
    ctx.fillText("온라인 전시관", 512, 220);

    return new THREE.CanvasTexture(canvas);
  }, [title, headingFont, sansFont]);

  const [signTexture, setSignTexture] = useState<THREE.CanvasTexture>(() => buildTexture());

  useEffect(() => {
    // 폰트 로드 완료 후 재렌더링 (Google Fonts 비동기 로딩 대응)
    document.fonts.ready.then(() => {
      const tex = buildTexture();
      setSignTexture((prev) => { prev.dispose(); return tex; });
    });
  }, [buildTexture]);

  return (
    <mesh position={[0, 3.1, -12.97]}>
      <planeGeometry args={[5.8, 1.8]} />
      <meshBasicMaterial map={signTexture} transparent />
    </mesh>
  );
}

// ─── 메인 컴포넌트 ───────────────────────────────────────────────

interface Props {
  artworks: ArtworkData[];
  exhibitionTitle: string;
}

export default function GalleryArtworks({ artworks, exhibitionTitle }: Props) {
  const theme = useTheme();
  const colors = theme.frameColors;
  return (
    <group>
      {artworks.map((artwork, idx) => (
        <ArtFrame
          key={artwork.id}
          artwork={artwork}
          frameColor={colors ? colors[idx % colors.length] : theme.room.frameWood}
        />
      ))}
      <BackWallSign title={exhibitionTitle} />
    </group>
  );
}
