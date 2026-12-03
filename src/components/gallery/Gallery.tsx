/**
 * Gallery
 * 3D 갤러리 — 사용자 전시 데이터를 받아 렌더링
 */

import { useState, useCallback, useRef, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import GalleryLights from "./GalleryLights";
import GalleryRoom from "./GalleryRoom";
import GalleryArtworks from "./GalleryArtworks";
import GalleryFlowerTable from "./GalleryFlowerTable";
import GalleryControls from "./GalleryControls";
import GalleryControlsMobile from "./GalleryControlsMobile";
import GalleryHUD from "./GalleryHUD";
import ArtworkModal from "./ArtworkModal";
import FlowerModal from "./FlowerModal";
import GuestbookModal from "./GuestbookModal";
import FloorRipple from "./FloorRipple";
import { CAMERA_INITIAL } from "./constants";
import { generateViewpoints } from "../../utils/slotMapper";
import type { ArtworkData } from "./artworkData";
import type { FlowerEntry } from "../../types";
import { saveFlower } from "../../lib/api";
import { ThemeContext } from "../../themes/ThemeContext";
import { getTheme } from "../../themes/registry";
import "./Gallery.css";

interface Props {
  artworks: ArtworkData[];
  exhibitionTitle: string;
  onExit: () => void;
  onEnterMediaRoom: () => void;
  exhibitionId?: string;
  initialFlowers?: FlowerEntry[];
  themeId?: string;
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(pointer: coarse)").matches
      : false
  );
  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isMobile;
}

export default function Gallery({ artworks, exhibitionTitle, onExit, onEnterMediaRoom, exhibitionId, initialFlowers, themeId }: Props) {
  const theme = getTheme(themeId);
  const isMobile = useIsMobile();
  const [isLocked, setIsLocked] = useState(false);
  const [lookingAt, setLookingAt] = useState<string | null>(null);
  const [nearDoor, setNearDoor] = useState(false);
  const [selectedArtwork, setSelectedArtwork] = useState<ArtworkData | null>(null);
  const [artworkIdx, setArtworkIdx] = useState(-1);
  const [tableView, setTableView] = useState(false);
  const [flowerModalOpen, setFlowerModalOpen] = useState(false);
  const [guestbookOpen, setGuestbookOpen] = useState(false);
  const [flowers, setFlowers] = useState<FlowerEntry[]>(initialFlowers ?? []);
  const [mobileIntroShown, setMobileIntroShown] = useState(false);
  const [ripple, setRipple] = useState<{ x: number; z: number; id: number } | null>(null);
  const flowerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const viewpoints = generateViewpoints(artworks);

  // 꽃 선물 — 테이블 뷰 먼저, 카메라 도착 후 모달 오픈
  const handleGiveFlower = useCallback(() => {
    if (flowerTimerRef.current) clearTimeout(flowerTimerRef.current);
    if (tableView) {
      setFlowerModalOpen(true);          // 이미 테이블 뷰 → 바로 오픈
    } else {
      setTableView(true);
      setArtworkIdx(-1);
      flowerTimerRef.current = setTimeout(() => setFlowerModalOpen(true), 1700);
    }
  }, [tableView]);

  const handleActivateTour = useCallback(() => setArtworkIdx(0), []);
  const handleReturnToStart = useCallback(() => setArtworkIdx(-1), []);
  const handlePrevArtwork = useCallback(() => {
    setArtworkIdx((i) => (Math.max(0, i) - 1 + viewpoints.length) % viewpoints.length);
  }, [viewpoints.length]);
  const handleNextArtwork = useCallback(() => {
    setArtworkIdx((i) => (Math.max(0, i) + 1) % viewpoints.length);
  }, [viewpoints.length]);

  const lookingAtRef = useRef<string | null>(null);
  const handleLookingAt = useCallback((id: string | null) => {
    if (id !== lookingAtRef.current) {
      lookingAtRef.current = id;
      setLookingAt(id);
    }
  }, []);

  const handleInteract = useCallback((artworkId: string) => {
    const artwork = artworks.find((a) => a.id === artworkId);
    if (!artwork) return;
    if (document.pointerLockElement) document.exitPointerLock();
    setSelectedArtwork(artwork);
  }, [artworks]);

  const handleEnterMediaRoom = useCallback(() => {
    if (document.pointerLockElement) document.exitPointerLock();
    onEnterMediaRoom();
  }, [onEnterMediaRoom]);

  return (
    <ThemeContext.Provider value={theme}>
    <div className="gallery-wrapper">
      <Canvas
        shadows
        camera={{
          fov: CAMERA_INITIAL.fov,
          near: 0.1,
          far: 100,
          position: CAMERA_INITIAL.position,
        }}
        gl={{ antialias: true }}
      >
        <GalleryLights artworks={artworks} />
        <GalleryRoom />
        <GalleryArtworks artworks={artworks} exhibitionTitle={exhibitionTitle} />
        <GalleryFlowerTable flowers={flowers} />
        {ripple && <FloorRipple key={ripple.id} x={ripple.x} z={ripple.z} />}

        {isMobile ? (
          <GalleryControlsMobile
            onInteract={handleInteract}
            onOpenGuestbook={() => setGuestbookOpen(true)}
            onEnterMediaRoom={handleEnterMediaRoom}
            onNearDoor={setNearDoor}
            onFloorClick={(pos) => setRipple({ ...pos, id: Date.now() })}
            artworkIdx={artworkIdx}
            viewpoints={viewpoints}
            isModalOpen={!!selectedArtwork || flowerModalOpen || guestbookOpen || !mobileIntroShown}
            tableView={tableView}
          />
        ) : (
          <GalleryControls
            onLockChange={setIsLocked}
            onLookingAt={handleLookingAt}
            onInteract={handleInteract}
            onOpenGuestbook={() => setGuestbookOpen(true)}
            onEnterMediaRoom={handleEnterMediaRoom}
            onNearDoor={setNearDoor}
            onFloorClick={(pos) => setRipple({ ...pos, id: Date.now() })}
            artworkIdx={artworkIdx}
            viewpoints={viewpoints}
            tableView={tableView}
          />
        )}
      </Canvas>

      <GalleryHUD
        isLocked={isLocked}
        isMobile={isMobile}
        lookingAt={lookingAt}
        nearDoor={nearDoor}
        onExit={onExit}
        isModalOpen={!!selectedArtwork || flowerModalOpen || guestbookOpen}
        artworkIdx={artworkIdx}
        artworkTotal={viewpoints.length}
        onActivateTour={handleActivateTour}
        onReturnToStart={handleReturnToStart}
        onPrevArtwork={handlePrevArtwork}
        onNextArtwork={handleNextArtwork}
        onCelebrate={() => { setTableView(true); setArtworkIdx(-1); }}
        tableView={tableView}
        onGiveFlower={handleGiveFlower}
        onOpenGuestbook={() => setGuestbookOpen(true)}
        onLeaveTable={() => setTableView(false)}
        mobileIntroShown={mobileIntroShown}
        onMobileIntroClose={() => setMobileIntroShown(true)}
      />

      {selectedArtwork && (
        <ArtworkModal artwork={selectedArtwork} onClose={() => setSelectedArtwork(null)} />
      )}

      {flowerModalOpen && (
        <FlowerModal
          totalFlowers={flowers.length}
          onGive={(entry) => {
            setFlowers((prev) => [...prev, entry]);        // 즉시 반영
            if (exhibitionId) {
              saveFlower(exhibitionId, entry).catch(console.error); // 백그라운드 저장
            }
          }}
          onClose={() => setFlowerModalOpen(false)}
        />
      )}

      {guestbookOpen && (
        <GuestbookModal
          flowers={flowers}
          onClose={() => setGuestbookOpen(false)}
        />
      )}
    </div>
    </ThemeContext.Provider>
  );
}
